"use client";

import { Lock, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { formatCountdown } from "@/lib/wholesale";

/** Top announcement strip while a wholesale session is open. */
export function WholesaleStrip() {
  const { wholesaleSession, endWholesaleSession, settings } = useStore();
  const [left, setLeft] = useState(0);

  useEffect(() => {
    if (!wholesaleSession) return;
    const tick = () =>
      setLeft(new Date(wholesaleSession.expiresAt).getTime() - Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [wholesaleSession]);

  if (!wholesaleSession) return null;
  const low = left < 5 * 60_000;

  return (
    <div className="flex items-center justify-center gap-x-3 gap-y-0.5 flex-wrap w-full">
      <span className="inline-flex items-center gap-1.5 bg-[#F5C84C] text-black px-2 py-0.5 text-[10px] sm:text-[11px] font-bold tracking-[0.14em]">
        <Lock className="w-3 h-3" />
        WHOLESALE
      </span>
      <span className="hidden sm:inline text-[12px] normal-case tracking-normal font-normal opacity-90 truncate max-w-[240px]">
        {wholesaleSession.buyerName}
      </span>
      <span
        className={`tabular-nums text-[12px] normal-case tracking-normal font-semibold ${
          low ? "text-[#FF8A80]" : ""
        }`}
        aria-live="off"
      >
        {formatCountdown(left)} left
      </span>
      {settings.wholesale.screenshotProtection && (
        <span className="hidden md:inline-flex items-center gap-1 text-[11px] normal-case tracking-normal opacity-80">
          <ShieldCheck className="w-3 h-3" />
          Protected view
        </span>
      )}
      <button
        type="button"
        onClick={endWholesaleSession}
        className="underline underline-offset-2 text-[11px] normal-case tracking-normal font-medium hover:opacity-80"
      >
        End session
      </button>
    </div>
  );
}
