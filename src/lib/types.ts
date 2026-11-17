/* ──────────────────────────────────────────────────────────────
   AURELLE — catalogue types
   ────────────────────────────────────────────────────────────── */

export type CategorySlug =
  | "cleansers"
  | "essences"
  | "serums"
  | "moisturizers"
  | "eye-care"
  | "sunscreens"
  | "masks"
  | "exfoliators"
  | "facial-oils"
  | "sets";

export type Concern = "acne" | "dehydration" | "dark-spots" | "fine-lines" | "redness" | "dullness" | "pores";

export type SkinType = "dry" | "oily" | "combination" | "sensitive" | "normal";

/** Product texture family — drives the PLP texture filter. */
export type Texture = "gel" | "cream" | "serum" | "oil" | "lotion" | "balm" | "mist" | "clay";

export type Finish = "matte" | "natural" | "satin" | "dewy";

export type Usage = "morning" | "evening" | "both" | "weekly";

/** Formula claims are only ever shown when present in a product's data. */
export type FormulaClaim =
  | "fragrance-free"
  | "vegan"
  | "cruelty-free"
  | "dermatologically-tested"
  | "non-comedogenic"
  | "silicone-free"
  | "essential-oil-free"
  | "refillable";

export type IngredientSlug =
  | "hyaluronic-acid"
  | "vitamin-c"
  | "niacinamide"
  | "encapsulated-retinal"
  | "peptides"
  | "ceramides"
  | "olive-squalane"
  | "aha"
  | "bha"
  | "enzymes"
  | "centella"
  | "damask-rose"
  | "chamomile"
  | "sea-buckthorn"
  | "rosehip"
  | "colloidal-oat"
  | "caffeine"
  | "zinc-oxide"
  | "bakuchiol"
  | "kaolin-clay";

export type BenefitIcon =
  | "droplet"
  | "sun"
  | "shield"
  | "sparkle"
  | "leaf"
  | "moon"
  | "feather"
  | "layers"
  | "timer"
  | "heart"
  | "eye"
  | "circle";

export type VesselShape =
  | "dropper"
  | "pump"
  | "jar"
  | "tube"
  | "airless"
  | "mist"
  | "balm"
  | "bottle"
  | "set"
  | "travel-set";

export type Glass = "ivory" | "amber" | "olive" | "clear" | "umber" | "sand" | "blush";
export type Cap = "champagne" | "ivory" | "umber" | "olive";

export interface SetItemVisual {
  shape: Exclude<VesselShape, "set" | "travel-set">;
  glass: Glass;
  cap: Cap;
  label: string;
  sublabel: string;
  liquid?: string;
}

export interface ProductVisualSpec {
  shape: VesselShape;
  glass: Glass;
  cap: Cap;
  /** liquid colour visible through clear glass */
  liquid?: string;
  /** background tone used behind the product render */
  tone: string;
  /** short label printed on the packaging */
  label: string;
  /** small descriptor printed under the label */
  sublabel: string;
  /** volume line printed at the base of the pack */
  volume?: string;
  /** vessels shown inside a set's keepsake box */
  items?: SetItemVisual[];
  /** title printed on a set's box */
  boxTitle?: string;
}

export interface Variant {
  id: string;
  /** display label, e.g. "50 ml" or "50 ml — Refill pod" */
  label: string;
  /** volume / size only, e.g. "50 ml" */
  size: string;
  sku: string;
  price: number;
  /** bundle value — the sum of the individual products inside a set */
  compareAt?: number;
  /** units available — 0 means sold out */
  stock: number;
}

export interface KeyIngredient {
  name: string;
  /** concentration, when disclosed */
  percent?: string;
  detail: string;
  /** links into the ingredient filter and library */
  ingredient?: IngredientSlug;
}

export interface Benefit {
  icon: BenefitIcon;
  text: string;
}

export interface Product {
  slug: string;
  name: string;
  subtitle: string;
  brand: string;
  category: CategorySlug;
  /** curated editorial collections */
  collections: string[];
  tagline: string;
  shortDescription: string;
  description: string[];
  variants: Variant[];
  rating: number;
  reviewCount: number;
  /** units sold in the last 90 days — powers "Best selling" */
  sales: number;
  badge?: string;
  bestseller?: boolean;
  isNew?: boolean;
  benefits: Benefit[];
  keyIngredients: KeyIngredient[];
  inci: string;
  howToUse: string[];
  /** three short paragraphs: how the formula works, layer by layer */
  howItWorks: string[];
  /** 1 Cleanse · 2 Prepare · 3 Treat · 4 Moisturize · 5 Protect · 6 Weekly */
  ritualStep: 1 | 2 | 3 | 4 | 5 | 6;
  skinTypes: SkinType[];
  concerns: Concern[];
  texture: Texture;
  textureNote: string;
  finish: Finish;
  scent: string;
  usage: Usage;
  formula: FormulaClaim[];
  visual: ProductVisualSpec;
  /** editorial photography used on hover and in the gallery */
  lifestyle: string;
  /** additional editorial image for the gallery */
  detailImage: string;
  /** products contained in a set */
  contains?: string[];
  /** hand-picked complements for "Complete your routine" */
  pairsWith: string[];
  /** date added, ISO — used for "Newest" */
  addedAt: string;
}

export interface Collection {
  slug: string;
  name: string;
  kicker: string;
  description: string;
  image: string;
  tone: string;
  /** explicit list, or resolved dynamically by `rule` */
  products: string[];
  rule?: "bestsellers" | "new";
}

export interface Review {
  productSlug: string;
  author: string;
  location: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  skinType: string;
  verified: boolean;
}
