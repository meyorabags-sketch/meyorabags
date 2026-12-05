import type { OrderStatus, PaymentStatus } from "./types";

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function discountPercent(mrp: number, price: number): number {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function formatOrderDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatOrderDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function orderStatusLabel(status: OrderStatus): string {
  switch (status) {
    case "PENDING":
      return "Pending";
    case "CONFIRMED":
      return "Confirmed";
    case "PACKING":
      return "Packing";
    case "SHIPPED":
      return "Shipped";
    case "DELIVERED":
      return "Delivered";
    case "CANCELLED":
      return "Cancelled";
  }
}

export function orderStatusTone(status: OrderStatus): string {
  switch (status) {
    case "PENDING":
      return "bg-sage-tint text-ink border-line";
    case "CONFIRMED":
      return "bg-sage/35 text-ink border-sage-deep/40";
    case "PACKING":
      return "bg-champagne/20 text-ink border-champagne/50";
    case "SHIPPED":
      return "bg-olive text-ivory border-olive";
    case "DELIVERED":
      return "bg-olive text-ivory border-olive";
    case "CANCELLED":
      return "bg-[#F3E5E2] text-[#6B2D24] border-[#DEC4BE]";
  }
}

export function paymentStatusTone(status: PaymentStatus): string {
  switch (status) {
    case "PAID":
      return "bg-sage/35 text-ink border-sage-deep/40";
    case "PENDING":
      return "bg-champagne/20 text-ink border-champagne/45";
    case "FAILED":
      return "bg-[#F3E5E2] text-[#6B2D24] border-[#DEC4BE]";
    case "REFUNDED":
      return "bg-sage-tint text-ink-soft border-line";
  }
}

export function sanitizeWhatsappUrl(phone: string, text?: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  const normalized = digits.startsWith("91") ? digits : `91${digits}`;
  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${normalized}${query}`;
}
