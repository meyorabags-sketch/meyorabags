import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Meyora Bags collects and protects customer contact and delivery data.",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
      <div className="border-b border-line pb-5">
        <p className="eyebrow">Privacy</p>
        <h1 className="h-display mt-2 text-4xl text-ink">
          Privacy <em>Policy</em>
        </h1>
      </div>

      <div className="space-y-5 text-sm sm:text-base text-ink-soft leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">1. Information We Collect</h2>
          <p>
            When you place an order or enquire with Meyora Bags, we collect your name,
            delivery address, phone number, and email strictly to fulfil your order and
            share shipment tracking updates.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">2. Payments &amp; Security</h2>
          <p>
            We do not store full card credentials or UPI PINs on our storefront. All
            online payments are handled over encrypted checkout sessions.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-ink">3. Data Requests</h2>
          <p>
            You may request an update or deletion of your saved profile or address
            records anytime by writing to Gaurigupta741@gmail.com or messaging +91
            86500 45778.
          </p>
        </section>
      </div>
    </div>
  );
}
