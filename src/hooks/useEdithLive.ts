import { useCallback, useEffect, useRef, useState } from "react";
import type { LanguageOption } from "../data/erdoanProfile";

export type LiveConnectionState =
  | "idle"
  | "connecting"
  | "connected"
  | "error";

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

function float32ToInt16Base64(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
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

function formatTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function useEdithLive(initialLang: LanguageOption["code"] = "en") {
  const [connectionState, setConnectionState] =
    useState<LiveConnectionState>("idle");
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
  const languageRef = useRef<LanguageOption["code"]>(initialLang);
  const rafRef = useRef<number | null>(null);

  const currentUserTurnIdRef = useRef<string | null>(null);
  const currentEdithTurnIdRef = useRef<string | null>(null);

  const setConnState = useCallback((next: LiveConnectionState) => {
    connectionStateRef.current = next;
    setConnectionState(next);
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

    setInputLevel(0);
    setOutputLevel(0);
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

  const playAudioChunk = useCallback((base64Audio: string) => {
    const outputCtx = outputCtxRef.current;
    const analyser = analyserRef.current;
    if (!outputCtx || !analyser) return;

    if (outputCtx.state === "suspended") {
      outputCtx.resume().catch(() => {});
    }

    const samples = base64PcmToFloat32(base64Audio);
    if (samples.length === 0) return;

    // Gemini Live always emits 24kHz mono PCM; Web Audio resamples if hardware rate differs
    const buffer = outputCtx.createBuffer(1, samples.length, 24000);
    buffer.getChannelData(0).set(samples);

    const source = outputCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(analyser);

    const now = outputCtx.currentTime;
    const startAt = Math.max(now + 0.02, nextStartTimeRef.current);
    nextStartTimeRef.current = startAt + buffer.duration;

    activeSourcesRef.current.add(source);
    setIsSpeaking(true);

    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0) {
        setIsSpeaking(false);
        setOutputLevel(0);
      }
    };

    source.start(startAt);
  }, []);

  const setupMicPipeline = useCallback(
    async (inputCtx: AudioContext, stream: MediaStream) => {
      const source = inputCtx.createMediaStreamSource(stream);

      const handlePcmFrame = (rawChannel: Float32Array) => {
        if (
          !wsRef.current ||
          wsRef.current.readyState !== WebSocket.OPEN ||
          isMutedRef.current
        ) {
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
        const base64 = float32ToInt16Base64(pcm16k);
        wsRef.current.send(JSON.stringify({ type: "audio", audio: base64 }));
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
          // Connect to a silent gain node so the worklet stays active across all browsers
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
    []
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

      // CRITICAL: Create and unlock AudioContexts synchronously inside the user's click
      // gesture BEFORE any await, otherwise browser autoplay policy suspends audio output.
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

      // Try to acquire microphone; if denied or missing, continue in text + voice-output mode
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

      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(
        `${protocol}//${window.location.host}/live?lang=${languageRef.current}`
      );
      wsRef.current = ws;

      let receivedReady = false;
      let receivedServerError = false;

      ws.onmessage = async (event) => {
        const msg = JSON.parse(event.data) as {
          type?: string;
          audio?: string;
          text?: string;
          message?: string;
          voice?: string;
        };

        if (msg.type === "ready") {
          receivedReady = true;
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
          playAudioChunk(msg.audio);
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
          receivedServerError = true;
          setErrorMessage(
            msg.message || "Voice session encountered an error."
          );
          setConnState("error");
          cleanupResources();
        } else if (msg.type === "closed") {
          setConnState("idle");
          cleanupResources();
        }
      };

      ws.onerror = () => {
        receivedServerError = true;
        setErrorMessage(
          "Unable to connect to the live voice server. Please retry."
        );
        setConnState("error");
        cleanupResources();
      };

      ws.onclose = (event) => {
        if (
          !receivedServerError &&
          !receivedReady &&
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
      playAudioChunk,
      setConnState,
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
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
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
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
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
        connect(trimmed);
      }
    },
    [connect]
  );

  const clearTranscript = useCallback(() => {
    setTranscript([]);
  }, []);

  return {
    connectionState,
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
