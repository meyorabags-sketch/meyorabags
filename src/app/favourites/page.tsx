"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/components/StoreProvider";
import { SectionHeader } from "@/components/ui/Primitives";

export default function FavouritesPage() {
  const { products, favourites } = useStore();
  const savedProducts = products.filter((p) => favourites.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <SectionHeader
        eyebrow="Saved Edit"
        title="Your"
        italicSuffix="favourites"
        description="Handbags you've saved for upcoming occasions and everyday wardrobes."
        actionLabel="Continue Shopping"
        actionHref="/shop"
      />

      {savedProducts.length === 0 ? (
        <div className="border border-line bg-elevated rounded-[2px] p-12 text-center max-w-xl mx-auto">
          <Heart className="w-9 h-9 text-champagne-deep mx-auto mb-4" />
          <h2 className="font-serif text-2xl text-ink">No saved bags yet</h2>
          <p className="text-sm text-ink-soft mt-2">
            Tap the heart icon on any handbag to curate your personal shortlist.
          </p>
          <Link
            href="/shop"
            className="inline-flex mt-6 px-6 py-3 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px]"
          >
            Browse Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {savedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
