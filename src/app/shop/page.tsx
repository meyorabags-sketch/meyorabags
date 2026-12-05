import type { Metadata } from "next";
import { ShopCatalog, type ShopQueryProps } from "@/components/shop/ShopCatalog";

export const metadata: Metadata = {
  title: "Shop All Bags",
  description:
    "Browse handcrafted embroidered bags, sling bags, totes, and festive clutches from Meyora Bags.",
};

function first(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const initialQuery: ShopQueryProps = {
    category: first(sp.category),
    filter: first(sp.filter),
    color: first(sp.color),
    q: first(sp.q),
    minPrice: first(sp.minPrice),
    maxPrice: first(sp.maxPrice),
    inStock: first(sp.inStock),
    sort: first(sp.sort),
    page: first(sp.page),
  };

  return <ShopCatalog initialQuery={initialQuery} />;
}
