import { FormEvent, useEffect, useRef, useState } from "react";
import {
  FileText,
  Mic,
  MicOff,
  Send,
  Volume2,
  Trash2,
} from "lucide-react";
import { ERDOAN_PROFILE, VOICE_LANGUAGES } from "./data/erdoanProfile";
import { useEdithLive } from "./hooks/useEdithLive";
import { HarmonicOrb } from "./components/HarmonicOrb";
import { CvPreviewModal } from "./components/CvPreviewModal";

export default function App() {
  const {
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
  } = useEdithLive("en");

  const [textInput, setTextInput] = useState("");
  const [isCvOpen, setIsCvOpen] = useState(false);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  const selectedLanguage =
    VOICE_LANGUAGES.find((item) => item.code === language) ??
    VOICE_LANGUAGES[0];

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcript]);

  const handleToggleSession = () => {
    if (connectionState === "connected") {
      disconnect();
    } else if (connectionState !== "connecting") {
      connect(selectedLanguage.greetingPrompt);
    }
  };

  const handleTextSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    sendTextPrompt(textInput);
    setTextInput("");
  };

  const sessionStateLabel =
    connectionState === "connecting"
      ? "Connecting to E.D.I.T.H."
      : connectionState === "connected"
      ? isSpeaking
        ? `Speaking (${selectedLanguage.label})`
        : !hasMicrophone
        ? `Ready for prompts (${selectedLanguage.label})`
        : isMuted
        ? "Microphone muted"
        : `Listening in ${selectedLanguage.label}`
      : connectionState === "error"
      ? "Connection interrupted"
      : `Ready · ${activeVoice} male voice`;

  return (
    <div className="min-h-screen flex flex-col bg-[#0B2242] text-slate-50">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="w-full border-b border-blue-200/15 bg-[#0B2242]/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#voice"
            className="text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            E.D.I.T.H.
          </a>

          {/* Zone 2: 4–5 concise single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-normal text-blue-100/80"
          >
            <a
              href="#voice"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Assistant
            </a>
            <a
              href="#profile"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Profile
            </a>
            <a
              href="#experience"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Experience
            </a>
            <a
              href="#education"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Education
            </a>
            <button
              type="button"
              onClick={() => setIsCvOpen(true)}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Resume
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleToggleSession}
              disabled={connectionState === "connecting"}
              className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/75 ${
                connectionState === "connected"
                  ? "bg-blue-100/15 text-white border border-blue-200/30 hover:bg-blue-100/25"
                  : "bg-white text-[#0B2242] hover:bg-blue-50"
              }`}
            >
              {connectionState === "connected"
                ? "End Session"
                : connectionState === "connecting"
                ? "Connecting…"
                : "Start Conversation"}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero & Real-Time Voice Workspace */}
        <section
          id="voice"
          className="max-w-6xl mx-auto px-6 pt-12 pb-16 md:pt-16 md:pb-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Column: Simple, Elegant Typographic Intro & Language Selection */}
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <p className="text-xs text-blue-200/80 tracking-wide mb-5">
                  <span>Erdoan Sulimani</span>
                  <span aria-hidden="true" className="mx-2">
                    ·
                  </span>
                  <span>International Business Developer</span>
                  <span aria-hidden="true" className="mx-2">
                    ·
                  </span>
                  <span>V.I.E Candidate</span>
                </p>

                <h1
                  className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-white leading-[1.08] mb-5"
                  style={{ textWrap: "balance" }}
                >
                  Meet E.D.I.T.H., Erdoan’s multilingual voice assistant.
                </h1>

                <p className="text-base text-blue-100/85 leading-relaxed max-w-xl mb-8">
                  Speak naturally in six languages with a calm, professional
                  male voice. Ask about Erdoan’s B2B business development
                  experience, HubSpot CRM expertise, or international V.I.E
                  availability.
                </p>

                {/* Language Selector (Interactive segmented buttons) */}
                <div className="mb-8">
                  <p className="text-xs text-blue-200/75 mb-3">
                    Select conversation language
                  </p>
                  <div
                    role="group"
                    aria-label="Conversation language"
                    className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#0F2C52] border border-blue-200/15"
                  >
                    {VOICE_LANGUAGES.map((lang) => {
                      const active = lang.code === language;
                      return (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => changeLanguage(lang.code)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? "bg-white text-[#0B2242]"
                              : "text-blue-100/80 hover:text-white hover:bg-white/5"
                          }`}
                        >
                          {lang.nativeLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Action Controls & Suggested Voice Prompts */}
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleToggleSession}
                    disabled={connectionState === "connecting"}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-white text-[#0B2242] hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                    {connectionState === "connected"
                      ? "End Voice Session"
                      : connectionState === "connecting"
                      ? "Connecting…"
                      : "Speak with E.D.I.T.H."}
                  </button>

                  {connectionState === "connected" && hasMicrophone && (
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-blue-200/25 text-blue-50 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isMuted ? (
                        <>
                          <MicOff className="w-4 h-4" />
                          Unmute
                        </>
                      ) : (
                        <>
                          <Mic className="w-4 h-4" />
                          Mute
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsCvOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-blue-200/25 text-blue-100 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    View Original CV
                  </button>
                </div>

                {/* Quick prompts in the selected language */}
                <div className="pt-2 border-t border-blue-200/10">
                  <p className="text-xs text-blue-200/70 mb-2.5">
                    Try asking in {selectedLanguage.label}
                  </p>
                  <div className="flex flex-col items-start gap-1.5">
                    {selectedLanguage.samplePrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendTextPrompt(prompt)}
                        className="text-left text-sm text-blue-100/85 hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                      >
                        “{prompt}”
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Minimalistic Voice Stage & Live Transcript */}
            <div className="lg:col-span-6 flex flex-col rounded-2xl bg-[#0F2C52] border border-blue-200/15 p-6 justify-between min-h-[460px]">
              {/* Top status bar */}
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-blue-200/10">
                <div className="flex items-center gap-2.5 text-xs text-blue-100/90">
                  <Volume2 className="w-4 h-4 text-blue-200/80 shrink-0" />
                  <span>{sessionStateLabel}</span>
                </div>
                {transcript.length > 0 && (
                  <button
                    type="button"
                    onClick={clearTranscript}
                    aria-label="Clear transcript"
                    className="inline-flex items-center gap-1 text-xs text-blue-200/70 hover:text-white transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear
                  </button>
                )}
              </div>

              {/* Harmonic Orb */}
              <HarmonicOrb
                connectionState={connectionState}
                isMuted={isMuted}
                isSpeaking={isSpeaking}
                inputLevel={inputLevel}
                outputLevel={outputLevel}
                onToggleSession={handleToggleSession}
              />

              {/* Notice when microphone is unavailable */}
              {micNotice && !errorMessage && (
                <div className="mb-4 px-4 py-2.5 rounded-xl bg-blue-950/50 border border-blue-200/20 text-xs text-blue-100/85 leading-relaxed">
                  {micNotice}
                </div>
              )}

              {/* Error banner when key/mic/network fails */}
              {errorMessage && (
                <div
                  role="alert"
                  className="mb-4 px-4 py-3 rounded-xl bg-red-950/50 border border-red-300/30 text-xs text-red-100 leading-relaxed"
                >
                  {errorMessage}
                </div>
              )}

              {/* Concise live transcript */}
              <div className="flex-1 flex flex-col justify-end min-h-[140px]">
                <div className="max-h-44 overflow-y-auto space-y-3 pr-1 mb-4">
                  {transcript.length === 0 ? (
                    <p className="text-sm text-blue-200/65 text-center py-4">
                      Press Speak or type a question below to start a live
                      conversation with E.D.I.T.H.
                    </p>
                  ) : (
                    transcript.map((entry) => (
                      <div key={entry.id} className="text-sm leading-relaxed">
                        <div className="flex items-center gap-2 text-xs text-blue-200/65 mb-0.5">
                          <span className="font-medium text-blue-100">
                            {entry.speaker === "edith" ? "E.D.I.T.H." : "You"}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{entry.timestamp}</span>
                        </div>
                        <p className="text-blue-50/95">{entry.text}</p>
                      </div>
                    ))
                  )}
                  <div ref={transcriptEndRef} />
                </div>

                {/* Text message input into Live session */}
                <form
                  onSubmit={handleTextSubmit}
                  className="flex items-center gap-2 pt-3 border-t border-blue-200/10"
                >
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder={`Ask E.D.I.T.H. in ${selectedLanguage.label}…`}
                    aria-label="Send a text question to E.D.I.T.H."
                    className="flex-1 bg-[#0B2242] border border-blue-200/20 rounded-lg px-3.5 py-2 text-sm text-white placeholder:text-blue-200/50 focus:outline-none focus:border-blue-200/60"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white text-[#0B2242] hover:bg-blue-50 transition-colors shrink-0 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Full-width 4-column metric strip below Hero */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-14 pt-8 border-t border-blue-200/15">
            {ERDOAN_PROFILE.metrics.map((metric) => (
              <div key={metric.label}>
                <p className="font-serif text-2xl sm:text-3xl text-white tabular-nums">
                  {metric.value}
                </p>
                <p className="text-xs text-blue-200/75 mt-1">{metric.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Profile & V.I.E Availability */}
        <section
          id="profile"
          className="max-w-6xl mx-auto px-6 py-16 border-t border-blue-200/15"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
            <div className="md:col-span-4">
              <h2 className="font-serif text-3xl font-normal text-white">
                Executive Profile
              </h2>
              <p className="text-xs text-blue-200/75 mt-2">
                V.I.E International Assignment
              </p>
            </div>
            <div className="md:col-span-8 space-y-6">
              <p className="text-base text-blue-100/90 leading-relaxed">
                {ERDOAN_PROFILE.summary}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-blue-200/10">
                <div>
                  <p className="text-xs text-blue-200/70 mb-1">
                    Availability & Mobility
                  </p>
                  <p className="text-sm text-white leading-relaxed">
                    {ERDOAN_PROFILE.availability}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-blue-200/70 mb-1">Direct Contact</p>
                  <div className="text-sm text-white space-y-1">
                    <p className="tabular-nums">{ERDOAN_PROFILE.phone}</p>
                    <p>
                      <a
                        href={`mailto:${ERDOAN_PROFILE.email}`}
                        className="hover:underline underline-offset-4 text-blue-100"
                      >
                        {ERDOAN_PROFILE.email}
                      </a>
                    </p>
                    <p>
                      <a
                        href={ERDOAN_PROFILE.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:underline underline-offset-4 text-blue-100"
                      >
                        {ERDOAN_PROFILE.linkedinDisplay}
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Experience Section */}
        <section
          id="experience"
          className="max-w-6xl mx-auto px-6 py-16 border-t border-blue-200/15"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
            <div className="md:col-span-4">
              <h2 className="font-serif text-3xl font-normal text-white">
                Professional Experience
              </h2>
              <p className="text-xs text-blue-200/75 mt-2">
                B2B & B2C Commercial Track Record
              </p>
            </div>

            <div className="md:col-span-8 divide-y divide-blue-200/15">
              {ERDOAN_PROFILE.experience.map((job, index) => (
                <article
                  key={`${job.company}-${job.period}`}
                  className={index === 0 ? "pb-8" : "py-8"}
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-2">
                    <h3 className="text-lg font-medium text-white">
                      {job.role}
                    </h3>
                    <span className="text-xs text-blue-200/75 tabular-nums whitespace-nowrap">
                      {job.period}
                    </span>
                  </div>
                  <p className="text-xs text-blue-200/80 mb-4">
                    <span>{job.company}</span>
                    <span aria-hidden="true" className="mx-2">
                      ·
                    </span>
                    <span>{job.location}</span>
                  </p>
                  <ul className="space-y-2 text-sm text-blue-100/85 leading-relaxed">
                    {job.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="text-blue-200/50 mt-0.5"
                        >
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Education & Capabilities Section */}
        <section
          id="education"
          className="max-w-6xl mx-auto px-6 py-16 border-t border-blue-200/15"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
            <div className="md:col-span-6">
              <h2 className="font-serif text-3xl font-normal text-white mb-8">
                Education
              </h2>
              <div className="divide-y divide-blue-200/15">
                {ERDOAN_PROFILE.education.map((edu, index) => (
                  <div
                    key={edu.degree}
                    className={index === 0 ? "pb-6" : "py-6"}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-base font-medium text-white">
                        {edu.degree}
                      </h3>
                      <span className="text-xs text-blue-200/75 tabular-nums whitespace-nowrap">
                        {edu.period}
                      </span>
                    </div>
                    <p className="text-sm text-blue-100/80 mt-1">
                      {edu.institution}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="md:col-span-6">
              <h2 className="font-serif text-3xl font-normal text-white mb-8">
                Capabilities & Languages
              </h2>
              <div className="divide-y divide-blue-200/15">
                {ERDOAN_PROFILE.skills.map((skill, index) => (
                  <div
                    key={skill.category}
                    className={index === 0 ? "pb-5" : "py-5"}
                  >
                    <h3 className="text-xs text-blue-200/75 mb-1.5">
                      {skill.category}
                    </h3>
                    <p className="text-sm text-white leading-relaxed">
                      {skill.items}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-blue-200/15 mt-8">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-blue-200/75">
          <p>Erdoan Sulimani · E.D.I.T.H. Voice Assistant</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setIsCvOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Original CV (PDF)
            </button>
            <a
              href={`mailto:${ERDOAN_PROFILE.email}`}
              className="hover:text-white transition-colors"
            >
              Email
            </a>
            <a
              href={ERDOAN_PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-white transition-colors"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </footer>

      <CvPreviewModal
        isOpen={isCvOpen}
        cvUrl={ERDOAN_PROFILE.cvUrl}
        onClose={() => setIsCvOpen(false)}
      />
    </div>
  );
}
