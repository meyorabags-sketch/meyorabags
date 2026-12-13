"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Heart, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { discountPercent, formatInr } from "@/lib/format";
import { useStore } from "@/components/StoreProvider";
import { PackQuantity } from "@/components/wholesale/PackQuantity";

export function QuickViewModal() {
  const {
    quickViewProduct,
    closeQuickView,
    addToCart,
    toggleFavourite,
    isFavourite,
    isWholesale,
  } = useStore();

  const [selectedColorId, setSelectedColorId] = useState<string>("");
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!quickViewProduct) return;
    const defaultVariant =
      quickViewProduct.colors.find((c) => c.stock > 0) ?? quickViewProduct.colors[0];
    setSelectedColorId(defaultVariant?.id ?? "");
    setActiveImageIdx(0);
    setQuantity(
      quickViewProduct.viewMode === "wholesale" && quickViewProduct.wholesale
        ? quickViewProduct.wholesale.packSize
        : 1
    );
  }, [quickViewProduct]);

  useEffect(() => {
    if (!quickViewProduct) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeQuickView();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [quickViewProduct, closeQuickView]);

  if (!quickViewProduct) return null;

  const variant =
    quickViewProduct.colors.find((c) => c.id === selectedColorId) ??
    quickViewProduct.colors[0];
  const images =
    variant && variant.images.length > 0
      ? variant.images
      : quickViewProduct.colors.flatMap((c) => c.images).slice(0, 4);
  const currentImg = images[activeImageIdx] ?? images[0];
  const saved = discountPercent(quickViewProduct.mrp, quickViewProduct.price);
  const fav = isFavourite(quickViewProduct.id);
  const outOfStock = !variant || variant.stock <= 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view: ${quickViewProduct.name}`}
    >
      <div
        className="fixed inset-0 bg-ink/55 backdrop-blur-[2px] transition-opacity"
        onClick={closeQuickView}
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-ivory border border-line rounded-[2px] shadow-2xl grid grid-cols-1 md:grid-cols-12">
        <button
          type="button"
          onClick={closeQuickView}
          aria-label="Close quick view"
          className="absolute top-3 right-3 z-20 w-9 h-9 flex items-center justify-center rounded-[2px] bg-ivory/95 border border-line text-ink hover:bg-sage-tint transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Image Column */}
        <div className="md:col-span-6 bg-sage-tint/45 border-b md:border-b-0 md:border-r border-line p-4 sm:p-5 flex flex-col gap-3">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-sage-tint border border-line/70">
            {currentImg ? (
              <img
                src={currentImg}
                alt={quickViewProduct.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs uppercase tracking-[0.16em] text-ink-soft">
                Meyora Studio
              </div>
            )}
            {saved > 0 && (
              <span className="absolute top-2.5 left-2.5 px-2.5 py-1 bg-olive text-ivory text-[10px] font-semibold uppercase tracking-[0.16em] rounded-[2px]">
                Save {saved}%
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {images.slice(0, 5).map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImageIdx(i)}
                  aria-label={`View image ${i + 1}`}
                  className={`w-14 h-16 shrink-0 rounded-[2px] overflow-hidden border transition-colors ${
                    i === activeImageIdx
                      ? "border-olive ring-1 ring-olive"
                      : "border-line hover:border-ink-soft"
                  }`}
                >
                  <img
                    src={img}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Product Details Column */}
        <div className="md:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div>
            <p className="eyebrow text-champagne-deep">
              {quickViewProduct.categoryName} · Meyora Atelier
            </p>
            <h2 className="mt-1.5 font-serif text-2xl sm:text-[26px] leading-snug text-ink pr-8">
              {quickViewProduct.name}
            </h2>

            <div className="mt-3 flex items-baseline gap-2.5 tabular-nums">
              <span className="text-xl font-semibold text-ink">
                {formatInr(quickViewProduct.price)}
                {isWholesale && quickViewProduct.wholesale && (
                  <span className="text-xs font-normal text-ink-soft"> / pc</span>
                )}
              </span>
              {quickViewProduct.mrp > quickViewProduct.price && (
                <span className="text-sm text-ink-soft line-through">
                  {formatInr(quickViewProduct.mrp)}
                </span>
              )}
              {saved > 0 && !isWholesale && (
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-champagne-deep">
                  {saved}% Off
                </span>
              )}
            </div>

            <p className="mt-3 text-xs sm:text-sm leading-relaxed text-ink-soft line-clamp-3">
              {quickViewProduct.shortDescription}
            </p>

            {/* Colour Swatches */}
            <div className="mt-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink">
                Colour:{" "}
                <span className="font-normal text-ink-soft">
                  {variant?.colorName ?? "Standard"}
                </span>
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {quickViewProduct.colors.map((c) => {
                  const selected = c.id === variant?.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setSelectedColorId(c.id);
                        setActiveImageIdx(0);
                      }}
                      title={c.colorName}
                      aria-label={`Select colour ${c.colorName}`}
                      className={`h-8 px-2.5 rounded-[2px] border flex items-center gap-2 text-xs transition-colors ${
                        selected
                          ? "border-olive bg-sage-tint/60 text-ink font-medium"
                          : "border-line bg-elevated text-ink-soft hover:border-ink-soft"
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-ink/25 shrink-0 flex items-center justify-center"
                        style={{ backgroundColor: c.colorHex }}
                      >
                        {selected && <Check className="w-2.5 h-2.5 text-ivory drop-shadow" />}
                      </span>
                      <span>{c.colorName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Key Specifications */}
            <div className="mt-4 pt-4 border-t border-line/80 grid grid-cols-2 gap-2 text-xs text-ink-soft">
              <div>
                <span className="uppercase tracking-[0.12em] text-[10px] block text-champagne-deep font-semibold">
                  Material
                </span>
                <span className="text-ink">{quickViewProduct.material}</span>
              </div>
              <div>
                <span className="uppercase tracking-[0.12em] text-[10px] block text-champagne-deep font-semibold">
                  Dimensions
                </span>
                <span className="text-ink">{quickViewProduct.dimensions}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {isWholesale && quickViewProduct.wholesale && (
              <PackQuantity
                terms={quickViewProduct.wholesale}
                quantity={quantity}
                stock={variant?.stock ?? 0}
                onChange={setQuantity}
              />
            )}

            {/* Quantity & Add to Bag */}
            <div className="flex items-center gap-2.5">
              {isWholesale && quickViewProduct.wholesale ? null : (
              <div className="flex items-center border border-line bg-elevated rounded-[2px] h-11">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-9 h-full flex items-center justify-center text-ink hover:bg-sage-tint/60 transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-xs font-semibold tabular-nums text-ink">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() =>
                    setQuantity((q) => Math.min(variant?.stock ?? 10, q + 1))
                  }
                  className="w-9 h-full flex items-center justify-center text-ink hover:bg-sage-tint/60 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              )}

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => {
                  if (!variant) return;
                  const added = addToCart(quickViewProduct, variant.id, quantity, true);
                  if (added) closeQuickView();
                }}
                className="flex-1 h-11 bg-olive hover:bg-olive-hover disabled:bg-sage/60 text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px] flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{outOfStock ? "Sold Out" : "Add to Bag"}</span>
              </button>

              <button
                type="button"
                aria-label={fav ? "Remove from saved" : "Save piece"}
                onClick={() =>
                  toggleFavourite(quickViewProduct.id, quickViewProduct.name)
                }
                className="w-11 h-11 shrink-0 border border-line bg-elevated hover:border-olive rounded-[2px] flex items-center justify-center text-ink transition-colors"
              >
                <Heart
                  className={`w-4 h-4 ${fav ? "fill-olive text-olive" : "text-ink"}`}
                />
              </button>
            </div>

            <Link
              href={`/products/${quickViewProduct.slug}`}
              onClick={closeQuickView}
              className="w-full h-10 border border-line hover:border-olive bg-elevated rounded-[2px] text-[11px] font-semibold uppercase tracking-[0.18em] text-ink flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>View Full Details & Craft Notes</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
