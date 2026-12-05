"use client";

import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/components/StoreProvider";
import {
  filterProducts,
  getAllUniqueColorNames,
} from "@/lib/services/storefront";
import type { ShopFilterParams } from "@/lib/types";

const ITEMS_PER_PAGE = 9;

const PRICE_BANDS = [
  { id: "all", label: "All Prices", min: undefined, max: undefined },
  { id: "under-1300", label: "Under ₹1,300", min: undefined, max: 1299 },
  { id: "under-1599", label: "Under ₹1,599", min: undefined, max: 1599 },
  { id: "1300-2400", label: "₹1,300 – ₹2,400", min: 1300, max: 2400 },
  { id: "above-2400", label: "Above ₹2,400", min: 2401, max: undefined },
];

export interface ShopQueryProps {
  category?: string;
  filter?: string;
  color?: string;
  q?: string;
  minPrice?: string;
  maxPrice?: string;
  inStock?: string;
  sort?: string;
  page?: string;
}

export function ShopCatalog({ initialQuery = {} }: { initialQuery?: ShopQueryProps }) {
  const router = useRouter();
  const pathname = usePathname();
  const { products, categories } = useStore();

  const allColors = useMemo(() => getAllUniqueColorNames(products), [products]);

  const category = initialQuery.category ?? "all";
  const filter = (initialQuery.filter as ShopFilterParams["filter"]) ?? "all";
  const color = initialQuery.color ?? "";
  const q = initialQuery.q ?? "";
  const minPriceParam = initialQuery.minPrice ?? null;
  const maxPriceParam = initialQuery.maxPrice ?? null;
  const inStockOnly = initialQuery.inStock === "1";
  const sort = (initialQuery.sort as ShopFilterParams["sort"]) ?? "featured";
  const pageParam = Number(initialQuery.page ?? "1") || 1;

  const [localSearch, setLocalSearch] = useState(q);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  useEffect(() => {
    setLocalSearch(q);
  }, [q]);

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams();
    if (category !== "all") next.set("category", category);
    if (filter !== "all") next.set("filter", filter);
    if (color) next.set("color", color);
    if (q) next.set("q", q);
    if (minPriceParam) next.set("minPrice", minPriceParam);
    if (maxPriceParam) next.set("maxPrice", maxPriceParam);
    if (inStockOnly) next.set("inStock", "1");
    if (sort !== "featured") next.set("sort", sort);
    if (pageParam > 1) next.set("page", String(pageParam));

    for (const [key, val] of Object.entries(updates)) {
      if (val === null || val === "" || val === "all") {
        next.delete(key);
      } else {
        next.set(key, val);
      }
    }
    if (!("page" in updates)) {
      next.delete("page");
    }
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const clearAllFilters = () => {
    setLocalSearch("");
    router.push(pathname, { scroll: false });
  };

  const activePriceBand = useMemo(() => {
    const min = minPriceParam ? Number(minPriceParam) : undefined;
    const max = maxPriceParam ? Number(maxPriceParam) : undefined;
    return (
      PRICE_BANDS.find((b) => b.min === min && b.max === max)?.id ?? "all"
    );
  }, [minPriceParam, maxPriceParam]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const cat of categories) {
      map.set(cat.id, products.filter((p) => p.categoryId === cat.id).length);
    }
    return map;
  }, [categories, products]);

  const filtered = useMemo(
    () =>
      filterProducts(
        {
          category,
          filter,
          color: color || undefined,
          q: q || undefined,
          minPrice: minPriceParam ? Number(minPriceParam) : undefined,
          maxPrice: maxPriceParam ? Number(maxPriceParam) : undefined,
          inStockOnly,
          sort,
        },
        products
      ),
    [category, filter, color, q, minPriceParam, maxPriceParam, inStockOnly, sort, products]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(Math.max(1, pageParam), totalPages);
  const visibleProducts = filtered.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const activeFilterCount =
    (category !== "all" ? 1 : 0) +
    (filter !== "all" ? 1 : 0) +
    (color ? 1 : 0) +
    (q ? 1 : 0) +
    (activePriceBand !== "all" ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const activeCategoryObj = categories.find((c) => c.slug === category);
  const currentHeading =
    activeCategoryObj?.name ??
    (filter === "bestsellers"
      ? "Signature Bestsellers"
      : filter === "new"
      ? "New Arrivals"
      : filter === "deals"
      ? "Atelier Value Picks"
      : "All Handbags");

  const renderFilterSections = (compact?: boolean) => (
    <div className="divide-y divide-line">
      {/* Collections */}
      <div className={compact ? "pb-5 space-y-2" : "p-5 space-y-2"}>
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-champagne-deep mb-2.5">
          Collections
        </p>
        <div className="space-y-1">
          {[
            { id: "all", label: "All Handbags" },
            { id: "bestsellers", label: "Bestsellers" },
            { id: "new", label: "New Arrivals" },
            { id: "deals", label: "Special Offers" },
          ].map((item) => {
            const isSelected =
              item.id === "all"
                ? category === "all" && filter === "all"
                : filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  item.id === "all"
                    ? updateParams({ category: null, filter: null })
                    : updateParams({
                        filter: filter === item.id ? null : item.id,
                      })
                }
                className={`w-full px-3 py-2 text-xs text-left rounded-[2px] flex items-center justify-between transition-colors min-h-[38px] ${
                  isSelected
                    ? "bg-olive text-ivory font-semibold"
                    : "text-ink hover:bg-sage-tint"
                }`}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category */}
      <div className={compact ? "py-5 space-y-2" : "p-5 space-y-2"}>
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-champagne-deep mb-2.5">
          Category
        </p>
        <div className="space-y-1">
          {categories.map((cat) => {
            const active = category === cat.slug;
            const count = categoryCounts.get(cat.id) ?? 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  updateParams({ category: active ? null : cat.slug })
                }
                className={`w-full px-3 py-2 text-xs text-left rounded-[2px] flex items-center justify-between gap-2 transition-colors min-h-[38px] ${
                  active
                    ? "bg-olive text-ivory font-semibold"
                    : "text-ink hover:bg-sage-tint"
                }`}
              >
                <span className="truncate">{cat.name}</span>
                <span
                  className={`text-[11px] tabular-nums shrink-0 ${
                    active ? "text-ivory/80" : "text-ink-soft"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className={compact ? "py-5 space-y-2" : "p-5 space-y-2"}>
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-champagne-deep mb-2.5">
          Price Range
        </p>
        <div className="space-y-1">
          {PRICE_BANDS.map((b) => {
            const active = activePriceBand === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() =>
                  updateParams({
                    minPrice: b.min !== undefined ? String(b.min) : null,
                    maxPrice: b.max !== undefined ? String(b.max) : null,
                  })
                }
                className={`w-full px-3 py-2 text-xs text-left rounded-[2px] transition-colors min-h-[38px] ${
                  active
                    ? "bg-olive text-ivory font-semibold"
                    : "text-ink hover:bg-sage-tint"
                }`}
              >
                {b.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Shades */}
      <div className={compact ? "py-5 space-y-2" : "p-5 space-y-2"}>
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-champagne-deep mb-2.5">
          Colour
        </p>
        <div className="flex flex-wrap gap-1.5">
          {allColors.map((col) => {
            const active = color.toLowerCase() === col.toLowerCase();
            return (
              <button
                key={col}
                type="button"
                onClick={() => updateParams({ color: active ? null : col })}
                className={`px-2.5 py-1.5 text-[11px] border rounded-[2px] transition-colors ${
                  active
                    ? "bg-olive text-ivory border-olive font-semibold"
                    : "bg-ivory text-ink border-line hover:border-olive"
                }`}
              >
                {col}
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability */}
      <div className={compact ? "pt-5" : "p-5"}>
        <label className="flex items-center gap-2.5 cursor-pointer text-xs text-ink">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) =>
              updateParams({ inStock: e.target.checked ? "1" : null })
            }
            className="h-4 w-4 accent-[#303A35]"
          />
          <span>In stock items only</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-5 text-xs text-ink-soft flex items-center gap-2">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <span>/</span>
        <span className="text-ink font-medium">Shop</span>
      </nav>

      <header className="mb-8 pb-6 border-b border-line flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Meyora Bags Catalogue</p>
          <h1 className="h-display text-3xl sm:text-5xl text-ink">
            {currentHeading}
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-ink-soft">
          {filtered.length} {filtered.length === 1 ? "silhouette" : "silhouettes"}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-8 lg:gap-10 items-start">
        {/* Desktop Clean Left Sidebar */}
        <aside
          aria-label="Filter handbags"
          className="hidden lg:block sticky top-28 bg-elevated border border-line rounded-[2px]"
        >
          <div className="px-5 py-4 border-b border-line flex items-center justify-between">
            <span className="inline-flex items-center gap-2 font-serif text-xl text-ink">
              <SlidersHorizontal className="w-4 h-4 text-champagne-deep" />
              <span>Filters</span>
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-[11px] font-semibold uppercase tracking-[0.14em] text-champagne-deep hover:text-ink underline underline-offset-4"
              >
                Clear ({activeFilterCount})
              </button>
            )}
          </div>
          {renderFilterSections(false)}
        </aside>

        {/* Main Right Content */}
        <div className="min-w-0">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 border border-olive text-ink text-xs font-semibold uppercase tracking-[0.16em] rounded-[2px] bg-elevated"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
            </button>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateParams({ q: localSearch.trim() || null });
              }}
              className="relative flex-1 min-w-[200px]"
            >
              <Search className="w-4 h-4 text-ink-soft absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search bags, styles, colours..."
                className="w-full h-11 pl-10 pr-20 bg-elevated border border-line rounded-[2px] text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:border-olive"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-olive text-ivory text-[11px] font-semibold uppercase tracking-wider rounded-[2px] hover:bg-olive-hover"
              >
                Go
              </button>
            </form>

            <label className="inline-flex items-center gap-2 text-xs text-ink-soft">
              <span className="hidden sm:inline">Sort</span>
              <div className="relative">
                <select
                  value={sort}
                  onChange={(e) => updateParams({ sort: e.target.value })}
                  className="appearance-none h-11 pl-3.5 pr-9 bg-elevated border border-line rounded-[2px] text-xs font-medium text-ink focus:outline-none focus:border-olive cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="newest">Newest</option>
                  <option value="popular">Bestsellers</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-ink-soft absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </label>
          </div>

          {/* Product Grid */}
          {visibleProducts.length === 0 ? (
            <div className="border border-line bg-elevated rounded-[2px] p-12 text-center">
              <p className="font-serif text-2xl text-ink">No matching bags found</p>
              <p className="text-sm text-ink-soft mt-2">
                Try clearing a colour or price filter to view more silhouettes.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-6 px-6 py-3 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px]"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const p = idx + 1;
                const active = p === safePage;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => updateParams({ page: String(p) })}
                    className={`w-10 h-10 text-xs font-semibold rounded-[2px] border transition-colors ${
                      active
                        ? "bg-olive text-ivory border-olive"
                        : "bg-elevated text-ink border-line hover:border-olive"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileSheetOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-olive/45 backdrop-blur-xs"
            onClick={() => setMobileSheetOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-[86%] max-w-sm bg-ivory border-r border-line flex flex-col shadow-2xl">
            <div className="px-5 py-4 border-b border-line flex items-center justify-between bg-elevated">
              <span className="font-serif text-xl text-ink">Filter Collection</span>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Close filters"
                className="w-9 h-9 inline-flex items-center justify-center text-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              {renderFilterSections(true)}
            </div>
            <div className="p-5 border-t border-line bg-elevated flex gap-2.5">
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-4 py-3 border border-line text-xs font-semibold uppercase tracking-wider rounded-[2px]"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="flex-1 py-3 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px]"
              >
                Show {filtered.length} Bags
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
