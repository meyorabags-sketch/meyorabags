"use client";

import Image from "next/image";
import Link from "next/link";
import { use } from "react";
import { useStore } from "@/components/StoreProvider";
import {
  formatInr,
  formatOrderDateTime,
  orderStatusLabel,
  orderStatusTone,
} from "@/lib/format";

export default function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { orders, cancelCustomerOrder } = useStore();
  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-ink">Order not found</h1>
        <Link
          href="/account"
          className="inline-flex mt-6 px-6 py-3 bg-olive text-ivory text-xs font-semibold uppercase tracking-wider rounded-[2px]"
        >
          Back to Account
        </Link>
      </div>
    );
  }

  const canCancel =
    order.status === "PENDING" ||
    order.status === "CONFIRMED" ||
    order.status === "PACKING";

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <Link href="/account" className="text-xs text-ink-soft hover:text-ink">
            ← Back to My Orders
          </Link>
          <h1 className="h-display mt-2 text-3xl text-ink">{order.orderNumber}</h1>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`px-3 py-1 text-xs font-semibold uppercase tracking-wider border rounded-[2px] ${orderStatusTone(
              order.status
            )}`}
          >
            {orderStatusLabel(order.status)}
          </span>
          <Link
            href={`/account/orders/${order.id}/invoice`}
            className="px-4 py-2 border border-olive text-olive text-xs font-semibold uppercase tracking-wider rounded-[2px]"
          >
            View Receipt
          </Link>
        </div>
      </div>

      <div className="border border-line bg-elevated p-6 rounded-[2px] space-y-4">
        <h2 className="font-serif text-xl text-ink">Items Ordered</h2>
        <ul className="divide-y divide-line">
          {order.items.map((item) => (
            <li key={item.id} className="py-3 flex gap-4 items-center">
              <div className="relative w-16 h-20 bg-sage-tint border border-line shrink-0 rounded-[2px] overflow-hidden">
                <Image
                  src={item.imageUrl}
                  alt={item.productName}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <Link
                  href={`/products/${item.productSlug}`}
                  className="font-serif text-lg text-ink hover:text-champagne-deep"
                >
                  {item.productName}
                </Link>
                <p className="text-xs text-ink-soft">
                  {item.colorName} × {item.quantity}
                </p>
              </div>
              <p className="font-semibold text-sm tabular-nums">
                {formatInr(item.lineTotal)}
              </p>
            </li>
          ))}
        </ul>

        <div className="border-t border-line pt-4 flex flex-wrap justify-between items-center gap-4">
          <p className="font-semibold text-base tabular-nums">
            Total Paid: {formatInr(order.totalAmount)}
          </p>
          {canCancel && (
            <button
              type="button"
              onClick={() => cancelCustomerOrder(order.id)}
              className="px-4 py-2 border border-[#DEC4BE] text-[#6B2D24] text-xs font-semibold uppercase tracking-wider rounded-[2px]"
            >
              Cancel Order Before Dispatch
            </button>
          )}
        </div>
      </div>

      <div className="border border-line bg-elevated p-6 rounded-[2px] space-y-3">
        <h2 className="font-serif text-xl text-ink">Timeline</h2>
        <ol className="space-y-3">
          {order.statusHistory.map((ev, i) => (
            <li key={i} className="flex items-start gap-3 text-xs">
              <span className="mt-1 w-2 h-2 rounded-full bg-champagne shrink-0" />
              <div>
                <p className="font-semibold text-ink">{ev.label}</p>
                <p className="text-ink-soft">{formatOrderDateTime(ev.timestamp)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
