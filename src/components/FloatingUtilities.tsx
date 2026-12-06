"use client";

import { ArrowUp, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { WhatsAppIcon } from "@/components/ui/Primitives";
import { sanitizeWhatsappUrl } from "@/lib/format";

export function FloatingUtilities() {
  const { settings, toastMessage } = useStore();
  const whatsappNumber = settings.whatsappNumbers[0] ?? "918650045778";
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Live Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[72px] lg:bottom-6 left-1/2 -translate-x-1/2 z-50 no-print"
        >
          <div className="flex items-center gap-2.5 bg-[#1A1A1A] text-white border border-white/15 px-5 py-3 shadow-xl text-xs sm:text-sm font-medium whitespace-nowrap">
            <Check className="w-4 h-4 text-white shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Bottom Right Utility Stack: Scroll-To-Top Circle + WhatsApp */}
      <div className="fixed bottom-[72px] right-4 lg:bottom-7 lg:right-7 z-40 flex flex-col items-end gap-2.5 no-print">
        {showTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Scroll to top"
            className="w-10 h-10 rounded-full bg-white text-[#1A1A1A] border border-[#EAEAEA] shadow-[0_2px_12px_rgba(0,0,0,0.12)] flex items-center justify-center hover:bg-[#1A1A1A] hover:text-white transition-colors"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        )}

        <a
          href={sanitizeWhatsappUrl(
            whatsappNumber,
            "Hi Meyora Bags, I would like assistance choosing a handbag."
          )}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Meyora Bags on WhatsApp"
          className="group flex items-center gap-2.5 rounded-full bg-[#25D366] p-3 sm:p-3.5 text-white shadow-lg transition-transform hover:scale-105"
        >
          <WhatsAppIcon className="w-6 h-6" />
          <span className="hidden lg:inline-block max-w-0 overflow-hidden whitespace-nowrap text-xs font-semibold uppercase tracking-[0.12em] transition-all duration-300 group-hover:max-w-[9rem] group-hover:pr-1">
            WhatsApp Us
          </span>
        </a>
      </div>
    </>
  );
}
