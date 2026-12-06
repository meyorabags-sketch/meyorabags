"use client";

import { ChevronDown, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { InstagramIcon } from "@/components/ui/Primitives";

type FooterAccordionKey = "categories" | "help" | "quick" | "follow";

export function SiteFooter() {
  const { settings, categories } = useStore();
  const [openKey, setOpenKey] = useState<FooterAccordionKey | null>(null);

  const toggle = (key: FooterAccordionKey) => {
    setOpenKey((prev) => (prev === key ? null : key));
  };

  return (
    <footer className="mt-12 sm:mt-16 no-print bg-[#FAFAFA] text-[#1A1A1A] border-t border-[#EAEAEA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-14 pb-24 lg:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-0 lg:gap-10 pb-4 lg:pb-12 border-b border-[#EAEAEA]">
          {/* Col 1: Shop By Categories */}
          <div className="border-b border-[#EAEAEA] lg:border-b-0">
            <h3 className="lg:mb-4">
              <button
                type="button"
                onClick={() => toggle("categories")}
                aria-expanded={openKey === "categories"}
                className="w-full py-4 lg:py-0 flex items-center justify-between text-left text-[15px] lg:text-sm font-semibold text-[#1A1A1A]"
              >
                <span>Shop By Categories</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#1A1A1A] lg:hidden transition-transform duration-200 ${
                    openKey === "categories" ? "rotate-180" : ""
                  }`}
                />
              </button>
            </h3>
            <ul
              className={`space-y-2.5 text-[13px] text-[#444444] ${
                openKey === "categories" ? "block pb-5" : "hidden lg:block"
              }`}
            >
              <li>
                <Link href="/shop" className="hover:text-black transition-colors">
                  All products
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/shop?category=${cat.slug}`}
                    className="hover:text-black transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/shop?filter=bestsellers"
                  className="hover:text-black transition-colors"
                >
                  Bestsellers
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2: Get Help */}
          <div className="border-b border-[#EAEAEA] lg:border-b-0">
            <h3 className="lg:mb-4">
              <button
                type="button"
                onClick={() => toggle("help")}
                aria-expanded={openKey === "help"}
                className="w-full py-4 lg:py-0 flex items-center justify-between text-left text-[15px] lg:text-sm font-semibold text-[#1A1A1A]"
              >
                <span>Get Help</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#1A1A1A] lg:hidden transition-transform duration-200 ${
                    openKey === "help" ? "rotate-180" : ""
                  }`}
                />
              </button>
            </h3>
            <ul
              className={`space-y-2.5 text-[13px] text-[#444444] ${
                openKey === "help" ? "block pb-5" : "hidden lg:block"
              }`}
            >
              <li>
                <Link href="/terms" className="hover:text-black transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="hover:text-black transition-colors">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/returns" className="hover:text-black transition-colors">
                  Return And Exchange Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-black transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-black transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-black transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Quick Links */}
          <div className="border-b border-[#EAEAEA] lg:border-b-0">
            <h3 className="lg:mb-4">
              <button
                type="button"
                onClick={() => toggle("quick")}
                aria-expanded={openKey === "quick"}
                className="w-full py-4 lg:py-0 flex items-center justify-between text-left text-[15px] lg:text-sm font-semibold text-[#1A1A1A]"
              >
                <span>Quick Links</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#1A1A1A] lg:hidden transition-transform duration-200 ${
                    openKey === "quick" ? "rotate-180" : ""
                  }`}
                />
              </button>
            </h3>
            <ul
              className={`space-y-2.5 text-[13px] text-[#444444] ${
                openKey === "quick" ? "block pb-5" : "hidden lg:block"
              }`}
            >
              <li>
                <Link
                  href="/shop?maxPrice=1599"
                  className="hover:text-black transition-colors"
                >
                  Under ₹1,599 Edit
                </Link>
              </li>
              <li>
                <Link href="/#reels" className="hover:text-black transition-colors">
                  Shop By Video
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-black transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-black transition-colors">
                  My Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Follow Us & Atelier */}
          <div>
            <h3 className="lg:mb-4">
              <button
                type="button"
                onClick={() => toggle("follow")}
                aria-expanded={openKey === "follow"}
                className="w-full py-4 lg:py-0 flex items-center justify-between text-left text-[15px] lg:text-sm font-semibold text-[#1A1A1A]"
              >
                <span>Follow Us</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#1A1A1A] lg:hidden transition-transform duration-200 ${
                    openKey === "follow" ? "rotate-180" : ""
                  }`}
                />
              </button>
            </h3>
            <div className={openKey === "follow" ? "block pb-5" : "hidden lg:block"}>
              <div className="flex items-center gap-4 text-[#1A1A1A] mb-5">
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="hover:opacity-65 transition-opacity"
                >
                  <InstagramIcon className="w-5 h-5" />
                </a>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  aria-label="Email Atelier"
                  className="hover:opacity-65 transition-opacity"
                >
                  <Mail className="w-5 h-5" />
                </a>
                <a
                  href={`tel:${settings.contactPhone.replace(/\s+/g, "")}`}
                  aria-label="Call Atelier"
                  className="hover:opacity-65 transition-opacity"
                >
                  <Phone className="w-5 h-5" />
                </a>
              </div>
              <p className="text-xs text-[#666666] leading-relaxed flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1A1A1A]" />
                <span>
                  {settings.address}, {settings.cityStatePin}
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-xs text-[#666666]">
          <p>© {new Date().getFullYear()} Meyora Bags · Curated by {settings.founderName}</p>
          <p>Free Shipping on Prepaid Orders · COD Available</p>
        </div>
      </div>
    </footer>
  );
}
