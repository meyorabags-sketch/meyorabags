"use client";

import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import type { HeroBanner } from "@/lib/types";

const ROTATE_INTERVAL_MS = 5000;

export function HeroSlider({ banners: initialBanners }: { banners: HeroBanner[] }) {
  const { banners: storeBanners, hydrated } = useStore();
  const banners = (hydrated ? storeBanners : initialBanners).filter((b) => b.isActive);

  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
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
    if (paused || prefersReduced || total <= 1) return;
    const timer = window.setInterval(goNext, ROTATE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused, prefersReduced, total, goNext]);

  if (total === 0) return null;
  const current = banners[activeIdx] ?? banners[0];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured Meyora handbag collections"
      className="relative bg-olive text-ivory overflow-hidden border-b border-champagne/25"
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-10 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
          {/* Editorial Copy & Controls */}
          <div className="lg:col-span-6 order-2 lg:order-1 space-y-5 lg:pr-4">
            <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.28em] text-champagne-soft">
              <span className="w-7 h-px bg-champagne" aria-hidden="true" />
              <span>{current.eyebrow}</span>
            </p>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-normal text-ivory leading-[1.07] tracking-tight">
              {current.title}
            </h1>

            <p className="text-sm sm:text-base text-ivory/80 leading-relaxed max-w-lg">
              {current.subtitle}
            </p>

            <div className="pt-1 flex items-center gap-3 flex-wrap">
              <Link
                href={current.ctaHref}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-ivory text-ink text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px] hover:bg-champagne-soft transition-colors min-h-[44px]"
              >
                <span>{current.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={current.secondaryHref ?? "/about"}
                className="inline-flex items-center justify-center px-5 py-3.5 border border-ivory/45 text-ivory text-xs font-semibold uppercase tracking-[0.16em] rounded-[2px] hover:bg-ivory/10 transition-colors min-h-[44px]"
              >
                {current.secondaryLabel ?? "Our Story"}
              </Link>
            </div>

            {total > 1 && (
              <div className="pt-4 border-t border-ivory/15 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-semibold tracking-[0.18em] text-ivory tabular-nums mr-1">
                    0{activeIdx + 1} / 0{total}
                  </span>
                  {banners.map((b, idx) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      aria-label={`Go to slide ${idx + 1}: ${b.title}`}
                      aria-current={idx === activeIdx}
                      className={`h-1.5 transition-all rounded-[1px] ${
                        idx === activeIdx
                          ? "w-10 bg-champagne-soft"
                          : "w-4 bg-ivory/30 hover:bg-ivory/65"
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? "Resume banner auto-play" : "Pause banner auto-play"}
                    className="w-10 h-10 border border-ivory/30 bg-ivory/10 text-ivory hover:bg-ivory hover:text-ink inline-flex items-center justify-center rounded-[2px] transition-colors"
                  >
                    {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous slide"
                    className="w-10 h-10 border border-ivory/30 bg-ivory/10 text-ivory hover:bg-ivory hover:text-ink inline-flex items-center justify-center rounded-[2px] transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next slide"
                    className="w-10 h-10 border border-ivory/30 bg-ivory/10 text-ivory hover:bg-ivory hover:text-ink inline-flex items-center justify-center rounded-[2px] transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Framed Architectural Photography Stage */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className="relative mx-auto w-full aspect-[16/10] sm:aspect-[16/10] lg:aspect-[5/4] bg-sage-tint border border-champagne/40 rounded-[2px] overflow-hidden shadow-2xl">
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
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover object-center"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
