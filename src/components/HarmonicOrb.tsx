import { Mic, Square } from "lucide-react";
import type { LiveConnectionState } from "../hooks/useEdithLive";

interface HarmonicOrbProps {
  connectionState: LiveConnectionState;
  isMuted: boolean;
  isSpeaking: boolean;
  inputLevel: number;
  outputLevel: number;
  onToggleSession: () => void;
}

export function HarmonicOrb({
  connectionState,
  isMuted,
  isSpeaking,
  inputLevel,
  outputLevel,
  onToggleSession,
}: HarmonicOrbProps) {
  const isConnected = connectionState === "connected";
  const isConnecting = connectionState === "connecting";

  const activeAmplitude = isSpeaking
    ? outputLevel
    : isConnected && !isMuted
    ? inputLevel
    : 0;

  const ringOneScale = 1 + activeAmplitude * 0.14;
  const ringTwoScale = 1 + activeAmplitude * 0.24;
  const ringThreeScale = 1 + activeAmplitude * 0.34;

  return (
    <div className="relative flex flex-col items-center justify-center py-6 select-none">
      <div className="relative flex items-center justify-center w-56 h-56">
        {/* Concentric architectural blue-white rings */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-blue-200/15 transition-transform duration-150 ease-out"
          style={{
            transform: `scale(${ringThreeScale})`,
            opacity: isConnected ? 0.4 + activeAmplitude * 0.45 : 0.22,
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-5 rounded-full border border-blue-200/25 transition-transform duration-150 ease-out"
          style={{
            transform: `scale(${ringTwoScale})`,
            opacity: isConnected ? 0.55 + activeAmplitude * 0.4 : 0.32,
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-10 rounded-full border border-sky-200/35 transition-transform duration-150 ease-out"
          style={{
            transform: `scale(${ringOneScale})`,
            opacity: isConnected ? 0.75 + activeAmplitude * 0.25 : 0.45,
          }}
        />

        {/* Primary interactive core button */}
        <button
          type="button"
          onClick={onToggleSession}
          disabled={isConnecting}
          aria-label={
            isConnected
              ? "End voice conversation with E.D.I.T.H."
              : "Start voice conversation with E.D.I.T.H."
          }
          className={`relative z-10 flex flex-col items-center justify-center w-28 h-28 rounded-full border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#0B2242] ${
            isConnected
              ? "bg-white text-[#0B2242] border-white hover:bg-blue-50 cursor-pointer"
              : isConnecting
              ? "bg-[#143766] text-blue-100 border-blue-200/40 cursor-wait"
              : "bg-[#12335E] text-white border-blue-200/40 hover:bg-[#174074] hover:border-blue-100/70 cursor-pointer"
          }`}
        >
          {isConnected ? (
            <>
              <Square className="w-5 h-5 fill-current mb-1" />
              <span className="text-xs font-medium tracking-wide whitespace-nowrap">
                End
              </span>
            </>
          ) : isConnecting ? (
            <span className="text-xs font-medium tracking-wide whitespace-nowrap">
              Connecting…
            </span>
          ) : (
            <>
              <Mic className="w-6 h-6 mb-1 stroke-[1.75]" />
              <span className="text-xs font-medium tracking-wide whitespace-nowrap">
                Speak
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
