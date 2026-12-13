"use client";

import {
  Award,
  Banknote,
  ChevronLeft,
  ChevronRight,
  Expand,
  Heart,
  Minus,
  Plus,
  Sparkles,
  Star,
  Truck,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { ScrollRow } from "@/components/ui/ScrollRow";
import { useStore } from "@/components/StoreProvider";
import { PackQuantity } from "@/components/wholesale/PackQuantity";
import { WhatsAppIcon } from "@/components/ui/Primitives";
import {
  formatInr,
  formatOrderDate,
  sanitizeWhatsappUrl,
} from "@/lib/format";
import { getRelatedProducts } from "@/lib/services/storefront";
import type { Product } from "@/lib/types";
import { waLink } from "@/lib/wholesale";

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
    isWholesale,
    setIsUnlockOpen,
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
  const [packQuantity, setPackQuantity] = useState(0);
  const [offersOpen, setOffersOpen] = useState(true);
  const [openAccordion, setOpenAccordion] = useState<string>("description");
  const [zoomOpen, setZoomOpen] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => {
    if (product?.viewMode === "wholesale" && product.wholesale) {
      setPackQuantity(product.wholesale.packSize);
    } else {
      setPackQuantity(0);
    }
  }, [product]);

  useEffect(() => {
    const onScroll = () => setShowStickyBar(window.scrollY > 460);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-3xl font-bold text-[#1A1A1A] mb-3">Bag not found</h1>
        <p className="text-sm text-[#666666] mb-6">
          This piece may have moved or sold out.
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center justify-center px-6 py-3 bg-black text-white text-xs font-semibold uppercase tracking-widest"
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
  const saved = isFavourite(product.id);
  const productReviews = reviews.filter((r) => r.productId === product.id);
  const related = getRelatedProducts(product, products);
  const canReview = canCustomerReviewProduct(product.id);
  const primaryWhatsApp = settings.whatsappNumbers[0] ?? "918650045778";
  const wholesaleTerms = isWholesale ? product.wholesale : undefined;
  const effectiveQty = wholesaleTerms ? packQuantity || wholesaleTerms.packSize : quantity;

  const handleSelectColor = (idx: number) => {
    setSelectedColorIdx(idx);
    setSelectedImageIdx(0);
    setQuantity(1);
  };

  const handleBuyNow = () => {
    if (!activeVariant) return;
    const ok = addToCart(product, activeVariant.id, effectiveQty, false);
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
      id: "features",
      title: "Key Features",
      content: `${product.shortDescription} Crafted with ${product.material}.`,
    },
    {
      id: "dimensions",
      title: "Dimensions",
      content: `Dimensions: ${product.dimensions}. Care: ${product.careInstructions}`,
    },
    {
      id: "shipping",
      title: "Shipping & Returns",
      content: isWholesale
        ? "Wholesale orders are prepaid and dispatched from Meerut within 2–4 working days. Free shipping across India. Report transit damage within 48 hours with a parcel opening video."
        : "Free shipping on prepaid orders across India (dispatched within 2–4 working days from Meerut). Cash on Delivery (+₹100) available. Report transit damage within 48 hours with parcel opening video.",
    },
  ];

  const trustGrid = [
    { icon: Award, label: "Curated Artisanal Finish" },
    { icon: Truck, label: "Free Shipping" },
    isWholesale
      ? { icon: Banknote, label: "Prepaid wholesale orders" }
      : { icon: Banknote, label: "COD Available" },
    { icon: Sparkles, label: "Exclusive Design" },
  ];

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20">
        {/* Minimal Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 text-xs text-[#666666] flex items-center gap-2 flex-wrap"
        >
          <Link href="/" className="hover:text-black">
            Home
          </Link>
          <span>/</span>
          <Link href={`/shop?category=${product.categorySlug}`} className="hover:text-black">
            {product.categoryName}
          </Link>
          <span>/</span>
          <span className="text-[#1A1A1A] font-medium">{product.name}</span>
        </nav>

        {/* Main 2-Column Emily Loran PDP Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Clean Studio Photo Stage + Horizontal Thumbnail Carousel Below */}
          <div className="lg:col-span-6">
            <div className="relative aspect-square sm:aspect-[4/5] w-full bg-[#FAFAFA] overflow-hidden">
              <Image
                src={mainImage}
                alt={`${product.name} in ${activeVariant?.colorName ?? "default"}`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Zoom image"
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/95 border border-[#E5E5E5] flex items-center justify-center text-[#1A1A1A] shadow-sm hover:bg-black hover:text-white transition-colors"
              >
                <Expand className="w-4 h-4" />
              </button>
              {outOfStock && (
                <span className="absolute top-3 left-3 px-3 py-1 bg-black text-white text-xs font-semibold uppercase tracking-[0.14em]">
                  Sold Out in {activeVariant?.colorName}
                </span>
              )}
            </div>

            {/* Mobile Centered Dot Indicators matching Emily Loran PDP */}
            {images.length > 1 && (
              <div className="mt-4 flex sm:hidden items-center justify-center gap-2.5">
                {images.map((_, idx) => {
                  const isActive = idx === safeImageIdx;
                  return (
                    <button
                      key={`dot-${activeVariant?.id}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImageIdx(idx)}
                      aria-label={`View photo ${idx + 1}`}
                      className={`flex items-center justify-center rounded-full transition-all ${
                        isActive
                          ? "w-7 h-7 border border-black"
                          : "w-5 h-5 border border-transparent"
                      }`}
                    >
                      <span
                        className={`block rounded-full transition-all ${
                          isActive
                            ? "w-1.5 h-1.5 bg-black"
                            : "w-1.5 h-1.5 bg-[#CCCCCC]"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Desktop & Tablet Horizontal Thumbnail Strip with Arrows Below Main Image */}
            {images.length > 0 && (
              <div className="mt-4 relative hidden sm:flex items-center gap-2">
                {images.length > 1 && (
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setSelectedImageIdx(
                        (safeImageIdx - 1 + images.length) % images.length
                      )
                    }
                    className="w-8 h-8 rounded-full border border-[#E5E5E5] bg-white flex items-center justify-center text-[#1A1A1A] hover:bg-[#F5F5F5] shrink-0"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                )}

                <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-1">
                  {images.map((src, idx) => (
                    <button
                      key={`${activeVariant?.id}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImageIdx(idx)}
                      aria-label={`View photo ${idx + 1}`}
                      className={`relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 border bg-[#F7F7F7] overflow-hidden transition-all ${
                        idx === safeImageIdx
                          ? "border-black ring-1 ring-black"
                          : "border-[#E5E5E5] opacity-75 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={src}
                        alt=""
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>

                {images.length > 1 && (
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      setSelectedImageIdx((safeImageIdx + 1) % images.length)
                    }
                    className="w-8 h-8 rounded-full border border-[#E5E5E5] bg-white flex items-center justify-center text-[#1A1A1A] hover:bg-[#F5F5F5] shrink-0 ml-auto"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right: Clean Unboxed Buy Stack matching Emily Loran */}
          <div className="lg:col-span-6 space-y-5">
            <div className="border-b border-[#EAEAEA] pb-4">
              <h1 className="text-2xl sm:text-[28px] font-medium text-[#1A1A1A] leading-snug">
                {product.name}
              </h1>

              <div className="mt-2 flex items-baseline gap-3 tabular-nums">
                <span className="text-lg font-bold text-[#1A1A1A]">
                  {formatInr(product.price)}
                  {wholesaleTerms && (
                    <span className="text-xs font-normal text-[#666666]"> / pc</span>
                  )}
                </span>
                {product.mrp > product.price && (
                  <span className="text-sm text-[#888888] line-through">
                    {formatInr(product.mrp)}
                  </span>
                )}
                {wholesaleTerms && (
                  <span className="text-[10px] font-bold uppercase tracking-[0.12em] bg-black text-white px-1.5 py-0.5">
                    Wholesale
                  </span>
                )}
              </div>
            </div>

            {/* Thumbnail Color Swatch Tiles */}
            <div>
              <p className="text-[13px] text-[#444444] mb-2.5">
                Color: <span className="text-[#1A1A1A] font-medium">{activeVariant?.colorName}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((c, idx) => {
                  const active = idx === selectedColorIdx;
                  const thumb = c.images[0] ?? mainImage;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectColor(idx)}
                      aria-label={`Select ${c.colorName}`}
                      className={`relative w-14 h-14 p-1 rounded-md border bg-white overflow-hidden transition-all ${
                        active
                          ? "border-black ring-1 ring-black"
                          : "border-[#E5E5E5] hover:border-[#999999]"
                      }`}
                    >
                      <div className="relative w-full h-full">
                        <Image
                          src={thumb}
                          alt={c.colorName}
                          fill
                          sizes="56px"
                          className="object-cover rounded-sm"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Collapsible Checkout Benefits / Offers Box (Emily Loran Box Style) */}
            <div className="border border-[#E5E5E5] bg-white">
              <button
                type="button"
                aria-expanded={offersOpen}
                onClick={() => setOffersOpen((v) => !v)}
                className="w-full px-4 py-3 flex items-center justify-between text-left text-sm font-medium text-[#1A1A1A] hover:bg-[#FAFAFA]"
              >
                <span>Atelier Checkout Benefits</span>
                <span className="text-base leading-none text-[#444444]">
                  {offersOpen ? "×" : "+"}
                </span>
              </button>
              {offersOpen && (
                <ul className="px-4 pb-4 pt-1 border-t border-[#F0F0F0] space-y-2 text-[13px] text-[#333333] list-disc list-inside">
                  <li>
                    <span className="font-semibold">Free Prepaid Delivery</span> across all serviceable Indian pin codes
                  </li>
                  {isWholesale ? (
                    <li>
                      <span className="font-semibold">Wholesale orders</span> are prepaid, with a minimum order of{" "}
                      {formatInr(settings.wholesale.minOrderValue)}
                    </li>
                  ) : (
                    <li>
                      <span className="font-semibold">Cash on Delivery</span> available (+₹100 COD handling fee)
                    </li>
                  )}
                  <li>Hand-inspected &amp; packed with dust bag in our Meerut Atelier</li>
                </ul>
              )}
            </div>

            {/* Wholesale: retail view only tells the buyer it exists, never the rate */}
            {!isWholesale &&
              product.wholesaleAvailable &&
              settings.wholesale.enabled &&
              settings.wholesale.showWholesaleBadge && (
                <div className="border border-black bg-[#FAFAFA] p-4">
                  <p className="text-sm font-semibold text-[#1A1A1A]">
                    Available in wholesale
                  </p>
                  <p className="text-xs text-[#555555] mt-1 leading-relaxed">
                    Buying for your shop? Wholesale rates are shared with registered
                    buyers only. Message or call us to get a one-time access code.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a
                      href={waLink(
                        settings.wholesale.enquiryWhatsapp,
                        `Hi Meyora Bags, I'd like wholesale rates for ${product.name}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 px-3 bg-[#25D366] text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5" />
                      Enquire on WhatsApp
                    </a>
                    <a
                      href={`tel:${settings.wholesale.enquiryPhone.replace(/[^\d+]/g, "")}`}
                      className="h-9 px-3 border border-black text-xs font-semibold flex items-center"
                    >
                      Call {settings.wholesale.enquiryPhone}
                    </a>
                    <button
                      type="button"
                      onClick={() => setIsUnlockOpen(true)}
                      className="h-9 px-3 text-xs font-semibold underline underline-offset-4"
                    >
                      I have a code
                    </button>
                  </div>
                </div>
              )}

            {wholesaleTerms && (
              <PackQuantity
                terms={wholesaleTerms}
                quantity={effectiveQty}
                stock={activeVariant?.stock ?? 0}
                onChange={setPackQuantity}
              />
            )}

            {/* Quantity & Save Utility Row */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <div
                className={`inline-flex items-center border border-[#E5E5E5] bg-white h-10 ${
                  wholesaleTerms ? "invisible" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="w-9 h-full flex items-center justify-center text-[#1A1A1A] disabled:opacity-35"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-9 text-center text-xs font-semibold tabular-nums">
                  {quantity < 10 ? `0${quantity}` : quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(activeVariant?.stock || 1, q + 1))
                  }
                  disabled={outOfStock || quantity >= (activeVariant?.stock || 1)}
                  aria-label="Increase quantity"
                  className="w-9 h-full flex items-center justify-center text-[#1A1A1A] disabled:opacity-35"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => toggleFavourite(product.id, product.name)}
                aria-pressed={saved}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#444444] hover:text-black"
              >
                <Heart
                  className={`w-4 h-4 ${saved ? "fill-black text-black" : "text-[#444444]"}`}
                />
                <span>{saved ? "Saved to Wishlist" : "Add to Wishlist"}</span>
              </button>
            </div>

            {/* Dual Solid Jet Black Action Buttons (ADD TO CART & BUY IT NOW) */}
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={outOfStock}
                onClick={() =>
                  activeVariant && addToCart(product, activeVariant.id, effectiveQty, true)
                }
                className="w-full h-12 bg-black hover:bg-[#222222] disabled:bg-[#CCCCCC] text-white text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
              >
                {outOfStock ? "SOLD OUT" : "ADD TO CART"}
              </button>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="w-full h-12 bg-black hover:bg-[#222222] disabled:opacity-40 text-white text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
              >
                BUY IT NOW
              </button>
            </div>

            {/* 2x2 Framed Monochrome Trust Badges Grid */}
            <div className="pt-2 grid grid-cols-2 gap-3">
              {trustGrid.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="border border-[#CCCCCC] bg-white px-4 py-3.5 flex items-center gap-3"
                  >
                    <Icon className="w-5 h-5 text-[#1A1A1A] shrink-0" strokeWidth={1.5} />
                    <span className="text-xs sm:text-[13px] font-normal text-[#1A1A1A]">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Subtle Direct WhatsApp Help */}
            <a
              href={sanitizeWhatsappUrl(
                primaryWhatsApp,
                `Hi Meyora Bags, I'd like to enquire about ${product.name} (${formatInr(product.price)}).`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs text-[#444444] hover:text-black underline underline-offset-4 pt-1"
            >
              <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366]" />
              <span>Ask about shade or sizing on WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Full-Width Stacked Rounded Accordions Below Gallery (emily_pdp_mid Layout) */}
        <div className="mt-12 sm:mt-16 space-y-2.5 max-w-5xl mx-auto">
          {accordions.map((acc) => {
            const isOpen = openAccordion === acc.id;
            return (
              <div
                key={acc.id}
                className="border border-[#E5E5E5] rounded-lg bg-white overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenAccordion(isOpen ? "" : acc.id)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left text-sm font-normal text-[#1A1A1A] hover:bg-[#FAFAFA]"
                >
                  <span>{acc.title}</span>
                  <span className="text-lg leading-none text-[#444444]">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-[13px] sm:text-sm text-[#555555] leading-relaxed border-t border-[#F4F4F4] pt-3">
                    {acc.content}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Verified Reviews Section */}
        <section id="reviews" className="mt-16 pt-12 border-t border-[#EAEAEA] max-w-4xl mx-auto scroll-mt-32">
          <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-[0.04em] text-[#1A1A1A] mb-2">
            CUSTOMER REVIEWS
          </h2>
          <p className="text-sm text-[#666666] mb-6">
            Verified notes from Meyora Bags orders.
          </p>

          {productReviews.length === 0 ? (
            <p className="text-sm text-[#666666] border border-[#EAEAEA] bg-[#FAFAFA] p-5">
              No reviews yet for this silhouette. Reviews open once your order is delivered.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {productReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="border border-[#EAEAEA] bg-[#FAFAFA] p-5"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-black text-black" />
                      ))}
                    </div>
                    <span className="text-xs text-[#666666]">
                      {formatOrderDate(rev.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#1A1A1A]">{rev.title}</p>
                  <p className="text-[13px] text-[#444444] mt-1">{rev.comment}</p>
                  <p className="text-xs font-medium text-[#1A1A1A] mt-3">
                    {rev.authorName} · <span className="text-[#666666]">Verified Buyer</span>
                  </p>
                </div>
              ))}
            </div>
          )}

          {canReview ? (
            <form
              onSubmit={handleReviewSubmit}
              className="mt-6 border border-[#EAEAEA] bg-[#FAFAFA] p-6 space-y-4"
            >
              <p className="text-base font-semibold text-[#1A1A1A]">Write a Review</p>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#1A1A1A]">Rating:</span>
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
                        n <= reviewRating ? "fill-black text-black" : "text-[#CCCCCC]"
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
                className="w-full h-11 px-3.5 bg-white border border-[#E5E5E5] text-sm"
              />
              <textarea
                required
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share craftsmanship, space, and styling feedback..."
                className="w-full p-3.5 bg-white border border-[#E5E5E5] text-sm"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-black text-white text-xs font-semibold uppercase tracking-widest"
              >
                Submit Review
              </button>
            </form>
          ) : !customer ? (
            <div className="mt-5">
              <button
                type="button"
                onClick={loginDemoCustomer}
                className="text-xs font-semibold uppercase tracking-wider text-[#1A1A1A] underline underline-offset-4"
              >
                Sign in as Demo Customer to test delivered-order reviews
              </button>
            </div>
          ) : null}
        </section>

        {/* Related Products */}
        <section className="mt-16 pt-12 border-t border-[#EAEAEA]">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-[0.04em] text-[#1A1A1A]">
              YOU MAY ALSO LIKE
            </h2>
            <Link
              href="/shop"
              className="text-xs font-medium uppercase tracking-[0.14em] text-[#1A1A1A] hover:text-[#666666]"
            >
              View All
            </Link>
          </div>
          <ScrollRow fx="rotate" className="gap-3.5 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible">
            {related.map((p) => (
              <div
                key={p.id}
                className="w-[47%] sm:w-[32%] lg:w-auto shrink-0 snap-start"
              >
                <ProductCard product={p} />
              </div>
            ))}
          </ScrollRow>
        </section>
      </div>

      {/* Image Zoom Lightbox Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product photo"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoom"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white text-black flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
          <div
            className="relative w-full max-w-2xl aspect-square bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={mainImage}
              alt={product.name}
              fill
              sizes="90vw"
              className="object-contain"
            />
          </div>
        </div>
      )}

      {/* Sticky Bottom Add-To-Cart Floating Bar on Scroll (emily_pdp_mid Style) */}
      {showStickyBar && (
        <div className="fixed bottom-14 lg:bottom-0 inset-x-0 z-30 bg-white border-t border-[#E5E5E5] shadow-[0_-6px_24px_rgba(0,0,0,0.08)] px-4 sm:px-8 py-2.5 no-print">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 sm:gap-4 pr-14 sm:pr-16">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-11 h-11 shrink-0 bg-[#F7F7F7] border border-[#EAEAEA] hidden sm:block">
                <Image
                  src={mainImage}
                  alt={product.name}
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-[#1A1A1A] truncate">
                  {product.name}
                </p>
                <p className="text-xs font-bold text-[#1A1A1A] tabular-nums">
                  {formatInr(product.price)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden sm:inline-flex items-center border border-[#E5E5E5] rounded-full bg-white h-10 px-2">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease sticky quantity"
                  className="w-7 h-7 flex items-center justify-center text-[#1A1A1A] disabled:opacity-35"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="w-7 text-center text-xs font-semibold tabular-nums">
                  {quantity < 10 ? `0${quantity}` : quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(activeVariant?.stock || 1, q + 1))
                  }
                  disabled={outOfStock || quantity >= (activeVariant?.stock || 1)}
                  aria-label="Increase sticky quantity"
                  className="w-7 h-7 flex items-center justify-center text-[#1A1A1A] disabled:opacity-35"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() =>
                  activeVariant && addToCart(product, activeVariant.id, effectiveQty, true)
                }
                className="h-10 px-6 rounded-full bg-black hover:bg-[#222222] disabled:bg-[#CCCCCC] text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
              >
                {outOfStock ? "Sold Out" : "Add to Cart"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
