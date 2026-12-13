"use client";

import { Eye, Heart, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { formatInr } from "@/lib/format";
import type { Product } from "@/lib/types";
import { defaultAddQuantity } from "@/lib/wholesale";

export function ProductCard({
  product,
}: {
  product: Product;
  indexLabel?: string;
}) {
  const { addToCart, openQuickView, toggleFavourite, isFavourite, settings } =
    useStore();
  const isWholesaleView = product.viewMode === "wholesale" && Boolean(product.wholesale);
  const initialIndex = Math.max(
    0,
    product.colors.findIndex((c) => c.stock > 0)
  );
  const [selectedColorIdx] = useState(initialIndex);

  const variant = product.colors[selectedColorIdx] ?? product.colors[0];
  const images = useMemo(() => {
    const list = (variant?.images ?? []).filter(Boolean);
    return list.length > 0 ? list : ["/images/story/atelier.jpg"];
  }, [variant]);
  const saved = isFavourite(product.id);
  const outOfStock = !variant || variant.stock <= 0;

  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeImage, setActiveImage] = useState(0);
  const multiple = images.length > 1;

  const onCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el || el.clientWidth === 0) return;
    setActiveImage(Math.round(el.scrollLeft / el.clientWidth));
  };

  // Desktop pointers: hovering previews the second image, leaving returns to the first.
  const showImage = (index: number) => {
    const el = carouselRef.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
  };

  return (
    <article className="group flex flex-col bg-white">
      {/* Clean Portrait Frame with Bottom-Left Stacked Quick View & Add to Bag Box (Img 1) */}
      <div
        className="relative aspect-[3/4] bg-[#F7F7F7] overflow-hidden"
        onPointerEnter={(e) => {
          if (multiple && e.pointerType === "mouse") showImage(1);
        }}
        onPointerLeave={(e) => {
          if (multiple && e.pointerType === "mouse") showImage(0);
        }}
      >
        <div className="fx-tilt absolute inset-0">
          {/* Swipe sideways on the image to move through the product's photos */}
          <div
            ref={carouselRef}
            onScroll={multiple ? onCarouselScroll : undefined}
            className="card-carousel flex h-full w-full overflow-x-auto no-scrollbar snap-x snap-mandatory"
          >
            {images.map((src, idx) => (
              <Link
                key={`${src}-${idx}`}
                href={`/products/${product.slug}`}
                tabIndex={idx === 0 ? 0 : -1}
                aria-hidden={idx === 0 ? undefined : true}
                draggable={false}
                className="relative block h-full w-full shrink-0 snap-center"
              >
                <Image
                  src={src}
                  alt={idx === 0 ? product.name : `${product.name} view ${idx + 1}`}
                  fill
                  draggable={false}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover"
                />
              </Link>
            ))}
          </div>
        </div>

        {multiple && (
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 pointer-events-none"
          >
            {images.slice(0, 5).map((_, idx) => (
              <span
                key={idx}
                className={`h-1 rounded-full transition-all duration-300 ${
                  idx === activeImage
                    ? "w-3 bg-[#1A1A1A]"
                    : "w-1 bg-[#1A1A1A]/35"
                }`}
              />
            ))}
          </div>
        )}

        {outOfStock && (
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-black text-white text-[10px] font-semibold tracking-[0.14em] uppercase pointer-events-none">
            Sold Out
          </span>
        )}

        {/* Top-Right Subtle Wishlist Heart */}
        <button
          type="button"
          onClick={() => toggleFavourite(product.id, product.name)}
          aria-label={
            saved
              ? `Remove ${product.name} from favourites`
              : `Save ${product.name} to favourites`
          }
          aria-pressed={saved}
          className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-white/90 hover:bg-white text-[#1A1A1A] lg:opacity-0 lg:group-hover:opacity-100 transition-opacity"
        >
          <Heart
            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${saved ? "fill-[#1A1A1A] text-[#1A1A1A]" : "text-[#1A1A1A]"}`}
          />
        </button>

        {/* Bottom-Left Stacked White Icon Square Box (Quick View Eye + Shopping Bag) */}
        <div className="absolute bottom-0 left-0 z-10 flex flex-col bg-white border-t border-r border-[#EEEEEE] divide-y divide-[#EEEEEE]">
          <button
            type="button"
            onClick={() => openQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            title="Quick View"
            className="w-8 h-8 sm:w-11 sm:h-11 flex items-center justify-center text-[#1A1A1A] hover:bg-[#F5F5F5] transition-colors"
          >
            <Eye className="w-3.5 h-3.5 sm:w-[18px] sm:h-[18px] stroke-[1.5]" />
          </button>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() =>
              variant && addToCart(product, variant.id, defaultAddQuantity(product), true)
            }
            aria-label={outOfStock ? "Sold out" : `Add ${product.name} to bag`}
            title={
              outOfStock
                ? "Sold Out"
                : isWholesaleView
                ? `Add a pack of ${product.wholesale?.packSize} to bag`
                : "Add to Bag"
            }
            className="w-8 h-8 sm:w-11 sm:h-11 flex items-center justify-center text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5 sm:w-[18px] sm:h-[18px] stroke-[1.5]" />
          </button>
        </div>
      </div>

      {/* Crisp Title & Price Only Below Image (Img 1 Layout) */}
      <div className="pt-3 pb-1">
        <Link
          href={`/products/${product.slug}`}
          className="text-[14px] sm:text-[15px] font-medium text-[#1A1A1A] hover:text-[#666666] transition-colors line-clamp-1 block"
        >
          {product.name}
        </Link>

        <div className="mt-1 flex items-baseline gap-2 tabular-nums">
          <span className="text-[13px] sm:text-sm font-medium text-[#1A1A1A]">
            {formatInr(product.price)}
          </span>
          {product.mrp > product.price && (
            <span className="text-xs text-[#888888] line-through">
              {formatInr(product.mrp)}
            </span>
          )}
          {isWholesaleView && (
            <span className="text-[11px] text-[#666666]">/ pc</span>
          )}
        </div>

        {isWholesaleView && product.wholesale && (
          <p className="mt-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 bg-black text-white text-[10px] font-semibold uppercase tracking-[0.1em]">
            Pack of {product.wholesale.packSize}
            {!product.wholesale.allowLoose && " · packs only"}
          </p>
        )}
        {!isWholesaleView &&
          product.wholesaleAvailable &&
          settings.wholesale.enabled &&
          settings.wholesale.showWholesaleBadge && (
            <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#666666] border border-[#DDDDDD] inline-block px-1.5 py-0.5">
              Also in wholesale
            </p>
          )}
      </div>
    </article>
  );
}
