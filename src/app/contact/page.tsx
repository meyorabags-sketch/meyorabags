"use client";

import { Mail, MapPin, PackageCheck, Phone } from "lucide-react";
import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/Primitives";
import { sanitizeWhatsappUrl } from "@/lib/format";

export default function ContactPage() {
  const { settings } = useStore();
  const primaryWa = settings.whatsappNumbers[0] ?? "918650045778";

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
      <div className="text-center mb-10">
        <p className="eyebrow">Atelier Concierge</p>
        <h1 className="h-display mt-3 text-4xl sm:text-5xl text-ink">
          We’re here to <em>help</em>
        </h1>
        <span className="rule" />
        <p className="mt-4 text-sm sm:text-base text-ink-soft max-w-lg mx-auto leading-relaxed">
          Reach out directly for live bag photos, order tracking, gifting requests,
          or care guidance.
        </p>
      </div>

      {/* Single Clean Direct Concierge Card (aligned with tib_website refinement) */}
      <div className="border border-line bg-elevated p-7 sm:p-10 rounded-[2px] shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div className="space-y-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-champagne-deep">
                Contact Person
              </p>
              <p className="font-serif text-2xl text-ink mt-1">
                {settings.founderName}
              </p>
              <p className="text-xs text-ink-soft">
                Meenakshi Traders · Meyora Bags
              </p>
            </div>

            <div className="space-y-3 pt-2 text-sm text-ink-soft">
              <p className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-champagne-deep shrink-0 mt-0.5" />
                <a
                  href={`tel:${settings.contactPhone.replace(/\s+/g, "")}`}
                  className="text-ink font-medium hover:text-champagne-deep"
                >
                  {settings.contactPhone}
                </a>
              </p>
              <p className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-champagne-deep shrink-0 mt-0.5" />
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="text-ink font-medium hover:text-champagne-deep break-all"
                >
                  {settings.contactEmail}
                </a>
              </p>
              <p className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-champagne-deep shrink-0 mt-0.5" />
                <span>
                  {settings.address}, {settings.cityStatePin}
                </span>
              </p>
              <p className="flex items-start gap-3">
                <InstagramIcon className="w-4 h-4 text-champagne-deep shrink-0 mt-0.5" />
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink font-medium hover:text-champagne-deep"
                >
                  {settings.instagramHandle}
                </a>
              </p>
            </div>
          </div>

          <div className="space-y-3 border-t md:border-t-0 md:border-l border-line pt-6 md:pt-0 md:pl-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne-deep mb-3">
              Instant Channels
            </p>
            <a
              href={sanitizeWhatsappUrl(
                primaryWa,
                "Hi Meyora Bags, I'd love assistance with an order or bag."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-5 bg-[#25D366] text-white text-xs font-semibold uppercase tracking-[0.16em] rounded-[2px] flex items-center justify-center gap-2 hover:opacity-95 transition-opacity"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Message on WhatsApp</span>
            </a>

            <a
              href={`mailto:${settings.contactEmail}`}
              className="w-full py-3.5 px-5 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.16em] rounded-[2px] flex items-center justify-center gap-2 hover:bg-olive-hover transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>Email Support</span>
            </a>

            <Link
              href="/track"
              className="w-full py-3.5 px-5 border border-olive text-olive text-xs font-semibold uppercase tracking-[0.16em] rounded-[2px] flex items-center justify-center gap-2 hover:bg-sage-tint transition-colors"
            >
              <PackageCheck className="w-4 h-4" />
              <span>Track an Order</span>
            </Link>

            <p className="text-[11px] text-ink-soft pt-2 leading-relaxed">
              Atelier hours: Monday – Saturday, 10:30 AM – 7:00 PM IST.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
