"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, ShoppingBag, User } from "lucide-react";
import { useStore } from "@/components/StoreProvider";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { cartCount, customer, setIsCartOpen } = useStore();

  const isHome = pathname === "/";
  const isShop = pathname.startsWith("/shop");
  const isAccount = pathname.startsWith("/account") || pathname.startsWith("/login") || pathname.startsWith("/signup");

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white border-t border-[#EAEAEA] grid grid-cols-4 items-center no-print shadow-[0_-4px_16px_rgba(0,0,0,0.04)]"
    >
      <Link
        href="/"
        aria-label="Home"
        className={`h-full flex flex-col items-center justify-center transition ${
          isHome ? "text-black" : "text-[#333333] hover:text-black"
        }`}
      >
        <Home className="w-[22px] h-[22px]" strokeWidth={isHome ? 2 : 1.5} />
      </Link>

      <Link
        href="/shop"
        aria-label="Shop categories"
        className={`h-full flex flex-col items-center justify-center transition ${
          isShop ? "text-black" : "text-[#333333] hover:text-black"
        }`}
      >
        <LayoutGrid className="w-[21px] h-[21px]" strokeWidth={isShop ? 2 : 1.5} />
      </Link>

      <button
        type="button"
        onClick={() => setIsCartOpen(true)}
        aria-label={`Open shopping bag, ${cartCount} items`}
        className="h-full flex items-center justify-center text-black"
      >
        <span className="relative inline-flex items-center justify-center">
          <ShoppingBag className="w-[21px] h-[21px]" strokeWidth={1.6} />
          <span className="absolute -bottom-1 -right-2 min-w-[17px] h-[17px] px-1 rounded-full bg-black text-white text-[10px] font-bold flex items-center justify-center leading-none">
            {cartCount}
          </span>
        </span>
      </button>

      <Link
        href={customer ? "/account" : "/login"}
        aria-label="Account"
        className={`h-full flex flex-col items-center justify-center transition ${
          isAccount ? "text-black" : "text-[#333333] hover:text-black"
        }`}
      >
        <User className="w-[22px] h-[22px]" strokeWidth={isAccount ? 2 : 1.5} />
      </Link>
    </nav>
  );
}
