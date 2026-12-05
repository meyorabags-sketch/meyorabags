"use client";

import { Check } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { WhatsAppIcon } from "@/components/ui/Primitives";
import { sanitizeWhatsappUrl } from "@/lib/format";

export function FloatingUtilities() {
  const { settings, toastMessage } = useStore();
  const whatsappNumber = settings.whatsappNumbers[0] ?? "918650045778";

  return (
    <>
      {/* Live Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 no-print"
        >
          <div className="flex items-center gap-2.5 bg-olive text-ivory border border-champagne/45 px-5 py-3 rounded-[2px] shadow-xl text-xs sm:text-sm font-medium whitespace-nowrap">
            <Check className="w-4 h-4 text-champagne-soft shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* WhatsApp Direct Atelier Concierge */}
      <a
        href={sanitizeWhatsappUrl(
          whatsappNumber,
          "Hi Meyora Bags, I would like assistance choosing a handbag."
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Meyora Bags on WhatsApp"
        className="fixed bottom-5 right-5 lg:bottom-7 lg:right-7 z-40 group flex items-center gap-2.5 rounded-full bg-[#25D366] p-3.5 text-white shadow-lg transition-transform hover:scale-105 no-print"
      >
        <WhatsAppIcon className="w-6 h-6" />
        <span className="hidden lg:inline-block max-w-0 overflow-hidden whitespace-nowrap text-xs font-semibold uppercase tracking-[0.12em] transition-all duration-300 group-hover:max-w-[9rem] group-hover:pr-1">
          WhatsApp Us
        </span>
      </a>
    </>
  );
}
