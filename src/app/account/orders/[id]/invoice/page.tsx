"use client";

import Link from "next/link";
import { use } from "react";
import { PlainInvoiceDocument } from "@/components/PlainInvoiceDocument";
import { useStore } from "@/components/StoreProvider";

export default function CustomerOrderInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { orders } = useStore();
  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <div className="p-16 text-center">
        <p className="text-sm text-ink-soft">Receipt not found.</p>
        <Link href="/account" className="underline text-xs mt-3 inline-block">
          Back to account
        </Link>
      </div>
    );
  }

  return <PlainInvoiceDocument order={order} />;
}
