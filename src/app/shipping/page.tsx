import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shipping & Delivery",
  description: "Dispatch timelines and Pan-India shipping guidelines for Meyora Bags.",
};

export default function ShippingPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
      <div className="border-b border-line pb-5">
        <p className="eyebrow">Customer Care</p>
        <h1 className="h-display mt-2 text-4xl text-ink">
          Shipping &amp; <em>Delivery</em>
        </h1>
      </div>

      <div className="space-y-5 text-sm sm:text-base text-ink-soft leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">1. Dispatch Timelines</h2>
          <p>
            Every handbag is individually inspected and packed at our Meerut atelier
            within <strong>2–4 business days</strong> of order confirmation. Once
            dispatched, tracking details are updated in your account and shared via
            WhatsApp/email.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">2. Delivery Across India</h2>
          <p>
            Prepaid orders enjoy <strong>complimentary pan-India shipping</strong>.
            Cash on Delivery (COD) orders carry a ₹100 COD handling fee. Standard
            transit times are 4–8 business days depending on your city or pincode.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">3. Gift Parcels</h2>
          <p>
            When Signature Gift Wrapping is selected, parcels arrive in our ivory
            linen box tied with a champagne satin ribbon, and pricing is omitted from
            the parcel.
          </p>
        </section>
      </div>
    </div>
  );
}
