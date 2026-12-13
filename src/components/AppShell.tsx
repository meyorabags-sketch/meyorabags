"use client";

import { usePathname } from "next/navigation";
import React from "react";
import { CartDrawer } from "@/components/CartDrawer";
import { FloatingUtilities } from "@/components/FloatingUtilities";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { QuickViewModal } from "@/components/QuickViewModal";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { UnlockModal } from "@/components/wholesale/UnlockModal";
import { WholesaleGuard } from "@/components/wholesale/WholesaleGuard";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const isInvoice = pathname.endsWith("/invoice");

  if (isAdmin) {
    return <>{children}</>;
  }

  if (isInvoice) {
    return (
      <>
        {children}
        <FloatingUtilities />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-olive focus:text-ivory focus:px-4 focus:py-2 focus:text-xs focus:uppercase focus:tracking-widest"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" className="flex-1 pt-[109px] lg:pt-[119px]">
        {children}
      </main>
      <SiteFooter />
      <CartDrawer />
      <QuickViewModal />
      <UnlockModal />
      <WholesaleGuard />
      <FloatingUtilities />
      <MobileBottomNav />
    </div>
  );
}
