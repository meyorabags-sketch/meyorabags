"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  inputClass,
  tableCell,
  tableHead,
} from "@/components/admin/ui";
import { channelLabel, channelOf } from "@/lib/wholesale";
import type { Product } from "@/lib/types";

const LOW = 10;

function StockCell({ product, colorId, stock }: { product: Product; colorId: string; stock: number }) {
  const { saveProductAdmin } = useStore();
  const [draft, setDraft] = useState<string | null>(null);
  const value = draft ?? String(stock);
  const dirty = draft !== null && Number(draft) !== stock;

  const save = () => {
    const next = Math.max(0, Math.floor(Number(draft) || 0));
    saveProductAdmin({
      ...product,
      colors: product.colors.map((c) => (c.id === colorId ? { ...c, stock: next } : c)),
    });
    setDraft(null);
  };

  return (
    <div className="flex items-center justify-end gap-2">
      <input
        value={value}
        inputMode="numeric"
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && dirty && save()}
        aria-label="Stock"
        className={`${inputClass} w-20 h-9 text-right tabular-nums`}
      />
      {dirty && <Button size="sm" onClick={save}>Save</Button>}
    </div>
  );
}

export default function AdminInventoryPage() {
  const { allProducts, orders } = useStore();
  const [query, setQuery] = useState("");
  const [lowOnly, setLowOnly] = useState(false);

  // Pieces sold per channel, from orders that were not cancelled.
  const sold = useMemo(() => {
    const map = new Map<string, { retail: number; wholesale: number }>();
    for (const o of orders) {
      if (o.status === "CANCELLED" || o.paymentStatus === "FAILED") continue;
      for (const it of o.items) {
        const key = `${it.productId}:${it.colorId}`;
        const cur = map.get(key) ?? { retail: 0, wholesale: 0 };
        if (o.channel === "wholesale") cur.wholesale += it.quantity;
        else cur.retail += it.quantity;
        map.set(key, cur);
      }
    }
    return map;
  }, [orders]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allProducts
      .flatMap((p) => p.colors.map((c) => ({ p, c })))
      .filter(({ p, c }) => {
        if (lowOnly && c.stock > LOW) return false;
        if (!q) return true;
        return p.name.toLowerCase().includes(q) || c.colorName.toLowerCase().includes(q) || (p.sku ?? "").toLowerCase().includes(q);
      });
  }, [allProducts, query, lowOnly]);

  const totalPieces = allProducts.reduce((s, p) => s + p.colors.reduce((x, c) => x + c.stock, 0), 0);

  return (
    <div className="max-w-7xl">
      <PageHeader
        title="Inventory"
        subtitle={`One stock count for every channel: ${totalPieces.toLocaleString("en-IN")} pieces across ${allProducts.length} products. A retail or wholesale order reduces the same number.`}
      />
      <Card padded={false}>
        <div className="p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between border-b border-[#EFEFF1]">
          <div className="relative sm:w-72">
            <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search product, colour or SKU" className={`${inputClass} pl-9`} />
          </div>
          <label className="inline-flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} />
            Low stock only (10 or fewer)
          </label>
        </div>
        {rows.length === 0 ? (
          <EmptyState>Nothing to show.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px]">
              <thead>
                <tr>
                  <th className={tableHead}>Product</th>
                  <th className={tableHead}>Colour</th>
                  <th className={tableHead}>Sold in</th>
                  <th className={`${tableHead} text-right`}>Sold retail</th>
                  <th className={`${tableHead} text-right`}>Sold wholesale</th>
                  <th className={tableHead}>Level</th>
                  <th className={`${tableHead} text-right`}>In stock</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ p, c }) => {
                  const s = sold.get(`${p.id}:${c.id}`) ?? { retail: 0, wholesale: 0 };
                  return (
                    <tr key={`${p.id}-${c.id}`}>
                      <td className={tableCell}>
                        <p className="font-medium truncate max-w-[280px]">{p.name}</p>
                        <p className="text-xs text-[#71717A]">{p.sku}</p>
                      </td>
                      <td className={tableCell}>
                        <span className="inline-flex items-center gap-2">
                          <i className="w-3 h-3 rounded-full border border-black/15 inline-block" style={{ backgroundColor: c.colorHex }} />
                          {c.colorName}
                        </span>
                      </td>
                      <td className={tableCell}><Badge>{channelLabel(channelOf(p))}</Badge></td>
                      <td className={`${tableCell} text-right tabular-nums`}>{s.retail}</td>
                      <td className={`${tableCell} text-right tabular-nums`}>{s.wholesale}</td>
                      <td className={tableCell}>
                        {c.stock === 0 ? <Badge tone="red">Out</Badge> : c.stock <= LOW ? <Badge tone="amber">Low</Badge> : <Badge tone="green">OK</Badge>}
                      </td>
                      <td className={tableCell}><StockCell product={p} colorId={c.id} stock={c.stock} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
