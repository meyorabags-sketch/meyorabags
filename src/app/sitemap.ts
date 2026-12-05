import type { MetadataRoute } from "next";
import { MEYORA_PRODUCTS } from "@/lib/mock/data";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://meyorabags.com";
  const staticRoutes = [
    "",
    "/shop",
    "/gifting",
    "/about",
    "/contact",
    "/track",
    "/shipping",
    "/returns",
    "/terms",
    "/privacy",
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
  }));

  const productRoutes = MEYORA_PRODUCTS.map((p) => ({
    url: `${base}/products/${p.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...productRoutes];
}
