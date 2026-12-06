"use client";

import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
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

const HEADER_CATEGORIES = [
  { label: "New In", href: "/shop?filter=new" },
  { label: "Bestsellers", href: "/shop?filter=bestsellers" },
  { label: "Handbags", href: "/shop" },
  { label: "Sling Bags", href: "/shop?category=sling-bags" },
  { label: "Clutches", href: "/shop?category=embroidery-bags" },
  { label: "Tote Bags", href: "/shop?category=tote-bags" },
  { label: "Party Wear", href: "/shop?category=ethnic-bags" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    products,
    categories,
    cartCount,
    favourites,
    customer,
    isSearchOpen,
    setIsSearchOpen,
    setIsCartOpen,
  } = useStore();

  const [menuDrawerOpen, setMenuDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setMenuDrawerOpen(false);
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
      {/* Announcement Strip — Deep Sage (#616B5C) with Crisp Warm Ivory */}
      <div className="bg-sage-deep text-ivory text-[10px] sm:text-[11px] tracking-[0.14em] sm:tracking-[0.22em] uppercase py-2 px-4 text-center font-medium">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-x-3 gap-y-0.5 flex-wrap">
          <span>A Little Luxury, Every Day</span>
          <span aria-hidden="true" className="hidden sm:inline opacity-70">
            •
          </span>
          <span>Wholesale &amp; Retail Available</span>
        </div>
      </div>

      {/* Double-Tier Luxury Atelier Bar */}
      <div className="bg-ivory/95 backdrop-blur-md border-b border-line">
        {/* Top Utility & Centered MEYORA Wordmark Tier */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-3 lg:pt-5 lg:pb-2.5 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          {/* Left: MENU & SEARCH */}
          <div className="flex items-center gap-4 sm:gap-7">
            <button
              type="button"
              onClick={() => setMenuDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex items-center gap-2 text-ink hover:text-champagne-deep py-1.5 transition-colors"
            >
              <Menu className="w-[18px] h-[18px] stroke-[1.5]" />
              <span className="hidden sm:inline text-[11px] font-medium uppercase tracking-[0.18em]">
                Menu
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              aria-label="Search handbags"
              className="inline-flex items-center gap-2 text-ink hover:text-champagne-deep py-1.5 transition-colors"
            >
              <Search className="w-[17px] h-[17px] stroke-[1.5]" />
              <span className="hidden sm:inline text-[11px] font-medium uppercase tracking-[0.18em]">
                Search
              </span>
            </button>
          </div>

          {/* Center: Clean Stacked Serif Brand Wordmark */}
          <Link
            href="/"
            aria-label="Meyora Bags home"
            className="flex flex-col items-center justify-center text-center group"
          >
            <span className="font-serif text-[25px] sm:text-[32px] lg:text-[35px] font-normal tracking-[0.26em] pl-[0.26em] leading-none text-ink uppercase">
              MEYORA
            </span>
            <span className="text-[9px] sm:text-[10px] font-medium tracking-[0.42em] pl-[0.42em] leading-none text-ink-soft uppercase mt-1.5">
              BAGS
            </span>
          </Link>

          {/* Right: ACCOUNT & BAG (0) */}
          <div className="flex items-center justify-end gap-4 sm:gap-7">
            <Link
              href={customer ? "/account" : "/login"}
              aria-label={customer ? "My account" : "Account"}
              className="inline-flex items-center gap-1.5 text-ink hover:text-champagne-deep py-1.5 transition-colors"
            >
              <User className="w-[18px] h-[18px] stroke-[1.5] sm:hidden" />
              <span className="hidden sm:inline text-[11px] font-medium uppercase tracking-[0.18em] whitespace-nowrap">
                Account
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Open bag (${cartCount} items)`}
              className="relative inline-flex items-center gap-1.5 text-ink hover:text-champagne-deep py-1.5 transition-colors tabular-nums"
            >
              <ShoppingBag className="w-[18px] h-[18px] stroke-[1.5] sm:hidden" />
              {cartCount > 0 && (
                <span className="sm:hidden -ml-1 min-w-[16px] h-[16px] px-1 bg-olive text-ivory text-[9px] font-bold rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
              <span className="hidden sm:inline text-[11px] font-medium uppercase tracking-[0.18em] whitespace-nowrap">
                Bag ({cartCount})
              </span>
            </button>
          </div>
        </div>

        {/* Lower Centered Desktop Navigation Bar */}
        <nav
          aria-label="Primary Categories"
          className="hidden lg:flex items-center justify-center gap-7 xl:gap-9 max-w-7xl mx-auto px-6 pt-1.5 pb-3.5"
        >
          {HEADER_CATEGORIES.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink hover:text-champagne-deep whitespace-nowrap py-1 transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>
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

      {/* Slide-out Atelier Navigation Drawer (Desktop & Mobile) */}
      {menuDrawerOpen && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-olive/50 backdrop-blur-xs"
            onClick={() => setMenuDrawerOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-[86%] max-w-sm bg-ivory border-r border-line flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-5 h-[68px] border-b border-line">
              <Logo compact />
              <button
                type="button"
                onClick={() => setMenuDrawerOpen(false)}
                aria-label="Close menu"
                className="w-10 h-10 inline-flex items-center justify-center text-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-5 py-4 divide-y divide-line">
              <Link href="/" className="block py-3.5 font-serif text-xl text-ink">
                Home
              </Link>
              <Link href="/shop" className="block py-3.5 font-serif text-xl text-ink">
                All Handbags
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
                New In
              </Link>
              <Link href="/about" className="block py-3.5 font-serif text-xl text-ink">
                Our Story
              </Link>
              <Link href="/favourites" className="block py-3.5 font-serif text-xl text-ink">
                Saved Favourites ({favourites.length})
              </Link>
              <Link href="/track" className="block py-3.5 font-serif text-xl text-ink">
                Track an Order
              </Link>
              <Link href="/contact" className="block py-3.5 font-serif text-xl text-ink">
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
