"use client";

import {
  ChevronDown,
  Gift,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useMemo, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/components/StoreProvider";
import { SectionHeader, WhatsAppIcon } from "@/components/ui/Primitives";
import {
  discountPercent,
  formatInr,
  formatOrderDate,
  sanitizeWhatsappUrl,
} from "@/lib/format";
import { getRelatedProducts } from "@/lib/services/storefront";
import type { Product } from "@/lib/types";

export function ProductDetailView({ productSlug }: { productSlug: string }) {
  const router = useRouter();
  const {
    products,
    reviews,
    settings,
    customer,
    addToCart,
    toggleFavourite,
    isFavourite,
    canCustomerReviewProduct,
    submitProductReview,
    loginDemoCustomer,
  } = useStore();

  const product: Product | undefined = useMemo(
    () => products.find((p) => p.slug === productSlug),
    [products, productSlug]
  );

  const initialColorIdx = useMemo(() => {
    if (!product) return 0;
    const idx = product.colors.findIndex((c) => c.stock > 0);
    return idx >= 0 ? idx : 0;
  }, [product]);

  const [selectedColorIdx, setSelectedColorIdx] = useState(initialColorIdx);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [openSection, setOpenSection] = useState<string>("description");

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-ink mb-3">Bag not found</h1>
        <p className="text-sm text-ink-soft mb-6">
          This piece may have moved or sold out.
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center justify-center px-6 py-3 bg-olive text-ivory text-xs font-semibold uppercase tracking-widest rounded-[2px]"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const activeVariant = product.colors[selectedColorIdx] ?? product.colors[0];
  const images = activeVariant?.images ?? ["/images/story/atelier.jpg"];
  const safeImageIdx = Math.min(selectedImageIdx, Math.max(0, images.length - 1));
  const mainImage = images[safeImageIdx] ?? "/images/story/atelier.jpg";

  const outOfStock = !activeVariant || activeVariant.stock <= 0;
  const lowStock = Boolean(
    activeVariant && activeVariant.stock > 0 && activeVariant.stock <= 4
  );
  const offPct = discountPercent(product.mrp, product.price);
  const saved = isFavourite(product.id);
  const productReviews = reviews.filter((r) => r.productId === product.id);
  const related = getRelatedProducts(product, products);
  const canReview = canCustomerReviewProduct(product.id);
  const primaryWhatsApp = settings.whatsappNumbers[0] ?? "918650045778";

  const handleSelectColor = (idx: number) => {
    setSelectedColorIdx(idx);
    setSelectedImageIdx(0);
    setQuantity(1);
  };

  const handleBuyNow = () => {
    if (!activeVariant) return;
    const ok = addToCart(product, activeVariant.id, quantity, false);
    if (ok) router.push("/checkout");
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewComment.trim()) return;
    const ok = submitProductReview({
      productId: product.id,
      rating: reviewRating,
      title: reviewTitle,
      comment: reviewComment,
    });
    if (ok) {
      setReviewTitle("");
      setReviewComment("");
      setReviewRating(5);
    }
  };

  const accordions = [
    {
      id: "description",
      title: "Description",
      content: product.description,
    },
    {
      id: "specs",
      title: "Details, Material & Dimensions",
      content: `Material: ${product.material}. Dimensions: ${product.dimensions}.`,
    },
    {
      id: "care",
      title: "Care & Shipping",
      content: `${product.careInstructions} Dispatched in 2–4 working days from Meerut across India. Free shipping on prepaid orders; Cash on Delivery (+₹100) also available.`,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 text-xs text-ink-soft flex items-center gap-2 flex-wrap"
      >
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-ink">
          Shop
        </Link>
        <span>/</span>
        <Link href={`/shop?category=${product.categorySlug}`} className="hover:text-ink">
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="text-ink font-medium">{product.name}</span>
      </nav>

      {/* Main Split Gallery & Buy Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Vertical Thumbnail Rail + 3:4 Portrait Stage */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-3.5">
          <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible sm:w-20 shrink-0 no-scrollbar">
            {images.map((src, idx) => (
              <button
                key={`${activeVariant.id}-${idx}`}
                type="button"
                onClick={() => setSelectedImageIdx(idx)}
                aria-label={`View image ${idx + 1} of ${product.name}`}
                className={`relative w-16 h-20 sm:w-20 sm:h-24 shrink-0 border overflow-hidden rounded-[2px] bg-sage-tint transition-all ${
                  idx === safeImageIdx
                    ? "border-olive ring-1 ring-olive"
                    : "border-line opacity-75 hover:opacity-100"
                }`}
              >
                <Image
                  src={src}
                  alt={`${product.name} thumbnail ${idx + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>

          <div className="relative flex-1 aspect-[3/4] bg-sage-tint border border-line rounded-[2px] overflow-hidden">
            <Image
              src={mainImage}
              alt={`${product.name} in ${activeVariant?.colorName ?? "default"}`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            {outOfStock && (
              <span className="absolute top-4 left-4 px-3 py-1 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.16em] rounded-[2px]">
                Sold Out in {activeVariant?.colorName}
              </span>
            )}
          </div>
        </div>

        {/* Right: Sticky Buy Box */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6 bg-elevated border border-line p-6 sm:p-8 rounded-[2px]">
          <div className="space-y-2 border-b border-line pb-5">
            <div className="flex items-center justify-between gap-2">
              <Link
                href={`/shop?category=${product.categorySlug}`}
                className="eyebrow hover:text-ink"
              >
                {product.categoryName}
              </Link>
              {product.reviewCount > 0 && (
                <a
                  href="#reviews"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-ink hover:text-champagne-deep"
                >
                  <Star className="w-3.5 h-3.5 fill-champagne text-champagne" />
                  <span className="tabular-nums font-semibold">
                    {product.ratingAverage.toFixed(1)}
                  </span>
                  <span className="text-ink-soft">({product.reviewCount})</span>
                </a>
              )}
            </div>

            <h1 className="h-display text-2xl sm:text-3xl text-ink pt-1">
              {product.name}
            </h1>
            <p className="text-sm text-ink-soft leading-relaxed">
              {product.shortDescription}
            </p>

            <div className="pt-2 flex items-baseline gap-3 flex-wrap tabular-nums">
              <span className="text-2xl font-semibold text-ink">
                {formatInr(product.price)}
              </span>
              {product.mrp > product.price && (
                <>
                  <span className="text-base text-ink-soft line-through">
                    {formatInr(product.mrp)}
                  </span>
                  <span className="px-2 py-0.5 bg-sage/35 text-ink text-[10px] font-semibold uppercase tracking-wider rounded-[2px]">
                    Save {offPct}%
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] text-ink-soft">Inclusive of all taxes</p>
          </div>

          {/* Colour Selector */}
          <div>
            <div className="flex items-center justify-between mb-2.5 text-xs">
              <span>
                <span className="font-semibold text-ink">Colour:</span>{" "}
                <span className="text-ink-soft">{activeVariant?.colorName}</span>
              </span>
              {lowStock && (
                <span className="text-champagne-deep font-semibold uppercase tracking-wider text-[10px]">
                  Only {activeVariant.stock} left
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              {product.colors.map((c, idx) => {
                const active = idx === selectedColorIdx;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectColor(idx)}
                    aria-label={c.colorName}
                    className={`w-10 h-10 rounded-[2px] border-2 flex items-center justify-center transition-all ${
                      active
                        ? "border-olive"
                        : "border-line hover:border-champagne"
                    }`}
                  >
                    <span
                      className="w-7 h-7 rounded-[1px] border border-line"
                      style={{ backgroundColor: c.colorHex }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + Save Row, then Full-Width Prominent Add to Bag (TIB Polish) */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-line bg-ivory rounded-[2px] h-12">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="w-11 h-full flex items-center justify-center text-ink disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(activeVariant?.stock || 1, q + 1)
                    )
                  }
                  disabled={outOfStock || quantity >= (activeVariant?.stock || 1)}
                  aria-label="Increase quantity"
                  className="w-11 h-full flex items-center justify-center text-ink disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => toggleFavourite(product.id, product.name)}
                aria-pressed={saved}
                className="flex-1 h-12 px-4 border border-line bg-ivory hover:border-olive text-xs font-semibold uppercase tracking-[0.16em] text-ink rounded-[2px] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Heart
                  className={`w-4 h-4 ${
                    saved ? "fill-champagne-deep text-champagne-deep" : "text-ink"
                  }`}
                />
                <span>{saved ? "Saved to Favourites" : "Save"}</span>
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() =>
                activeVariant && addToCart(product, activeVariant.id, quantity, true)
              }
              className="w-full min-h-[54px] px-6 bg-olive text-ivory text-sm font-semibold uppercase tracking-[0.2em] rounded-[2px] hover:bg-olive-hover disabled:bg-sage-tint disabled:text-ink-soft disabled:cursor-not-allowed inline-flex items-center justify-center gap-2.5 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{outOfStock ? "Sold Out" : "Add to Bag"}</span>
            </button>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleBuyNow}
              className="w-full h-12 px-6 border border-olive text-olive text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px] hover:bg-sage-tint disabled:opacity-40 transition-colors"
            >
              Buy It Now
            </button>
          </div>

          {/* Direct WhatsApp Concierge Box (Chique Bags inspired) */}
          <div className="border border-[#25D366]/65 bg-ivory p-4 rounded-[2px]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#146B48] text-center mb-2.5">
              Need real-time photos or styling help?
            </p>
            <a
              href={sanitizeWhatsappUrl(
                primaryWhatsApp,
                `Hi Meyora Bags, I'd like to know more about ${product.name} (${formatInr(product.price)}).`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 border border-[#25D366] text-[#146B48] hover:bg-[#25D366] hover:text-white text-xs font-semibold uppercase tracking-[0.14em] rounded-[2px] flex items-center justify-center gap-2 transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Enquire on WhatsApp · {settings.contactPhone}</span>
            </a>
          </div>

          {/* Service Assurances */}
          <ul className="bg-sage-tint/70 border border-line p-4 rounded-[2px] space-y-2.5 text-xs text-ink-soft">
            <li className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-champagne-deep shrink-0" />
              <span>Free shipping on prepaid orders · Delivered across India</span>
            </li>
            <li className="flex items-center gap-2.5">
              <RotateCcw className="w-4 h-4 text-champagne-deep shrink-0" />
              <span>Defective item? Report within 48 hrs with parcel opening video</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Gift className="w-4 h-4 text-champagne-deep shrink-0" />
              <span>
                Add a Signature Gift Box &amp; note (+₹{settings.giftWrapFee}) ·{" "}
                <Link href="/gifting" className="underline text-ink">
                  Learn more
                </Link>
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-champagne-deep shrink-0" />
              <span>UPI, cards, net banking &amp; Cash on Delivery (+₹100)</span>
            </li>
          </ul>

          {/* Accordions */}
          <div className="divide-y divide-line border-y border-line">
            {accordions.map((acc) => {
              const isOpen = openSection === acc.id;
              return (
                <div key={acc.id} className="py-3.5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenSection(isOpen ? "" : acc.id)}
                    className="w-full flex items-center justify-between text-left text-sm font-semibold text-ink"
                  >
                    <span>{acc.title}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-ink-soft transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-sm text-ink-soft leading-relaxed">
                      {acc.content}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section id="reviews" className="mt-16 pt-12 border-t border-line max-w-3xl scroll-mt-28">
        <h2 className="h-display text-3xl text-ink mb-2">Customer Reviews</h2>
        <p className="text-sm text-ink-soft mb-6">
          Verified reviews from Meyora Bags orders.
        </p>

        {productReviews.length === 0 ? (
          <p className="text-sm text-ink-soft border border-line bg-elevated p-5 rounded-[2px]">
            No reviews yet for this silhouette. Reviews open once your order is delivered.
          </p>
        ) : (
          <div className="space-y-4">
            {productReviews.map((rev) => (
              <div
                key={rev.id}
                className="border border-line bg-elevated p-5 rounded-[2px]"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-3.5 h-3.5 fill-champagne text-champagne"
                      />
                    ))}
                  </div>
                  <span className="text-xs text-ink-soft">
                    {formatOrderDate(rev.createdAt)}
                  </span>
                </div>
                <p className="font-serif text-lg text-ink">{rev.title}</p>
                <p className="text-sm text-ink-soft mt-1">{rev.comment}</p>
                <p className="text-xs font-medium text-ink mt-3">
                  {rev.authorName} ·{" "}
                  <span className="text-champagne-deep">Verified Purchase</span>
                </p>
              </div>
            ))}
          </div>
        )}

        {canReview ? (
          <form
            onSubmit={handleReviewSubmit}
            className="mt-6 border border-line bg-elevated p-6 rounded-[2px] space-y-4"
          >
            <p className="font-serif text-xl text-ink">Write a Review</p>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-ink">Rating:</span>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setReviewRating(n)}
                  className="p-1"
                  aria-label={`${n} stars`}
                >
                  <Star
                    className={`w-4 h-4 ${
                      n <= reviewRating
                        ? "fill-champagne text-champagne"
                        : "text-line"
                    }`}
                  />
                </button>
              ))}
            </div>
            <input
              type="text"
              required
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              placeholder="Headline for your review"
              className="w-full h-11 px-3.5 bg-ivory border border-line rounded-[2px] text-sm"
            />
            <textarea
              required
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share craftsmanship, space, and styling feedback..."
              className="w-full p-3.5 bg-ivory border border-line rounded-[2px] text-sm"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-olive text-ivory text-xs font-semibold uppercase tracking-widest rounded-[2px]"
            >
              Submit Review
            </button>
          </form>
        ) : !customer ? (
          <div className="mt-5">
            <button
              type="button"
              onClick={loginDemoCustomer}
              className="text-xs font-semibold uppercase tracking-wider text-champagne-deep underline underline-offset-4"
            >
              Sign in as Demo Customer to test delivered-order reviews
            </button>
          </div>
        ) : null}
      </section>

      {/* Related Products */}
      <section className="mt-20">
        <SectionHeader
          eyebrow="Complete the Look"
          title="You may also"
          italicSuffix="like"
          actionLabel="View All Bags"
          actionHref="/shop"
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
