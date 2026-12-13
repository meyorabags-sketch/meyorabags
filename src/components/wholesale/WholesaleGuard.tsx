"use client";

import { ShieldAlert } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { formatCode } from "@/lib/wholesale";

/**
 * Deterrents for wholesale rate leaks. A website cannot truly stop screenshots, so this
 * layers friction and traceability: a buyer watermark on every screen, content hidden
 * when the window loses focus, a black screen on screenshot shortcuts, and no printing,
 * text selection or right-click while wholesale rates are showing.
 */
export function WholesaleGuard() {
  const { wholesaleSession, isWholesale, settings } = useStore();
  const active = isWholesale && settings.wholesale.screenshotProtection;

  const [blocked, setBlocked] = useState<null | "shortcut" | "focus">(null);

  useEffect(() => {
    const root = document.documentElement;
    if (active) root.classList.add("wholesale-protected");
    else root.classList.remove("wholesale-protected");
    return () => root.classList.remove("wholesale-protected");
  }, [active]);

  useEffect(() => {
    if (!active) {
      setBlocked(null);
      return;
    }

    let timer: number | undefined;
    const flash = (reason: "shortcut") => {
      setBlocked(reason);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setBlocked(null), 4000);
    };

    const onKey = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const printScreen = key === "printscreen" || e.code === "PrintScreen";
      const macShot = e.metaKey && e.shiftKey && ["3", "4", "5", "s"].includes(key);
      const winSnip = e.metaKey && e.shiftKey && key === "s";
      const printCombo = (e.ctrlKey || e.metaKey) && (key === "p" || key === "s");
      if (printScreen || macShot || winSnip) {
        flash("shortcut");
        // Best effort: replace whatever the screenshot put on the clipboard.
        navigator.clipboard?.writeText("Wholesale rates are protected.").catch(() => {});
      } else if (printCombo) {
        e.preventDefault();
        flash("shortcut");
      }
    };

    const hide = () => setBlocked("focus");
    const show = () => setBlocked((b) => (b === "focus" ? null : b));
    const onVisibility = () => (document.hidden ? hide() : show());
    const onContext = (e: MouseEvent) => e.preventDefault();

    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    window.addEventListener("blur", hide);
    window.addEventListener("focus", show);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("contextmenu", onContext);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      window.removeEventListener("blur", hide);
      window.removeEventListener("focus", show);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("contextmenu", onContext);
    };
  }, [active]);

  const stamp = useMemo(() => {
    if (!wholesaleSession) return "";
    return `${wholesaleSession.buyerName} · ${formatCode(wholesaleSession.code)}`;
  }, [wholesaleSession]);

  const watermark = useMemo(() => {
    if (!stamp) return "";
    const safe = stamp.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const svg =
      `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='190'>` +
      `<text x='20' y='110' transform='rotate(-24 150 95)' fill='#000' fill-opacity='0.085' ` +
      `font-family='Arial,sans-serif' font-size='15' font-weight='600'>${safe}</text></svg>`;
    return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
  }, [stamp]);

  if (!active) return null;

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[58] pointer-events-none no-print"
        style={{ backgroundImage: watermark, backgroundRepeat: "repeat" }}
      />
      {blocked && (
        <div
          role="alert"
          className="fixed inset-0 z-[90] bg-black text-white flex flex-col items-center justify-center text-center px-8"
        >
          <ShieldAlert className="w-10 h-10 mb-4" />
          <p className="text-lg font-semibold">
            {blocked === "shortcut"
              ? "Screenshots are not allowed here"
              : "Wholesale view is paused"}
          </p>
          <p className="mt-2 text-sm text-white/70 max-w-sm">
            {blocked === "shortcut"
              ? "Wholesale rates are for the buyer named on this session. Every screen is marked with your code."
              : "Content is hidden while this window is in the background. Return to this tab to continue."}
          </p>
        </div>
      )}
    </>
  );
}
