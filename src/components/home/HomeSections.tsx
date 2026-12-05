"use client";

import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  HandHeart,
  RotateCcw,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/components/StoreProvider";
import { InstagramIcon, SectionHeader } from "@/components/ui/Primitives";
import { formatInr } from "@/lib/format";

export function TrustStripSection() {
  const pillars = [
    {
      icon: HandHeart,
      title: "Curated Craft",
      subtitle: "Small-batch embroidered & woven designs",
    },
    {
      icon: Truck,
      title: "Pan-India Delivery",
      subtitle: "Free shipping on prepaid orders · 4–8 days",
    },
    {
      icon: RotateCcw,
      title: "Easy Exchange",
      subtitle: "Report transit damage within 48 hrs",
    },
    {
      icon: ShieldCheck,
      title: "Secure Checkout",
      subtitle: "UPI, cards, net banking & COD available",
    },
  ];

  return (
    <section className="border-b border-line bg-elevated">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-line">
        {pillars.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className={`flex flex-col items-center text-center px-3 py-6 sm:py-8 ${
                idx % 2 === 1 ? "border-l lg:border-l-0 border-line" : ""
              }`}
            >
              <Icon className="w-5 h-5 text-champagne" strokeWidth={1.35} />
              <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink">
                {item.title}
              </p>
              <p className="mt-1 text-xs text-ink-soft leading-relaxed">
                {item.subtitle}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function ShopByStyleSection() {
  const { products, categories } = useStore();

  const fiveCategories = useMemo(() => categories.slice(0, 5), [categories]);

  const countFor = (catId: string) =>
    products.filter((p) => p.categoryId === catId).length;

  return (
    <section
      aria-labelledby="shop-category-heading"
      className="relative overflow-hidden bg-gradient-to-b from-sage-tint/70 via-ivory to-sage-tint/35 border-b border-line py-14 sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[680px] h-[280px] rounded-full bg-champagne/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center mb-10 sm:mb-14">
          <p className="eyebrow">Curated Silhouettes</p>
          <h2
            id="shop-category-heading"
            className="h-display mt-2.5 text-3xl sm:text-4xl lg:text-[42px] text-ink"
          >
            Shop by <em>category</em>
          </h2>
          <span aria-hidden="true" className="rule" />
          <Link
            href="/shop"
            className="mt-5 inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-champagne/50 bg-elevated/90 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink hover:border-olive hover:bg-ivory transition-colors"
          >
            <span>Explore Full Edit</span>
            <ArrowRight className="w-3.5 h-3.5 text-champagne-deep" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-5 gap-y-9 sm:gap-x-7 items-start">
          {fiveCategories.map((cat, idx) => {
            const count = countFor(cat.id);
            return (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="group flex flex-col items-center text-center last:col-span-2 last:max-w-[200px] last:mx-auto sm:last:col-span-1 sm:last:max-w-none"
              >
                <div className="relative p-2 rounded-full border border-champagne/45 bg-ivory/95 shadow-[0_14px_34px_-16px_rgba(48,58,53,0.28)] group-hover:border-olive group-hover:shadow-[0_22px_40px_-14px_rgba(48,58,53,0.34)] group-hover:-translate-y-1.5 transition-all duration-300">
                  <div className="relative w-36 h-36 sm:w-44 sm:h-44 lg:w-[206px] lg:h-[206px] rounded-full overflow-hidden bg-sage-tint/55 ring-1 ring-inset ring-line/60">
                    <Image
                      src={cat.imageUrl}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 640px) 150px, 210px"
                      className="object-cover transition-transform duration-700 group-hover:scale-108"
                    />
                  </div>

                  {/* Floating Editorial Piece Count Pill */}
                  <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-olive text-ivory text-[10px] font-semibold uppercase tracking-[0.14em] whitespace-nowrap shadow-sm group-hover:bg-champagne group-hover:text-olive transition-colors">
                    0{idx + 1} · {count} {count === 1 ? "Piece" : "Pieces"}
                  </span>
                </div>

                <h3 className="mt-5 font-serif text-lg sm:text-[20px] leading-snug text-ink group-hover:text-champagne-deep transition-colors">
                  {cat.name}
                </h3>
                <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft opacity-80 group-hover:opacity-100 group-hover:text-olive transition-all">
                  <span>Shop Edit</span>
                  <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function BestsellersSection() {
  const { products } = useStore();
  const bestsellers = useMemo(
    () => products.filter((p) => p.isBestseller).slice(0, 4),
    [products]
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24">
      <SectionHeader
        eyebrow="Most Loved"
        title="Signature"
        italicSuffix="bestsellers"
        description="Pieces loved for clean silhouettes, balanced capacity, and champagne gold hardware."
        actionLabel="View All Bestsellers"
        actionHref="/shop?filter=bestsellers"
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {bestsellers.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export function BrandStorySection() {
  const { settings } = useStore();

  return (
    <section
      aria-labelledby="our-story-heading"
      className="mt-16 sm:mt-24 bg-sage-tint border-y border-line"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        <div className="lg:col-span-5">
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="relative aspect-[3/4] overflow-hidden border border-line bg-ivory rounded-[2px]">
              <Image
                src="/images/story/atelier.jpg"
                alt="Meyora Bags boutique shelf curation in Meerut atelier"
                fill
                sizes="(max-width: 1024px) 90vw, 40vw"
                className="object-cover"
              />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute -bottom-4 -right-4 inset-0 border border-champagne/65 rounded-[2px] -z-0"
            />
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <p className="eyebrow">Our Story</p>
          <h2
            id="our-story-heading"
            className="h-display text-3xl sm:text-4xl lg:text-[46px] text-ink"
          >
            More than just handbags, a craft we curate <em>with heart</em>
          </h2>
          <p className="text-sm sm:text-base text-ink-soft leading-relaxed max-w-xl">
            Founded by {settings.founderName} from our home atelier in Meerut, Meyora
            Bags was born from a quiet passion for tactile weaves, thoughtful hardware,
            and handbags that make ordinary days feel softly elevated.
          </p>
          <p className="text-sm sm:text-base text-ink-soft leading-relaxed max-w-xl">
            Every embroidered piece, braided mini tote, and structured everyday sling
            is hand-inspected and packed with personal care before reaching your doorstep.
          </p>

          <div className="pt-2 flex items-center gap-3 flex-wrap">
            <Link
              href="/about"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px] hover:bg-olive-hover transition-colors min-h-[44px]"
            >
              <span>Read Our Story</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3.5 border border-olive text-ink text-xs font-semibold uppercase tracking-[0.16em] rounded-[2px] hover:bg-ivory transition-colors min-h-[44px]"
            >
              <InstagramIcon className="w-3.5 h-3.5 text-champagne-deep" />
              <span>{settings.instagramHandle}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function GiftingHighlightSection() {
  const { settings } = useStore();

  const steps = [
    {
      num: "01",
      title: "Choose any bag",
      desc: "Every sling, tote, and embroidered mini in our edit can be gifted.",
    },
    {
      num: "02",
      title: "Add a gift box",
      desc: "Tick one box in your bag or checkout for our ivory box & champagne ribbon.",
    },
    {
      num: "03",
      title: "Write your note",
      desc: "Your personal message goes on a textured cotton card tucked inside.",
    },
  ];

  return (
    <section className="bg-ivory border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        <div className="lg:col-span-6 order-2 lg:order-1">
          <p className="eyebrow">Signature Gifting</p>
          <h2 className="h-display mt-3 text-3xl sm:text-4xl lg:text-[46px] text-ink">
            Make it a gift, <em>in one tap</em>
          </h2>
          <p className="mt-4 max-w-md text-sm sm:text-base text-ink-soft leading-relaxed">
            Add our warm ivory linen gift box and handwritten note to{" "}
            <span className="text-ink font-medium">any purchase</span> for ₹
            {settings.giftWrapFee}. Prices are never included inside the box.
          </p>

          <ol className="mt-7 divide-y divide-line border-y border-line">
            {steps.map((s) => (
              <li key={s.num} className="flex gap-5 py-4">
                <span className="font-serif text-2xl text-champagne-deep shrink-0 tabular-nums">
                  {s.num}
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">{s.title}</p>
                  <p className="text-xs sm:text-sm text-ink-soft mt-0.5">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="px-6 py-3.5 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px] hover:bg-olive-hover transition-colors"
            >
              Choose a Gift
            </Link>
            <Link
              href="/gifting"
              className="px-6 py-3.5 border border-olive text-olive text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px] hover:bg-sage-tint transition-colors"
            >
              How It Works
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 order-1 lg:order-2">
          <div className="relative aspect-[4/5] max-h-[540px] mx-auto overflow-hidden border border-line bg-sage-tint rounded-[2px]">
            <Image
              src="/images/gifting/gift-box.jpg"
              alt="Meyora Bags signature ivory gift box with champagne ribbon and handwritten card"
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSection() {
  const { reviews, products } = useStore();
  const items = useMemo(() => reviews.slice(0, 4), [reviews]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length <= 1) return;
    const t = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % items.length);
    }, 6500);
    return () => window.clearInterval(t);
  }, [paused, items.length]);

  const activeReview = items[activeIdx] ?? items[0];
  if (!activeReview) return null;

  const matchedProduct =
    products.find((p) => p.id === activeReview.productId) ??
    products[activeIdx % Math.max(1, products.length)];
  const bagImage =
    matchedProduct?.colors[0]?.images[0] ?? "/images/story/atelier.jpg";

  return (
    <section
      aria-labelledby="testimonials-heading"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative overflow-hidden bg-olive text-ivory border-y border-champagne/30 py-16 sm:py-24"
    >
      {/* Subtle Ambient Champagne Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-24 w-[480px] h-[480px] rounded-full bg-champagne/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 w-[420px] h-[420px] rounded-full bg-sage/10 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Split Header & Circular Slide Controls */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 sm:pb-12 border-b border-ivory/15">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-champagne-soft">
              Kind Words · Verified Collectors
            </p>
            <h2
              id="testimonials-heading"
              className="h-display mt-2 text-3xl sm:text-4xl lg:text-[44px] text-ivory"
            >
              Loved by our <em>customers</em>
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold tracking-[0.18em] text-champagne-soft tabular-nums">
              0{activeIdx + 1} / 0{items.length}
            </span>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-ivory/25 bg-ivory/5 p-1">
              <button
                type="button"
                aria-label="Previous customer review"
                onClick={() =>
                  setActiveIdx((prev) => (prev - 1 + items.length) % items.length)
                }
                className="w-9 h-9 rounded-full flex items-center justify-center text-ivory hover:bg-champagne hover:text-olive transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next customer review"
                onClick={() =>
                  setActiveIdx((prev) => (prev + 1) % items.length)
                }
                className="w-9 h-9 rounded-full flex items-center justify-center text-ivory hover:bg-champagne hover:text-olive transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Unboxed Asymmetric Editorial Stage */}
        <div className="pt-10 sm:pt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Arched Feature Silhouette Frame */}
          <div className="lg:col-span-4 flex flex-col items-center">
            <div className="relative">
              <div className="relative w-[250px] sm:w-[285px] aspect-[4/5] rounded-t-full overflow-hidden border border-champagne/55 p-2 bg-ivory/5 shadow-2xl">
                <div className="relative w-full h-full rounded-t-full overflow-hidden bg-sage-tint">
                  <Image
                    src={bagImage}
                    alt={matchedProduct?.name ?? "Meyora Bag carried by customer"}
                    fill
                    sizes="(max-width: 640px) 250px, 285px"
                    className="object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
              </div>

              {matchedProduct && (
                <Link
                  href={`/products/${matchedProduct.slug}`}
                  className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap max-w-[260px] truncate inline-flex items-center gap-2 px-4 py-2 rounded-full bg-ivory text-ink text-xs font-medium shadow-xl border border-champagne/40 hover:bg-champagne-soft transition-colors"
                >
                  <span className="truncate">{matchedProduct.name}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 text-champagne-deep" />
                </Link>
              )}
            </div>
          </div>

          {/* Open Typography Spotlight & Interactive Circular Reviewer Pills */}
          <div className="lg:col-span-8 relative pt-4 lg:pt-0">
            <span
              aria-hidden="true"
              className="hidden sm:block font-serif text-[120px] leading-none text-champagne/20 select-none -mb-14 -ml-2"
            >
              “
            </span>

            <div className="flex flex-wrap items-center gap-3">
              <div
                className="flex items-center gap-1"
                aria-label={`${activeReview.rating} out of 5 stars`}
              >
                {Array.from({ length: activeReview.rating }).map((_, idx) => (
                  <Star
                    key={idx}
                    className="w-4 h-4 fill-champagne text-champagne"
                  />
                ))}
              </div>
              <span className="px-3 py-0.5 rounded-full bg-ivory/10 border border-ivory/15 text-[10px] font-semibold uppercase tracking-[0.16em] text-champagne-soft">
                {activeReview.title}
              </span>
            </div>

            <blockquote className="mt-5 font-serif italic text-2xl sm:text-3xl lg:text-[34px] leading-[1.35] text-ivory">
              “{activeReview.comment}”
            </blockquote>

            <div className="mt-6 flex items-center gap-3 text-sm text-champagne-soft">
              <span className="w-8 h-px bg-champagne/70" aria-hidden="true" />
              <span className="font-semibold text-ivory">
                {activeReview.authorName}
              </span>
              <span className="text-ivory/60">·</span>
              <span className="text-xs uppercase tracking-[0.16em] text-ivory/75">
                Verified Buyer
              </span>
            </div>

            {/* Interactive Rounded Pill Reviewer Switcher (No square boxes) */}
            <div
              role="tablist"
              aria-label="Choose customer testimonial"
              className="mt-9 flex flex-wrap items-center gap-2.5"
            >
              {items.map((rev, idx) => {
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={rev.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setActiveIdx(idx);
                      setPaused(true);
                    }}
                    className={`inline-flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 rounded-full text-xs transition-all min-h-[40px] ${
                      isSelected
                        ? "bg-champagne text-olive font-semibold shadow-md"
                        : "bg-ivory/10 text-ivory/85 border border-ivory/15 hover:bg-ivory/20"
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center font-serif text-sm shrink-0 ${
                        isSelected
                          ? "bg-olive text-ivory"
                          : "bg-ivory/15 text-champagne-soft"
                      }`}
                    >
                      {rev.authorName.charAt(0)}
                    </span>
                    <span>{rev.authorName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function NewArrivalsSection() {
  const { products } = useStore();
  const newArrivals = useMemo(
    () => products.filter((p) => p.isNew).slice(0, 4),
    [products]
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24">
      <SectionHeader
        eyebrow="Just In"
        title="New"
        italicSuffix="arrivals"
        description="Fresh weaves, botanical embroidery, and modern mini silhouettes."
        actionLabel="Shop New Arrivals"
        actionHref="/shop?filter=new"
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {newArrivals.map((product, idx) => (
          <ProductCard
            key={product.id}
            product={product}
            indexLabel={`0${idx + 1}`}
          />
        ))}
      </div>
    </section>
  );
}

const REEL_COLUMNS: Array<
  Array<{ productIdx: number; aspect: string; delayMs: number; caption?: string }>
> = [
  [
    { productIdx: 0, aspect: "aspect-square", delayMs: 0 },
    { productIdx: 4, aspect: "aspect-[3/4]", delayMs: 700, caption: "Designed for festive days" },
  ],
  [
    { productIdx: 1, aspect: "aspect-[5/4]", delayMs: 400 },
    { productIdx: 5, aspect: "aspect-[9/15]", delayMs: 1100, caption: "And effortless daily style" },
  ],
  [
    { productIdx: 2, aspect: "aspect-[3/4]", delayMs: 900, caption: "Hand-finished hardware" },
    { productIdx: 6, aspect: "aspect-[5/4]", delayMs: 250 },
  ],
  [
    { productIdx: 3, aspect: "aspect-[9/15]", delayMs: 600 },
    { productIdx: 7, aspect: "aspect-square", delayMs: 1300, caption: "Curated from our atelier" },
  ],
];

function PlayingReelCard({
  product,
  aspectClass,
  delayMs,
  caption,
}: {
  product: ReturnType<typeof useStore>["products"][number];
  aspectClass: string;
  delayMs: number;
  caption?: string;
}) {
  const frames = useMemo(() => {
    const all = product.colors.flatMap((c) => c.images).filter(Boolean);
    return all.length > 0 ? all : ["/images/story/atelier.jpg"];
  }, [product.colors]);

  const [frameIdx, setFrameIdx] = useState(0);

  useEffect(() => {
    if (frames.length <= 1) return;
    let intervalId: number | undefined;
    const timeoutId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        setFrameIdx((prev) => (prev + 1) % frames.length);
      }, 2800);
    }, delayMs);
    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [frames.length, delayMs]);

  const activeImg = frames[frameIdx] ?? frames[0];
  const thumbImg = frames[0];

  return (
    <Link
      href={`/products/${product.slug}`}
      className={`group relative block w-full ${aspectClass} overflow-hidden rounded-[8px] bg-sage-tint/60 border border-line/80 shadow-xs`}
    >
      <Image
        src={activeImg}
        alt={product.name}
        fill
        sizes="(max-width: 640px) 50vw, 25vw"
        className="object-cover animate-reel-pan transition-opacity duration-700"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-olive/80 via-transparent to-olive/20 pointer-events-none"
      />

      {/* Subtle Instagram / Live Reel Corner Indicator */}
      <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 px-2 py-1 rounded-full bg-olive/45 backdrop-blur-xs text-ivory/95 text-[10px] tracking-[0.06em] pointer-events-none">
        <InstagramIcon className="w-3 h-3" />
        <span>@meyorabags</span>
      </div>

      {/* Optional Mid/Top Lyric Caption matching Bagyo masonry reels */}
      {caption && (
        <div className="absolute top-3 left-3 right-24 pointer-events-none">
          <p className="font-serif italic text-sm sm:text-base text-ivory drop-shadow-sm leading-tight">
            {caption}
          </p>
        </div>
      )}

      {/* Minimal Bottom Product Tag Strip (No Quick Shop modal button) */}
      <div className="absolute bottom-2.5 inset-x-2.5 flex items-center gap-2.5 pointer-events-none">
        <div className="relative w-8 h-8 rounded-[4px] overflow-hidden border border-ivory/60 shrink-0 bg-ivory">
          <Image
            src={thumbImg}
            alt=""
            fill
            sizes="32px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 flex-1 text-ivory">
          <p className="text-xs font-medium leading-tight truncate drop-shadow-xs">
            {product.name}
          </p>
          <p className="text-[11px] font-semibold text-champagne-soft tabular-nums">
            {formatInr(product.price)}
          </p>
        </div>
      </div>
    </Link>
  );
}

export function WatchAndBuySection() {
  const { products, settings } = useStore();

  if (products.length === 0) return null;

  return (
    <section
      aria-label="Atelier Reels"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24"
    >
      <SectionHeader
        eyebrow={settings.instagramHandle}
        title="Styled in"
        italicSuffix="motion"
        description="A closer look at how every woven clasp, tassel, and floral stitch moves with you."
        actionLabel="Follow on Instagram"
        actionHref={settings.instagramUrl}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 items-start">
        {REEL_COLUMNS.map((col, colIdx) => (
          <div key={colIdx} className="flex flex-col gap-3.5 sm:gap-4">
            {col.map((slot) => {
              const product = products[slot.productIdx % products.length];
              if (!product) return null;
              return (
                <PlayingReelCard
                  key={`${colIdx}-${product.id}`}
                  product={product}
                  aspectClass={slot.aspect}
                  delayMs={slot.delayMs}
                  caption={slot.caption}
                />
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}

