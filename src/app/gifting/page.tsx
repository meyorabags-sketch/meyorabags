"use client";

import Link from "next/link";
import { GiftingHighlightSection } from "@/components/home/HomeSections";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/components/StoreProvider";
import { SectionHeader } from "@/components/ui/Primitives";

export default function GiftingPage() {
  const { products, settings } = useStore();
  const giftable = products.slice(0, 4);

  const faqs = [
    {
      q: "Can I add a gift box to any bag?",
      a: "Yes. Every handbag, sling, embroidered clutch, and tote in our store can be gift-wrapped in our bag drawer or at checkout.",
    },
    {
      q: "How much does the signature gift wrap cost?",
      a: `Our warm ivory linen gift box, soft champagne satin ribbon, and handwritten note card are ₹${settings.giftWrapFee} per order.`,
    },
    {
      q: "What goes on the handwritten note card?",
      a: "Any personal message up to 200 characters. We hand-write your message on textured cotton stationery and tuck it inside the box. Prices are never displayed.",
    },
    {
      q: "Can you ship directly to the recipient?",
      a: "Yes! Simply enter your recipient's delivery address and phone number at checkout. No price invoice is placed inside the gift parcel.",
    },
  ];

  return (
    <>
      <section className="bg-sage-tint border-b border-line py-14 sm:py-20 px-4 text-center">
        <p className="eyebrow">Signature Gifting</p>
        <h1 className="h-display mt-3 mx-auto max-w-3xl text-4xl sm:text-6xl text-ink">
          The bag is the gift. <em>We take care of the rest.</em>
        </h1>
      </section>

      <GiftingHighlightSection />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <SectionHeader
          eyebrow="Curated Gift Ideas"
          title="Most gifted"
          italicSuffix="silhouettes"
          actionLabel="Explore All Bags"
          actionHref="/shop"
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {giftable.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <h2 className="h-display text-3xl text-center text-ink mb-8">
          Good to <em>know</em>
        </h2>
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((item) => (
            <details key={item.q} className="group py-4">
              <summary className="cursor-pointer list-none font-semibold text-sm sm:text-base text-ink flex items-center justify-between">
                <span>{item.q}</span>
                <span className="text-champagne-deep font-serif text-xl group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="mt-2.5 text-sm text-ink-soft leading-relaxed">
                {item.a}
              </p>
            </details>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link
            href="/shop"
            className="inline-flex px-7 py-3.5 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px] hover:bg-olive-hover transition-colors"
          >
            Choose a Bag to Gift
          </Link>
        </div>
      </section>
    </>
  );
}
