"use client";

import { PackageSearch } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React, { Suspense, useEffect, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import {
  formatInr,
  formatOrderDateTime,
  orderStatusLabel,
  orderStatusTone,
} from "@/lib/format";
import type { Order } from "@/lib/types";

function TrackContent() {
  const params = useSearchParams();
  const { findOrderByLookup, orders } = useStore();
  const initialOrder = params.get("order") ?? "";

  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [contact, setContact] = useState("");
  const [result, setResult] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (initialOrder) {
      const found = findOrderByLookup(initialOrder);
      setResult(found ?? null);
      setSearched(true);
    }
  }, [initialOrder, findOrderByLookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = findOrderByLookup(orderNumber, contact);
    setResult(found ?? null);
    setSearched(true);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="text-center mb-8">
        <p className="eyebrow">Order Status</p>
        <h1 className="h-display mt-2 text-3xl sm:text-5xl text-ink">
          Track your <em>parcel</em>
        </h1>
        <p className="text-sm text-ink-soft mt-2">
          Enter your Meyora order number to inspect live dispatch milestones.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="border border-line bg-elevated p-6 sm:p-8 rounded-[2px] space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-xs">
            <span className="font-semibold uppercase tracking-wider text-ink-soft block mb-1.5">
              Order Number
            </span>
            <input
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="e.g. MYR-2026-1089"
              className="w-full h-11 px-3.5 bg-ivory border border-line rounded-[2px] text-sm"
            />
          </label>
          <label className="block text-xs">
            <span className="font-semibold uppercase tracking-wider text-ink-soft block mb-1.5">
              Email or Phone (Optional)
            </span>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="9811223344"
              className="w-full h-11 px-3.5 bg-ivory border border-line rounded-[2px] text-sm"
            />
          </label>
        </div>

        <button
          type="submit"
          className="w-full sm:w-auto px-7 py-3.5 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px] hover:bg-olive-hover"
        >
          Track Order
        </button>

        {orders.length > 0 && (
          <div className="pt-3 border-t border-line flex items-center gap-2 flex-wrap text-xs text-ink-soft">
            <span>Quick demo orders:</span>
            {orders.slice(0, 3).map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => {
                  setOrderNumber(o.orderNumber);
                  setResult(o);
                  setSearched(true);
                }}
                className="px-2.5 py-1 border border-line bg-ivory text-ink rounded-[2px] hover:border-olive"
              >
                {o.orderNumber}
              </button>
            ))}
          </div>
        )}
      </form>

      {searched && !result && (
        <div className="mt-8 border border-line bg-elevated p-8 text-center rounded-[2px]">
          <PackageSearch className="w-9 h-9 text-champagne-deep mx-auto mb-3" />
          <p className="font-serif text-xl text-ink">No matching order found</p>
          <p className="text-xs text-ink-soft mt-1">
            Double check your order code or reach out on WhatsApp for help.
          </p>
        </div>
      )}

      {result && (
        <div className="mt-8 border border-line bg-elevated p-6 sm:p-8 rounded-[2px] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
            <div>
              <p className="text-xs text-ink-soft">Order {result.orderNumber}</p>
              <p className="font-serif text-2xl text-ink mt-0.5">
                {formatInr(result.totalAmount)} · {result.items.length} item(s)
              </p>
            </div>
            <span
              className={`px-3 py-1 text-[11px] font-semibold uppercase tracking-wider border rounded-[2px] ${orderStatusTone(
                result.status
              )}`}
            >
              {orderStatusLabel(result.status)}
            </span>
          </div>

          {result.trackingNumber && (
            <div className="p-4 bg-sage-tint/70 border border-line rounded-[2px] text-xs space-y-1">
              <p className="font-semibold text-ink">
                Courier: {result.courierName ?? "Assigned Courier"}
              </p>
              <p className="text-ink-soft">
                AWB / Tracking ID:{" "}
                <span className="font-mono text-ink">{result.trackingNumber}</span>
              </p>
            </div>
          )}

          <ol className="space-y-4">
            {result.statusHistory.map((ev, idx) => (
              <li key={idx} className="flex items-start gap-3.5">
                <span className="mt-1.5 w-2.5 h-2.5 rounded-full bg-champagne shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-ink">{ev.label}</p>
                  <p className="text-xs text-ink-soft">
                    {formatOrderDateTime(ev.timestamp)}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="pt-3 border-t border-line">
            <Link
              href={`/account/orders/${result.id}`}
              className="text-xs font-semibold uppercase tracking-wider text-olive underline underline-offset-4"
            >
              View Full Order &amp; Invoice
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading...</div>}>
      <TrackContent />
    </Suspense>
  );
}
