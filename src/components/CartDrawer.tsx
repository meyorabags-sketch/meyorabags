"use client";

import { Gift, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import {
  BlockedLineNote,
  CartQtyControl,
  MoqNotice,
} from "@/components/wholesale/CartParts";
import { formatInr } from "@/lib/format";

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    giftWrap,
    setGiftWrap,
    giftMessage,
    setGiftMessage,
    settings,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    cartSummary,
  } = useStore();

  if (!isCartOpen) return null;

  const giftTotal =
    giftWrap && cart.length > 0 && !cartSummary.isWholesale ? settings.giftWrapFee : 0;
  const totalWithGift = cartSubtotal + giftTotal;

  return (
    <div className="fixed inset-0 z-50 no-print">
      <div
        className="absolute inset-0 bg-olive/45 backdrop-blur-xs"
        onClick={() => setIsCartOpen(false)}
      />
      <aside
        role="dialog"
        aria-label="Your Shopping Bag"
        className="absolute inset-y-0 right-0 w-full max-w-md bg-ivory border-l border-line shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-line flex items-center justify-between bg-elevated">
          <div>
            <h2 className="font-serif text-2xl text-ink">
              Your Bag ({cartCount})
            </h2>
            <p className="text-[11px] text-ink-soft tracking-wide mt-0.5">
              Free shipping on prepaid orders across India
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close bag"
            className="w-10 h-10 inline-flex items-center justify-center text-ink-soft hover:text-ink border border-line rounded-[2px]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {cart.length === 0 ? (
            <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center px-4">
              <div className="w-14 h-14 rounded-full bg-sage-tint border border-line flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-champagne-deep" />
              </div>
              <p className="font-serif text-2xl text-ink">Your bag is empty</p>
              <p className="text-sm text-ink-soft mt-1.5 max-w-xs">
                Discover embroidered evening clutches, sculpted slings, and structured day totes.
              </p>
              <Link
                href="/shop"
                onClick={() => setIsCartOpen(false)}
                className="mt-6 px-6 py-3 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px] hover:bg-olive-hover transition-colors"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-line">
                {cart.map((item) => (
                  <li
                    key={`${item.productId}-${item.colorId}`}
                    className="py-4 first:pt-0 flex gap-4"
                  >
                    <Link
                      href={`/products/${item.productSlug}`}
                      onClick={() => setIsCartOpen(false)}
                      className="relative w-20 h-24 bg-sage-tint border border-line shrink-0 overflow-hidden rounded-[2px]"
                    >
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/products/${item.productSlug}`}
                            onClick={() => setIsCartOpen(false)}
                            className="font-serif text-base text-ink hover:text-champagne-deep line-clamp-1"
                          >
                            {item.productName}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId, item.colorId)}
                            aria-label={`Remove ${item.productName}`}
                            className="text-ink-soft hover:text-ink p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-ink-soft mt-0.5 flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-line inline-block"
                            style={{ backgroundColor: item.colorHex }}
                          />
                          <span>{item.colorName}</span>
                        </p>
                      </div>

                      <BlockedLineNote item={item} />
                      <div className="flex items-end justify-between pt-2 gap-2">
                        <CartQtyControl item={item} size="sm" />

                        <p className="text-sm font-semibold text-ink tabular-nums">
                          {formatInr(item.lineTotal ?? item.unitPrice * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* One-Tap Signature Gift Box Option (retail only) */}
              {!cartSummary.isWholesale && (
              <div className="p-4 bg-sage-tint/70 border border-line rounded-[2px] space-y-3">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={giftWrap}
                    onChange={(e) => setGiftWrap(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#303A35]"
                  />
                  <div className="flex-1 text-xs">
                    <span className="font-semibold text-ink flex items-center gap-1.5">
                      <Gift className="w-3.5 h-3.5 text-champagne-deep" />
                      Add Signature Gift Box &amp; Note (+{formatInr(settings.giftWrapFee)})
                    </span>
                    <span className="text-ink-soft block mt-0.5">
                      Ivory linen box, champagne satin ribbon &amp; handwritten card.
                    </span>
                  </div>
                </label>

                {giftWrap && (
                  <textarea
                    rows={2}
                    maxLength={200}
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="Write your personal message (up to 200 characters)..."
                    className="w-full p-2.5 bg-elevated border border-line rounded-[2px] text-xs text-ink placeholder:text-ink-soft focus:outline-none focus:border-olive"
                  />
                )}
              </div>
              )}
            </>
          )}
        </div>

        {/* Footer Totals */}
        {cart.length > 0 && (
          <div className="px-6 py-5 border-t border-line bg-elevated space-y-3">
            <MoqNotice />
            <div className="flex items-center justify-between text-sm text-ink-soft">
              <span>Bag Subtotal</span>
              <span className="font-semibold text-ink tabular-nums">
                {formatInr(cartSubtotal)}
              </span>
            </div>
            {giftTotal > 0 && (
              <div className="flex items-center justify-between text-xs text-ink-soft">
                <span>Signature Gift Box</span>
                <span className="font-semibold text-ink tabular-nums">
                  {formatInr(giftTotal)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between text-sm font-semibold text-ink pt-2 border-t border-line">
              <span>Estimated Total</span>
              <span className="text-base tabular-nums">{formatInr(totalWithGift)}</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                href="/cart"
                onClick={() => setIsCartOpen(false)}
                className="py-3 border border-olive text-olive text-xs font-semibold uppercase tracking-[0.16em] rounded-[2px] text-center hover:bg-sage-tint transition-colors"
              >
                View Bag
              </Link>
              {cartSummary.canCheckout ? (
                <Link
                  href="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="py-3 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.16em] rounded-[2px] text-center hover:bg-olive-hover transition-colors"
                >
                  Checkout
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="py-3 bg-[#CCCCCC] text-white text-xs font-semibold uppercase tracking-[0.16em] rounded-[2px] text-center cursor-not-allowed"
                >
                  Checkout
                </span>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
