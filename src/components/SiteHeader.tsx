"use client";

import { ChevronDown, Lock, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { useStore } from "@/components/StoreProvider";
import { WholesaleStrip } from "@/components/wholesale/WholesaleStrip";
import { formatInr } from "@/lib/format";

const QUICK_SEARCHES = [
  "Embroidery",
  "Sling Bags",
  "Tote Bags",
  "Gold Woven",
  "Floral",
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
    isWholesale,
    setIsUnlockOpen,
    settings,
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
    <header className="fixed top-0 inset-x-0 z-40 no-print">
      {/* Top Pitch-Black Announcement Strip — Bold & Crisp */}
      <div className="bg-black text-white text-xs sm:text-[13px] font-medium tracking-[0.06em] uppercase h-10 flex items-center justify-center px-4 text-center">
        {isWholesale ? (
          <WholesaleStrip />
        ) : (
          "CASH ON DELIVERY IS AVAILABLE"
        )}
      </div>

      {/* Main Clean White Fixed Navigation Bar */}
      <div className="bg-white border-b border-[#EAEAEA] shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] lg:h-[78px] grid grid-cols-[44px_1fr_44px] lg:flex items-center lg:justify-between gap-2 lg:gap-4">
          {/* Left on Mobile: Hamburger Menu Button Only */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 -ml-1 text-black hover:opacity-70 transition-opacity"
          >
            <Menu className="w-6 h-6 stroke-[1.75]" />
          </button>

          {/* Brand Wordmark: Centered on Mobile, Left-Aligned on Desktop */}
          <div className="flex justify-center lg:justify-start min-w-0">
            <Logo />
          </div>

          {/* Center: Bold, Crisp Desktop Navigation Links (15px Medium Jet Black) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-6 xl:gap-8 text-[15px] font-medium text-black"
          >
            <Link href="/" className="hover:text-[#555555] transition-colors">
              Home
            </Link>
            <Link
              href="/shop?maxPrice=1599"
              className="hover:text-[#555555] transition-colors whitespace-nowrap"
            >
              Under ₹1,599
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setShopMenuOpen(true)}
              onMouseLeave={() => setShopMenuOpen(false)}
            >
              <button
                type="button"
                aria-expanded={shopMenuOpen}
                onClick={() => setShopMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 hover:text-[#555555] py-3 transition-colors"
              >
                <span>Shop</span>
                <ChevronDown
                  className={`w-4 h-4 stroke-[1.75] transition-transform duration-200 ${
                    shopMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {shopMenuOpen && (
                <div className="absolute left-0 top-full w-[260px] bg-white border border-[#EAEAEA] shadow-xl py-4 px-5 z-50 space-y-2.5">
                  <Link
                    href="/shop"
                    onClick={() => setShopMenuOpen(false)}
                    className="block text-[14px] font-semibold text-black hover:text-[#555555] pb-1.5 border-b border-[#EAEAEA]"
                  >
                    All Bags
                  </Link>
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/shop?category=${cat.slug}`}
                      onClick={() => setShopMenuOpen(false)}
                      className="block text-[14px] font-normal text-[#333333] hover:text-black transition-colors"
                    >
                      {cat.name}
                    </Link>
                  ))}
                  <Link
                    href="/shop?filter=new"
                    onClick={() => setShopMenuOpen(false)}
                    className="block text-[14px] font-normal text-[#333333] hover:text-black pt-1.5 border-t border-[#EAEAEA]"
                  >
                    New Arrivals
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/#reels"
              className="hover:text-[#555555] transition-colors whitespace-nowrap"
            >
              Shop By Video
            </Link>
            <Link
              href="/shop?filter=bestsellers"
              className="hover:text-[#555555] transition-colors"
            >
              Bestsellers
            </Link>
            <Link href="/about" className="hover:text-[#555555] transition-colors">
              About
            </Link>
            <Link href="/contact" className="hover:text-[#555555] transition-colors">
              Contact
            </Link>
            {settings.wholesale.enabled && !isWholesale && (
              <button
                type="button"
                onClick={() => setIsUnlockOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 h-9 border border-black text-[13px] font-semibold uppercase tracking-[0.08em] hover:bg-black hover:text-white transition-colors whitespace-nowrap"
              >
                <Lock className="w-3.5 h-3.5" />
                Wholesale
              </button>
            )}
          </nav>

          {/* Right: Bold Monochrome Utility Icons (Bag only on mobile, Search/User/Bag on lg+) */}
          <div className="flex items-center justify-end gap-4 sm:gap-5 text-black">
            <button
              type="button"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              aria-label="Search handbags"
              className="hidden lg:inline-flex items-center justify-center w-10 h-10 hover:opacity-65 transition-opacity"
            >
              <Search className="w-[22px] h-[22px] stroke-[1.75]" />
            </button>

            <Link
              href={customer ? "/account" : "/login"}
              aria-label={customer ? "My account" : "Log in"}
              className="hidden lg:inline-flex items-center justify-center w-10 h-10 hover:opacity-65 transition-opacity"
            >
              <User className="w-[22px] h-[22px] stroke-[1.75]" />
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Open bag (${cartCount} items)`}
              className="relative inline-flex items-center justify-center w-10 h-10 -mr-1 lg:mr-0 hover:opacity-65 transition-opacity"
            >
              <ShoppingBag className="w-[22px] h-[22px] stroke-[1.75]" />
              <span className="absolute bottom-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-black text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Clean White Search Bar Overlay */}
      {isSearchOpen && (
        <div className="bg-white border-b border-[#EAEAEA] shadow-lg">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-2">
              <Search className="w-4 h-4 text-[#666666] absolute left-3.5 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search handbags, slings, totes, embroidered clutches..."
                className="w-full h-11 pl-10 pr-24 bg-[#F7F7F7] border border-[#E5E5E5] text-sm text-[#1A1A1A] placeholder:text-[#666666] focus:outline-none focus:border-black"
              />
              <button
                type="submit"
                className="absolute right-12 px-3 py-1.5 bg-[#1A1A1A] text-white text-[11px] font-medium uppercase tracking-[0.16em] hover:bg-black"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close search"
                className="w-10 h-10 inline-flex items-center justify-center text-[#666666] hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </form>

            <div className="mt-3 flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#666666]">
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
                  className="px-2.5 py-1 text-xs border border-[#E5E5E5] bg-white text-[#1A1A1A] hover:border-black transition-colors"
                >
                  {term}
                </button>
              ))}
            </div>

            {searchSuggestions.length > 0 && (
              <div className="mt-4 pt-4 border-t border-[#EAEAEA] grid grid-cols-1 sm:grid-cols-2 gap-3">
                {searchSuggestions.map((item) => (
                  <Link
                    key={item.id}
                    href={`/products/${item.slug}`}
                    onClick={() => setIsSearchOpen(false)}
                    className="flex items-center gap-3 p-2 hover:bg-[#F7F7F7] transition-colors"
                  >
                    <div className="relative w-12 h-12 bg-[#F7F7F7] border border-[#EAEAEA] shrink-0 overflow-hidden">
                      <Image
                        src={item.colors[0]?.images[0] ?? "/images/story/atelier.jpg"}
                        alt={item.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-[#1A1A1A] truncate">{item.name}</p>
                      <p className="text-xs text-[#666666] tabular-nums">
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

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-[85%] max-w-sm bg-white border-r border-[#EAEAEA] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-5 h-[68px] border-b border-[#EAEAEA]">
              <Logo compact />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="w-10 h-10 inline-flex items-center justify-center text-[#1A1A1A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-5 pt-4 pb-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsSearchOpen(true);
                }}
                className="w-full h-10 px-3.5 bg-[#F7F7F7] border border-[#E5E5E5] flex items-center gap-2.5 text-sm text-[#666666] hover:border-black transition-colors"
              >
                <Search className="w-4 h-4 text-[#1A1A1A] shrink-0" />
                <span>Search handbags, slings...</span>
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-5 py-2 divide-y divide-[#EAEAEA]">
              <Link href="/" className="block py-3.5 text-base font-medium text-[#1A1A1A]">
                Home
              </Link>
              <Link
                href="/shop"
                className="block py-3.5 text-base font-medium text-[#1A1A1A]"
              >
                All Bags
              </Link>
              <div className="py-2 space-y-1">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/shop?category=${cat.slug}`}
                    className="block py-2 pl-4 text-sm text-[#666666] hover:text-[#1A1A1A]"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
              <Link
                href="/shop?maxPrice=1599"
                className="block py-3.5 text-base font-medium text-[#1A1A1A]"
              >
                Under ₹1,599
              </Link>
              <Link
                href="/shop?filter=bestsellers"
                className="block py-3.5 text-base font-medium text-[#1A1A1A]"
              >
                Bestsellers
              </Link>
              <Link href="/about" className="block py-3.5 text-base font-medium text-[#1A1A1A]">
                About Us
              </Link>
              <Link
                href="/favourites"
                className="block py-3.5 text-base font-medium text-[#1A1A1A]"
              >
                Saved ({favourites.length})
              </Link>
              <Link href="/track" className="block py-3.5 text-base font-medium text-[#1A1A1A]">
                Track Order
              </Link>
              <Link href="/contact" className="block py-3.5 text-base font-medium text-[#1A1A1A]">
                Contact
              </Link>
              {settings.wholesale.enabled && !isWholesale && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsUnlockOpen(true);
                  }}
                  className="w-full py-3.5 text-base font-semibold text-[#1A1A1A] flex items-center gap-2 text-left"
                >
                  <Lock className="w-4 h-4" />
                  Wholesale access
                </button>
              )}
            </nav>
            <div className="p-5 border-t border-[#EAEAEA] bg-[#F7F7F7]">
              <Link
                href={customer ? "/account" : "/login"}
                className="w-full py-3 bg-[#1A1A1A] text-white text-xs font-medium uppercase tracking-[0.18em] flex items-center justify-center"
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
