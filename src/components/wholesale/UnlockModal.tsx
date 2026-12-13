"use client";

import { KeyRound, Lock, Phone, ShieldCheck, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { WhatsAppIcon } from "@/components/ui/Primitives";
import { formatInr } from "@/lib/format";
import {
  DEMO_MODE,
  formatCode,
  normalizeCode,
  waLink,
} from "@/lib/wholesale";

export function UnlockModal() {
  const {
    isUnlockOpen,
    setIsUnlockOpen,
    redeemAccessCode,
    generateAccessCode,
    settings,
  } = useStore();
  const cfg = settings.wholesale;

  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isUnlockOpen) return;
    setValue("");
    setError(null);
    const t = window.setTimeout(() => inputRef.current?.focus(), 80);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsUnlockOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [isUnlockOpen, setIsUnlockOpen]);

  if (!isUnlockOpen) return null;

  const submit = (code: string) => {
    const res = redeemAccessCode(code);
    if (!res.ok) setError(res.error ?? "Could not unlock wholesale.");
  };

  const handleDemoCode = () => {
    const rec = generateAccessCode({ buyerName: "Demo Buyer (Sharma Traders)" });
    setValue(rec.code);
    setError(null);
  };

  const enquiry = waLink(
    cfg.enquiryWhatsapp,
    "Hi Meyora Bags, I'm a shop owner and would like a wholesale access code."
  );

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Wholesale access"
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={() => setIsUnlockOpen(false)}
      />
      <div className="relative w-full sm:max-w-md bg-white border border-[#E5E5E5] shadow-2xl max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={() => setIsUnlockOpen(false)}
          aria-label="Close"
          className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center text-[#666666] hover:text-black"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="px-6 pt-8 pb-6">
          <div className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-[#1A1A1A]">Wholesale access</h2>
          <p className="mt-1.5 text-sm text-[#555555] leading-relaxed">
            Enter the one-time code we shared with you to see wholesale rates and pack
            prices across the catalogue.
          </p>

          <form
            className="mt-5"
            onSubmit={(e) => {
              e.preventDefault();
              submit(value);
            }}
          >
            <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#666666] mb-1.5">
              Access code
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                ref={inputRef}
                value={formatCode(normalizeCode(value).slice(0, 6))}
                onChange={(e) => {
                  setValue(normalizeCode(e.target.value).slice(0, 6));
                  setError(null);
                }}
                inputMode="text"
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                placeholder="ABC-123"
                aria-invalid={Boolean(error)}
                className={`w-full h-14 pl-10 pr-3 border text-xl font-semibold tracking-[0.35em] uppercase text-[#1A1A1A] placeholder:text-[#CCCCCC] placeholder:tracking-[0.35em] focus:outline-none ${
                  error ? "border-[#B3261E]" : "border-[#CCCCCC] focus:border-black"
                }`}
              />
            </div>
            {error && (
              <p role="alert" className="mt-2 text-xs text-[#B3261E]">
                {error}
              </p>
            )}
            <button
              type="submit"
              className="mt-4 w-full h-12 bg-black hover:bg-[#222222] text-white text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
            >
              Unlock wholesale rates
            </button>
          </form>

          <ul className="mt-5 space-y-2 text-xs text-[#555555]">
            <li className="flex gap-2">
              <ShieldCheck className="w-4 h-4 text-black shrink-0" />
              <span>
                Each code works once and expires {cfg.codeValidityMinutes} minutes after it
                is issued.
              </span>
            </li>
            <li className="flex gap-2">
              <ShieldCheck className="w-4 h-4 text-black shrink-0" />
              <span>
                Wholesale orders start at {formatInr(cfg.minOrderValue)}. Some designs are
                sold in packs.
              </span>
            </li>
          </ul>

          <div className="mt-5 pt-5 border-t border-[#EAEAEA]">
            <p className="text-xs font-semibold text-[#1A1A1A] mb-2.5">
              Don&apos;t have a code? Ask us for one.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={enquiry}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 border border-[#CCCCCC] hover:border-black text-xs font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                WhatsApp
              </a>
              <a
                href={`tel:${cfg.enquiryPhone.replace(/[^\d+]/g, "")}`}
                className="h-10 border border-[#CCCCCC] hover:border-black text-xs font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <Phone className="w-4 h-4" />
                Call us
              </a>
            </div>
          </div>

          {DEMO_MODE && (
            <div className="mt-5 border border-dashed border-[#B8860B] bg-[#FFF9E6] p-3 text-xs text-[#6B5200]">
              <p className="font-semibold">Demo helper (not part of the live site)</p>
              <p className="mt-0.5">
                In the real site the owner sends the code from the admin panel. Here you can
                issue one yourself.
              </p>
              <button
                type="button"
                onClick={handleDemoCode}
                className="mt-2 px-3 py-1.5 bg-[#6B5200] text-white text-[11px] font-semibold uppercase tracking-[0.12em]"
              >
                Issue me a code
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
