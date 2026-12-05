import {
  MEYORA_BANNERS,
  MEYORA_CATEGORIES,
  MEYORA_PRODUCTS,
} from "@/lib/mock/data";
import type { Category, HeroBanner, Product, ShopFilterParams } from "@/lib/types";

export function getHeroBanners(): HeroBanner[] {
  return MEYORA_BANNERS.filter((b) => b.isActive).sort(
    (a, b) => a.displayOrder - b.displayOrder
  );
}

export function getCategories(): Category[] {
  return MEYORA_CATEGORIES.filter((c) => c.isActive).sort(
    (a, b) => a.displayOrder - b.displayOrder
  );
}

export function getAllUniqueColorNames(products: Product[]): string[] {
  const seen = new Set<string>();
  for (const p of products) {
    for (const c of p.colors) {
      if (c.colorName.trim()) {
        seen.add(c.colorName.trim());
      }
    }
  }
  return Array.from(seen).sort((a, b) => a.localeCompare(b));
}

export function filterProducts(
  params: ShopFilterParams,
  products: Product[] = MEYORA_PRODUCTS
): Product[] {
  let list = products.filter((p) => p.isActive);

  if (params.category && params.category !== "all") {
    list = list.filter((p) => p.categorySlug === params.category);
  }

  if (params.filter === "bestsellers") {
    list = list.filter((p) => p.isBestseller);
  } else if (params.filter === "new") {
    list = list.filter((p) => p.isNew);
  } else if (params.filter === "deals") {
    list = list.filter((p) => p.mrp > p.price);
  }

  if (params.color) {
    const cLower = params.color.toLowerCase();
    list = list.filter((p) =>
      p.colors.some((c) => c.colorName.toLowerCase() === cLower)
    );
  }

  if (params.q) {
    const qLower = params.q.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(qLower) ||
        p.categoryName.toLowerCase().includes(qLower) ||
        p.shortDescription.toLowerCase().includes(qLower) ||
        p.colors.some((c) => c.colorName.toLowerCase().includes(qLower))
    );
  }

  if (typeof params.minPrice === "number") {
    list = list.filter((p) => p.price >= params.minPrice!);
  }

  if (typeof params.maxPrice === "number") {
    list = list.filter((p) => p.price <= params.maxPrice!);
  }

  if (params.inStockOnly) {
    list = list.filter((p) => p.colors.some((c) => c.stock > 0));
  }

  switch (params.sort) {
    case "newest":
      list = [...list].sort(
        (a, b) => Number(b.isNew) - Number(a.isNew) || a.displayOrder - b.displayOrder
      );
      break;
    case "popular":
      list = [...list].sort(
        (a, b) =>
          Number(b.isBestseller) - Number(a.isBestseller) ||
          b.reviewCount - a.reviewCount
      );
      break;
    case "price-asc":
      list = [...list].sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      list = [...list].sort((a, b) => b.price - a.price);
      break;
    case "rating":
      list = [...list].sort(
        (a, b) => b.ratingAverage - a.ratingAverage || b.reviewCount - a.reviewCount
      );
      break;
    case "featured":
    default:
      list = [...list].sort((a, b) => a.displayOrder - b.displayOrder);
      break;
  }

  return list;
}

export function getRelatedProducts(
  current: Product,
  products: Product[] = MEYORA_PRODUCTS
): Product[] {
  const sameCategory = products.filter(
    (p) => p.isActive && p.id !== current.id && p.categoryId === current.categoryId
  );
  const others = products.filter(
    (p) => p.isActive && p.id !== current.id && p.categoryId !== current.categoryId
  );
  return [...sameCategory, ...others].slice(0, 4);
}
