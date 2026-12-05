"use client";

import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function SuccessContent() {
  const params = useSearchParams();
  const orderNum = params.get("order") ?? "MYR-2026-NEW";

  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <div className="border border-line bg-elevated p-8 sm:p-12 rounded-[2px] space-y-4">
        <CheckCircle2 className="w-12 h-12 text-olive mx-auto" />
        <p className="eyebrow">Order Confirmed</p>
        <h1 className="h-display text-3xl sm:text-4xl text-ink">
          Thank you for shopping <em>with Meyora</em>
        </h1>
        <p className="text-sm text-ink-soft">
          Your order <span className="font-semibold text-ink">{orderNum}</span> has
          been confirmed and queued for packing at our Meerut atelier.
        </p>
        <div className="pt-4 flex flex-wrap justify-center gap-3">
          <Link
            href={`/track?order=${encodeURIComponent(orderNum)}`}
            className="px-6 py-3 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px]"
          >
            Track Order
          </Link>
          <Link
            href="/shop"
            className="px-6 py-3 border border-olive text-olive text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
