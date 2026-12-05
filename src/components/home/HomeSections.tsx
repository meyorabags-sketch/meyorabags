"use client";

import {
  ArrowRight,
  HandHeart,
  RotateCcw,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useMemo } from "react";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/components/StoreProvider";
import { InstagramIcon, SectionHeader } from "@/components/ui/Primitives";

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

  const [leadCategory, ...otherCategories] = categories;

  const countFor = (catId: string) =>
    products.filter((p) => p.categoryId === catId).length;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20">
      <SectionHeader
        eyebrow="The Collection"
        title="Shop by"
        italicSuffix="style"
        description="Handcrafted silhouettes proportioned for everyday poise and luminous celebrations."
        actionLabel="Browse Catalogue"
        actionHref="/shop"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {leadCategory && (
          <Link
            href={`/shop?category=${leadCategory.slug}`}
            className="lg:col-span-5 group relative min-h-[340px] sm:min-h-[420px] lg:min-h-[540px] border border-line bg-sage-tint overflow-hidden rounded-[2px] flex items-end"
          >
            <Image
              src={leadCategory.imageUrl}
              alt={leadCategory.name}
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-olive/85 via-olive/25 to-transparent"
            />
            <div className="relative z-10 p-6 sm:p-8 w-full flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-champagne-soft mb-1">
                  01 · {countFor(leadCategory.id)} {countFor(leadCategory.id) === 1 ? "Piece" : "Pieces"}
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl text-ivory">
                  {leadCategory.name}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-ivory/85 max-w-xs">
                  {leadCategory.description}
                </p>
              </div>
              <span className="w-10 h-10 bg-ivory text-ink rounded-[2px] inline-flex items-center justify-center shrink-0 group-hover:bg-champagne-soft transition-colors">
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>
        )}

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          {otherCategories.slice(0, 4).map((cat, idx) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group relative min-h-[240px] sm:min-h-[260px] border border-line bg-sage-tint overflow-hidden rounded-[2px] flex items-end"
            >
              <Image
                src={cat.imageUrl}
                alt={cat.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 29vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-olive/85 via-olive/25 to-transparent"
              />
              <div className="relative z-10 p-5 w-full flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-champagne-soft mb-1">
                    0{idx + 2} · {countFor(cat.id)} {countFor(cat.id) === 1 ? "Piece" : "Pieces"}
                  </p>
                  <h3 className="font-serif text-xl sm:text-2xl text-ivory">
                    {cat.name}
                  </h3>
                </div>
                <span className="w-9 h-9 bg-ivory/95 text-ink rounded-[2px] inline-flex items-center justify-center shrink-0 group-hover:bg-champagne-soft transition-colors">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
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
  const { reviews } = useStore();

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="bg-sage/25 border-b border-line py-16 sm:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Kind Words"
          title="Loved by our"
          italicSuffix="customers"
          description="Notes from women carrying Meyora silhouettes across weddings, workdays, and weekends."
          centered
        />

        <ul className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
          {reviews.slice(0, 4).map((rev) => (
            <li
              key={rev.id}
              className="flex flex-col justify-between border border-line bg-elevated p-6 sm:p-8 rounded-[2px]"
            >
              <div>
                <div
                  className="flex items-center gap-1"
                  aria-label={`${rev.rating} out of 5 stars`}
                >
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-3.5 h-3.5 fill-champagne text-champagne"
                    />
                  ))}
                </div>
                <blockquote className="mt-4 font-serif text-lg sm:text-[19px] leading-relaxed text-ink">
                  “{rev.comment}”
                </blockquote>
              </div>

              <footer className="mt-6 pt-4 border-t border-line flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="w-9 h-9 rounded-full bg-sage-tint border border-line flex items-center justify-center font-serif text-base text-champagne-deep shrink-0"
                >
                  {rev.authorName.charAt(0)}
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">{rev.authorName}</p>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-ink-soft">
                    Verified Buyer
                  </p>
                </div>
              </footer>
            </li>
          ))}
        </ul>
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
