import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Storefront terms and conditions for Meyora Bags.",
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
      <div className="border-b border-line pb-5">
        <p className="eyebrow">Legal &amp; Care</p>
        <h1 className="h-display mt-2 text-4xl text-ink">
          Terms &amp; <em>Conditions</em>
        </h1>
      </div>

      <div className="space-y-5 text-sm sm:text-base text-ink-soft leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">1. Orders &amp; Pricing</h2>
          <p>
            All prices displayed on Meyora Bags are in Indian Rupees (INR). Product
            availability and colour stock remain subject to real-time inventory at
            checkout.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">
            2. Prepaid &amp; Cash on Delivery
          </h2>
          <p>
            Orders can be completed via UPI, cards, net banking, or Cash on Delivery
            (+₹100 COD handling fee). Prepaid orders qualify for free shipping.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">
            3. Cancellations &amp; Parcel Claims
          </h2>
          <p>
            Orders once dispatched cannot be cancelled. Claims for manufacturing defects
            or transit damage require a continuous 360-degree parcel opening video
            clearly showing the shipping label within 48 hours of delivery.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">4. Merchant Information</h2>
          <p>
            Meyora Bags is operated by Meenakshi Traders (Gauri Gupta), 212/5 Thapar
            Nagar, Meerut, Uttar Pradesh 250002. Contact: Gaurigupta741@gmail.com | +91
            86500 45778.
          </p>
        </section>
      </div>
    </div>
  );
}
