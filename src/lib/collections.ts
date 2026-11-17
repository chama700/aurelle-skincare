import type { Collection, Product } from "./types";
import { getBestsellers, getNewArrivals, getProductsBySlugs, products } from "./products";

export const collections: Collection[] = [
  {
    slug: "best-sellers",
    name: "Best Sellers",
    kicker: "Most loved",
    description:
      "The formulas our clients reorder most — chosen by tens of thousands of skin rituals, from Paris to Seoul.",
    image: "/images/linen-dropper.jpg",
    tone: "#ebe4d9",
    products: [],
    rule: "bestsellers",
  },
  {
    slug: "new-arrivals",
    name: "New Arrivals",
    kicker: "Just arrived",
    description:
      "The newest formulas from our Grasse laboratory — each one developed over years, released only when it was ready.",
    image: "/images/portrait-freckles.jpg",
    tone: "#ece5da",
    products: [],
    rule: "new",
  },
  {
    slug: "the-essentials",
    name: "The Essentials",
    kicker: "Collection I",
    description:
      "The formulas at the heart of every AURELLE ritual. Considered, effective and endlessly repeatable — the foundation for healthy, resilient skin.",
    image: "/images/hands-jar.jpg",
    tone: "#ebe4d9",
    products: [
      "douceur-cleansing-gel",
      "lait-de-rose-cleansing-milk",
      "lumiere-hydra-serum",
      "velours-daily-moisturizer",
      "ecran-mineral-spf50",
      "pure-olive-squalane",
      "the-complete-ritual",
    ],
  },
  {
    slug: "the-radiance-edit",
    name: "The Radiance Edit",
    kicker: "Collection II",
    description:
      "Vitamin C, gentle acids and golden botanical oils for skin that looks bright, even and lit from within. Our answer to dullness, fatigue and uneven tone.",
    image: "/images/amber-pedestal.jpg",
    tone: "#ecdcc7",
    products: [
      "solaire-c15-serum",
      "eau-premiere-essence",
      "brume-essence-mist",
      "renouveau-aha-tonic",
      "polissage-enzyme-treatment",
      "argile-rose-clay-mask",
      "elixir-dor-facial-oil",
      "eglantine-rosehip-oil",
      "the-radiance-trio",
    ],
  },
  {
    slug: "night-rituals",
    name: "Night Rituals",
    kicker: "Collection III",
    description:
      "Slow, sensorial formulas that work with the skin's natural overnight repair cycle. Retinal, peptides and precious oils for skin that wakes renewed.",
    image: "/images/night-dropper.jpg",
    tone: "#e2d6c7",
    products: [
      "huile-fondante-cleansing-oil",
      "nocturne-retinal-serum",
      "architecte-peptide-serum",
      "nuit-profonde-night-cream",
      "creme-riche-barrier-cream",
      "regard-nuit-eye-balm",
      "sommeil-overnight-mask",
      "baume-reparateur",
      "the-night-ritual",
    ],
  },
  {
    slug: "gifts-and-sets",
    name: "Gifts & Sets",
    kicker: "Collection IV",
    description:
      "Complete regimens and thoughtful introductions, presented in linen keepsake boxes and wrapped by hand in our Grasse atelier.",
    image: "/images/spa-flatlay.jpg",
    tone: "#e8e0d2",
    products: [
      "the-complete-ritual",
      "the-radiance-trio",
      "the-night-ritual",
      "the-discovery-edit",
      "baume-reparateur",
      "miel-avoine-comfort-mask",
    ],
  },
];

export function getCollection(slug: string) {
  return collections.find((c) => c.slug === slug);
}

export function getCollectionProducts(c: Collection): Product[] {
  if (c.rule === "bestsellers") return getBestsellers();
  if (c.rule === "new") return getNewArrivals();
  return getProductsBySlugs(c.products);
}

/** Collections a product appears in, including rule-based ones. */
export function collectionsFor(p: Product) {
  return collections.filter((c) => getCollectionProducts(c).some((x) => x.slug === p.slug));
}

export const productCount = products.length;
