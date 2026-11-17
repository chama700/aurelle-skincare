import type { CategorySlug, IngredientSlug, Product, Variant } from "./types";
import { cleanse } from "./catalog/cleanse";
import { serums } from "./catalog/serums";
import { moisturize } from "./catalog/moisturize";
import { treat } from "./catalog/treat";
import { nourish } from "./catalog/nourish";
import { categories, concernLabels, ingredientLabels, skinTypeLabels } from "./taxonomy";

export { categories, concernLabels, skinTypeLabels, ingredientLabels };

const CATEGORY_ORDER = categories.map((c) => c.slug);

/** The full AURELLE catalogue, ordered by ritual category. */
export const products: Product[] = [...cleanse, ...serums, ...moisturize, ...treat, ...nourish].sort(
  (a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category),
);

const bySlug = new Map(products.map((p) => [p.slug, p]));

export function getProduct(slug: string): Product | undefined {
  return bySlug.get(slug);
}

export function getProductsBySlugs(slugs: string[]): Product[] {
  return slugs.map((s) => bySlug.get(s)).filter((p): p is Product => Boolean(p));
}

export function getBestsellers(limit?: number): Product[] {
  const list = [...products].sort((a, b) => b.sales - a.sales).filter((p) => p.bestseller || p.sales > 1500);
  return limit ? list.slice(0, limit) : list;
}

export function getNewArrivals(limit?: number): Product[] {
  const list = products.filter((p) => p.isNew).sort((a, b) => b.addedAt.localeCompare(a.addedAt));
  return limit ? list.slice(0, limit) : list;
}

export function getCategoryName(slug: CategorySlug): string {
  return categories.find((c) => c.slug === slug)?.name ?? slug;
}

export function getProductsByIngredient(slug: IngredientSlug): Product[] {
  return products.filter((p) => p.category !== "sets" && p.keyIngredients.some((k) => k.ingredient === slug));
}

/** Ingredients a product is built around — de-duplicated, for filtering and search. */
export function productIngredients(p: Product): IngredientSlug[] {
  return [...new Set(p.keyIngredients.map((k) => k.ingredient).filter((x): x is IngredientSlug => Boolean(x)))];
}

export function totalStock(p: Product) {
  return p.variants.reduce((s, v) => s + v.stock, 0);
}

export function isInStock(p: Product) {
  return totalStock(p) > 0;
}

/** First variant that can be bought, falling back to the first variant. */
export function defaultVariant(p: Product): Variant {
  return p.variants.find((v) => v.stock > 0) ?? p.variants[0];
}

export type StockState = { kind: "in" | "low" | "out"; label: string };

export function stockState(v: Variant): StockState {
  if (v.stock <= 0) return { kind: "out", label: "Sold out — restocking soon" };
  if (v.stock <= 10) return { kind: "low", label: `Only ${v.stock} left` };
  return { kind: "in", label: "In stock — ships within 24 hours" };
}

/** Related products: hand-picked pairings first, then similarity. */
export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const picked = getProductsBySlugs(product.pairsWith);
  const rest = products
    .filter((p) => p.slug !== product.slug && !product.pairsWith.includes(p.slug) && p.category !== "sets")
    .map((p) => {
      let score = 0;
      if (p.category === product.category) score += 2;
      score += p.collections.filter((c) => product.collections.includes(c)).length * 2;
      score += p.concerns.filter((c) => product.concerns.includes(c)).length;
      score += p.skinTypes.filter((s) => product.skinTypes.includes(s)).length * 0.2;
      return { p, score };
    })
    .sort((a, b) => b.score - a.score)
    .map((s) => s.p);
  return [...picked, ...rest].slice(0, limit);
}

/**
 * "Complete your routine": one product for each ritual step the current product
 * doesn't cover, preferring its hand-picked pairings.
 */
export function getRoutineFor(product: Product, limit = 3): Product[] {
  const used = new Set<number>([product.ritualStep]);
  const out: Product[] = [];
  const candidates = [
    ...getProductsBySlugs(product.pairsWith),
    ...products.filter((p) => p.bestseller && p.category !== "sets"),
  ];
  for (const c of candidates) {
    if (out.length >= limit) break;
    if (c.slug === product.slug || c.category === "sets" || used.has(c.ritualStep) || out.includes(c)) continue;
    used.add(c.ritualStep);
    out.push(c);
  }
  return out.sort((a, b) => a.ritualStep - b.ritualStep);
}

/** "Frequently bought together": the two strongest pairings that are in stock. */
export function getBoughtTogether(product: Product): Product[] {
  return getProductsBySlugs(product.pairsWith)
    .filter((p) => isInStock(p) && p.category !== "sets")
    .slice(0, 2);
}

/**
 * Recommendations for a bag: pairings of what is already inside first, then
 * bestsellers that fill a missing ritual step. Never suggests what's in the bag.
 */
export function getCartRecommendations(slugs: string[], limit = 4): Product[] {
  const inBag = new Set(slugs);
  const bag = getProductsBySlugs(slugs);
  const steps = new Set(bag.map((p) => p.ritualStep));
  const out: Product[] = [];
  const push = (p: Product) => {
    if (out.length < limit && !inBag.has(p.slug) && !out.includes(p) && isInStock(p)) out.push(p);
  };
  bag.flatMap((p) => getProductsBySlugs(p.pairsWith)).filter((p) => p.category !== "sets").forEach(push);
  getBestsellers().filter((p) => !steps.has(p.ritualStep)).forEach(push);
  getBestsellers().forEach(push);
  return out;
}
