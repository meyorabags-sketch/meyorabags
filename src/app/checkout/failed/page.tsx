import { AlertCircle } from "lucide-react";
import Link from "next/link";

export default function CheckoutFailedPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <div className="border border-line bg-elevated p-8 sm:p-12 rounded-[2px] space-y-4">
        <AlertCircle className="w-12 h-12 text-[#8E3F24] mx-auto" />
        <p className="eyebrow">Payment Incomplete</p>
        <h1 className="h-display text-3xl sm:text-4xl text-ink">
          Payment did not <em>go through</em>
        </h1>
        <p className="text-sm text-ink-soft leading-relaxed">
          No amount has been charged. Your bag items are safely saved so you can retry
          with UPI, card, or Cash on Delivery.
        </p>
        <div className="pt-4 flex flex-wrap justify-center gap-3">
          <Link
            href="/checkout"
            className="px-6 py-3 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px]"
          >
            Retry Checkout
          </Link>
          <Link
            href="/contact"
            className="px-6 py-3 border border-olive text-olive text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px]"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}
