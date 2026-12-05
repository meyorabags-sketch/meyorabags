"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import { InstagramIcon } from "@/components/ui/Primitives";

export default function AboutPage() {
  const { settings } = useStore();

  const pillars = [
    {
      num: "01",
      title: "Curated Silhouettes",
      body: "From delicate floral embroidery and woven metallics to structured day totes, every piece is chosen for unmistakable poise and tactile detail.",
    },
    {
      num: "02",
      title: "Thoughtful Hardware",
      body: "Brushed soft champagne clasps, reinforced stitching, and versatile straps ensure each handbag carries effortlessly from morning errands to celebration nights.",
    },
    {
      num: "03",
      title: "Personal Atelier Care",
      body: `Rooted in Meerut by ${settings.founderName}, every parcel is inspected by hand and backed by warm, personal WhatsApp styling support.`,
    },
  ];

  return (
    <>
      <section className="bg-sage-tint border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="eyebrow">Our Story</p>
            <h1 className="h-display text-4xl sm:text-5xl lg:text-[54px] text-ink">
              Timeless craft, carried <em>with quiet poise</em>
            </h1>
            <p className="text-base sm:text-lg text-ink-soft leading-relaxed max-w-xl">
              Hi, I’m {settings.founderName}, founder of Meyora Bags — an independent
              handbag boutique dedicated to tactile elegance and everyday accessibility.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-md aspect-[3/4] border border-line bg-ivory overflow-hidden rounded-[2px]">
              <Image
                src="/images/story/atelier.jpg"
                alt="Meyora Bags boutique collection display"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 448px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-20 space-y-6 text-base sm:text-lg leading-relaxed text-ink-soft">
        <blockquote className="border-l-2 border-champagne pl-6 py-2 font-serif text-2xl sm:text-3xl text-ink italic">
          “A thoughtfully crafted bag does more than carry essentials — it quietly
          completes the mood of your entire day.”
        </blockquote>

        <p>
          Operating from {settings.address}, {settings.cityStatePin}, Meyora Bags
          curates small-batch women’s handbags, embroidered festive minis, and
          versatile everyday slings under Meenakshi Traders.
        </p>
        <p>
          Whether you’re stepping into a morning presentation with our Dual-Tone
          Structured Tote or dressing for a family sangeet with our Olive Floral
          Embroidered Studded Handbag, we believe luxury finishes and champagne-toned
          hardware should feel joyful and approachable.
        </p>
        <p>
          Every bag is personally checked before dispatch, packed inside protective
          wrapping, and supported directly on WhatsApp whenever you need live colour
          references or gifting advice.
        </p>

        <div className="pt-6 border-t border-line flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-xs text-ink-soft">With warmth and gratitude,</p>
            <p className="font-serif text-3xl text-ink mt-1">{settings.founderName}</p>
            <p className="text-[11px] uppercase tracking-[0.2em] text-champagne-deep mt-0.5">
              Founder, Meyora Bags
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px] hover:bg-olive-hover transition-colors"
            >
              <span>Shop the Collection</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3.5 border border-olive text-ink text-xs font-semibold uppercase tracking-[0.16em] rounded-[2px] hover:bg-sage-tint transition-colors"
            >
              <InstagramIcon className="w-4 h-4 text-champagne-deep" />
              <span>{settings.instagramHandle}</span>
            </a>
          </div>
        </div>
      </section>

      <section className="bg-sage-tint border-y border-line py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          {pillars.map((p) => (
            <div
              key={p.num}
              className="border border-line bg-elevated p-6 sm:p-8 rounded-[2px]"
            >
              <p className="font-serif text-3xl text-champagne-deep">{p.num}</p>
              <h2 className="font-serif text-2xl text-ink mt-3">{p.title}</h2>
              <p className="text-sm text-ink-soft mt-2 leading-relaxed">{p.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
