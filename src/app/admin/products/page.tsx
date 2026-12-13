"use client";

import { Plus, Search, Trash2 } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import {
  Badge,
  Button,
  Card,
  Drawer,
  EmptyState,
  Field,
  PageHeader,
  Toggle,
  inputClass,
  tableCell,
  tableHead,
} from "@/components/admin/ui";
import { formatInr } from "@/lib/format";
import { channelLabel, channelOf } from "@/lib/wholesale";
import type { Product, SalesChannel, WholesaleTerms } from "@/lib/types";

const CHANNELS: SalesChannel[] = ["retail", "wholesale", "both"];
const CHANNEL_TONE = { retail: "neutral", wholesale: "amber", both: "blue" } as const;
const PLACEHOLDER = "/images/story/atelier.jpg";

interface ColourForm {
  id: string;
  colorName: string;
  colorHex: string;
  stock: string;
  images: string[];
}

interface FormState {
  id: string | null;
  name: string;
  categoryId: string;
  channel: SalesChannel;
  price: string;
  mrp: string;
  wholesalePrice: string;
  packSize: string;
  allowLoose: boolean;
  surcharge: string;
  shortDescription: string;
  material: string;
  isActive: boolean;
  isNew: boolean;
  isBestseller: boolean;
  colors: ColourForm[];
}

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "product";

function defaultTerms(retail: number): WholesaleTerms {
  return {
    price: Math.max(1, Math.round((retail * 0.5) / 10) * 10),
    packSize: 6,
    allowLoose: true,
    loosePieceSurcharge: 20,
  };
}

function blankForm(categoryId: string): FormState {
  return {
    id: null,
    name: "",
    categoryId,
    channel: "both",
    price: "",
    mrp: "",
    wholesalePrice: "",
    packSize: "6",
    allowLoose: true,
    surcharge: "20",
    shortDescription: "",
    material: "Premium vegan leather",
    isActive: true,
    isNew: true,
    isBestseller: false,
    colors: [
      { id: `c-${Date.now()}`, colorName: "Black", colorHex: "#1A1A1A", stock: "60", images: [] },
    ],
  };
}

function toForm(p: Product): FormState {
  return {
    id: p.id,
    name: p.name,
    categoryId: p.categoryId,
    channel: channelOf(p),
    price: String(p.price),
    mrp: String(p.mrp),
    wholesalePrice: p.wholesale ? String(p.wholesale.price) : "",
    packSize: p.wholesale ? String(p.wholesale.packSize) : "6",
    allowLoose: p.wholesale?.allowLoose ?? true,
    surcharge: p.wholesale ? String(p.wholesale.loosePieceSurcharge) : "20",
    shortDescription: p.shortDescription,
    material: p.material,
    isActive: p.isActive,
    isNew: p.isNew,
    isBestseller: p.isBestseller,
    colors: p.colors.map((c) => ({
      id: c.id,
      colorName: c.colorName,
      colorHex: c.colorHex,
      stock: String(c.stock),
      images: c.images,
    })),
  };
}

