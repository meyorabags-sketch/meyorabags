"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import type { HeroBanner } from "@/lib/types";

const ROTATE_INTERVAL_MS = 5500;

export function HeroSlider({ banners: initialBanners }: { banners: HeroBanner[] }) {
  const { banners: storeBanners, hydrated } = useStore();
  const banners = (hydrated ? storeBanners : initialBanners).filter((b) => b.isActive);

  const [activeIdx, setActiveIdx] = useState(0);
  const [prefersReduced, setPrefersReduced] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const total = banners.length;

  useEffect(() => {
    if (activeIdx >= total && total > 0) setActiveIdx(0);
  }, [activeIdx, total]);

  const goNext = useCallback(() => {
    setActiveIdx((i) => (i + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setActiveIdx((i) => (i - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (prefersReduced || total <= 1) return;
    const timer = window.setInterval(goNext, ROTATE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [prefersReduced, total, goNext]);

  if (total === 0) return null;
  const current = banners[activeIdx] ?? banners[0];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured Meyora handbag collections"
      className="relative w-full h-[260px] sm:h-[470px] lg:h-[540px] bg-[#141414] overflow-hidden"
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) > 40) {
          if (delta < 0) goNext();
          else goPrev();
        }
      }}
    >
      {/* Full-Bleed Existing Meyora Photography */}
      {banners.map((banner, idx) => {
        const isCurrent = idx === activeIdx;
        return (
          <div
            key={banner.id}
            aria-hidden={!isCurrent}
            className={`absolute inset-0 transition-opacity duration-700 ${
              isCurrent ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            <Image
              src={banner.imageUrl}
              alt={banner.title}
              fill
              priority={idx === 0}
              sizes="100vw"
              className="object-cover object-center"
            />
          </div>
        );
      })}

      {/* Dark Monochrome Vignette overlay for crisp white editorial copy */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10 bg-gradient-to-t sm:bg-gradient-to-r from-black/75 via-black/45 to-black/80 pointer-events-none"
      />

      {/* Right-Aligned Minimalist Emily Loran Typography Overlay */}
      <div className="relative z-20 max-w-7xl mx-auto h-full px-6 sm:px-10 lg:px-12 flex items-center justify-center sm:justify-end">
        <div className="text-center max-w-xl">
          <h1 className="text-2xl sm:text-5xl lg:text-[54px] font-light tracking-[0.22em] uppercase text-white leading-tight">
            MEYORA BAGS
          </h1>
          <p className="mt-2 sm:mt-3 text-[11px] sm:text-base font-normal tracking-[0.24em] sm:tracking-[0.28em] uppercase text-white/90">
            {current.eyebrow}
          </p>
          <p className="hidden sm:block mt-2.5 text-sm text-white/75 max-w-md mx-auto line-clamp-2">
            {current.title}
          </p>
          <div className="mt-4 sm:mt-6">
            <Link
              href={current.ctaHref}
              className="inline-block text-xs sm:text-sm font-medium uppercase tracking-[0.22em] text-white border-b border-white pb-1 hover:opacity-75 transition-opacity"
            >
              SHOP NOW
            </Link>
          </div>
        </div>
      </div>

      {/* Minimalist Slide Controls */}
      {total > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 items-center justify-center bg-black/35 hover:bg-black/70 text-white rounded-full transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 items-center justify-center bg-black/35 hover:bg-black/70 text-white rounded-full transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
            {banners.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`Slide ${idx + 1}`}
                aria-current={idx === activeIdx}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeIdx ? "w-7 bg-white" : "w-2 bg-white/45 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
