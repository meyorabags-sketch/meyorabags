"use client";

import { Minus, Plus } from "lucide-react";
import { formatInr } from "@/lib/format";
import { priceWholesaleLine } from "@/lib/wholesale";
import type { WholesaleTerms } from "@/lib/types";

/**
 * Quantity picker for wholesale: moves by whole packs, and (when the product allows
 * it) by single loose pieces that carry a per-piece surcharge.
 */
export function PackQuantity({
  terms,
  quantity,
  stock,
  onChange,
}: {
  terms: WholesaleTerms;
  quantity: number;
  stock: number;
  onChange: (next: number) => void;
}) {
  const pack = terms.packSize;
  const maxQty = terms.allowLoose ? stock : Math.floor(stock / pack) * pack;
  const minQty = terms.allowLoose ? 1 : pack;
  const priced = priceWholesaleLine(terms, quantity);

  const clamp = (n: number) => Math.min(maxQty, Math.max(minQty, n));

  return (
    <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1A1A1A]">
            Pack of {pack}
          </p>
          <p className="text-[11px] text-[#666666] mt-0.5">
            {formatInr(terms.price)}/pc · {formatInr(terms.price * pack)} per pack
          </p>
        </div>
        <div className="inline-flex items-center border border-[#CCCCCC] bg-white h-10">
          <button
            type="button"
            aria-label="Remove one pack"
            onClick={() => onChange(clamp(quantity - pack))}
            disabled={quantity - pack < minQty}
            className="w-9 h-full flex items-center justify-center disabled:opacity-35"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="min-w-[44px] px-1 text-center text-xs font-semibold tabular-nums">
            {priced.packs} {priced.packs === 1 ? "pack" : "packs"}
          </span>
          <button
            type="button"
            aria-label="Add one pack"
            onClick={() => onChange(clamp(quantity + pack))}
            disabled={quantity + pack > maxQty}
            className="w-9 h-full flex items-center justify-center disabled:opacity-35"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {terms.allowLoose ? (
        <div className="flex items-center justify-between gap-3 text-[11px] text-[#555555]">
          <span>
            Single pieces cost {formatInr(terms.price + terms.loosePieceSurcharge)}/pc (+
            {formatInr(terms.loosePieceSurcharge)})
          </span>
          <div className="inline-flex items-center border border-[#DDDDDD] bg-white h-8">
            <button
              type="button"
              aria-label="Remove one piece"
              onClick={() => onChange(clamp(quantity - 1))}
              disabled={quantity - 1 < minQty}
              className="w-8 h-full flex items-center justify-center disabled:opacity-35"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="px-1 text-[11px]">1 pc</span>
            <button
              type="button"
              aria-label="Add one piece"
              onClick={() => onChange(clamp(quantity + 1))}
              disabled={quantity + 1 > maxQty}
              className="w-8 h-full flex items-center justify-center disabled:opacity-35"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>
      ) : (
        <p className="text-[11px] text-[#666666]">
          This design is sold in full packs only.
        </p>
      )}

      <div className="flex items-baseline justify-between border-t border-[#E5E5E5] pt-2.5">
        <span className="text-xs text-[#555555] tabular-nums">
          {quantity} pcs
          {priced.loosePieces > 0 && ` (${priced.packs} packs + ${priced.loosePieces} loose)`}
        </span>
        <span className="text-base font-bold text-[#1A1A1A] tabular-nums">
          {formatInr(priced.total)}
        </span>
      </div>
    </div>
  );
}
