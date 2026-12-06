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
      className="bg-ivory pt-5 pb-8 sm:pt-7 sm:pb-12"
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[420px] sm:min-h-[470px] lg:min-h-[520px] bg-sage-tint overflow-hidden">
          {/* Left Calm Architectural Editorial Panel */}
          <div className="order-2 lg:order-1 flex flex-col justify-between px-7 py-10 sm:px-12 sm:py-14 lg:px-14 lg:py-16">
            <div className="my-auto max-w-md">
              <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft">
                {current.eyebrow}
              </p>

              <h1 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-[56px] font-normal text-ink leading-[1.06] tracking-tight">
                {current.title}
              </h1>

              <p className="mt-5 text-sm sm:text-[15px] text-ink-soft leading-relaxed">
                {current.subtitle}
              </p>

              <div className="mt-8">
                <Link
                  href={current.ctaHref}
                  className="inline-flex items-center justify-center px-7 py-3.5 bg-sage-deep hover:bg-olive text-ivory text-[11px] font-semibold uppercase tracking-[0.2em] rounded-none transition-colors min-h-[44px]"
                >
                  {current.ctaLabel}
                </Link>
              </div>
            </div>

            {/* Ultra-minimal Slide Navigation */}
            {total > 1 && (
              <div className="pt-8 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  {banners.map((b, idx) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      aria-label={`Go to slide ${idx + 1}: ${b.title}`}
                      aria-current={idx === activeIdx}
                      className={`h-[2px] transition-all ${
                        idx === activeIdx
                          ? "w-8 bg-ink"
                          : "w-4 bg-ink/25 hover:bg-ink/55"
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous slide"
                    className="w-8 h-8 flex items-center justify-center text-ink-soft hover:text-ink transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next slide"
                    className="w-8 h-8 flex items-center justify-center text-ink-soft hover:text-ink transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Flush Edge-to-Edge Photography Frame */}
          <div className="order-1 lg:order-2 relative min-h-[290px] sm:min-h-[380px] lg:min-h-full bg-sage-tint/40 overflow-hidden">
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
    </section>
  );
}
