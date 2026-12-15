"use client";

import { Gift, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import { formatInr } from "@/lib/format";

export default function CartPage() {
  const {
    cart,
    cartSubtotal,
    giftWrap,
    setGiftWrap,
    giftMessage,
    setGiftMessage,
    settings,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  const giftTotal = giftWrap && cart.length > 0 ? settings.giftWrapFee : 0;
  const total = cartSubtotal + giftTotal;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8 border-b border-line pb-5">
        <p className="eyebrow">Shopping Bag</p>
        <h1 className="h-display mt-2 text-3xl sm:text-5xl text-ink">
          Your <em>selection</em>
        </h1>
      </div>

      {cart.length === 0 ? (
        <div className="border border-line bg-elevated rounded-[2px] p-12 text-center max-w-xl mx-auto">
          <ShoppingBag className="w-10 h-10 text-champagne-deep mx-auto mb-4" />
          <h2 className="font-serif text-2xl text-ink">Your bag is empty</h2>
          <p className="text-sm text-ink-soft mt-2">
            Explore Meyora’s embroidered clutches, everyday slings, and structured totes.
          </p>
          <Link
            href="/shop"
            className="inline-flex mt-6 px-6 py-3.5 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px]"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-8 space-y-4">
            <ul className="divide-y divide-line border border-line bg-elevated rounded-[2px] px-5 sm:px-6">
              {cart.map((item) => (
                <li
                  key={`${item.productId}-${item.colorId}`}
                  className="py-5 flex gap-4 sm:gap-6"
                >
                  <Link
                    href={`/products/${item.productSlug}`}
                    className="relative w-24 h-32 bg-sage-tint border border-line shrink-0 overflow-hidden rounded-[2px]"
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.productName}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-champagne-deep">
                          {item.categoryName}
                        </p>
                        <Link
                          href={`/products/${item.productSlug}`}
                          className="font-serif text-xl text-ink hover:text-champagne-deep block mt-0.5"
                        >
                          {item.productName}
                        </Link>
                        <p className="text-xs text-ink-soft mt-1 flex items-center gap-1.5">
                          <span
                            className="w-3 h-3 rounded-full border border-line inline-block"
                            style={{ backgroundColor: item.colorHex }}
                          />
                          <span>{item.colorName}</span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.colorId)}
                        aria-label={`Remove ${item.productName}`}
                        className="text-ink-soft hover:text-ink p-1.5"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-4">
                      <div className="inline-flex items-center border border-line bg-ivory rounded-[2px]">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.colorId, -1)
                          }
                          aria-label="Decrease quantity"
                          className="w-9 h-9 flex items-center justify-center text-ink hover:bg-sage-tint"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-9 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.colorId, 1)
                          }
                          disabled={item.quantity >= item.maxStock}
                          aria-label="Increase quantity"
                          className="w-9 h-9 flex items-center justify-center text-ink hover:bg-sage-tint disabled:opacity-40"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="text-base font-semibold text-ink tabular-nums">
                        {formatInr(item.unitPrice * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <aside className="lg:col-span-4 border border-line bg-elevated p-6 rounded-[2px] space-y-5 lg:sticky lg:top-28">
            <h2 className="font-serif text-2xl text-ink border-b border-line pb-3">
              Order Summary
            </h2>

            <div className="p-4 bg-sage-tint/70 border border-line rounded-[2px] space-y-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={giftWrap}
                  onChange={(e) => setGiftWrap(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#303A35]"
                />
                <div className="text-xs">
                  <span className="font-semibold text-ink flex items-center gap-1.5">
                    <Gift className="w-3.5 h-3.5 text-champagne-deep" />
                    Add Gift Box &amp; Handwritten Note (+₹{settings.giftWrapFee})
                  </span>
                </div>
              </label>
              {giftWrap && (
                <textarea
                  rows={2}
                  maxLength={200}
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  placeholder="Write your message for the card..."
                  className="w-full p-2.5 bg-elevated border border-line rounded-[2px] text-xs"
                />
              )}
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-ink-soft">
                <span>Subtotal</span>
                <span className="text-ink font-medium tabular-nums">
                  {formatInr(cartSubtotal)}
                </span>
              </div>
              {giftTotal > 0 && (
                <div className="flex justify-between text-ink-soft">
                  <span>Signature Gift Box</span>
                  <span className="text-ink font-medium tabular-nums">
                    {formatInr(giftTotal)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-ink-soft">
                <span>Prepaid Shipping</span>
                <span className="text-champagne-deep font-semibold">Complimentary</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-ink pt-3 border-t border-line">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatInr(total)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="w-full py-3.5 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px] flex items-center justify-center hover:bg-olive-hover transition-colors"
            >
              Proceed to Checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
