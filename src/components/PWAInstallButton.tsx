import { useState } from "react";
import { ChevronRight, Download, Smartphone } from "lucide-react";
import { usePWAInstall } from "../hooks/usePWAInstall";

interface PWAInstallButtonProps {
  variant?: "row" | "chip";
}

export function PWAInstallButton({ variant = "row" }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    if (variant === "chip") {
      return (
        <button
          type="button"
          onClick={() => void install()}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F7] border border-[#F5C2DC] px-3 py-1.5 text-xs font-bold text-[#C4005C] hover:bg-[#FCE7F3] transition-colors cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Install Jaanify</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => void install()}
        className="w-full px-4 py-4 flex items-center gap-3.5 text-left hover:bg-[#FFF9FC] transition-colors cursor-pointer"
      >
        <span className="h-11 w-11 rounded-xl bg-[#FFF0F7] text-[#E30076] flex items-center justify-center shrink-0">
          <Download className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-[14px] font-bold text-[#101828] leading-snug">Install App</h2>
            <span className="rounded-full px-2 py-0.5 text-[10px] font-extrabold bg-[#FFEAF4] text-[#C4005C]">
              App
            </span>
          </div>
          <p className="text-[12px] text-[#6A7282] mt-0.5 leading-snug">
            Add Jaanify to your home screen for full-screen access
          </p>
        </div>
        <ChevronRight className="h-4 w-4 text-[#E30076] shrink-0" aria-hidden="true" />
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        {variant === "chip" ? (
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F7] border border-[#F5C2DC] px-3 py-1.5 text-xs font-bold text-[#C4005C] hover:bg-[#FCE7F3] transition-colors cursor-pointer"
          >
            <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Install on iOS</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className="w-full px-4 py-4 flex items-center gap-3.5 text-left hover:bg-[#FFF9FC] transition-colors cursor-pointer"
          >
            <span className="h-11 w-11 rounded-xl bg-[#FFF0F7] text-[#E30076] flex items-center justify-center shrink-0">
              <Smartphone className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[14px] font-bold text-[#101828] leading-snug">
                Add to iPhone Home Screen
              </h2>
              <p className="text-[12px] text-[#6A7282] mt-0.5 leading-snug">
                Install Jaanify from Safari in two quick taps
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-[#E30076] shrink-0" aria-hidden="true" />
          </button>
        )}

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Install Jaanify on iPhone or iPad"
            className="fixed inset-0 z-50 bg-[#101828]/45 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-[24px] bg-white p-5 shadow-xl space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-base font-extrabold text-[#101828]">
                Install Jaanify on iPhone / iPad
              </h3>
              <ol className="space-y-1.5 text-xs text-[#4B5563] list-decimal list-inside leading-relaxed">
                <li>
                  Tap the <strong className="text-[#101828]">Share</strong> button in the Safari toolbar.
                </li>
                <li>
                  Scroll down and tap <strong className="text-[#101828]">Add to Home Screen</strong>.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[42px] rounded-xl jaanify-pink-btn text-white text-xs font-bold cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
