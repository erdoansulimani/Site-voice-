import { useEffect } from "react";
import { Download, ExternalLink, X } from "lucide-react";

interface CvPreviewModalProps {
  isOpen: boolean;
  cvUrl: string;
  onClose: () => void;
}

export function CvPreviewModal({
  isOpen,
  cvUrl,
  onClose,
}: CvPreviewModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#061529]/85 p-4 md:p-8 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col w-full max-w-4xl h-[86vh] rounded-2xl bg-[#0F2C52] border border-blue-200/20 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-blue-200/15">
          <div>
            <h2
              id="cv-modal-title"
              className="text-base font-medium text-white"
            >
              Erdoan Sulimani — Curriculum Vitae
            </h2>
            <p className="text-xs text-blue-200/75 mt-0.5">
              International Business Developer · V.I.E Application
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={cvUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-100 border border-blue-200/25 rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open PDF
            </a>
            <a
              href={cvUrl}
              download="CV_Sulimani_Erdoan_VIE_EN.pdf"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B2242] bg-white rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-blue-100 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-[#081A33]">
          <iframe
            src={cvUrl}
            title="Erdoan Sulimani Curriculum Vitae PDF"
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
