"use client";

import { ArrowRight, BadgeCheck, Lock, Star, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/components/StoreProvider";
import { InstagramIcon } from "@/components/ui/Primitives";
import { ScrollRow } from "@/components/ui/ScrollRow";
import { formatInr } from "@/lib/format";
import { waLink } from "@/lib/wholesale";

export function TrustStripSection() {
  const pillars = [
    {
      icon: Star,
      filled: true,
      title: "4.8/5 from 4,000+ customers",
    },
    {
      icon: Truck,
      filled: false,
      title: "Free Shipping Across India",
    },
    {
      icon: BadgeCheck,
      filled: false,
      title: "Premium Faux Leather",
    },
  ];

  return (
    <section className="bg-white border-b border-[#EAEAEA]">
      <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 grid grid-cols-3 gap-2 sm:gap-6 py-6 sm:py-10">
        {pillars.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex flex-col items-center text-center gap-2 sm:gap-3 px-0.5"
            >
              <Icon
                className={`w-8 h-8 sm:w-9 sm:h-9 text-[#1A1A1A] ${
                  item.filled ? "fill-[#1A1A1A]" : ""
                }`}
                strokeWidth={1.6}
              />
              <p className="text-xs sm:text-sm font-normal leading-snug text-[#333333] break-words">
                {item.title}
              </p>
            </div>
          );
        })}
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
    <section className="bg-white max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 pb-4">
      <div className="flex items-center justify-between gap-4 mb-5 sm:mb-6">
        <h2 className="text-[19px] sm:text-2xl font-bold uppercase tracking-[0.04em] text-[#1A1A1A]">
          NEW ARRIVALS
        </h2>
        <Link
          href="/shop?filter=new"
          className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#1A1A1A] hover:text-[#666666] transition-colors shrink-0"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
      <ScrollRow fx="rotate" className="gap-3.5 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible">
        {newArrivals.map((product) => (
          <div
            key={product.id}
            className="w-[47%] sm:w-[32%] lg:w-auto shrink-0 snap-start"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </ScrollRow>
    </section>
  );
}

export function MadeForMomentSection() {
  const { products, categories } = useStore();

  const cards = useMemo(() => {
    const firstThree = categories.slice(0, 3);
    return firstThree.map((cat, idx) => {
      const catProd = products.find((p) => p.categoryId === cat.id);
      const image =
        catProd?.colors[0]?.images[1] ??
        catProd?.colors[0]?.images[0] ??
        cat.imageUrl ??
        `/images/hero/slide-${(idx % 3) + 1}.jpg`;
      return {
        id: cat.id,
        title: cat.name,
        href: `/shop?category=${cat.slug}`,
        image,
      };
    });
  }, [categories, products]);

  return (
    <section className="bg-white max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16">
      <div className="mb-5 sm:mb-6">
        <h2 className="text-[19px] sm:text-2xl font-bold uppercase tracking-[0.04em] text-[#1A1A1A]">
          MADE FOR EVERY MOMENT
        </h2>
      </div>
      <ScrollRow fx="zoom" className="gap-3.5 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible">
        {cards.map((card) => (
          <Link
            key={card.id}
            href={card.href}
            className="group block w-[48%] sm:w-auto shrink-0 snap-start"
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F7F7F7]">
              <div className="fx-zoom absolute inset-0">
                <Image
                  src={card.image}
                  alt={card.title}
                  fill
                  sizes="(max-width: 640px) 48vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </div>
            </div>
            <p className="mt-2.5 text-xs sm:text-[13px] font-medium uppercase tracking-[0.04em] text-[#1A1A1A] group-hover:opacity-70 transition-opacity">
              {card.title}
            </p>
          </Link>
        ))}
      </ScrollRow>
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
    <section className="bg-white max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-20">
      <div className="flex items-center justify-between gap-4 mb-5 sm:mb-6">
        <h2 className="text-[19px] sm:text-2xl font-bold uppercase tracking-[0.04em] text-[#1A1A1A]">
          BESTSELLERS
        </h2>
        <Link
          href="/shop?filter=bestsellers"
          className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#1A1A1A] hover:text-[#666666] transition-colors shrink-0"
        >
          <span>Shop All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
      <ScrollRow fx="rotate" className="gap-3.5 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible">
        {bestsellers.map((product) => (
          <div
            key={product.id}
            className="w-[47%] sm:w-[32%] lg:w-auto shrink-0 snap-start"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </ScrollRow>
    </section>
  );
}

function PlayingReelCard({
  product,
  delayMs,
}: {
  product: ReturnType<typeof useStore>["products"][number];
  delayMs: number;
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

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col bg-white border border-[#EAEAEA] overflow-hidden hover:border-[#1A1A1A] transition-colors"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F7F7F7]">
        <div className="fx-tilt absolute inset-0">
          <Image
            src={activeImg}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, 25vw"
            className="object-cover animate-reel-pan transition-opacity duration-700"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15 pointer-events-none"
        />
        <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 bg-black/60 text-white text-[10px] tracking-[0.06em]">
          <InstagramIcon className="w-3 h-3" />
          <span>@meyorabags</span>
        </span>
      </div>
      <div className="p-3 bg-white flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#1A1A1A] truncate">
          {product.name}
        </span>
        <span className="text-xs text-[#666666] tabular-nums shrink-0">
          {formatInr(product.price)}
        </span>
      </div>
    </Link>
  );
}

export function WatchAndBuySection() {
  const { products } = useStore();
  const showcase = useMemo(() => products.slice(0, 4), [products]);

  if (showcase.length === 0) return null;

  return (
    <section
      id="reels"
      aria-label="Atelier Reels"
      className="bg-white max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-20 scroll-mt-24"
    >
      <div className="mb-5 sm:mb-6">
        <h2 className="text-[19px] sm:text-2xl font-bold uppercase tracking-[0.04em] text-[#1A1A1A]">
          AS SEEN ON INFLUENCERS
        </h2>
      </div>
      <ScrollRow fx="rotate" className="gap-3.5 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible">
        {showcase.map((product, idx) => (
          <div
            key={product.id}
            className="w-[48%] sm:w-[32%] lg:w-auto shrink-0 snap-start"
          >
            <PlayingReelCard product={product} delayMs={idx * 550} />
          </div>
        ))}
      </ScrollRow>
    </section>
  );
}

export function ShopByStyleSection() {
  const { categories } = useStore();
  const fourCategories = useMemo(() => categories.slice(0, 4), [categories]);

  return (
    <section
      aria-labelledby="shop-category-heading"
      className="bg-white max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-14"
    >
      <div className="flex items-center justify-between gap-4 mb-5 sm:mb-6">
        <h2
          id="shop-category-heading"
          className="text-[19px] sm:text-2xl font-bold uppercase tracking-[0.04em] text-[#1A1A1A]"
        >
          SHOP BY CATEGORY
        </h2>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#1A1A1A] hover:text-[#666666] transition-colors shrink-0"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <ScrollRow fx="zoom" className="gap-3.5 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible">
        {fourCategories.map((cat) => (
          <Link
            key={cat.id}
            href={`/shop?category=${cat.slug}`}
            className="group block w-[47%] sm:w-[32%] lg:w-auto shrink-0 snap-start"
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F7F7F7]">
              <div className="fx-zoom absolute inset-0">
                <Image
                  src={cat.imageUrl}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 47vw, 25vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </div>
            </div>
            <p className="mt-2.5 text-xs font-medium uppercase tracking-[0.06em] text-[#1A1A1A] text-center sm:text-left group-hover:opacity-70 transition-opacity">
              {cat.name}
            </p>
          </Link>
        ))}
      </ScrollRow>
    </section>
  );
}

export function BrandStorySection() {
  const { settings } = useStore();

  return (
    <section
      aria-labelledby="our-story-heading"
      className="mt-14 sm:mt-20 bg-[#F7F7F7] border-y border-[#EAEAEA]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-5">
          <div className="relative mx-auto w-full max-w-md lg:max-w-none aspect-[4/5] overflow-hidden bg-white border border-[#EAEAEA]">
            <Image
              src="/images/story/atelier.jpg"
              alt="Meyora Bags boutique shelf curation in Meerut atelier"
              fill
              sizes="(max-width: 1024px) 90vw, 40vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#666666]">
            Our Story
          </p>
          <h2
            id="our-story-heading"
            className="text-3xl sm:text-4xl lg:text-[42px] font-light tracking-tight text-[#1A1A1A] leading-tight"
          >
            Thoughtfully crafted handbags designed for every chapter.
          </h2>
          <p className="text-sm sm:text-base text-[#555555] leading-relaxed max-w-xl">
            Founded by {settings.founderName} from our Meerut atelier, Meyora Bags
            pairs clean architectural silhouettes with delicate botanical embroidery
            and balanced everyday organization.
          </p>
          <div className="pt-2 flex items-center gap-3 flex-wrap">
            <Link
              href="/about"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A1A1A] hover:bg-black text-white text-xs font-medium uppercase tracking-[0.18em] transition-colors min-h-[44px]"
            >
              <span>Read Our Story</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 border border-[#1A1A1A] text-[#1A1A1A] hover:bg-white text-xs font-medium uppercase tracking-[0.16em] transition-colors min-h-[44px]"
            >
              <InstagramIcon className="w-3.5 h-3.5" />
              <span>{settings.instagramHandle}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSection() {
  const { reviews } = useStore();

  return (
    <section
      id="reviews"
      aria-labelledby="testimonials-heading"
      className="bg-white max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-20 scroll-mt-24"
    >
      <div className="mb-5 sm:mb-6">
        <h2
          id="testimonials-heading"
          className="text-[19px] sm:text-2xl font-bold uppercase tracking-[0.04em] text-[#1A1A1A]"
        >
          SEE WHAT OUR CUSTOMERS SAID
        </h2>
      </div>

      <ul className="flex gap-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory pt-4 lg:pt-2 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible">
        {reviews.slice(0, 4).map((rev) => {
          const initials = rev.authorName
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() ?? "")
            .join("");

          return (
            <li
              key={rev.id}
              className="relative w-[78%] sm:w-[46%] lg:w-auto shrink-0 snap-center lg:snap-start mt-2 flex flex-col justify-between border border-[#EAEAEA] bg-white px-5 pt-7 pb-5"
            >
              <div
                className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-white border border-[#EAEAEA] px-2.5 py-1 flex items-center gap-1 rounded-sm"
                aria-label={`${rev.rating} out of 5 stars`}
              >
                {Array.from({ length: rev.rating }).map((_, idx) => (
                  <Star
                    key={idx}
                    className="w-3.5 h-3.5 fill-[#1A1A1A] text-[#1A1A1A]"
                  />
                ))}
              </div>

              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="w-9 h-9 rounded-full bg-[#F2F2F2] text-[#1A1A1A] text-xs font-semibold flex items-center justify-center shrink-0">
                    {initials || "MB"}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1A1A1A] truncate">
                      {rev.authorName}
                    </p>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-[#777777] truncate">
                      {rev.title}
                    </p>
                  </div>
                </div>
                <blockquote className="text-[13px] leading-relaxed text-[#444444]">
                  “{rev.comment}”
                </blockquote>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function CommunityGallerySection() {
  const { products, settings } = useStore();
  const tiles = useMemo(() => products.slice(0, 5), [products]);

  return (
    <section className="bg-white max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-20 pb-2">
      <div className="text-center mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-2xl font-bold text-[#1A1A1A]">
          Share with #meyorabags
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-[#666666]">
          Follow{" "}
          <a
            href={settings.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:text-black"
          >
            {settings.instagramHandle}
          </a>{" "}
          for inspiration.
        </p>
      </div>

      <ScrollRow fx="rotate" className="gap-3 sm:grid sm:grid-cols-5 sm:gap-4 sm:overflow-visible">
        {tiles.map((prod) => (
          <Link
            key={prod.id}
            href={`/products/${prod.slug}`}
            className="group relative aspect-square w-[42%] sm:w-auto shrink-0 snap-start bg-[#F7F7F7] overflow-hidden"
          >
            <div className="fx-tilt absolute inset-0">
              <Image
                src={prod.colors[0]?.images[0] ?? "/images/story/atelier.jpg"}
                alt={prod.name}
                fill
                sizes="(max-width: 640px) 42vw, 20vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </Link>
        ))}
      </ScrollRow>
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
      desc: "Tick one box in your bag or checkout for our signature linen box & ribbon.",
    },
    {
      num: "03",
      title: "Write your note",
      desc: "Your personal message goes on a textured cotton card tucked inside.",
    },
  ];

  return (
    <section className="bg-white border-b border-[#EAEAEA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        <div className="lg:col-span-6 order-2 lg:order-1">
          <p className="eyebrow">Signature Gifting</p>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-light text-[#1A1A1A]">
            Make it a gift, in one tap
          </h2>
          <p className="mt-4 max-w-md text-sm sm:text-base text-[#666666] leading-relaxed">
            Add our linen gift box and handwritten note to any purchase for ₹
            {settings.giftWrapFee}. Prices are never included inside the box.
          </p>

          <ol className="mt-7 divide-y divide-[#EAEAEA] border-y border-[#EAEAEA]">
            {steps.map((s) => (
              <li key={s.num} className="flex gap-5 py-4">
                <span className="text-xl font-medium text-[#1A1A1A] shrink-0 tabular-nums">
                  {s.num}
                </span>
                <div>
                  <p className="text-sm font-medium text-[#1A1A1A]">{s.title}</p>
                  <p className="text-xs sm:text-sm text-[#666666] mt-0.5">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="px-6 py-3.5 bg-[#1A1A1A] text-white text-xs font-medium uppercase tracking-[0.18em] hover:bg-black transition-colors"
            >
              Choose a Gift
            </Link>
            <Link
              href="/gifting"
              className="px-6 py-3.5 border border-[#1A1A1A] text-[#1A1A1A] text-xs font-medium uppercase tracking-[0.18em] hover:bg-[#F7F7F7] transition-colors"
            >
              How It Works
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 order-1 lg:order-2">
          <div className="relative aspect-[4/5] max-h-[540px] mx-auto overflow-hidden border border-[#EAEAEA] bg-[#F7F7F7]">
            <Image
              src="/images/gifting/gift-box.jpg"
              alt="Meyora Bags signature gift box with handwritten card"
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

/** Fixed vertical "Our Reviews" tab on the left edge of the home page. */
export function ReviewsTab() {
  return (
    <a
      href="#reviews"
      aria-label="Jump to customer reviews"
      className="fixed left-0 top-[58%] z-30 flex flex-col items-center gap-2 rounded-r-2xl bg-[#1A1A1A] px-2 py-4 text-white shadow-[0_2px_12px_rgba(0,0,0,0.25)] hover:bg-black transition-colors no-print"
    >
      <Star className="w-4 h-4 fill-[#FFC93C] text-[#FFC93C]" />
      <span className="text-sm font-medium tracking-wide [writing-mode:vertical-rl]">
        Our Reviews
      </span>
    </a>
  );
}

/** Entry point for shop owners. Hidden once a wholesale session is open. */
export function WholesaleCtaSection() {
  const { settings, isWholesale, setIsUnlockOpen } = useStore();
  if (!settings.wholesale.enabled || isWholesale) return null;

  return (
    <section
      aria-labelledby="wholesale-cta-heading"
      className="mt-12 sm:mt-20 bg-[#111111] text-white"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-white/60">
            For shop owners &amp; resellers
          </p>
          <h2
            id="wholesale-cta-heading"
            className="mt-3 text-3xl sm:text-4xl font-light leading-tight"
          >
            Buying for your shop? See our full range at wholesale rates.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-white/70 max-w-xl leading-relaxed">
            Browse every design online, with pack prices and quantities. Wholesale rates
            open with a one-time access code from us. Orders start at{" "}
            {formatInr(settings.wholesale.minOrderValue)}.
          </p>
        </div>
        <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
          <button
            type="button"
            onClick={() => setIsUnlockOpen(true)}
            className="h-12 px-6 bg-white text-black text-xs font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-2 hover:bg-[#EEEEEE] transition-colors"
          >
            <Lock className="w-4 h-4" />I have an access code
          </button>
          <a
            href={waLink(
              settings.wholesale.enquiryWhatsapp,
              "Hi Meyora Bags, I'm a shop owner and would like a wholesale access code."
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="h-12 px-6 border border-white/40 text-white text-xs font-semibold uppercase tracking-[0.18em] flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            Request a code on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
