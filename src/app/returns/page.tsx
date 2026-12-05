import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Returns & Exchange Policy",
  description: "Pre-dispatch cancellations and damaged parcel exchange guidelines for Meyora Bags.",
};

export default function ReturnsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
      <div className="border-b border-line pb-5">
        <p className="eyebrow">Customer Care</p>
        <h1 className="h-display mt-2 text-4xl text-ink">
          Returns &amp; <em>Exchange</em>
        </h1>
      </div>

      <div className="space-y-5 text-sm sm:text-base text-ink-soft leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">
            1. Cancellation Before Dispatch
          </h2>
          <p>
            Unshipped orders may be cancelled directly from your customer account
            before dispatch. Prepaid refunds for cancelled orders are processed back
            to the original payment source within 5–7 working days.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">
            2. Defective or Damaged Parcels
          </h2>
          <p>
            Should your bag arrive damaged or incorrect, please contact us within{" "}
            <strong>48 hours of delivery</strong> on WhatsApp (+91 86500 45778) or
            Gaurigupta741@gmail.com.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">
            3. Mandatory Parcel Opening Video
          </h2>
          <p>
            A continuous, unedited 360-degree opening video of the sealed parcel —
            clearly showcasing the outer shipping label — is required for any transit
            damage or missing-item claim.
          </p>
        </section>
      </div>
    </div>
  );
}
