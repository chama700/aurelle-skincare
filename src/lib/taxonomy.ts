import type {
  CategorySlug,
  Concern,
  Finish,
  FormulaClaim,
  IngredientSlug,
  SkinType,
  Texture,
  Usage,
  Variant,
} from "./types";

export const categories: { slug: CategorySlug; name: string; short: string; blurb: string; image: string }[] = [
  { slug: "cleansers", name: "Cleansers", short: "Cleanse", blurb: "The first, quiet gesture of every ritual.", image: "/images/pump-tulips.jpg" },
  { slug: "essences", name: "Toners & Essences", short: "Prepare", blurb: "Weightless layers of water and light.", image: "/images/portrait-rose.jpg" },
  { slug: "serums", name: "Face Serums", short: "Treat", blurb: "Concentrated actives, precisely dosed.", image: "/images/linen-dropper.jpg" },
  { slug: "moisturizers", name: "Moisturizers", short: "Moisturize", blurb: "Barrier-first creams for day and night.", image: "/images/hands-jar.jpg" },
  { slug: "eye-care", name: "Eye Care", short: "Eyes", blurb: "For the most delicate skin of the face.", image: "/images/portrait-touch.jpg" },
  { slug: "sunscreens", name: "Sunscreens", short: "Protect", blurb: "Invisible mineral protection, every day.", image: "/images/minimal-tube.jpg" },
  { slug: "masks", name: "Face Masks", short: "Masks", blurb: "Ten quiet minutes, once or twice a week.", image: "/images/avocado-mask.jpg" },
  { slug: "exfoliators", name: "Exfoliators", short: "Resurface", blurb: "Gentle acids and enzymes for clarity.", image: "/images/scrub-jar.jpg" },
  { slug: "facial-oils", name: "Facial Oils", short: "Nourish", blurb: "Cold-pressed botanicals for lasting glow.", image: "/images/ritual-wrist-oil.jpg" },
  { slug: "sets", name: "Skincare Sets", short: "Sets", blurb: "Complete regimens, beautifully boxed.", image: "/images/spa-flatlay.jpg" },
];

export const concernLabels: Record<Concern, string> = {
  acne: "Acne & blemishes",
  dehydration: "Dehydration",
  "dark-spots": "Dark spots",
  "fine-lines": "Fine lines",
  redness: "Redness",
  dullness: "Dullness",
  pores: "Pores & texture",
};

export const skinTypeLabels: Record<SkinType, string> = {
  dry: "Dry",
  oily: "Oily",
  combination: "Combination",
  sensitive: "Sensitive",
  normal: "Normal",
};

export const textureLabels: Record<Texture, string> = {
  gel: "Gel",
  cream: "Cream",
  serum: "Serum",
  oil: "Oil",
  lotion: "Lotion",
  balm: "Balm",
  mist: "Mist",
  clay: "Clay",
};

export const finishLabels: Record<Finish, string> = {
  matte: "Soft matte",
  natural: "Natural",
  satin: "Satin",
  dewy: "Dewy",
};

export const usageLabels: Record<Usage, string> = {
  morning: "Morning",
  evening: "Evening",
  both: "Morning & evening",
  weekly: "1–2× weekly",
};

export const formulaLabels: Record<FormulaClaim, string> = {
  "fragrance-free": "Fragrance-free",
  vegan: "Vegan",
  "cruelty-free": "Cruelty-free",
  "dermatologically-tested": "Dermatologically tested",
  "non-comedogenic": "Non-comedogenic",
  "silicone-free": "Silicone-free",
  "essential-oil-free": "Essential-oil-free",
  refillable: "Refillable",
};

export const ingredientLabels: Record<IngredientSlug, string> = {
  "hyaluronic-acid": "Hyaluronic Acid",
  "vitamin-c": "Vitamin C",
  niacinamide: "Niacinamide",
  "encapsulated-retinal": "Retinal",
  peptides: "Peptides",
  ceramides: "Ceramides",
  "olive-squalane": "Squalane",
  aha: "AHA",
  bha: "BHA (Salicylic Acid)",
  enzymes: "Fruit Enzymes",
  centella: "Centella",
  "damask-rose": "Damask Rose",
  chamomile: "Chamomile",
  "sea-buckthorn": "Sea Buckthorn",
  rosehip: "Rosehip",
  "colloidal-oat": "Colloidal Oat",
  caffeine: "Caffeine",
  "zinc-oxide": "Zinc Oxide",
  bakuchiol: "Bakuchiol",
  "kaolin-clay": "Kaolin Clay",
};

export const ritualSteps = ["", "Cleanse", "Prepare", "Treat", "Moisturize", "Protect", "Weekly"] as const;

export const ALL_SKIN: SkinType[] = ["dry", "oily", "combination", "sensitive", "normal"];

/** Variant builder — keeps SKU formatting consistent across the catalogue. */
export function variant(
  code: string,
  id: string,
  label: string,
  price: number,
  stock: number,
  extra: { size?: string; compareAt?: number } = {},
): Variant {
  return {
    id,
    label,
    size: extra.size ?? label.split(" — ")[0],
    sku: `AUR-${code}-${id.replace(/[^a-z0-9]/gi, "").toUpperCase()}`,
    price,
    stock,
    compareAt: extra.compareAt,
  };
}
