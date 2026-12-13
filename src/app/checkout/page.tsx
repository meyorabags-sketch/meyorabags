"use client";

import { Gift, ShieldCheck, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { MoqNotice } from "@/components/wholesale/CartParts";
import { formatInr } from "@/lib/format";
import type { PaymentMethod } from "@/lib/types";

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cart,
    cartSubtotal,
    giftWrap,
    setGiftWrap,
    giftMessage,
    setGiftMessage,
    customer,
    settings,
    placeOrder,
    cartSummary,
  } = useStore();

  const defaultAddr = customer?.addresses[0];

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState(customer?.name ?? "");
  const [email, setEmail] = useState(customer?.email ?? "");
  const [phone, setPhone] = useState(customer?.phone ?? "");

  const [line1, setLine1] = useState(defaultAddr?.line1 ?? "");
  const [line2, setLine2] = useState(defaultAddr?.line2 ?? "");
  const [city, setCity] = useState(defaultAddr?.city ?? "");
  const [stateName, setStateName] = useState(defaultAddr?.state ?? "");
  const [pincode, setPincode] = useState(defaultAddr?.pincode ?? "");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("RAZORPAY_PREPAID");

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <p className="eyebrow">Checkout</p>
        <h1 className="h-display mt-2 text-3xl text-ink">Your bag is empty</h1>
        <p className="text-sm text-ink-soft mt-2">
          Add a handbag to your bag before checking out.
        </p>
        <Link
          href="/shop"
          className="inline-flex mt-6 px-6 py-3 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px]"
        >
          Shop Bags
        </Link>
      </div>
    );
  }

  const isWholesale = cartSummary.isWholesale;
  const giftTotal = giftWrap && !isWholesale ? settings.giftWrapFee : 0;
  const codFee = paymentMethod === "COD" ? 100 : 0;
  const grandTotal = cartSubtotal + giftTotal + codFee;

  const handlePlaceOrder = (simulateFailure = false) => {
    if (!cartSummary.canCheckout) return;
    const res = placeOrder({
      customerName: name.trim() || "Guest Customer",
      customerEmail: email.trim() || "guest@meyorabags.com",
      customerPhone: phone.trim() || "9811223344",
      address: {
        fullName: name.trim() || "Guest Customer",
        phone: phone.trim() || "9811223344",
        line1: line1.trim() || "212/5 Thapar Nagar",
        line2: line2.trim() || undefined,
        city: city.trim() || "Meerut",
        state: stateName.trim() || "Uttar Pradesh",
        pincode: pincode.trim() || "250002",
      },
      paymentMethod,
      giftWrap,
      giftMessage,
      simulateFailure,
    });

    if (res.ok) {
      router.push(
        `/checkout/success?order=${encodeURIComponent(res.order.orderNumber)}`
      );
    } else {
      router.push("/checkout/failed");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-8 border-b border-line pb-5">
        <p className="eyebrow">
          {isWholesale ? "Wholesale Checkout" : "Secure Checkout"}
        </p>
        <h1 className="h-display mt-2 text-3xl sm:text-4xl text-ink">
          Complete your <em>order</em>
        </h1>
      </div>

      {/* 3-Step Clean Mobile Stepper */}
      <div className="mb-8 grid grid-cols-3 gap-2 max-w-2xl">
        {[
          { num: 1 as const, label: "Contact" },
          { num: 2 as const, label: "Address" },
          { num: 3 as const, label: "Payment" },
        ].map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => setStep(s.num)}
            className={`py-2.5 px-2 text-center border rounded-[2px] text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
              step === s.num
                ? "bg-olive text-ivory border-olive"
                : step > s.num
                ? "bg-sage-tint text-ink border-olive/40"
                : "bg-elevated text-ink-soft border-line"
            }`}
          >
            0{s.num} · {s.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Contact */}
          {step === 1 && (
            <section className="border border-line bg-elevated p-6 sm:p-8 rounded-[2px] space-y-4">
              <h2 className="font-serif text-2xl text-ink">Contact Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block text-xs">
                  <span className="font-semibold uppercase tracking-wider text-ink-soft block mb-1.5">
                    Full Name
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ananya Verma"
                    className="w-full h-11 px-3.5 bg-ivory border border-line rounded-[2px] text-sm"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-semibold uppercase tracking-wider text-ink-soft block mb-1.5">
                    WhatsApp / Phone
                  </span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9811223344"
                    className="w-full h-11 px-3.5 bg-ivory border border-line rounded-[2px] text-sm"
                  />
                </label>
              </div>
              <label className="block text-xs">
                <span className="font-semibold uppercase tracking-wider text-ink-soft block mb-1.5">
                  Email Address (for order updates)
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-11 px-3.5 bg-ivory border border-line rounded-[2px] text-sm"
                />
              </label>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-6 py-3.5 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px]"
              >
                Continue to Delivery Address
              </button>
            </section>
          )}

          {/* Step 2: Address */}
          {step === 2 && (
            <section className="border border-line bg-elevated p-6 sm:p-8 rounded-[2px] space-y-4">
              <h2 className="font-serif text-2xl text-ink">Delivery Address</h2>
              <label className="block text-xs">
                <span className="font-semibold uppercase tracking-wider text-ink-soft block mb-1.5">
                  House / Flat / Street
                </span>
                <input
                  type="text"
                  required
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="42 Golf Links Avenue"
                  className="w-full h-11 px-3.5 bg-ivory border border-line rounded-[2px] text-sm"
                />
              </label>
              <label className="block text-xs">
                <span className="font-semibold uppercase tracking-wider text-ink-soft block mb-1.5">
                  Landmark (Optional)
                </span>
                <input
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  placeholder="Near central market"
                  className="w-full h-11 px-3.5 bg-ivory border border-line rounded-[2px] text-sm"
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block text-xs">
                  <span className="font-semibold uppercase tracking-wider text-ink-soft block mb-1.5">
                    City
                  </span>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="New Delhi"
                    className="w-full h-11 px-3.5 bg-ivory border border-line rounded-[2px] text-sm"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-semibold uppercase tracking-wider text-ink-soft block mb-1.5">
                    State
                  </span>
                  <input
                    type="text"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="Delhi"
                    className="w-full h-11 px-3.5 bg-ivory border border-line rounded-[2px] text-sm"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-semibold uppercase tracking-wider text-ink-soft block mb-1.5">
                    Pincode
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="110003"
                    className="w-full h-11 px-3.5 bg-ivory border border-line rounded-[2px] text-sm"
                  />
                </label>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-3 border border-line text-xs font-semibold uppercase tracking-wider rounded-[2px]"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-3.5 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px]"
                >
                  Continue to Payment
                </button>
              </div>
            </section>
          )}

          {/* Step 3: Payment & Gift Box */}
          {step === 3 && (
            <section className="border border-line bg-elevated p-6 sm:p-8 rounded-[2px] space-y-5">
              <h2 className="font-serif text-2xl text-ink">Payment Method</h2>

              <div className="space-y-3">
                <label
                  className={`flex items-start gap-3.5 p-4 border rounded-[2px] cursor-pointer ${
                    paymentMethod === "RAZORPAY_PREPAID"
                      ? "border-olive bg-sage-tint/60"
                      : "border-line bg-ivory"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "RAZORPAY_PREPAID"}
                    onChange={() => setPaymentMethod("RAZORPAY_PREPAID")}
                    className="mt-1 accent-[#303A35]"
                  />
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      Prepaid — UPI, Cards &amp; Net Banking (Free Shipping)
                    </p>
                    <p className="text-xs text-ink-soft mt-0.5">
                      Zero shipping charges and priority dispatch from Meerut.
                    </p>
                  </div>
                </label>

                {!isWholesale && (
                <label
                  className={`flex items-start gap-3.5 p-4 border rounded-[2px] cursor-pointer ${
                    paymentMethod === "COD"
                      ? "border-olive bg-sage-tint/60"
                      : "border-line bg-ivory"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "COD"}
                    onChange={() => setPaymentMethod("COD")}
                    className="mt-1 accent-[#303A35]"
                  />
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      Cash on Delivery (+₹100 COD Handling)
                    </p>
                    <p className="text-xs text-ink-soft mt-0.5">
                      Pay in cash or UPI upon doorstep arrival.
                    </p>
                  </div>
                </label>
                )}
              </div>

              {!isWholesale && (
              <div className="p-4 bg-ivory border border-line rounded-[2px] space-y-2.5">
                <label className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-ink">
                  <input
                    type="checkbox"
                    checked={giftWrap}
                    onChange={(e) => setGiftWrap(e.target.checked)}
                    className="h-4 w-4 accent-[#303A35]"
                  />
                  <Gift className="w-4 h-4 text-champagne-deep" />
                  <span>Add Signature Gift Box &amp; Note (+₹{settings.giftWrapFee})</span>
                </label>
                {giftWrap && (
                  <textarea
                    rows={2}
                    maxLength={200}
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="Write your handwritten note here..."
                    className="w-full p-2.5 bg-elevated border border-line rounded-[2px] text-xs"
                  />
                )}
              </div>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handlePlaceOrder(false)}
                  disabled={!cartSummary.canCheckout}
                  className="flex-1 min-w-[200px] py-3.5 px-6 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px] hover:bg-olive-hover disabled:bg-[#CCCCCC] disabled:cursor-not-allowed"
                >
                  Place Order · {formatInr(grandTotal)}
                </button>
                <button
                  type="button"
                  onClick={() => handlePlaceOrder(true)}
                  className="py-3.5 px-4 border border-line text-ink-soft text-xs rounded-[2px] hover:border-ink"
                >
                  Simulate Failed Payment
                </button>
              </div>
            </section>
          )}
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5 border border-line bg-elevated p-6 rounded-[2px] space-y-5 lg:sticky lg:top-28">
          <h2 className="font-serif text-2xl text-ink border-b border-line pb-3">
            In Your Bag ({cart.reduce((s, i) => s + i.quantity, 0)})
          </h2>

          <ul className="divide-y divide-line max-h-[300px] overflow-y-auto pr-1">
            {cart.map((item) => (
              <li
                key={`${item.productId}-${item.colorId}`}
                className="py-3 flex gap-3 items-center"
              >
                <div className="relative w-14 h-16 bg-sage-tint border border-line shrink-0 rounded-[2px] overflow-hidden">
                  <Image
                    src={item.imageUrl}
                    alt={item.productName}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-base text-ink truncate">
                    {item.productName}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {item.colorName} × {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-semibold text-ink tabular-nums">
                  {formatInr(item.lineTotal ?? item.unitPrice * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <MoqNotice />

          <div className="space-y-2 text-sm border-t border-line pt-4">
            <div className="flex justify-between text-ink-soft">
              <span>Bag Subtotal</span>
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
              <span>Shipping</span>
              <span className="text-champagne-deep font-semibold">Complimentary</span>
            </div>
            {codFee > 0 && (
              <div className="flex justify-between text-ink-soft">
                <span>COD Fee</span>
                <span className="text-ink font-medium tabular-nums">
                  {formatInr(codFee)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-base font-semibold text-ink pt-3 border-t border-line">
              <span>Total Payable</span>
              <span className="tabular-nums">{formatInr(grandTotal)}</span>
            </div>
          </div>

          <div className="pt-2 space-y-2 text-xs text-ink-soft">
            <p className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-champagne-deep shrink-0" />
              <span>Encrypted checkout preview · Instant order receipt</span>
            </p>
            <p className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-champagne-deep shrink-0" />
              <span>Dispatched from Meerut in 2–4 business days</span>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
