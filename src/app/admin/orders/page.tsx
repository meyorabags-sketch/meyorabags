"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import {
  Badge,
  Card,
  Drawer,
  EmptyState,
  PageHeader,
  inputClass,
  tableCell,
  tableHead,
} from "@/components/admin/ui";
import { formatInr, formatOrderDate, formatOrderDateTime, orderStatusLabel } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";

const STATUSES: OrderStatus[] = ["PENDING", "CONFIRMED", "PACKING", "SHIPPED", "DELIVERED", "CANCELLED"];
const statusTone = (s: OrderStatus) =>
  s === "CANCELLED" ? "red" : s === "DELIVERED" ? "green" : s === "SHIPPED" ? "blue" : "neutral";

export default function AdminOrdersPage() {
  const { orders, updateOrderStatusAdmin } = useStore();
  const [tab, setTab] = useState<"all" | "retail" | "wholesale">("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const sorted = useMemo(
    () => [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [orders]
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sorted.filter((o) => {
      const ch = o.channel === "wholesale" ? "wholesale" : "retail";
      if (tab !== "all" && ch !== tab) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        (o.wholesaleBuyer ?? "").toLowerCase().includes(q) ||
        o.customerPhone.includes(q)
      );
    });
  }, [sorted, tab, query]);

  const counts = {
    all: orders.length,
    retail: orders.filter((o) => o.channel !== "wholesale").length,
    wholesale: orders.filter((o) => o.channel === "wholesale").length,
  };

  const open: Order | undefined = orders.find((o) => o.id === openId);
  const pieces = (o: Order) => o.items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="max-w-7xl">
      <PageHeader title="Orders" subtitle="Retail and wholesale orders in one list. Cancelling an order returns its pieces to the shared stock." />

      <Card padded={false}>
        <div className="p-4 flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between border-b border-[#EFEFF1]">
          <div className="relative lg:w-72">
            <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Order no., customer or phone" className={`${inputClass} pl-9`} />
          </div>
          <div className="flex gap-1.5">
            {(["all", "retail", "wholesale"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`h-8 px-3 rounded-full text-xs font-semibold border capitalize ${
                  tab === key ? "bg-[#111111] text-white border-[#111111]" : "bg-white text-[#3F3F46] border-[#D4D4D8] hover:bg-[#F4F4F5]"
                }`}
              >
                {key} ({counts[key]})
              </button>
            ))}
          </div>
        </div>

        {rows.length === 0 ? (
          <EmptyState>No orders match.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px]">
              <thead>
                <tr>
                  <th className={tableHead}>Order</th>
                  <th className={tableHead}>Customer</th>
                  <th className={tableHead}>Channel</th>
                  <th className={`${tableHead} text-right`}>Pieces</th>
                  <th className={`${tableHead} text-right`}>Total</th>
                  <th className={tableHead}>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((o) => (
                  <tr key={o.id} onClick={() => setOpenId(o.id)} className="cursor-pointer hover:bg-[#FAFAFA]">
                    <td className={tableCell}>
                      <p className="font-medium">{o.orderNumber}</p>
                      <p className="text-xs text-[#71717A]">{formatOrderDate(o.createdAt)}</p>
                    </td>
                    <td className={tableCell}>
                      <p>{o.wholesaleBuyer ?? o.customerName}</p>
                      <p className="text-xs text-[#71717A]">{o.shippingAddress.city}</p>
                    </td>
                    <td className={tableCell}>{o.channel === "wholesale" ? <Badge tone="amber">Wholesale</Badge> : <Badge>Retail</Badge>}</td>
                    <td className={`${tableCell} text-right tabular-nums`}>{pieces(o)}</td>
                    <td className={`${tableCell} text-right tabular-nums font-medium`}>{formatInr(o.totalAmount)}</td>
                    <td className={tableCell}><Badge tone={statusTone(o.status)}>{orderStatusLabel(o.status)}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Drawer open={Boolean(open)} onClose={() => setOpenId(null)} title={open ? `Order ${open.orderNumber}` : "Order"} width="max-w-lg">
        {open && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 flex-wrap">
              {open.channel === "wholesale" ? <Badge tone="amber">Wholesale</Badge> : <Badge>Retail</Badge>}
              <Badge tone={open.paymentStatus === "PAID" ? "green" : "amber"}>Payment {open.paymentStatus.toLowerCase()}</Badge>
              <span className="text-xs text-[#71717A]">{formatOrderDateTime(open.createdAt)}</span>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#3F3F46] mb-1.5">Order status</p>
              <select
                value={open.status}
                onChange={(e) => updateOrderStatusAdmin(open.id, e.target.value as OrderStatus)}
                className={inputClass}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{orderStatusLabel(s)}</option>
                ))}
              </select>
              {open.status === "CANCELLED" && open.stockReturned && (
                <p className="mt-1.5 text-xs text-[#555555]">Stock from this order was returned to inventory.</p>
              )}
            </div>

            <div className="text-sm space-y-0.5">
              <p className="font-semibold">{open.wholesaleBuyer ?? open.customerName}</p>
              {open.wholesaleBuyer && <p className="text-[#555555]">Contact: {open.customerName}</p>}
              <p className="text-[#555555]">{open.customerPhone}</p>
              <p className="text-[#555555]">
                {open.shippingAddress.line1}, {open.shippingAddress.city}, {open.shippingAddress.state} {open.shippingAddress.pincode}
              </p>
              {open.accessCode && <p className="text-xs text-[#71717A] pt-1">Access code used: {open.accessCode}</p>}
            </div>

            <div>
              <p className="text-xs font-semibold text-[#3F3F46] mb-2">Items ({pieces(open)} pieces)</p>
              <ul className="divide-y divide-[#EFEFF1] border border-[#E4E4E7] rounded-lg">
                {open.items.map((it) => (
                  <li key={it.id} className="flex items-center gap-3 p-3">
                    <div className="relative w-11 h-14 bg-[#F4F4F5] shrink-0 overflow-hidden rounded">
                      <Image src={it.imageUrl} alt="" fill sizes="44px" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{it.productName}</p>
                      <p className="text-xs text-[#71717A]">
                        {it.colorName} · {it.quantity} pcs
                        {it.packSize ? ` (${Math.floor(it.quantity / it.packSize)} packs of ${it.packSize}${it.quantity % it.packSize ? ` + ${it.quantity % it.packSize} loose` : ""})` : ""}
                      </p>
                    </div>
                    <p className="text-sm font-semibold tabular-nums">{formatInr(it.lineTotal)}</p>
                  </li>
                ))}
              </ul>
              <dl className="mt-3 text-sm space-y-1">
                <div className="flex justify-between"><dt className="text-[#555555]">Subtotal</dt><dd className="tabular-nums">{formatInr(open.subtotal)}</dd></div>
                {(open.giftFee ?? 0) > 0 && <div className="flex justify-between"><dt className="text-[#555555]">Gift box</dt><dd className="tabular-nums">{formatInr(open.giftFee ?? 0)}</dd></div>}
                <div className="flex justify-between font-semibold border-t border-[#EFEFF1] pt-2"><dt>Total</dt><dd className="tabular-nums">{formatInr(open.totalAmount)}</dd></div>
              </dl>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#3F3F46] mb-2">History</p>
              <ol className="space-y-2 text-sm">
                {[...open.statusHistory].reverse().map((h, i) => (
                  <li key={i} className="flex justify-between gap-3">
                    <span>{h.label}</span>
                    <span className="text-xs text-[#71717A] shrink-0">{formatOrderDateTime(h.timestamp)}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
