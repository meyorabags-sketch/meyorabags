"use client";

import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { useStore } from "@/components/StoreProvider";
import { formatInr } from "@/lib/format";

const QUICK_SEARCHES = [
  "Embroidery",
  "Sling Bags",
  "Tote Bags",
  "Gold Woven",
  "Sage",
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    settings,
    products,
    categories,
    cartCount,
    favourites,
    customer,
    isSearchOpen,
    setIsSearchOpen,
    setIsCartOpen,
  } = useStore();

  const [shopMenuOpen, setShopMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setShopMenuOpen(false);
    setMobileMenuOpen(false);
    setIsSearchOpen(false);
  }, [pathname, setIsSearchOpen]);

  useEffect(() => {
    if (isSearchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [isSearchOpen]);

  const searchSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products.slice(0, 4);
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.colors.some((c) => c.colorName.toLowerCase().includes(q))
      )
      .slice(0, 5);
  }, [products, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setIsSearchOpen(false);
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  };

  return (
    <header className="sticky top-0 z-40 no-print">
      {/* Announcement Strip — Muted Sage (#A6ADA0) with Deep Olive Ink (#303A35) */}
      <div className="bg-sage text-ink text-[11px] sm:text-xs tracking-[0.16em] uppercase py-2.5 px-4 text-center border-b border-ink/15 font-semibold">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-3 flex-wrap">
          <span>{settings.announcementText}</span>
          <span className="hidden sm:inline opacity-45" aria-hidden="true">
            |
          </span>
          <span className="hidden sm:inline text-ink font-medium">
            Curated Handbags · Meerut Atelier
          </span>
        </div>
      </div>

      {/* Main Split Editorial Bar */}
      <div className="bg-ivory/95 backdrop-blur-md border-b border-line">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-[68px] lg:h-[84px] grid grid-cols-[1fr_auto_1fr] items-center gap-1 sm:gap-2">
          {/* Left Navigation (Desktop) & Hamburger/Search (Mobile) */}
          <div className="flex items-center gap-0.5 sm:gap-1 lg:gap-6">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-10 sm:w-11 h-11 -ml-1.5 sm:-ml-2 text-ink hover:text-champagne-deep transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              aria-label="Search handbags"
              className="lg:hidden inline-flex items-center justify-center w-10 sm:w-11 h-11 text-ink hover:text-champagne-deep transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>

            <nav aria-label="Primary Left" className="hidden lg:flex items-center gap-3.5 xl:gap-5">
              <div
                className="relative"
                onMouseEnter={() => setShopMenuOpen(true)}
                onMouseLeave={() => setShopMenuOpen(false)}
              >
                <button
                  type="button"
                  aria-expanded={shopMenuOpen}
                  onClick={() => setShopMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] xl:text-xs font-semibold uppercase tracking-[0.13em] text-ink hover:text-champagne-deep py-3 whitespace-nowrap transition-colors"
                >
                  <span>Shop</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      shopMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {shopMenuOpen && (
                  <div className="absolute left-0 top-full w-[520px] bg-elevated border border-line shadow-xl p-6 grid grid-cols-2 gap-6 z-50 rounded-[2px]">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-champagne-deep mb-3">
                        By Silhouette
                      </p>
                      <ul className="space-y-2.5">
                        <li>
                          <Link
                            href="/shop"
                            onClick={() => setShopMenuOpen(false)}
                            className="text-sm font-medium text-ink hover:text-champagne-deep block py-0.5"
                          >
                            All Handbags
                          </Link>
                        </li>
                        {categories.map((cat) => (
                          <li key={cat.id}>
                            <Link
                              href={`/shop?category=${cat.slug}`}
                              onClick={() => setShopMenuOpen(false)}
                              className="text-sm text-ink-soft hover:text-ink block py-0.5 transition-colors"
                            >
                              {cat.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="border-l border-line pl-6 flex flex-col justify-between">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-champagne-deep mb-3">
                          Curated Edits
                        </p>
                        <ul className="space-y-2.5">
                          <li>
                            <Link
                              href="/shop?maxPrice=1599"
                              onClick={() => setShopMenuOpen(false)}
                              className="text-sm font-medium text-champagne-deep hover:text-ink block py-0.5"
                            >
                              Under ₹1,599 Edit
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/shop?category=ethnic-bags"
                              onClick={() => setShopMenuOpen(false)}
                              className="text-sm text-ink hover:text-champagne-deep block py-0.5"
                            >
                              Festive &amp; Bridal
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/shop?filter=new"
                              onClick={() => setShopMenuOpen(false)}
                              className="text-sm text-ink hover:text-champagne-deep block py-0.5"
                            >
                              New Arrivals
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/shop?filter=bestsellers"
                              onClick={() => setShopMenuOpen(false)}
                              className="text-sm text-ink hover:text-champagne-deep block py-0.5"
                            >
                              Bestsellers
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/about"
                              onClick={() => setShopMenuOpen(false)}
                              className="text-sm text-ink hover:text-champagne-deep block py-0.5"
                            >
                              Our Story
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/track"
                              onClick={() => setShopMenuOpen(false)}
                              className="text-sm text-ink-soft hover:text-ink block py-0.5"
                            >
                              Track an Order
                            </Link>
                          </li>
                        </ul>
                      </div>
                      <p className="text-[11px] text-ink-soft border-t border-line pt-3">
                        Free shipping on prepaid orders across India · COD available.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/shop?maxPrice=1599"
                className="text-[11px] xl:text-xs font-semibold uppercase tracking-[0.13em] text-champagne-deep hover:text-ink py-2 whitespace-nowrap transition-colors"
              >
                Under ₹1,599
              </Link>
              <Link
                href="/shop?filter=new"
                className="text-[11px] xl:text-xs font-semibold uppercase tracking-[0.13em] text-ink hover:text-champagne-deep py-2 whitespace-nowrap transition-colors"
              >
                New In
              </Link>
              <Link
                href="/shop?filter=bestsellers"
                className="text-[11px] xl:text-xs font-semibold uppercase tracking-[0.13em] text-ink hover:text-champagne-deep py-2 whitespace-nowrap transition-colors"
              >
                Bestsellers
              </Link>
              <Link
                href="/about"
                className="text-[11px] xl:text-xs font-semibold uppercase tracking-[0.13em] text-ink hover:text-champagne-deep py-2 whitespace-nowrap transition-colors"
              >
                Our Story
              </Link>
            </nav>
          </div>

          {/* Centered Brand Mark */}
          <div className="flex justify-center">
            <div className="hidden sm:block">
              <Logo />
            </div>
            <div className="sm:hidden">
              <Logo compact />
            </div>
          </div>

          {/* Right Utility Actions (includes mobile login per tib_website feedback) */}
          <div className="flex items-center justify-end gap-0.5 sm:gap-2">
            <Link
              href="/contact"
              className="hidden lg:inline-flex items-center text-xs font-semibold uppercase tracking-[0.18em] text-ink hover:text-champagne-deep px-2 py-2 mr-1 transition-colors"
            >
              Contact
            </Link>

            <button
              type="button"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              aria-label="Search handbags"
              className="hidden lg:inline-flex items-center justify-center w-10 h-10 text-ink hover:text-champagne-deep transition-colors"
            >
              <Search className="w-[19px] h-[19px]" />
            </button>

            <Link
              href="/favourites"
              aria-label={`Favourites (${favourites.length})`}
              className="relative inline-flex items-center justify-center w-9 sm:w-10 h-10 text-ink hover:text-champagne-deep transition-colors"
            >
              <Heart className="w-[19px] h-[19px]" />
              {favourites.length > 0 && (
                <span className="absolute top-1.5 right-0.5 min-w-[16px] h-[16px] px-1 bg-olive text-ivory text-[9px] font-bold rounded-full flex items-center justify-center tabular-nums">
                  {favourites.length}
                </span>
              )}
            </Link>

            <Link
              href={customer ? "/account" : "/login"}
              aria-label={customer ? "My account" : "Log in"}
              className="inline-flex items-center justify-center w-9 sm:w-10 h-10 text-ink hover:text-champagne-deep transition-colors"
            >
              <User className="w-[19px] h-[19px]" />
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Open bag (${cartCount} items)`}
              className="relative inline-flex items-center justify-center w-9 sm:w-10 h-10 text-ink hover:text-champagne-deep transition-colors"
            >
              <ShoppingBag className="w-[19px] h-[19px]" />
              {cartCount > 0 && (
                <span className="absolute top-1.5 right-0.5 min-w-[16px] h-[16px] px-1 bg-champagne text-ink text-[9px] font-bold rounded-full flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Search Bar Overlay */}
      {isSearchOpen && (
        <div className="bg-elevated border-b border-line shadow-lg">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-2">
              <Search className="w-4 h-4 text-ink-soft absolute left-3.5 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search embroidered bags, slings, totes, colours..."
                className="w-full h-11 pl-10 pr-24 bg-ivory border border-line rounded-[2px] text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:border-olive"
              />
              <button
                type="submit"
                className="absolute right-12 px-3 py-1.5 bg-olive text-ivory text-[11px] font-semibold uppercase tracking-[0.16em] rounded-[2px] hover:bg-olive-hover"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close search"
                className="w-10 h-10 inline-flex items-center justify-center text-ink-soft hover:text-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </form>

            <div className="mt-3 flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-champagne-deep">
                Popular:
              </span>
              {QUICK_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    setIsSearchOpen(false);
                    router.push(`/shop?q=${encodeURIComponent(term)}`);
                  }}
                  className="px-2.5 py-1 text-xs border border-line bg-ivory text-ink hover:border-olive rounded-[2px] transition-colors"
                >
                  {term}
                </button>
              ))}
            </div>

            {searchSuggestions.length > 0 && (
              <div className="mt-4 pt-4 border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-3">
                {searchSuggestions.map((item) => (
                  <Link
                    key={item.id}
                    href={`/products/${item.slug}`}
                    onClick={() => setIsSearchOpen(false)}
                    className="flex items-center gap-3 p-2 hover:bg-sage-tint/70 rounded-[2px] transition-colors"
                  >
                    <div className="relative w-12 h-14 bg-sage-tint border border-line shrink-0 overflow-hidden rounded-[2px]">
                      <Image
                        src={item.colors[0]?.images[0] ?? "/images/story/atelier.jpg"}
                        alt={item.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-serif text-ink truncate">{item.name}</p>
                      <p className="text-xs text-ink-soft tabular-nums">
                        {formatInr(item.price)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-olive/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-[86%] max-w-sm bg-ivory border-r border-line flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-5 h-[68px] border-b border-line">
              <Logo compact />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="w-10 h-10 inline-flex items-center justify-center text-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-5 py-4 divide-y divide-line">
              <Link
                href="/"
                className="block py-3.5 font-serif text-xl text-ink"
              >
                Home
              </Link>
              <Link
                href="/shop"
                className="block py-3.5 font-serif text-xl text-ink"
              >
                Shop All Bags
              </Link>
              <div className="py-2 space-y-1">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/shop?category=${cat.slug}`}
                    className="block py-2 pl-4 text-sm text-ink-soft hover:text-ink"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
              <Link
                href="/shop?maxPrice=1599"
                className="block py-3.5 font-serif text-xl text-champagne-deep"
              >
                Under ₹1,599 Edit
              </Link>
              <Link
                href="/shop?filter=bestsellers"
                className="block py-3.5 font-serif text-xl text-ink"
              >
                Bestsellers
              </Link>
              <Link
                href="/shop?filter=new"
                className="block py-3.5 font-serif text-xl text-ink"
              >
                New Arrivals
              </Link>
              <Link
                href="/about"
                className="block py-3.5 font-serif text-xl text-ink"
              >
                Our Story
              </Link>
              <Link
                href="/favourites"
                className="block py-3.5 font-serif text-xl text-ink"
              >
                Favourites ({favourites.length})
              </Link>
              <Link
                href="/track"
                className="block py-3.5 font-serif text-xl text-ink"
              >
                Track an Order
              </Link>
              <Link
                href="/contact"
                className="block py-3.5 font-serif text-xl text-ink"
              >
                Contact Atelier
              </Link>
            </nav>
            <div className="p-5 border-t border-line bg-sage-tint/50">
              <Link
                href={customer ? "/account" : "/login"}
                className="w-full py-3 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px] flex items-center justify-center"
              >
                {customer ? `Account · ${customer.name}` : "Sign In / Create Account"}
              </Link>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
