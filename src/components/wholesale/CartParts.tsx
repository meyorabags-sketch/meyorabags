"use client";

import { AlertTriangle, CheckCircle2, Minus, Plus } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatInr } from "@/lib/format";
import type { CartItem } from "@/lib/types";

/** Quantity controls for one cart line. Retail: ±1. Wholesale: ±pack, plus ±1 piece if allowed. */
export function CartQtyControl({
  item,
  size = "md",
}: {
  item: CartItem;
  size?: "sm" | "md";
}) {
  const { updateCartQuantity } = useStore();
  const box = size === "sm" ? "w-7 h-7" : "w-9 h-9";
  const icon = size === "sm" ? "w-3 h-3" : "w-3.5 h-3.5";
  const wholesale = item.isWholesaleLine && item.packSize;
  const big = wholesale ? item.packSize! : 1;

  const packs = wholesale ? Math.floor(item.quantity / item.packSize!) : 0;
  const loose = wholesale ? item.quantity - packs * item.packSize! : 0;

  return (
    <div className="space-y-1.5">
      <div className="inline-flex items-center border border-line bg-elevated rounded-[2px]">
        <button
          type="button"
          onClick={() => updateCartQuantity(item.productId, item.colorId, -big)}
          aria-label={wholesale ? "Remove one pack" : "Decrease quantity"}
          className={`${box} flex items-center justify-center text-ink hover:bg-sage-tint`}
        >
          <Minus className={icon} />
        </button>
        <span className="min-w-[44px] px-1 text-center text-xs font-semibold tabular-nums">
          {wholesale ? `${item.quantity} pcs` : item.quantity}
        </span>
        <button
          type="button"
          onClick={() => updateCartQuantity(item.productId, item.colorId, big)}
          disabled={item.quantity + big > item.maxStock}
          aria-label={wholesale ? "Add one pack" : "Increase quantity"}
          className={`${box} flex items-center justify-center text-ink hover:bg-sage-tint disabled:opacity-40`}
        >
          <Plus className={icon} />
        </button>
      </div>
      {wholesale && (
        <p className="text-[11px] text-ink-soft tabular-nums">
          {`${packs} pack${packs === 1 ? "" : "s"} of ${item.packSize}`}
          {loose > 0 ? ` + ${loose} loose` : ""}
          {` · ${formatInr(item.unitPrice)}/pc`}
        </p>
      )}
      {wholesale && item.allowLoose && (
        <div className="flex items-center gap-2 text-[11px]">
          <button
            type="button"
            onClick={() => updateCartQuantity(item.productId, item.colorId, -1)}
            className="underline underline-offset-2 text-ink-soft hover:text-ink"
          >
            −1 pc
          </button>
          <button
            type="button"
            onClick={() => updateCartQuantity(item.productId, item.colorId, 1)}
            disabled={item.quantity + 1 > item.maxStock}
            className="underline underline-offset-2 text-ink-soft hover:text-ink disabled:opacity-40"
          >
            +1 pc
          </button>
        </div>
      )}
    </div>
  );
}

export function BlockedLineNote({ item }: { item: CartItem }) {
  if (!item.blockedReason) return null;
  return (
    <p className="mt-1.5 flex items-start gap-1.5 text-[11px] text-[#B3261E]">
      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-px" />
      <span>{item.blockedReason}. Remove it to continue.</span>
    </p>
  );
}

/** Minimum wholesale order progress. Renders nothing in retail mode. */
export function MoqNotice({ className = "" }: { className?: string }) {
  const { cartSummary } = useStore();
  if (!cartSummary.isWholesale || cartSummary.minOrderValue <= 0) return null;
  const pct = Math.min(100, (cartSummary.subtotal / cartSummary.minOrderValue) * 100);

  return (
    <div
      className={`border p-3 text-xs ${
        cartSummary.moqMet
          ? "border-[#2E7D32]/40 bg-[#F1F8F1] text-[#1B5E20]"
          : "border-[#B8860B]/50 bg-[#FFF9E6] text-[#6B5200]"
      } ${className}`}
    >
      <p className="flex items-center gap-1.5 font-semibold">
        {cartSummary.moqMet ? (
          <CheckCircle2 className="w-4 h-4" />
        ) : (
          <AlertTriangle className="w-4 h-4" />
        )}
        {cartSummary.moqMet
          ? `Minimum wholesale order of ${formatInr(cartSummary.minOrderValue)} met`
          : `Add ${formatInr(cartSummary.shortfall)} more to reach the ${formatInr(
              cartSummary.minOrderValue
            )} wholesale minimum`}
      </p>
      <div className="mt-2 h-1.5 bg-black/10">
        <div
          className={`h-full ${cartSummary.moqMet ? "bg-[#2E7D32]" : "bg-[#B8860B]"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
