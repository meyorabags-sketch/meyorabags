"use client";

import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import type { HeroBanner } from "@/lib/types";

const ROTATE_INTERVAL_MS = 5500;

export function HeroSlider({ banners: initialBanners }: { banners: HeroBanner[] }) {
  const { banners: storeBanners, products, hydrated } = useStore();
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
  const nextBanner = banners[(activeIdx + 1) % total] ?? current;
  const spotlightProduct = products[activeIdx % Math.max(1, products.length)];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured Meyora handbag collections"
      className="relative overflow-hidden bg-gradient-to-br from-ivory via-sage-tint/45 to-ivory border-b border-line"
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
      {/* Subtle Ambient Architectural Backdrops */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 w-[460px] h-[460px] rounded-full bg-sage/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-[10%] w-[520px] h-[420px] rounded-full bg-champagne/18 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 sm:pt-10 sm:pb-12 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Editorial Typography & Interactive Capsule Controls */}
          <div className="lg:col-span-6 order-2 lg:order-1 space-y-5 lg:pr-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-elevated/90 border border-champagne/40 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-champagne-deep" aria-hidden="true" />
              <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne-deep">
                {current.eyebrow}
              </span>
            </div>

            <h1 className="h-display text-4xl sm:text-5xl lg:text-[58px] text-ink leading-[1.05]">
              {current.title}
            </h1>

            <p className="text-sm sm:text-base text-ink-soft leading-relaxed max-w-lg">
              {current.subtitle}
            </p>

            <div className="pt-1 flex items-center gap-3 flex-wrap">
              <Link
                href={current.ctaHref}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-olive hover:bg-olive-hover text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-full shadow-md transition-all min-h-[44px]"
              >
                <span>{current.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={current.secondaryHref ?? "/about"}
                className="inline-flex items-center justify-center px-6 py-3.5 bg-elevated/90 border border-olive/30 hover:border-olive text-ink text-xs font-semibold uppercase tracking-[0.16em] rounded-full transition-colors min-h-[44px]"
              >
                {current.secondaryLabel ?? "Our Story"}
              </Link>
            </div>

            {/* Modern Slide Switcher Pills & Playback Controls */}
            {total > 1 && (
              <div className="pt-5 border-t border-line/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                  {banners.map((b, idx) => {
                    const active = idx === activeIdx;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setActiveIdx(idx)}
                        aria-label={`Go to slide ${idx + 1}: ${b.title}`}
                        aria-current={active}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[11px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap transition-all ${
                          active
                            ? "bg-olive text-ivory shadow-sm"
                            : "bg-elevated/80 border border-line text-ink-soft hover:border-champagne hover:text-ink"
                        }`}
                      >
                        <span className="tabular-nums">0{idx + 1}</span>
                        {active && (
                          <span className="max-w-[130px] truncate hidden sm:inline font-normal opacity-90">
                            · {b.eyebrow.split("·")[0].trim()}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? "Resume banner auto-play" : "Pause banner auto-play"}
                    className="w-9 h-9 rounded-full border border-line bg-elevated text-ink hover:border-olive hover:bg-sage-tint/60 inline-flex items-center justify-center transition-colors"
                  >
                    {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous slide"
                    className="w-9 h-9 rounded-full border border-line bg-elevated text-ink hover:border-olive hover:bg-sage-tint/60 inline-flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next slide"
                    className="w-9 h-9 rounded-full border border-line bg-elevated text-ink hover:border-olive hover:bg-sage-tint/60 inline-flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Layered Modern Arched Gallery Stage */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className="relative mx-auto max-w-[540px] lg:max-w-none lg:pl-6">
              {/* Outer Editorial Olive Aura Frame */}
              <div className="relative p-2.5 sm:p-3 rounded-t-[150px] sm:rounded-t-[200px] rounded-b-[20px] bg-olive/95 border border-champagne/45 shadow-[0_28px_60px_-24px_rgba(48,58,53,0.45)]">
                <div className="relative aspect-[4/3] sm:aspect-[5/4] lg:aspect-[11/10] w-full rounded-t-[140px] sm:rounded-t-[190px] rounded-b-[14px] overflow-hidden bg-sage-tint">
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
                          sizes="(max-width: 1024px) 100vw, 48vw"
                          className="object-cover object-center transition-transform duration-[4000ms] ease-out scale-[1.02]"
                        />
                      </div>
                    );
                  })}

                  <div
                    aria-hidden="true"
                    className="absolute inset-0 z-10 bg-gradient-to-t from-olive/35 via-transparent to-transparent pointer-events-none"
                  />
                </div>
              </div>

              {/* Floating Frosted Next-Look / Featured Bag Peek Pill */}
              {spotlightProduct && (
                <div className="hidden sm:flex items-center justify-between gap-3 absolute -bottom-4 left-0 right-8 lg:-left-2 lg:right-12 z-20 p-2.5 pr-3.5 rounded-2xl bg-ivory/95 backdrop-blur-md border border-champagne/45 shadow-xl">
                  <Link
                    href={`/products/${spotlightProduct.slug}`}
                    className="flex items-center gap-3 min-w-0 flex-1 group"
                  >
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-sage-tint border border-line shrink-0">
                      <Image
                        src={
                          spotlightProduct.colors[0]?.images[0] ??
                          "/images/story/atelier.jpg"
                        }
                        alt={spotlightProduct.name}
                        fill
                        sizes="48px"
                        className="object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-champagne-deep">
                        Featured Piece
                      </p>
                      <p className="font-serif text-sm sm:text-base text-ink truncate group-hover:text-champagne-deep transition-colors">
                        {spotlightProduct.name}
                      </p>
                    </div>
                  </Link>

                  {total > 1 && (
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label={`Next look: ${nextBanner.eyebrow}`}
                      className="inline-flex items-center gap-2 pl-2.5 pr-3 py-1.5 rounded-full bg-olive text-ivory text-[10px] font-semibold uppercase tracking-[0.14em] hover:bg-olive-hover shrink-0 transition-colors"
                    >
                      <span>Next Look</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
