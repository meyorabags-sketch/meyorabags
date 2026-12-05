"use client";

import { Eye, Heart, ShoppingBag, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { discountPercent, formatInr } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductCard({
  product,
  indexLabel,
}: {
  product: Product;
  indexLabel?: string;
}) {
  const { addToCart, openQuickView, toggleFavourite, isFavourite } = useStore();
  const initialIndex = Math.max(
    0,
    product.colors.findIndex((c) => c.stock > 0)
  );
  const [selectedColorIdx, setSelectedColorIdx] = useState(initialIndex);

  const variant = product.colors[selectedColorIdx] ?? product.colors[0];
  const primaryImage = variant?.images[0] ?? "/images/story/atelier.jpg";
  const secondaryImage = variant?.images[1];
  const offPct = discountPercent(product.mrp, product.price);
  const saved = isFavourite(product.id);
  const outOfStock = !variant || variant.stock <= 0;
  const lowStock = Boolean(variant && variant.stock > 0 && variant.stock <= 4);

  return (
    <article className="group flex flex-col bg-elevated border border-line rounded-[2px] overflow-hidden transition-colors hover:border-champagne">
      {/* 3:4 Portrait Frame with Smooth Second-Image Hover Crossfade */}
      <div className="relative aspect-[3/4] bg-sage-tint overflow-hidden border-b border-line">
        <Link
          href={`/products/${product.slug}`}
          className="block relative w-full h-full"
          aria-label={`View ${product.name}`}
        >
          <Image
            src={primaryImage}
            alt={`${product.name} in ${variant?.colorName ?? "signature"}`}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-cover transition-all duration-700 ${
              secondaryImage ? "group-hover:opacity-0" : "group-hover:scale-[1.04]"
            } ${outOfStock ? "opacity-70" : ""}`}
          />
          {secondaryImage && (
            <Image
              src={secondaryImage}
              alt={`${product.name} alternate angle`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100"
            />
          )}
        </Link>

        {/* Corner Editorial Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 pointer-events-none">
          {indexLabel && (
            <span className="px-2 py-0.5 bg-ivory/95 border border-line text-ink text-[10px] font-semibold tracking-[0.18em] uppercase rounded-[2px]">
              {indexLabel}
            </span>
          )}
          {outOfStock ? (
            <span className="px-2 py-0.5 bg-olive text-ivory text-[10px] font-semibold tracking-[0.14em] uppercase rounded-[2px]">
              Sold Out
            </span>
          ) : product.isBestseller ? (
            <span className="px-2 py-0.5 bg-olive text-ivory text-[10px] font-semibold tracking-[0.14em] uppercase rounded-[2px]">
              Bestseller
            </span>
          ) : product.isNew ? (
            <span className="px-2 py-0.5 bg-sage text-ink text-[10px] font-semibold tracking-[0.14em] uppercase rounded-[2px]">
              New
            </span>
          ) : null}
          {offPct > 0 && !outOfStock && (
            <span className="px-2 py-0.5 bg-champagne-soft/95 border border-champagne/40 text-ink text-[10px] font-semibold tracking-[0.14em] uppercase rounded-[2px]">
              Save {offPct}%
            </span>
          )}
        </div>

        {/* 40px Accessible Wishlist & Quick View Action Stack */}
        <div className="absolute top-1.5 right-1.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleFavourite(product.id, product.name)}
            aria-label={
              saved
                ? `Remove ${product.name} from favourites`
                : `Save ${product.name} to favourites`
            }
            aria-pressed={saved}
            className="w-10 h-10 flex items-center justify-center bg-ivory/90 hover:bg-ivory border border-line text-ink rounded-[2px] transition-colors"
          >
            <Heart
              className={`w-4 h-4 ${
                saved ? "fill-champagne-deep text-champagne-deep" : "text-ink"
              }`}
            />
          </button>
          <button
            type="button"
            onClick={() => openQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            title="Quick View"
            className="w-10 h-10 flex items-center justify-center bg-ivory/90 hover:bg-ivory border border-line text-ink rounded-[2px] transition-colors"
          >
            <Eye className="w-4 h-4 text-ink" />
          </button>
        </div>

        {/* Low Stock Ribbon */}
        {lowStock && (
          <div className="absolute bottom-2 left-2.5 px-2 py-0.5 bg-ivory/95 border border-line text-[10px] font-semibold tracking-[0.08em] uppercase text-ink rounded-[2px] pointer-events-none">
            Only {variant.stock} left
          </div>
        )}
      </div>

      {/* Card Copy & Quick Add CTA */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft truncate">
              {product.categoryName}
            </span>
            {product.reviewCount > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ink shrink-0 tabular-nums">
                <Star className="w-3 h-3 fill-champagne text-champagne" aria-hidden="true" />
                {product.ratingAverage.toFixed(1)}
              </span>
            )}
          </div>

          <Link
            href={`/products/${product.slug}`}
            className="font-serif text-[16px] sm:text-[17px] leading-[1.35] text-ink hover:text-champagne-deep transition-colors line-clamp-2 min-h-[2.7rem]"
          >
            {product.name}
          </Link>

          {/* Variant Colour Swatches */}
          <div className="mt-2.5 flex items-center gap-2 flex-wrap">
            {product.colors.map((c, idx) => {
              const active = idx === selectedColorIdx;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedColorIdx(idx)}
                  aria-label={`${c.colorName}${c.stock <= 0 ? " (Sold out)" : ""}`}
                  title={c.colorName}
                  className={`relative w-4 h-4 rounded-full border transition-transform ${
                    active
                      ? "ring-2 ring-olive ring-offset-2 ring-offset-elevated scale-105 border-olive"
                      : "border-line hover:scale-105"
                  } ${c.stock <= 0 ? "opacity-45" : ""}`}
                  style={{ backgroundColor: c.colorHex }}
                />
              );
            })}
            <span className="text-[11px] text-ink-soft ml-0.5 truncate">
              {variant?.colorName}
            </span>
          </div>
        </div>

        <div className="pt-2.5 border-t border-line/70 space-y-2.5">
          <div className="flex items-baseline gap-2 flex-wrap tabular-nums">
            <span className="text-sm sm:text-[15px] font-semibold text-ink">
              {formatInr(product.price)}
            </span>
            {product.mrp > product.price && (
              <>
                <span className="text-xs text-ink-soft line-through">
                  {formatInr(product.mrp)}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-champagne-deep">
                  {offPct}% OFF
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => variant && addToCart(product, variant.id, 1, true)}
            className={`w-full min-h-[42px] px-3 text-[11px] font-semibold uppercase tracking-[0.16em] rounded-[2px] border inline-flex items-center justify-center gap-2 transition-colors ${
              outOfStock
                ? "bg-sage-tint text-ink-soft border-line cursor-not-allowed"
                : "bg-ivory text-ink border-olive hover:bg-olive hover:text-ivory"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{outOfStock ? "Sold Out" : "Add to Bag"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
