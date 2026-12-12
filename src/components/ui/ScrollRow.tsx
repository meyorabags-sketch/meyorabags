"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

/**
 * Horizontal row that publishes each direct child's position as CSS variables
 * while the row is scrolled, so cards can react to it purely in CSS:
 *
 *   --item-offset  -1 (left edge) … 0 (centre) … 1 (right edge)
 *   --item-abs     0 (centre) … 1 (edge)
 *
 * `fx="rotate"` tilts the `.fx-tilt` layer inside each child (mobile only).
 * `fx="zoom"`   zooms the `.fx-zoom` layer inside each child (all screens).
 *
 * When the row does not actually scroll (desktop grid layouts) the variables are
 * removed and the CSS fallbacks apply.
 */
export function ScrollRow({
  fx,
  className = "",
  children,
}: {
  fx: "rotate" | "zoom";
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const row = ref.current;
    if (!row) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const update = () => {
      frame = 0;
      const items = Array.from(row.children) as HTMLElement[];
      const scrollable = row.scrollWidth > row.clientWidth + 1;

      if (!scrollable || reduceMotion.matches) {
        for (const el of items) {
          el.style.removeProperty("--item-offset");
          el.style.removeProperty("--item-abs");
        }
        return;
      }

      const rowRect = row.getBoundingClientRect();
      const half = rowRect.width / 2;
      const centre = rowRect.left + half;

      const values = items.map((el) => {
        const r = el.getBoundingClientRect();
        const raw = (r.left + r.width / 2 - centre) / half;
        return Math.max(-1, Math.min(1, raw));
      });
      values.forEach((offset, i) => {
        items[i].style.setProperty("--item-offset", offset.toFixed(3));
        items[i].style.setProperty("--item-abs", Math.abs(offset).toFixed(3));
      });
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    row.addEventListener("scroll", schedule, { passive: true });
    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(row);
    reduceMotion.addEventListener("change", schedule);

    return () => {
      row.removeEventListener("scroll", schedule);
      resizeObserver.disconnect();
      reduceMotion.removeEventListener("change", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [children]);

  return (
    <div
      ref={ref}
      className={`scroll-row-${fx} flex overflow-x-auto no-scrollbar snap-x snap-mandatory ${className}`}
    >
      {children}
    </div>
  );
}
