import { useCallback, useEffect, useRef, useState } from "react";
import type { LanguageOption } from "../data/erdoanProfile";

export type LiveConnectionState =
  | "idle"
  | "connecting"
  | "connected"
  | "error";

export type TransportMode = "websocket" | "http";

export interface TranscriptEntry {
  id: string;
  speaker: "user" | "edith";
  text: string;
  timestamp: string;
}

const WORKLET_PROCESSOR_CODE = `
class PcmCaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this._buffer = new Float32Array(2048);
    this._offset = 0;
  }
  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0]) return true;
    const channel = input[0];
    for (let i = 0; i < channel.length; i++) {
      this._buffer[this._offset++] = channel[i];
      if (this._offset >= this._buffer.length) {
        const copy = new Float32Array(this._buffer);
        this.port.postMessage(copy, [copy.buffer]);
        this._offset = 0;
      }
    }
    return true;
  }
}
registerProcessor("pcm-capture-processor", PcmCaptureProcessor);
`;

function createAudioContext(preferredSampleRate: number): AudioContext {
  try {
    return new AudioContext({ sampleRate: preferredSampleRate });
  } catch {
    return new AudioContext();
  }
}

function unlockAudioContextSync(ctx: AudioContext): void {
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  try {
    const silent = ctx.createBuffer(1, 1, ctx.sampleRate);
    const src = ctx.createBufferSource();
    src.buffer = silent;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // Ignore if already unlocked
  }
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function float32ToInt16Base64(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  return uint8ToBase64(new Uint8Array(int16.buffer));
}

function encodeFloat32ArrayToWavBase64(
  samples: Float32Array,
  sampleRate = 16000
): string {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, numSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(
      offset,
      clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff,
      true
    );
    offset += 2;
  }

  return uint8ToBase64(new Uint8Array(buffer));
}

function resampleTo16kHz(
  input: Float32Array,
  sourceSampleRate: number
): Float32Array {
  if (sourceSampleRate === 16000) return input;
  const ratio = sourceSampleRate / 16000;
  const outputLength = Math.floor(input.length / ratio);
  const output = new Float32Array(outputLength);
  for (let i = 0; i < outputLength; i++) {
    const srcIndex = i * ratio;
    const low = Math.floor(srcIndex);
    const high = Math.min(low + 1, input.length - 1);
    const weight = srcIndex - low;
    output[i] = input[low] * (1 - weight) + input[high] * weight;
  }
  return output;
}