export default function AdminProductsPage() {
  const { allProducts, categories, saveProductAdmin, deleteProductAdmin, showToast } = useStore();

  const [query, setQuery] = useState("");
  const [channelFilter, setChannelFilter] = useState<"all" | SalesChannel>("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [form, setForm] = useState<FormState | null>(null);
  const [error, setError] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allProducts.filter((p) => {
      if (channelFilter !== "all" && channelOf(p) !== channelFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        (p.sku ?? "").toLowerCase().includes(q)
      );
    });
  }, [allProducts, query, channelFilter]);

  const counts = useMemo(
    () => ({
      all: allProducts.length,
      retail: allProducts.filter((p) => channelOf(p) === "retail").length,
      wholesale: allProducts.filter((p) => channelOf(p) === "wholesale").length,
      both: allProducts.filter((p) => channelOf(p) === "both").length,
    }),
    [allProducts]
  );

  const allSelected = rows.length > 0 && rows.every((p) => selected.has(p.id));

  const toggleRow = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const bulkSetChannel = (channel: SalesChannel) => {
    for (const id of selected) {
      const p = allProducts.find((x) => x.id === id);
      if (!p) continue;
      const needsTerms = channel !== "retail" && !p.wholesale;
      saveProductAdmin({
        ...p,
        channel,
        wholesale: needsTerms ? defaultTerms(p.price) : p.wholesale,
      });
    }
    showToast(`${selected.size} products set to ${channelLabel(channel)}`);
    setSelected(new Set());
  };

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  const updateColour = (idx: number, patch: Partial<ColourForm>) =>
    setForm((f) =>
      f ? { ...f, colors: f.colors.map((c, i) => (i === idx ? { ...c, ...patch } : c)) } : f
    );

  const handleSave = () => {
    if (!form) return;
    const price = Number(form.price);
    const mrp = Number(form.mrp) || price;
    const wholesalePrice = Number(form.wholesalePrice);
    const packSize = Math.max(1, Math.floor(Number(form.packSize)));
    const sellsWholesale = form.channel !== "retail";

    if (!form.name.trim()) return setError("Enter a product name.");
    if (form.channel !== "wholesale" && !(price > 0)) return setError("Enter the retail price.");
    if (sellsWholesale && !(wholesalePrice > 0)) return setError("Enter the wholesale price per piece.");
    if (sellsWholesale && !(packSize >= 1)) return setError("Pack size must be at least 1.");
    if (form.colors.length === 0) return setError("Add at least one colour.");

    const cat = categories.find((c) => c.id === form.categoryId) ?? categories[0];
    const existing = form.id ? allProducts.find((p) => p.id === form.id) : undefined;

    const colors = form.colors.map((c) => {
      const images = [...c.images];
      const first = images[0];
      return {
        id: c.id,
        colorName: c.colorName.trim() || "Colour",
        colorHex: c.colorHex || "#1A1A1A",
        stock: Math.max(0, Math.floor(Number(c.stock) || 0)),
        images: images.length > 0 ? images : first ? [first] : [PLACEHOLDER],
      };
    });

    const wholesale: WholesaleTerms | undefined = sellsWholesale
      ? {
          price: wholesalePrice,
          packSize,
          allowLoose: form.allowLoose,
          loosePieceSurcharge: Math.max(0, Number(form.surcharge) || 0),
        }
      : undefined;

    const base: Product = existing ?? {
      id: `p-${Date.now()}`,
      name: form.name,
      slug: "",
      categoryId: cat.id,
      categoryName: cat.name,
      categorySlug: cat.slug,
      mrp,
      price,
      shortDescription: "",
      description: "",
      material: form.material,
      dimensions: "—",
      careInstructions: "Wipe with a soft dry cloth.",
      isNew: true,
      isBestseller: false,
      isActive: true,
      displayOrder: allProducts.length + 1,
      ratingAverage: 0,
      reviewCount: 0,
      colors,
    };

    const saved: Product = {
      ...base,
      name: form.name.trim(),
      slug: existing?.slug ?? `${slugify(form.name)}-${base.id.slice(-4)}`,
      categoryId: cat.id,
      categoryName: cat.name,
      categorySlug: cat.slug,
      channel: form.channel,
      price: price > 0 ? price : base.price,
      mrp: mrp > 0 ? Math.max(mrp, price) : base.mrp,
      wholesale,
      shortDescription: form.shortDescription.trim() || base.shortDescription || form.name.trim(),
      description: base.description || form.shortDescription.trim() || form.name.trim(),
      material: form.material,
      isActive: form.isActive,
      isNew: form.isNew,
      isBestseller: form.isBestseller,
      colors,
    };
    saveProductAdmin(saved);
    setForm(null);
    setError(null);
  };

  const sellsWholesale = form ? form.channel !== "retail" : false;
  const sellsRetail = form ? form.channel !== "wholesale" : false;
  const wholesalePreview =
    form && sellsWholesale
      ? `Pack of ${form.packSize || "?"} at ${formatInr(Number(form.wholesalePrice) || 0)}/pc = ${formatInr(
          (Number(form.wholesalePrice) || 0) * (Number(form.packSize) || 0)
        )} per pack`
      : "";

  return (
    <div className="max-w-7xl">
      <PageHeader
        title="Products"
        subtitle="One catalogue. Choose where each product is sold, and set retail and wholesale prices side by side."
        actions={
          <Button onClick={() => { setError(null); setForm(blankForm(categories[0]?.id ?? "")); }}>
            <Plus className="w-4 h-4" />
            Add product
          </Button>
        }
      />

      <Card padded={false}>
        <div className="p-4 flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between border-b border-[#EFEFF1]">
          <div className="relative lg:w-72">
            <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, category or SKU"
              className={`${inputClass} pl-9`}
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto">
            {([["all", "All"], ["retail", "Retail only"], ["both", "Both"], ["wholesale", "Wholesale only"]] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setChannelFilter(key)}
                className={`h-8 px-3 rounded-full text-xs font-semibold border whitespace-nowrap ${
                  channelFilter === key
                    ? "bg-[#111111] text-white border-[#111111]"
                    : "bg-white text-[#3F3F46] border-[#D4D4D8] hover:bg-[#F4F4F5]"
                }`}
              >
                {label} ({counts[key]})
              </button>
            ))}
          </div>
        </div>

        {selected.size > 0 && (
          <div className="px-4 py-2.5 bg-[#FFF6DD] border-b border-[#F0DB9C] flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-[#7A5600]">{selected.size} selected. Sell as:</span>
            {CHANNELS.map((ch) => (
              <Button key={ch} size="sm" variant="outline" onClick={() => bulkSetChannel(ch)}>
                {channelLabel(ch)}
              </Button>
            ))}
            <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>Clear</Button>
          </div>
        )}

        {rows.length === 0 ? (
          <EmptyState>No products match.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px]">
              <thead>
                <tr>
                  <th className={`${tableHead} w-10`}>
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={() =>
                        setSelected(allSelected ? new Set() : new Set(rows.map((p) => p.id)))
                      }
                      aria-label="Select all"
                    />
                  </th>
                  <th className={tableHead}>Product</th>
                  <th className={tableHead}>Sold in</th>
                  <th className={`${tableHead} text-right`}>Retail</th>
                  <th className={`${tableHead} text-right`}>Wholesale</th>
                  <th className={`${tableHead} text-right`}>Stock</th>
                  <th className={tableHead}>Status</th>
                  <th className={tableHead} />
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => {
                  const ch = channelOf(p);
                  const stock = p.colors.reduce((s, c) => s + c.stock, 0);
                  return (
                    <tr key={p.id} className="hover:bg-[#FAFAFA]">
                      <td className={tableCell}>
                        <input
                          type="checkbox"
                          checked={selected.has(p.id)}
                          onChange={() => toggleRow(p.id)}
                          aria-label={`Select ${p.name}`}
                        />
                      </td>
                      <td className={tableCell}>
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <div className="relative w-11 h-14 bg-[#F4F4F5] shrink-0 overflow-hidden rounded">
                            <Image
                              src={p.colors[0]?.images[0] ?? PLACEHOLDER}
                              alt=""
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium truncate max-w-[300px]">{p.name}</p>
                            <p className="text-xs text-[#71717A]">{p.sku ?? "—"} · {p.categoryName}</p>
                          </div>
                        </div>
                      </td>
                      <td className={tableCell}><Badge tone={CHANNEL_TONE[ch]}>{channelLabel(ch)}</Badge></td>
                      <td className={`${tableCell} text-right tabular-nums`}>
                        {ch === "wholesale" ? <span className="text-[#A1A1AA]">Not sold</span> : formatInr(p.price)}
                      </td>
                      <td className={`${tableCell} text-right tabular-nums`}>
                        {p.wholesale && ch !== "retail" ? (
                          <>
                            <span className="font-medium">{formatInr(p.wholesale.price)}</span>
                            <span className="block text-[11px] text-[#71717A]">pack of {p.wholesale.packSize}{p.wholesale.allowLoose ? "" : ", packs only"}</span>
                          </>
                        ) : (
                          <span className="text-[#A1A1AA]">Not sold</span>
                        )}
                      </td>
                      <td className={`${tableCell} text-right tabular-nums ${stock <= 10 ? "text-[#9F1D14] font-semibold" : ""}`}>{stock}</td>
                      <td className={tableCell}>{p.isActive ? <Badge tone="green">Live</Badge> : <Badge>Hidden</Badge>}</td>
                      <td className={`${tableCell} text-right`}>
                        <Button size="sm" variant="outline" onClick={() => { setError(null); setForm(toForm(p)); }}>Edit</Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Drawer
        open={form !== null}
        onClose={() => setForm(null)}
        title={form?.id ? "Edit product" : "Add product"}
        width="max-w-2xl"
        footer={
          <div className="flex items-center justify-between gap-3">
            {form?.id ? (
              <Button
                variant="danger"
                onClick={() => {
                  if (form.id && window.confirm("Delete this product from the demo catalogue?")) {
                    deleteProductAdmin(form.id);
                    setForm(null);
                  }
                }}
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </Button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              {error && <span className="text-xs text-[#9F1D14] max-w-[220px]">{error}</span>}
              <Button variant="outline" onClick={() => setForm(null)}>Cancel</Button>
              <Button onClick={handleSave}>Save product</Button>
            </div>
          </div>
        }
      >
        {form && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Product name" className="sm:col-span-2">
                <input value={form.name} onChange={(e) => set("name", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Category">
                <select value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)} className={inputClass}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </Field>
              <Field label="Material">
                <input value={form.material} onChange={(e) => set("material", e.target.value)} className={inputClass} />
              </Field>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#3F3F46] mb-2">Where is this product sold?</p>
              <div className="grid grid-cols-3 gap-2">
                {CHANNELS.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => {
                      set("channel", ch);
                      if (ch !== "retail" && !form.wholesalePrice && Number(form.price) > 0) {
                        set("wholesalePrice", String(defaultTerms(Number(form.price)).price));
                      }
                    }}
                    className={`h-12 px-2 rounded-md border text-xs font-semibold text-center ${
                      form.channel === ch
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-white text-[#3F3F46] border-[#D4D4D8] hover:bg-[#F4F4F5]"
                    }`}
                  >
                    {channelLabel(ch)}
                  </button>
                ))}
              </div>
            </div>

            {sellsRetail && (
              <div className="grid grid-cols-2 gap-4">
                <Field label="Retail price (₹)">
                  <input inputMode="numeric" value={form.price} onChange={(e) => set("price", e.target.value)} className={inputClass} />
                </Field>
                <Field label="Retail MRP (₹)" hint="Shown struck through">
                  <input inputMode="numeric" value={form.mrp} onChange={(e) => set("mrp", e.target.value)} className={inputClass} />
                </Field>
              </div>
            )}
            {!sellsRetail && (
              <div className="grid grid-cols-2 gap-4">
                <Field label="Suggested retail price (₹)" hint="Shown to buyers as their selling price">
                  <input inputMode="numeric" value={form.price} onChange={(e) => set("price", e.target.value)} className={inputClass} />
                </Field>
                <Field label="Suggested MRP (₹)">
                  <input inputMode="numeric" value={form.mrp} onChange={(e) => set("mrp", e.target.value)} className={inputClass} />
                </Field>
              </div>
            )}

            {sellsWholesale && (
              <div className="border border-[#F0DB9C] bg-[#FFFBEF] rounded-lg p-4 space-y-4">
                <p className="text-sm font-semibold text-[#7A5600]">Wholesale terms</p>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Wholesale price per piece (₹)" hint="Rate when bought in full packs">
                    <input inputMode="numeric" value={form.wholesalePrice} onChange={(e) => set("wholesalePrice", e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Pieces per pack">
                    <input inputMode="numeric" value={form.packSize} onChange={(e) => set("packSize", e.target.value)} className={inputClass} />
                  </Field>
                </div>
                <Toggle
                  checked={form.allowLoose}
                  onChange={(v) => set("allowLoose", v)}
                  label="Allow single pieces"
                  description="Buyers can add pieces outside a full pack for a higher per-piece rate."
                />
                {form.allowLoose && (
                  <Field label="Extra per piece for single pieces (₹)">
                    <input inputMode="numeric" value={form.surcharge} onChange={(e) => set("surcharge", e.target.value)} className={`${inputClass} max-w-[160px]`} />
                  </Field>
                )}
                <p className="text-xs text-[#7A5600]">{wholesalePreview}</p>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-[#3F3F46]">Colours, stock and photo</p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    set("colors", [
                      ...form.colors,
                      { id: `c-${Date.now()}`, colorName: "", colorHex: "#888888", stock: "30", images: [] },
                    ])
                  }
                >
                  <Plus className="w-3.5 h-3.5" />
                  Colour
                </Button>
              </div>
              <div className="space-y-3">
                {form.colors.map((c, idx) => (
                  <div key={c.id} className="border border-[#E4E4E7] rounded-lg p-3 grid grid-cols-12 gap-3">
                    <Field label="Colour" className="col-span-7 sm:col-span-4">
                      <input value={c.colorName} onChange={(e) => updateColour(idx, { colorName: e.target.value })} className={inputClass} />
                    </Field>
                    <Field label="Shade" className="col-span-5 sm:col-span-2">
                      <input type="color" value={c.colorHex} onChange={(e) => updateColour(idx, { colorHex: e.target.value })} className="w-full h-10 p-1 bg-white border border-[#D4D4D8] rounded-md" />
                    </Field>
                    <Field label="Shared stock" className="col-span-6 sm:col-span-3">
                      <input inputMode="numeric" value={c.stock} onChange={(e) => updateColour(idx, { stock: e.target.value })} className={inputClass} />
                    </Field>
                    <div className="col-span-6 sm:col-span-3 flex items-end justify-end">
                      {form.colors.length > 1 && (
                        <Button size="sm" variant="ghost" onClick={() => set("colors", form.colors.filter((_, i) => i !== idx))}>
                          Remove
                        </Button>
                      )}
                    </div>
                    <Field label="Photo link" className="col-span-12" hint="Paste an image URL. Leave empty to use a placeholder.">
                      <input
                        value={c.images[0] ?? ""}
                        onChange={(e) =>
                          updateColour(idx, {
                            images: e.target.value ? [e.target.value, ...c.images.slice(1)] : c.images.slice(1),
                          })
                        }
                        placeholder="https://..."
                        className={inputClass}
                      />
                    </Field>
                  </div>
                ))}
              </div>
            </div>

            <div className="divide-y divide-[#EFEFF1] border-y border-[#EFEFF1]">
              <Toggle checked={form.isActive} onChange={(v) => set("isActive", v)} label="Live on the website" />
              <Toggle checked={form.isNew} onChange={(v) => set("isNew", v)} label="Show in New Arrivals" />
              <Toggle checked={form.isBestseller} onChange={(v) => set("isBestseller", v)} label="Show in Bestsellers" />
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
