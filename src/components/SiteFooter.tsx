"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { useStore } from "@/components/StoreProvider";
import { InstagramIcon } from "@/components/ui/Primitives";

export function SiteFooter() {
  const { settings, categories } = useStore();

  return (
    <footer className="mt-20 no-print">
      {/* Main Deep Olive Ink (#303A35) Editorial Footer */}
      <div className="bg-olive text-ivory pt-14 pb-12 px-4 sm:px-6 lg:px-8 border-t border-champagne/25">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.45fr_1fr_1fr_1.15fr] gap-10 pb-12 border-b border-ivory/15">
          <div className="space-y-4">
            <Logo inverted className="justify-start" />
            <p className="text-sm text-ivory/80 leading-relaxed max-w-xs">
              {settings.tagline}
            </p>
            <div className="pt-1 flex items-center gap-4 text-xs">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-champagne-soft hover:text-ivory underline underline-offset-4"
              >
                <InstagramIcon className="w-3.5 h-3.5" />
                <span>{settings.instagramHandle}</span>
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne-soft mb-4">
              Shop
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li>
                <Link href="/shop" className="hover:text-ivory transition-colors">
                  All Bags
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/shop?category=${cat.slug}`}
                    className="hover:text-ivory transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/shop?filter=bestsellers"
                  className="hover:text-ivory transition-colors"
                >
                  Bestsellers
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne-soft mb-4">
              Customer Care
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li>
                <Link href="/track" className="hover:text-ivory transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-ivory transition-colors">
                  My Account &amp; Orders
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="hover:text-ivory transition-colors">
                  Shipping &amp; Delivery
                </Link>
              </li>
              <li>
                <Link href="/returns" className="hover:text-ivory transition-colors">
                  Returns &amp; Exchange
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-ivory transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-ivory transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne-soft mb-4">
              Atelier &amp; Contact
            </h3>
            <ul className="space-y-3 text-sm text-ivory/80">
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-champagne-soft shrink-0 mt-0.5" />
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="hover:text-ivory break-all"
                >
                  {settings.contactEmail}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-champagne-soft shrink-0 mt-0.5" />
                <a
                  href={`tel:${settings.contactPhone.replace(/\s+/g, "")}`}
                  className="hover:text-ivory"
                >
                  {settings.contactPhone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-champagne-soft shrink-0 mt-0.5" />
                <span>
                  {settings.address}, {settings.cityStatePin}
                </span>
              </li>
              <li className="pt-1 flex items-center gap-4">
                <Link
                  href="/about"
                  className="text-ivory underline underline-offset-4 hover:text-champagne-soft text-xs uppercase tracking-[0.14em]"
                >
                  Our Story
                </Link>
                <Link
                  href="/contact"
                  className="text-champagne-soft underline underline-offset-4 hover:text-ivory text-xs uppercase tracking-[0.14em]"
                >
                  Write to Us
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] uppercase tracking-[0.16em] text-ivory/70">
          <p>© {new Date().getFullYear()} Meyora Bags · Curated by {settings.founderName}</p>
          <p>Prepaid UPI · Cards · Net Banking · Cash on Delivery</p>
        </div>
      </div>
    </footer>
  );
}