function base64PcmToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const float32 = new Float32Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    float32[i] = view.getInt16(i * 2, true) / 32768;
  }
  return float32;
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function formatTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function useEdithLive(initialLang: LanguageOption["code"] = "en") {
  const [connectionState, setConnectionState] =
    useState<LiveConnectionState>("idle");
  const [transportMode, setTransportMode] =
    useState<TransportMode>("websocket");
  const [isMuted, setIsMuted] = useState(false);
  const [hasMicrophone, setHasMicrophone] = useState(true);
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeVoice, setActiveVoice] = useState<string>("Charon");
  const [language, setLanguage] = useState<LanguageOption["code"]>(initialLang);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [inputLevel, setInputLevel] = useState(0);
  const [outputLevel, setOutputLevel] = useState(0);

  const connectionStateRef = useRef<LiveConnectionState>("idle");
  const transportModeRef = useRef<TransportMode>("websocket");
  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const workletNodeRef = useRef<AudioWorkletNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const isMutedRef = useRef<boolean>(false);
  const isSpeakingRef = useRef<boolean>(false);
  const languageRef = useRef<LanguageOption["code"]>(initialLang);
  const rafRef = useRef<number | null>(null);
  const transcriptRef = useRef<TranscriptEntry[]>([]);

  // HTTP VAD buffer state (used only when WebSocket upgrades are unavailable)
  const vadBufferRef = useRef<Float32Array[]>([]);
  const vadIsCapturingRef = useRef<boolean>(false);
  const vadLastSpeechAtRef = useRef<number>(0);
  const httpInFlightRef = useRef<boolean>(false);

  const currentUserTurnIdRef = useRef<string | null>(null);
  const currentEdithTurnIdRef = useRef<string | null>(null);

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  const setConnState = useCallback((next: LiveConnectionState) => {
    connectionStateRef.current = next;
    setConnectionState(next);
  }, []);

  const setMode = useCallback((next: TransportMode) => {
    transportModeRef.current = next;
    setTransportMode(next);
  }, []);

  const stopPlaybackQueue = useCallback(() => {
    for (const source of activeSourcesRef.current) {
      try {
        source.stop();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    isSpeakingRef.current = false;
    setIsSpeaking(false);
    setOutputLevel(0);
  }, []);

  const cleanupResources = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    stopPlaybackQueue();

    if (workletNodeRef.current) {
      try {
        workletNodeRef.current.port.onmessage = null;
        workletNodeRef.current.disconnect();
      } catch {
        // Ignore
      }
      workletNodeRef.current = null;
    }

    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore
      }
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }

    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }

    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }

    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }

    analyserRef.current = null;

    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      if (
        ws.readyState === WebSocket.OPEN ||
        ws.readyState === WebSocket.CONNECTING
      ) {
        ws.close(1000, "Client closed session");
      }
    }

    vadBufferRef.current = [];
    vadIsCapturingRef.current = false;
    httpInFlightRef.current = false;
    setInputLevel(0);
    setOutputLevel(0);
    isSpeakingRef.current = false;
    setIsSpeaking(false);
    currentUserTurnIdRef.current = null;
    currentEdithTurnIdRef.current = null;
  }, [stopPlaybackQueue]);

  useEffect(() => {
    return () => {
      cleanupResources();
    };
  }, [cleanupResources]);

  const appendTranscriptDelta = useCallback(
    (speaker: "user" | "edith", deltaText: string) => {
      if (!deltaText) return;
      const turnRef =
        speaker === "user" ? currentUserTurnIdRef : currentEdithTurnIdRef;
      const otherTurnRef =
        speaker === "user" ? currentEdithTurnIdRef : currentUserTurnIdRef;
      otherTurnRef.current = null;

      setTranscript((prev) => {
        if (turnRef.current) {
          const idx = prev.findIndex((item) => item.id === turnRef.current);
          if (idx !== -1) {
            const updated = [...prev];
            const existing = updated[idx];
            const needsSpace =
              existing.text.length > 0 &&
              !/\s$/.test(existing.text) &&
              !/^[\s.,!?;:']/.test(deltaText);
            updated[idx] = {
              ...existing,
              text: `${existing.text}${needsSpace ? " " : ""}${deltaText}`,
            };
            return updated;
          }
        }

        const newId = `${speaker}-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 7)}`;
        turnRef.current = newId;
        return [
          ...prev,
          {
            id: newId,
            speaker,
            text: deltaText.trimStart(),
            timestamp: formatTime(),
          },
        ];
      });
    },
    []
  );

  const playPcmAudioChunk = useCallback((base64Audio: string) => {
    const outputCtx = outputCtxRef.current;
    const analyser = analyserRef.current;
    if (!outputCtx || !analyser) return;

    if (outputCtx.state === "suspended") {
      outputCtx.resume().catch(() => {});
    }

    const samples = base64PcmToFloat32(base64Audio);
    if (samples.length === 0) return;

    const buffer = outputCtx.createBuffer(1, samples.length, 24000);
    buffer.getChannelData(0).set(samples);

    const source = outputCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(analyser);

    const now = outputCtx.currentTime;
    const startAt = Math.max(now + 0.02, nextStartTimeRef.current);
    nextStartTimeRef.current = startAt + buffer.duration;

    activeSourcesRef.current.add(source);
    isSpeakingRef.current = true;
    setIsSpeaking(true);

    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0) {
        isSpeakingRef.current = false;
        setIsSpeaking(false);
        setOutputLevel(0);
      }
    };

    source.start(startAt);
  }, []);

  const playWavAudio = useCallback(async (base64Wav: string) => {
    const outputCtx = outputCtxRef.current;
    const analyser = analyserRef.current;
    if (!outputCtx || !analyser) return;

    if (outputCtx.state === "suspended") {
      await outputCtx.resume().catch(() => {});
    }

    try {
      const arrayBuf = base64ToArrayBuffer(base64Wav);
      const audioBuffer = await outputCtx.decodeAudioData(arrayBuf);
      const source = outputCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(analyser);

      activeSourcesRef.current.add(source);
      isSpeakingRef.current = true;
      setIsSpeaking(true);

      source.onended = () => {
        activeSourcesRef.current.delete(source);
        if (activeSourcesRef.current.size === 0) {
          isSpeakingRef.current = false;
          setIsSpeaking(false);
          setOutputLevel(0);
        }
      };

      source.start(0);
    } catch {
      // Fallback to HTMLAudioElement if decodeAudioData fails
      try {
        const audio = new Audio(`data:audio/wav;base64,${base64Wav}`);
        isSpeakingRef.current = true;
        setIsSpeaking(true);
        audio.onended = () => {
          isSpeakingRef.current = false;
          setIsSpeaking(false);
          setOutputLevel(0);
        };
        await audio.play();
      } catch (err) {
        console.error("Failed to play WAV fallback audio:", err);
        isSpeakingRef.current = false;
        setIsSpeaking(false);
      }
    }
  }, []);

  const buildHistoryPayload = useCallback(() => {
    return transcriptRef.current.slice(-10).map((entry) => ({
      role: entry.speaker === "edith" ? ("model" as const) : ("user" as const),
      text: entry.text,
    }));
  }, []);

  const safeFetchJson = useCallback(
    async <T extends Record<string, unknown>>(
      url: string,
      init?: RequestInit
    ): Promise<{ ok: boolean; status: number; data: T | null; isHtmlOrText404: boolean }> => {
      const res = await fetch(url, init);
      const rawText = await res.text();
      try {
        const parsed = JSON.parse(rawText) as T;
        return {
          ok: res.ok,
          status: res.status,
          data: parsed,
          isHtmlOrText404: false,
        };
      } catch {
        return {
          ok: false,
          status: res.status,
          data: null,
          isHtmlOrText404: res.status === 404 || rawText.includes("The page"),
        };
      }
    },
    []
  );

  const sendHttpTextTurn = useCallback(
    async (text: string) => {
      if (httpInFlightRef.current) return;
      httpInFlightRef.current = true;
      try {
        const result = await safeFetchJson<{
          replyText?: string;
          audioWavBase64?: string | null;
          error?: string;
        }>("/api/voice-turn", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text,
            language: languageRef.current,
            history: buildHistoryPayload(),
          }),
        });

        if (result.isHtmlOrText404 || !result.data) {
          throw new Error(
            "The voice backend server is not reachable on this URL (404). Make sure the app is running as a full-stack server (node server.ts) rather than static-only hosting."
          );
        }

        if (!result.ok) {
          throw new Error(
            result.data.error || `Server error (HTTP ${result.status}).`
          );
        }

        if (result.data.replyText) {
          currentUserTurnIdRef.current = null;
          currentEdithTurnIdRef.current = null;
          appendTranscriptDelta("edith", result.data.replyText);
        }
        if (result.data.audioWavBase64) {
          await playWavAudio(result.data.audioWavBase64);
        }
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Voice turn failed. Please retry.";
        setErrorMessage(msg);
      } finally {
        httpInFlightRef.current = false;
      }
    },
    [appendTranscriptDelta, buildHistoryPayload, playWavAudio, safeFetchJson]
  );

  const flushVadUtterance = useCallback(async () => {
    const chunks = vadBufferRef.current;
    vadBufferRef.current = [];
    vadIsCapturingRef.current = false;

    if (chunks.length === 0 || httpInFlightRef.current) return;

    let totalLen = 0;
    for (const c of chunks) totalLen += c.length;
    // Ignore tiny clicks (< 0.35s at 16kHz)
    if (totalLen < 5600) return;

    const merged = new Float32Array(totalLen);
    let offset = 0;
    for (const c of chunks) {
      merged.set(c, offset);
      offset += c.length;
    }

    const audioWavBase64 = encodeFloat32ArrayToWavBase64(merged, 16000);
    httpInFlightRef.current = true;

    try {
      const result = await safeFetchJson<{
        userTranscript?: string;
        replyText?: string;
        audioWavBase64?: string | null;
        error?: string;
      }>("/api/voice-audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audioWavBase64,
          language: languageRef.current,
          history: buildHistoryPayload(),
        }),
      });

      if (result.isHtmlOrText404 || !result.data) {
        throw new Error(
          "The voice backend server is not reachable on this URL (404)."
        );
      }

      if (!result.ok) {
        throw new Error(
          result.data.error || `Server error (HTTP ${result.status}).`
        );
      }

      if (result.data.userTranscript) {
        currentUserTurnIdRef.current = null;
        appendTranscriptDelta("user", result.data.userTranscript);
      }
      if (result.data.replyText) {
        currentEdithTurnIdRef.current = null;
        appendTranscriptDelta("edith", result.data.replyText);
      }
      if (result.data.audioWavBase64) {
        await playWavAudio(result.data.audioWavBase64);
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Voice audio upload failed.";
      setErrorMessage(msg);
    } finally {
      httpInFlightRef.current = false;
    }
  }, [appendTranscriptDelta, buildHistoryPayload, playWavAudio, safeFetchJson]);

  const setupMicPipeline = useCallback(
    async (inputCtx: AudioContext, stream: MediaStream) => {
      const source = inputCtx.createMediaStreamSource(stream);

      const handlePcmFrame = (rawChannel: Float32Array) => {
        if (isMutedRef.current || connectionStateRef.current !== "connected") {
          setInputLevel(0);
          return;
        }

        // Prevent echo loop in HTTP mode while E.D.I.T.H. is speaking
        if (transportModeRef.current === "http" && isSpeakingRef.current) {
          setInputLevel(0);
          return;
        }

        let sum = 0;
        for (let i = 0; i < rawChannel.length; i++) {
          sum += rawChannel[i] * rawChannel[i];
        }
        const rms = Math.sqrt(sum / rawChannel.length);
        setInputLevel(Math.min(1, rms * 4.5));

        const pcm16k = resampleTo16kHz(rawChannel, inputCtx.sampleRate);

        if (transportModeRef.current === "websocket") {
          if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            const base64 = float32ToInt16Base64(pcm16k);
            wsRef.current.send(
              JSON.stringify({ type: "audio", audio: base64 })
            );
          }
          return;
        }

        // HTTP Voice Mode: simple energy VAD to segment spoken turns
        const now = performance.now();
        if (rms > 0.018) {
          vadIsCapturingRef.current = true;
          vadLastSpeechAtRef.current = now;
        }

        if (vadIsCapturingRef.current) {
          vadBufferRef.current.push(pcm16k);
          const silenceDuration = now - vadLastSpeechAtRef.current;
          // Flush after 1.1s of silence or max ~12s utterance
          if (silenceDuration > 1100 || vadBufferRef.current.length > 96) {
            void flushVadUtterance();
          }
        }
      };

      if (inputCtx.audioWorklet) {
        try {
          const blob = new Blob([WORKLET_PROCESSOR_CODE], {
            type: "application/javascript",
          });
          const blobUrl = URL.createObjectURL(blob);
          try {
            await inputCtx.audioWorklet.addModule(blobUrl);
          } finally {
            URL.revokeObjectURL(blobUrl);
          }
          const workletNode = new AudioWorkletNode(
            inputCtx,
            "pcm-capture-processor"
          );
          workletNode.port.onmessage = (event: MessageEvent<Float32Array>) => {
            handlePcmFrame(event.data);
          };
          workletNodeRef.current = workletNode;
          source.connect(workletNode);
          const silentGain = inputCtx.createGain();
          silentGain.gain.value = 0;
          workletNode.connect(silentGain);
          silentGain.connect(inputCtx.destination);
          return;
        } catch {
          // Fallback to ScriptProcessorNode below
        }
      }

      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;
      processor.onaudioprocess = (e) => {
        handlePcmFrame(e.inputBuffer.getChannelData(0));
      };
      const silentGain = inputCtx.createGain();
      silentGain.gain.value = 0;
      source.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(inputCtx.destination);
    },
    [flushVadUtterance]
  );

  const connect = useCallback(
    async (optionalInitialPrompt?: string) => {
      if (
        connectionStateRef.current === "connecting" ||
        connectionStateRef.current === "connected"
      ) {
        return;
      }

      setErrorMessage(null);
      setMicNotice(null);
      setConnState("connecting");

      // Synchronously unlock AudioContext on user gesture BEFORE any await
      const outputCtx = createAudioContext(24000);
      const inputCtx = createAudioContext(16000);
      unlockAudioContextSync(outputCtx);
      if (inputCtx.state === "suspended") {
        inputCtx.resume().catch(() => {});
      }

      outputCtxRef.current = outputCtx;
      inputCtxRef.current = inputCtx;

      const analyser = outputCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.connect(outputCtx.destination);
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const pollOutputLevel = () => {
        if (analyserRef.current && activeSourcesRef.current.size > 0) {
          analyserRef.current.getByteTimeDomainData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            const norm = (dataArray[i] - 128) / 128;
            sum += norm * norm;
          }
          const rms = Math.sqrt(sum / dataArray.length);
          setOutputLevel(Math.min(1, rms * 3.5));
        } else {
          setOutputLevel(0);
        }
        rafRef.current = requestAnimationFrame(pollOutputLevel);
      };
      rafRef.current = requestAnimationFrame(pollOutputLevel);

      let stream: MediaStream | null = null;
      if (navigator.mediaDevices?.getUserMedia) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              channelCount: 1,
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });
          mediaStreamRef.current = stream;
          setHasMicrophone(true);
        } catch (err) {
          setHasMicrophone(false);
          const notice =
            err instanceof DOMException && err.name === "NotAllowedError"
              ? "Microphone access declined — you can still hear E.D.I.T.H. by typing or clicking prompts below."
              : "No microphone detected — audio playback and text prompts remain active.";
          setMicNotice(notice);
        }
      } else {
        setHasMicrophone(false);
        setMicNotice(
          "Microphone capture is unavailable in this browser context — text prompts and voice playback remain active."
        );
      }

      const activateHttpFallback = async () => {
        try {
          const health = await safeFetchJson<{
            ok?: boolean;
            configured?: boolean;
          }>("/api/health");

          if (health.isHtmlOrText404 || !health.data?.ok) {
            setErrorMessage(
              "The backend voice server is unavailable on this static URL (404). Open the full-stack app URL or deploy with the Node server (npm start) to enable E.D.I.T.H.'s voice."
            );
            setConnState("error");
            cleanupResources();
            return;
          }

          if (health.data.configured === false) {
            setErrorMessage(
              "GEMINI_API_KEY is not configured in this deployment. Add your key in Settings > Secrets."
            );
            setConnState("error");
            cleanupResources();
            return;
          }
        } catch {
          setErrorMessage(
            "Unable to reach the E.D.I.T.H. voice server. Please check your connection and try again."
          );
          setConnState("error");
          cleanupResources();
          return;
        }

        setMode("http");
        setConnState("connected");
        await outputCtx.resume().catch(() => {});
        if (stream) {
          await inputCtx.resume().catch(() => {});
          await setupMicPipeline(inputCtx, stream);
        }
        if (optionalInitialPrompt) {
          await sendHttpTextTurn(optionalInitialPrompt);
        }
      };

      // Try real-time Gemini Live WebSocket first; if deployment proxy blocks WS, fall back seamlessly to HTTP voice mode
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      let ws: WebSocket;
      try {
        ws = new WebSocket(
          `${protocol}//${window.location.host}/live?lang=${languageRef.current}`
        );
      } catch {
        await activateHttpFallback();
        return;
      }

      wsRef.current = ws;
      let receivedReady = false;
      let receivedServerError = false;
      let switchedToHttp = false;

      const wsTimeout = window.setTimeout(() => {
        if (!receivedReady && !receivedServerError && !switchedToHttp) {
          switchedToHttp = true;
          try {
            ws.close();
          } catch {
            // Ignore
          }
          wsRef.current = null;
          void activateHttpFallback();
        }
      }, 4500);

      ws.onmessage = async (event) => {
        const msg = JSON.parse(event.data) as {
          type?: string;
          audio?: string;
          text?: string;
          message?: string;
          voice?: string;
        };

        if (msg.type === "ready") {
          window.clearTimeout(wsTimeout);
          receivedReady = true;
          setMode("websocket");
          if (msg.voice) setActiveVoice(msg.voice);
          setConnState("connected");

          await outputCtx.resume().catch(() => {});
          if (stream) {
            await inputCtx.resume().catch(() => {});
            await setupMicPipeline(inputCtx, stream);
          }

          if (optionalInitialPrompt && ws.readyState === WebSocket.OPEN) {
            ws.send(
              JSON.stringify({ type: "text", text: optionalInitialPrompt })
            );
          }
        } else if (msg.type === "audio" && msg.audio) {
          playPcmAudioChunk(msg.audio);
        } else if (msg.type === "inputTranscript" && msg.text) {
          appendTranscriptDelta("user", msg.text);
        } else if (msg.type === "outputTranscript" && msg.text) {
          appendTranscriptDelta("edith", msg.text);
        } else if (msg.type === "interrupted") {
          stopPlaybackQueue();
          currentEdithTurnIdRef.current = null;
        } else if (msg.type === "turnComplete") {
          currentUserTurnIdRef.current = null;
          currentEdithTurnIdRef.current = null;
        } else if (msg.type === "error") {
          window.clearTimeout(wsTimeout);
          receivedServerError = true;
          setErrorMessage(
            msg.message || "Voice session encountered an error."
          );
          setConnState("error");
          cleanupResources();
        } else if (msg.type === "closed") {
          window.clearTimeout(wsTimeout);
          setConnState("idle");
          cleanupResources();
        }
      };

      ws.onerror = () => {
        window.clearTimeout(wsTimeout);
        if (!receivedReady && !receivedServerError && !switchedToHttp) {
          switchedToHttp = true;
          wsRef.current = null;
          void activateHttpFallback();
          return;
        }
        receivedServerError = true;
        setErrorMessage(
          "Voice connection was interrupted. Please retry."
        );
        setConnState("error");
        cleanupResources();
      };

      ws.onclose = (event) => {
        window.clearTimeout(wsTimeout);
        if (switchedToHttp) return;
        if (!receivedReady && !receivedServerError) {
          switchedToHttp = true;
          wsRef.current = null;
          void activateHttpFallback();
          return;
        }
        if (
          !receivedServerError &&
          event.code !== 1000 &&
          event.code !== 1005
        ) {
          setErrorMessage(
            `Voice connection closed unexpectedly (code ${event.code}). Please try again.`
          );
          setConnState("error");
        } else if (!receivedServerError) {
          setConnState("idle");
        }
        cleanupResources();
      };
    },
    [
      appendTranscriptDelta,
      cleanupResources,
      playPcmAudioChunk,
      safeFetchJson,
      sendHttpTextTurn,
      setConnState,
      setMode,
      setupMicPipeline,
      stopPlaybackQueue,
    ]
  );

  const disconnect = useCallback(() => {
    cleanupResources();
    setConnState("idle");
  }, [cleanupResources, setConnState]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      isMutedRef.current = next;
      if (next) setInputLevel(0);
      return next;
    });
  }, []);

  const changeLanguage = useCallback((nextLang: LanguageOption["code"]) => {
    setLanguage(nextLang);
    languageRef.current = nextLang;
    if (
      transportModeRef.current === "websocket" &&
      wsRef.current &&
      wsRef.current.readyState === WebSocket.OPEN
    ) {
      wsRef.current.send(
        JSON.stringify({ type: "language", language: nextLang })
      );
    }
  }, []);

  const sendTextPrompt = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      if (outputCtxRef.current) {
        unlockAudioContextSync(outputCtxRef.current);
      }

      if (
        connectionStateRef.current === "connected" &&
        transportModeRef.current === "websocket" &&
        wsRef.current &&
        wsRef.current.readyState === WebSocket.OPEN
      ) {
        currentUserTurnIdRef.current = null;
        currentEdithTurnIdRef.current = null;
        setTranscript((prev) => [
          ...prev,
          {
            id: `user-${Date.now()}`,
            speaker: "user",
            text: trimmed,
            timestamp: formatTime(),
          },
        ]);
        wsRef.current.send(JSON.stringify({ type: "text", text: trimmed }));
      } else if (
        connectionStateRef.current === "connected" &&
        transportModeRef.current === "http"
      ) {
        currentUserTurnIdRef.current = null;
        currentEdithTurnIdRef.current = null;
        setTranscript((prev) => [
          ...prev,
          {
            id: `user-${Date.now()}`,
            speaker: "user",
            text: trimmed,
            timestamp: formatTime(),
          },
        ]);
        void sendHttpTextTurn(trimmed);
      } else {
        setTranscript((prev) => [
          ...prev,
          {
            id: `user-${Date.now()}`,
            speaker: "user",
            text: trimmed,
            timestamp: formatTime(),
          },
        ]);
        void connect(trimmed);
      }
    },
    [connect, sendHttpTextTurn]
  );

  const clearTranscript = useCallback(() => {
    setTranscript([]);
  }, []);

  return {
    connectionState,
    transportMode,
    isMuted,
    hasMicrophone,
    micNotice,
    isSpeaking,
    activeVoice,
    language,
    errorMessage,
    transcript,
    inputLevel,
    outputLevel,
    connect,
    disconnect,
    toggleMute,
    changeLanguage,
    sendTextPrompt,
    clearTranscript,
  };
}
