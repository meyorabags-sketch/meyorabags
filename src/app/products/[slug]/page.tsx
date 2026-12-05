import type { Metadata } from "next";
import { ProductDetailView } from "@/components/product/ProductDetailView";
import { MEYORA_PRODUCTS } from "@/lib/mock/data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const prod = MEYORA_PRODUCTS.find((p) => p.slug === slug);
  return {
    title: prod ? prod.name : "Handbag",
    description:
      prod?.shortDescription ??
      "Explore handcrafted and curated silhouettes from Meyora Bags.",
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProductDetailView productSlug={slug} />;
}
