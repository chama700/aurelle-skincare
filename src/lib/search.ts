import { categories, concernLabels, ingredientLabels, products, productIngredients, skinTypeLabels } from "./products";
import { textureLabels } from "./taxonomy";
import type { CategorySlug, Concern, IngredientSlug, Product } from "./types";

export function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’']/g, "")
    .trim();
}

/** Common shopper vocabulary mapped onto catalogue language. */
const SYNONYMS: Record<string, string> = {
  spf: "sunscreen spf sun",
  sunscreen: "sunscreen spf",
  vitc: "vitamin c",
  retinol: "retinal",
  ha: "hyaluronic",
  acne: "acne blemishes salicylic bha",
  spots: "dark spots blemishes",
  wrinkles: "fine lines",
  toner: "toner essence tonic",
  moisturiser: "moisturizer",
  cleanser: "cleanser cleansing",
  gift: "set gift",
  oil: "oil",
  eye: "eye",
};

function haystack(p: Product) {
  return normalize(
    [
      p.name,
      p.subtitle,
      p.tagline,
      categories.find((c) => c.slug === p.category)?.name,
      p.concerns.map((c) => concernLabels[c]).join(" "),
      productIngredients(p).map((i) => ingredientLabels[i]).join(" "),
      p.keyIngredients.map((k) => k.name).join(" "),
      textureLabels[p.texture],
      p.textureNote,
      p.skinTypes.map((s) => skinTypeLabels[s]).join(" "),
      p.shortDescription,
    ].join(" "),
  );
}

const index = products.map((p) => ({
  p,
  text: haystack(p),
  name: normalize(`${p.name} ${p.subtitle}`),
  ingredients: normalize(p.keyIngredients.map((k) => k.name).join(" ")),
}));

function expand(term: string) {
  return SYNONYMS[term] ? SYNONYMS[term].split(" ") : [term];
}

/** Ranked search across names, ingredients, concerns, categories and textures. */
export function searchProducts(query: string): Product[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return index
    .map(({ p, text, name, ingredients }) => {
      let score = 0;
      for (const t of terms) {
        const options = expand(t);
        const hit = options.find((o) => text.includes(o));
        if (!hit) return { p, score: 0 };
        score += name.includes(hit) ? 4 : ingredients.includes(hit) ? 2 : 1;
        if (name.startsWith(hit)) score += 2;
      }
      return { p, score: score + p.sales / 10000 };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.p);
}

export function matchCategories(query: string): { slug: CategorySlug; name: string; count: number }[] {
  const q = normalize(query);
  if (q.length < 2) return [];
  return categories
    .filter((c) => normalize(c.name).includes(q) || expand(q).some((t) => normalize(c.name).includes(t)))
    .map((c) => ({ slug: c.slug, name: c.name, count: products.filter((p) => p.category === c.slug).length }));
}

export function matchIngredients(query: string): { slug: IngredientSlug; name: string; count: number }[] {
  const q = normalize(query);
  if (q.length < 2) return [];
  return (Object.keys(ingredientLabels) as IngredientSlug[])
    .filter((slug) => {
      const label = normalize(ingredientLabels[slug]);
      return label.includes(q) || expand(q).some((t) => label.includes(t));
    })
    .map((slug) => ({
      slug,
      name: ingredientLabels[slug],
      count: products.filter((p) => productIngredients(p).includes(slug)).length,
    }))
    .filter((i) => i.count > 0);
}

export function matchConcerns(query: string): { slug: Concern; name: string }[] {
  const q = normalize(query);
  if (q.length < 3) return [];
  return (Object.keys(concernLabels) as Concern[])
    .filter((c) => normalize(concernLabels[c]).includes(q) || expand(q).some((t) => normalize(concernLabels[c]).includes(t)))
    .map((c) => ({ slug: c, name: concernLabels[c] }));
}

export const popularSearches = ["Vitamin C", "Retinal", "Niacinamide", "SPF", "Cleanser", "Sensitive", "Gift set"];
