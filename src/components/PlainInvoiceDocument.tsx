"use client";

import { Printer } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatInr, formatOrderDate } from "@/lib/format";
import type { Order } from "@/lib/types";

export function PlainInvoiceDocument({ order }: { order: Order }) {
  const { settings } = useStore();

  return (
    <div className="max-w-3xl mx-auto p-6 sm:p-10 bg-white text-black border border-line my-8 print:border-0 print:my-0">
      <div className="flex items-start justify-between gap-4 pb-6 border-b border-black/15">
        <div>
          <h1 className="font-serif text-3xl text-black">{settings.businessName}</h1>
          <p className="text-xs text-black/70 mt-1">
            {settings.contactPerson} · {settings.address}, {settings.cityStatePin}
          </p>
          <p className="text-xs text-black/70">
            {settings.contactEmail} · {settings.contactPhone}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-black/60">
            Order Receipt
          </p>
          <p className="font-mono text-sm font-semibold mt-1">{order.invoiceNumber}</p>
          <p className="text-xs text-black/70">{formatOrderDate(order.createdAt)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-black/15 text-xs">
        <div>
          <p className="font-semibold uppercase tracking-wider text-black/60 mb-1">
            Billed &amp; Shipped To
          </p>
          <p className="font-semibold text-sm">{order.customerName}</p>
          <p>{order.shippingAddress.line1}</p>
          {order.shippingAddress.line2 && <p>{order.shippingAddress.line2}</p>}
          <p>
            {order.shippingAddress.city}, {order.shippingAddress.state} –{" "}
            {order.shippingAddress.pincode}
          </p>
          <p className="mt-1">Phone: {order.customerPhone}</p>
        </div>
        <div className="sm:text-right">
          <p className="font-semibold uppercase tracking-wider text-black/60 mb-1">
            Order Reference
          </p>
          <p>Order No: {order.orderNumber}</p>
          <p>
            Payment:{" "}
            {order.paymentMethod === "COD" ? "Cash on Delivery" : "Prepaid"} (
            {order.paymentStatus})
          </p>
          {order.trackingNumber && <p>AWB: {order.trackingNumber}</p>}
        </div>
      </div>

      <table className="w-full text-left text-xs my-6 border-collapse">
        <thead>
          <tr className="border-b border-black/20 text-black/65 uppercase tracking-wider">
            <th className="py-2">Item</th>
            <th className="py-2">Shade</th>
            <th className="py-2 text-right">Qty</th>
            <th className="py-2 text-right">Price</th>
            <th className="py-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-black/10">
          {order.items.map((item) => (
            <tr key={item.id}>
              <td className="py-3 font-medium">{item.productName}</td>
              <td className="py-3">{item.colorName}</td>
              <td className="py-3 text-right tabular-nums">{item.quantity}</td>
              <td className="py-3 text-right tabular-nums">
                {formatInr(item.unitPrice)}
              </td>
              <td className="py-3 text-right font-semibold tabular-nums">
                {formatInr(item.lineTotal)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="ml-auto max-w-xs space-y-1.5 text-xs pt-4 border-t border-black/15">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatInr(order.subtotal)}</span>
        </div>
        {(order.giftFee ?? 0) > 0 && (
          <div className="flex justify-between">
            <span>Signature Gift Box</span>
            <span className="tabular-nums">{formatInr(order.giftFee!)}</span>
          </div>
        )}
        {(order.codFee ?? 0) > 0 && (
          <div className="flex justify-between">
            <span>COD Handling</span>
            <span className="tabular-nums">{formatInr(order.codFee!)}</span>
          </div>
        )}
        <div className="flex justify-between font-semibold text-sm pt-2 border-t border-black/15">
          <span>Total Amount</span>
          <span className="tabular-nums">{formatInr(order.totalAmount)}</span>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-black/15 flex items-center justify-between no-print">
        <p className="text-xs text-black/60">Thank you for shopping with Meyora Bags.</p>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#303A35] text-white text-xs font-semibold uppercase tracking-wider rounded-[2px]"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print Receipt</span>
        </button>
      </div>
    </div>
  );
}
