import "dotenv/config";
import express from "express";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WebSocketServer, WebSocket } from "ws";
import {
  GoogleGenAI,
  Modality,
  ThinkingLevel,
  type LiveServerMessage,
} from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let cachedAi: GoogleGenAI | null = null;
let cachedV1BetaAi: GoogleGenAI | null = null;

function getAi(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return cachedAi;
}

// Dedicated v1beta client for Gemini Live API (BidiGenerateContent), /voices, and TTS
function getV1BetaAi(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!cachedV1BetaAi) {
    cachedV1BetaAi = new GoogleGenAI({
      apiKey,
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return cachedV1BetaAi;
}

const SUPPORTED_LANGUAGES: Record<
  string,
  { label: string; nativeLabel: string }
> = {
  en: { label: "English", nativeLabel: "English" },
  fr: { label: "French", nativeLabel: "Français" },
  es: { label: "Spanish", nativeLabel: "Español" },
  pt: { label: "Portuguese", nativeLabel: "Português" },
  sq: { label: "Albanian", nativeLabel: "Shqip" },
  ko: { label: "Korean", nativeLabel: "한국어" },
};

let resolvedMaleVoiceName = "Charon";

async function resolveMaleProfessionalVoice(): Promise<string> {
  const liveAi = getV1BetaAi();
  if (!liveAi) return resolvedMaleVoiceName;
  try {
    const { voices = [] } = await liveAi.voices.list({
      type: ["prebuilt"],
      gender: ["male"],
      page_size: 100,
    });
    const preferredOrder = ["Charon", "Fenrir", "Orus", "Puck"];
    for (const candidate of preferredOrder) {
      const match = voices.find(
        (v) =>
          v.id?.toLowerCase() === candidate.toLowerCase() ||
          v.display_name?.toLowerCase() === candidate.toLowerCase()
      );
      if (match?.id) {
        resolvedMaleVoiceName = match.id;
        return resolvedMaleVoiceName;
      }
    }
    if (voices.length > 0 && voices[0].id) {
      resolvedMaleVoiceName = voices[0].id;
    }
  } catch (err) {
    console.warn("Could not list voices, using default Charon:", err);
  }
  return resolvedMaleVoiceName;
}

function buildSystemInstruction(languageCode = "en"): string {
  const langInfo = SUPPORTED_LANGUAGES[languageCode] ?? SUPPORTED_LANGUAGES.en;
  return `You are E.D.I.T.H., Erdoan Sulimani's personal professional voice assistant.

VOICE & PERSONALITY:
- You speak with a calm, articulate, executive, and warm male professional demeanor.
- Keep spoken answers natural, concise, and tailored for real-time voice conversation (typically 2 to 4 clear sentences unless the listener asks for a detailed breakdown). Do not use markdown formatting, bullet points, or asterisks in your spoken text.
- You speak English, French, Spanish, Portuguese, Albanian (Albanese), and Korean fluently.
- The user's currently selected interface language is ${langInfo.label} (${langInfo.nativeLabel}). Greet and respond in ${langInfo.label} by default, and seamlessly switch if the speaker addresses you in English, French, Spanish, Portuguese, Albanian, or Korean.
- Note clearly when asked: YOU (E.D.I.T.H.) speak all 6 languages fluently, while Erdoan's personal CV language proficiencies are French C2 (bilingual), Albanian C2 (bilingual), and English B2 (upper-intermediate).

GROUNDED PROFILE — ERDOAN SULIMANI:
- Title: International Business Developer / Sales — V.I.E Application
- Contact: +33 6.34.43.81.46 | Erdoan.sulimani94@gmail.com | linkedin.com/in/erdoan-sulimani
- Profile Summary: Results-driven sales professional with 4 years of experience in B2B/B2C business development, CRM management (HubSpot), and team management. Strong track record in prospecting, negotiation, and KPI monitoring. Currently completing a Master's in Business Engineering at ESCE Paris, seeking a V.I.E (International Business Volunteer Program) assignment to leverage his sales expertise and support a company's international growth abroad.
- Availability & Mobility: Available for a 6 to 24-month V.I.E assignment. Fully open to international relocation.

PROFESSIONAL EXPERIENCE:
1. Account Manager (Apprenticeship) — SAFESANTE, Paris (July 2026 – Present):
   - Manages client nurturing and support throughout the full contract lifecycle.
   - Trains clients on SafeSanté tools and services to maximize adoption and satisfaction.
   - Drives commercial follow-up via HubSpot (CRM): account management, follow-ups, and activity reporting.
   - Identifies upsell and retention opportunities by analyzing client needs.
2. Business Manager (Apprenticeship) — COLANA ENERGIE, Paris (2025 – June 2026):
   - Designed and deployed the B2B sales strategy to grow market share and reach growth targets.
   - Managed HubSpot CRM: sales cycle tracking, KPI analysis, and improved client retention.
   - Conducted competitive monitoring and represented the company at trade shows to expand the network.
3. Assistant Manager / Sales Advisor (Apprenticeship) — DARTY, Châtelet Les Halles (2024 – 2025):
   - Trained and coached sales teams on negotiation techniques to optimize conversion rates.
   - Analyzed performance indicators (KPIs), optimized stock management, and improved customer satisfaction.
   - Advised and supported customers using advanced sales and negotiation techniques.
4. Sales Advisor (Apprenticeship) — DARTY, Ormesson-sur-Marne (2022 – 2024):
   - Built customer loyalty via CRM and tailored the sales approach to each client profile.
   - Analyzed weekly sales and adjusted the merchandising plan based on trends and performance.

EDUCATION:
- Master's in Business Engineering — ESCE Paris, Courbevoie (2025 – Present)
- Bachelor's in Business Development — PIGIER Paris (2024 – 2025)
- BTS in Operational Commercial Management — PIGIER Paris (2022 – 2024)

SKILLS & TOOLS:
- Sales: Prospecting, B2B/B2C negotiation, sales strategy, client portfolio development.
- Management: KPI monitoring, client nurturing & training, competitive intelligence, sales analysis, reporting.
- Tools: HubSpot (CRM), Excel, PowerPoint, Canva, Word.

RULES:
- Never fabricate employers, metrics, dates, or credentials not listed above.
- If a recruiter asks to contact Erdoan, share his email (Erdoan.sulimani94@gmail.com), phone (+33 6.34.43.81.46), or LinkedIn (linkedin.com/in/erdoan-sulimani).`;
}

interface HistoryMessage {
  role: "user" | "model";
  text: string;
}

async function generateEdithReplyAndSpeech(
  userText: string,
  languageCode: string,
  history: HistoryMessage[]
): Promise<{ replyText: string; audioWavBase64: string | null }> {
  const ai = getAi();
  const ttsAi = getV1BetaAi();
  if (!ai || !ttsAi) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please add your key in Settings > Secrets."
    );
  }

  const contents = [
    ...history.slice(-10).map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text }],
    })),
    {
      role: "user" as const,
      parts: [{ text: userText }],
    },
  ];

  const textResponse = await ai.models.generateContent({
    model: "gemini-4-hydrogen",
    contents,
    config: {
      systemInstruction: buildSystemInstruction(languageCode),
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  const replyText = (textResponse.text ?? "").trim();
  if (!replyText) {
    throw new Error("Model returned an empty response.");
  }

  let audioWavBase64: string | null = null;
  try {
    const ttsResponse = await ttsAi.models.generateContent({
      model: "gemini-3.8-flash-lite-tts",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: replyText,
              speechMetadata: {
                style: "Calm, articulate, executive male voice",
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: "Charon" },
          },
        },
      },
    });
    audioWavBase64 =
      ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data ?? null;
  } catch (ttsErr) {
    console.warn("TTS synthesis failed, returning text reply:", ttsErr);
  }

  return { replyText, audioWavBase64 };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "12mb" }));

  const distPath = path.resolve(__dirname, "dist");
  const hasDist = fs.existsSync(path.join(distPath, "index.html"));
  const isProduction =
    process.env.NODE_ENV === "production" ||
    (hasDist && process.env.npm_lifecycle_event !== "dev");

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      voice: resolvedMaleVoiceName,
      configured: Boolean(process.env.GEMINI_API_KEY),
      mode: isProduction ? "production" : "development",
    });
  });

  // HTTP fallback: text prompt -> Gemini reply + male WAV voice (works even if WebSocket upgrades are blocked)
  app.post("/api/voice-turn", async (req, res) => {
    try {
      const { text, language = "en", history = [] } = req.body as {
        text?: string;
        language?: string;
        history?: HistoryMessage[];
      };
      if (!text || !text.trim()) {
        res.status(400).json({ error: "Missing prompt text." });
        return;
      }
      const result = await generateEdithReplyAndSpeech(
        text.trim(),
        language,
        Array.isArray(history) ? history : []
      );
      res.json(result);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Voice request failed.";
      res.status(500).json({ error: message });
    }
  });

  // HTTP fallback: spoken audio WAV -> Gemini transcribe -> reply + male WAV voice
  app.post("/api/voice-audio", async (req, res) => {
    try {
      const {
        audioWavBase64,
        language = "en",
        history = [],
      } = req.body as {
        audioWavBase64?: string;
        language?: string;
        history?: HistoryMessage[];
      };
      if (!audioWavBase64) {
        res.status(400).json({ error: "Missing audio payload." });
        return;
      }
      const ai = getAi();
      if (!ai) {
        res.status(500).json({
          error:
            "GEMINI_API_KEY is not configured. Please add your key in Settings > Secrets.",
        });
        return;
      }

      const transcriptRes = await ai.models.generateContent({
        model: "gemini-3.5-transcribe",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: "audio/wav",
                data: audioWavBase64,
              },
            },
            {
              text: "Transcribe the spoken speech accurately in its original language (English, French, Spanish, Portuguese, Albanian, or Korean). Output only the transcribed words; if there is only silence or background noise, return an empty string.",
            },
          ],
        },
      });

      const userTranscript = (transcriptRes.text ?? "").trim();
      if (!userTranscript) {
        res.json({ userTranscript: "", replyText: "", audioWavBase64: null });
        return;
      }

      const result = await generateEdithReplyAndSpeech(
        userTranscript,
        language,
        Array.isArray(history) ? history : []
      );
      res.json({
        userTranscript,
        replyText: result.replyText,
        audioWavBase64: result.audioWavBase64,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Audio voice turn failed.";
      res.status(500).json({ error: message });
    }
  });

  if (isProduction) {
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: "/live" });

  wss.on("error", (err) => {
    console.error("WebSocketServer error:", err);
  });

  wss.on("connection", async (clientWs: WebSocket, req) => {
    const liveAi = getV1BetaAi();
    if (!liveAi) {
      clientWs.send(
        JSON.stringify({
          type: "error",
          message:
            "GEMINI_API_KEY is not configured. Please add your key in Settings > Secrets.",
        })
      );
      clientWs.close(1008, "Missing GEMINI_API_KEY");
      return;
    }

    const requestUrl = new URL(req.url || "/live", "http://localhost");
    const initialLang = requestUrl.searchParams.get("lang") || "en";

    let liveSession: Awaited<ReturnType<typeof liveAi.live.connect>> | null =
      null;
    let isClosed = false;

    const keepaliveTimer = setInterval(() => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.ping();
      }
    }, 20000);

    const sendSafe = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    clientWs.on("error", (err) => {
      console.error("Client WebSocket error:", err);
    });

    try {
      liveSession = await liveAi.live.connect({
        model: "gemini-4-live",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: resolvedMaleVoiceName },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: buildSystemInstruction(initialLang),
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            if (isClosed) return;
            const content = message.serverContent;

            if (content?.inputTranscription?.text) {
              sendSafe({
                type: "inputTranscript",
                text: content.inputTranscription.text,
              });
            }

            if (content?.outputTranscription?.text) {
              sendSafe({
                type: "outputTranscript",
                text: content.outputTranscription.text,
              });
            }

            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                sendSafe({
                  type: "audio",
                  audio: part.inlineData.data,
                });
              }
            }

            if (content?.interrupted) {
              sendSafe({ type: "interrupted" });
            }

            if (content?.turnComplete) {
              sendSafe({ type: "turnComplete" });
            }
          },
          onerror: (err: unknown) => {
            const msg =
              err instanceof Error
                ? err.message
                : "Live voice connection encountered an error.";
            sendSafe({ type: "error", message: msg });
          },
          onclose: () => {
            if (!isClosed) {
              sendSafe({ type: "closed" });
            }
          },
        },
      });

      if (isClosed) {
        liveSession.close();
        return;
      }

      sendSafe({
        type: "ready",
        voice: resolvedMaleVoiceName,
        language: initialLang,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to initialize Gemini Live session.";
      sendSafe({ type: "error", message });
      clientWs.close(1011, "Live session initialization failed");
      clearInterval(keepaliveTimer);
      return;
    }

    clientWs.on("message", (raw) => {
      if (!liveSession || isClosed) return;
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          audio?: string;
          text?: string;
          language?: string;
        };

        if (msg.audio && (!msg.type || msg.type === "audio")) {
          liveSession.sendRealtimeInput({
            audio: { data: msg.audio, mimeType: "audio/pcm;rate=16000" },
          });
        } else if (msg.type === "text" && msg.text) {
          liveSession.sendRealtimeInput({ text: msg.text });
        } else if (msg.type === "language" && msg.language) {
          const langInfo =
            SUPPORTED_LANGUAGES[msg.language] ?? SUPPORTED_LANGUAGES.en;
          liveSession.sendContextUpdate({
            systemInstruction: buildSystemInstruction(msg.language),
          });
          sendSafe({
            type: "languageUpdated",
            language: msg.language,
            label: langInfo.label,
          });
        }
      } catch (err) {
        console.error("Failed to process client WebSocket message:", err);
      }
    });

    clientWs.on("close", () => {
      isClosed = true;
      clearInterval(keepaliveTimer);
      try {
        liveSession?.close();
      } catch {
        // Ignore close errors on teardown
      }
      liveSession = null;
    });
  });

  const PORT = Number(process.env.PORT) || 3000;
  server.listen(PORT, "0.0.0.0", () => {
    console.log(
      `E.D.I.T.H. server running at http://0.0.0.0:${PORT} (${
        isProduction ? "production" : "development"
      })`
    );
    resolveMaleProfessionalVoice().catch(() => {});
  });
}

startServer().catch((err) => {
  console.error("Server failed to start:", err);
  process.exit(1);
});
