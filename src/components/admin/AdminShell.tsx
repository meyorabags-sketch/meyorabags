"use client";

import {
  Boxes,
  Check,
  ExternalLink,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { ReactNode } from "react";
import { useStore } from "@/components/StoreProvider";
import { Button, inputClass } from "@/components/admin/ui";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/codes", label: "Wholesale codes", icon: KeyRound },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function AdminLogin() {
  const { loginAdmin } = useStore();
  const [email, setEmail] = useState("owner@meyorabags.com");
  const [password, setPassword] = useState("demo-password");

  return (
    <div className="min-h-screen bg-[#F4F4F5] flex items-center justify-center p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          loginAdmin(email, "Gauri Gupta");
        }}
        className="w-full max-w-sm bg-white border border-[#E4E4E7] rounded-xl p-7 shadow-sm"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#71717A]">
          Meyora Bags
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#111111]">Admin sign in</h1>
        <p className="mt-1 text-xs text-[#666666]">
          Demo build: the details are filled in. Press Sign in.
        </p>
        <div className="mt-5 space-y-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-label="Email"
            className={inputClass}
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-label="Password"
            className={inputClass}
          />
        </div>
        <Button type="submit" className="mt-5 w-full">
          Sign in
        </Button>
        <Link
          href="/"
          className="mt-4 block text-center text-xs text-[#666666] hover:text-black underline underline-offset-4"
        >
          Back to the store
        </Link>
      </form>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const { hydrated, adminUser, logoutAdmin, toastMessage } = useStore();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!hydrated) return <div className="min-h-screen bg-[#F4F4F5]" />;
  if (!adminUser) return <AdminLogin />;

  const nav = (
    <nav className="flex-1 px-3 py-4 space-y-1">
      {NAV.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMenuOpen(false)}
            className={`flex items-center gap-3 px-3 h-10 rounded-md text-sm font-medium transition-colors ${
              active
                ? "bg-white text-[#111111]"
                : "text-white/75 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon className="w-[18px] h-[18px]" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="p-3 border-t border-white/10 space-y-1">
      <Link
        href="/"
        target="_blank"
        className="flex items-center gap-3 px-3 h-10 rounded-md text-sm text-white/75 hover:bg-white/10 hover:text-white"
      >
        <ExternalLink className="w-[18px] h-[18px]" />
        View store
      </Link>
      <button
        type="button"
        onClick={logoutAdmin}
        className="w-full flex items-center gap-3 px-3 h-10 rounded-md text-sm text-white/75 hover:bg-white/10 hover:text-white"
      >
        <LogOut className="w-[18px] h-[18px]" />
        Sign out
      </button>
      <p className="px-3 pt-2 text-[11px] text-white/45 truncate">{adminUser.email}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F4F5] text-[#111111] lg:grid lg:grid-cols-[232px_1fr]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col bg-[#111111] sticky top-0 h-screen">
        <div className="px-5 h-16 flex items-center border-b border-white/10">
          <div>
            <p className="text-[15px] font-bold text-white tracking-wide">MEYORA BAGS</p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/50">Admin panel</p>
          </div>
        </div>
        {nav}
        {footer}
      </aside>

      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-40 h-14 bg-[#111111] text-white flex items-center justify-between px-4">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          className="w-10 h-10 -ml-2 flex items-center justify-center"
        >
          <Menu className="w-5 h-5" />
        </button>
        <p className="text-sm font-bold tracking-wide">MEYORA ADMIN</p>
        <span className="w-10" />
      </header>
      {menuOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMenuOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-[#111111] flex flex-col">
            <div className="px-5 h-14 flex items-center justify-between border-b border-white/10">
              <p className="text-sm font-bold text-white tracking-wide">MEYORA ADMIN</p>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {nav}
            {footer}
          </aside>
        </div>
      )}

      <main className="min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2 bg-[#111111] text-white px-4 py-2.5 rounded-md shadow-xl text-sm"
        >
          <Check className="w-4 h-4" />
          {toastMessage}
        </div>
      )}
    </div>
  );
}
