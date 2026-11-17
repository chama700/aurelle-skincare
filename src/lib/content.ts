import { getProductsByIngredient } from "./products";
import type { IngredientSlug } from "./types";

export type BotanicalKey = "droplet" | "citrus" | "olive" | "rose" | "chamomile" | "buckthorn" | "oat" | "mushroom";

export interface Ingredient {
  slug: string;
  name: string;
  latin: string;
  origin: string;
  family: string;
  summary: string;
  story: string;
  benefits: string[];
  products: string[];
  illustration: BotanicalKey;
  image?: string;
  tone: string;
}

const ingredientBase: Ingredient[] = [
  {
    slug: "hyaluronic-acid",
    name: "Hyaluronic Acid",
    latin: "Sodium Hyaluronate",
    origin: "Bio-fermented, Brittany",
    family: "Humectant",
    summary: "Five molecular weights for hydration at every layer of the skin.",
    story:
      "Naturally present in our skin, hyaluronic acid declines with age. We use a bio-fermented, vegan source in five molecular weights — from a large film-forming molecule that cushions the surface to micro-fragments that hydrate deeper layers.",
    benefits: ["Multi-level hydration", "Visible plumpness", "Smooths dehydration lines"],
    products: ["lumiere-hydra-serum", "velours-daily-moisturizer"],
    illustration: "droplet",
    image: "/images/linen-dropper.jpg",
    tone: "#e9e3d8",
  },
  {
    slug: "vitamin-c",
    name: "Vitamin C",
    latin: "L-Ascorbic Acid & Kakadu Plum",
    origin: "Northern Territory, Australia",
    family: "Antioxidant",
    summary: "The gold standard for brightness, paired with the fruit richest in it.",
    story:
      "Pure L-ascorbic acid is the most studied form of vitamin C, and the most unstable. We stabilise it at 15% with ferulic acid and vitamin E, then add Kakadu plum wild-harvested by Aboriginal-owned enterprises in Australia's Northern Territory.",
    benefits: ["Fades dark spots", "Restores radiance", "Antioxidant defense"],
    products: ["solaire-c15-serum"],
    illustration: "citrus",
    image: "/images/citrus.jpg",
    tone: "#ecdcc4",
  },
  {
    slug: "olive-squalane",
    name: "Olive Squalane",
    latin: "Squalane",
    origin: "Andalusia, Spain",
    family: "Emollient",
    summary: "A weightless oil that mirrors the skin's own lipids.",
    story:
      "Squalane is a stable form of squalene, a lipid our skin produces naturally. Ours is derived from the residue of olive-oil pressing in Andalusia, turning an agricultural by-product into one of the most skin-compatible emollients in existence.",
    benefits: ["Locks in moisture", "Non-comedogenic", "Softens instantly"],
    products: ["velours-daily-moisturizer", "nuit-profonde-night-cream", "elixir-dor-facial-oil"],
    illustration: "olive",
    image: "/images/botanical.jpg",
    tone: "#e3e1d1",
  },
  {
    slug: "damask-rose",
    name: "Damask Rose",
    latin: "Rosa Damascena",
    origin: "Valley of Roses, Bulgaria",
    family: "Botanical",
    summary: "Steam-distilled petals, harvested at dawn.",
    story:
      "Damask roses are picked by hand in the first hours of the morning, when their oil content is at its highest. Three tonnes of petals yield the rose water that fills a single season of Brume — soothing, toning and softly fragrant.",
    benefits: ["Soothes and tones", "Gentle hydration", "Natural aromatics"],
    products: ["brume-essence-mist"],
    illustration: "rose",
    image: "/images/portrait-rose.jpg",
    tone: "#efe2da",
  },
  {
    slug: "chamomile",
    name: "Chamomile",
    latin: "Bisabolol",
    origin: "Brazil — candeia tree",
    family: "Soothing active",
    summary: "The calming heart of German chamomile.",
    story:
      "Bisabolol is the principal soothing compound of German chamomile. We source a sustainable, naturally derived bisabolol from the candeia tree to calm visible redness and comfort skin in our cleanser and barrier balm.",
    benefits: ["Reduces visible redness", "Calms reactive skin", "Supports recovery"],
    products: ["douceur-cleansing-gel", "baume-reparateur"],
    illustration: "chamomile",
    tone: "#ece6d4",
  },
  {
    slug: "sea-buckthorn",
    name: "Sea Buckthorn",
    latin: "Hippophae Rhamnoides",
    origin: "Himalayan foothills",
    family: "Botanical oil",
    summary: "A golden berry rich in rare omega-7.",
    story:
      "Sea buckthorn thrives in harsh, high-altitude conditions, concentrating carotenoids and omega-7 in its vivid orange berries. Cold-pressed in small batches, it gives Élixir d'Or its golden colour and its restorative glow.",
    benefits: ["Restores elasticity", "Rich in carotenoids", "Lasting radiance"],
    products: ["elixir-dor-facial-oil"],
    illustration: "buckthorn",
    image: "/images/ritual-wrist-oil.jpg",
    tone: "#ead7bd",
  },
  {
    slug: "encapsulated-retinal",
    name: "Encapsulated Retinal",
    latin: "Retinal",
    origin: "Developed in Grasse",
    family: "Vitamin A",
    summary: "Eleven times faster than retinol, released slowly overnight.",
    story:
      "Retinal is one conversion step away from retinoic acid, the form skin uses — making it significantly faster-acting than retinol. Our lipid encapsulation releases it gradually over eight hours, so skin receives results without the irritation.",
    benefits: ["Smooths fine lines", "Refines texture", "Supports firmness"],
    products: ["nuit-profonde-night-cream"],
    illustration: "mushroom",
    image: "/images/night-dropper.jpg",
    tone: "#e1d6c8",
  },
  {
    slug: "colloidal-oat",
    name: "Colloidal Oat",
    latin: "Avena Sativa",
    origin: "Finland",
    family: "Barrier lipid",
    summary: "Nordic oats, milled to replenish and soothe.",
    story:
      "Grown in the long daylight of Finnish summers, our oats are rich in lipids, beta-glucans and avenanthramides. They cushion the skin during cleansing and deliver deep, calming hydration in our essence mist.",
    benefits: ["Replenishes lipids", "Deep hydration", "Comforts sensitive skin"],
    products: ["douceur-cleansing-gel", "brume-essence-mist"],
    illustration: "oat",
    tone: "#ebe2d2",
  },
];

/** Product lists are resolved from the catalogue so the library never drifts. */
export const ingredients: Ingredient[] = ingredientBase.map((ing) => {
  const found = getProductsByIngredient(ing.slug as IngredientSlug).map((p) => p.slug);
  return { ...ing, products: found.length ? found : ing.products };
});

export const promises = [
  { title: "Dermatologically tested", body: "Every formula is assessed for skin tolerance under dermatological supervision before release." },
  { title: "Refillable glass", body: "Heavy glass, aluminium and paper. Refills for every bestseller." },
  { title: "Cruelty-free", body: "Never tested on animals, at any stage, anywhere in the world. Most formulas are also vegan." },
  { title: "Formulated in Grasse", body: "Developed in our laboratory in the perfume capital of France." },
];

export const faqs: { category: string; items: { q: string; a: string }[] }[] = [
  {
    category: "Orders & Shipping",
    items: [
      {
        q: "How long does delivery take?",
        a: "Standard delivery arrives in 3–5 business days and is complimentary on orders over $95. Express delivery arrives in 1–2 business days for $22. Orders placed before 1pm CET on weekdays ship the same day.",
      },
      {
        q: "Do you ship internationally?",
        a: "We ship to over 40 countries across Europe, North America, the Middle East and Asia-Pacific. Duties and taxes are included in the price shown at checkout, so there are no surprises on delivery.",
      },
      {
        q: "Can I change or cancel my order?",
        a: "Our atelier prepares orders quickly, but we can usually amend or cancel an order within one hour of placing it. Contact our client care team with your order number as soon as possible.",
      },
      {
        q: "Do you offer gift wrapping?",
        a: "Every order is wrapped in our signature linen paper. You can add a handwritten gift note during checkout — we'll leave prices off the packing slip.",
      },
    ],
  },
  {
    category: "Returns & Exchanges",
    items: [
      {
        q: "What is your returns policy?",
        a: "If a product isn't right for your skin, you may return it within 30 days — even if opened. We will refund the full amount to your original payment method once received.",
      },
      {
        q: "How do I start a return?",
        a: "Contact our client care team with your order number. We'll send a prepaid return label and confirm your refund once the parcel reaches our atelier.",
      },
    ],
  },
  {
    category: "Products & Ingredients",
    items: [
      {
        q: "Are AURELLE products suitable for sensitive skin?",
        a: "All formulas are dermatologically tested, and most are fragrance-free. Products suitable for sensitive skin are marked in the shop filters. We always recommend a patch test before introducing a new product.",
      },
      {
        q: "Can I use vitamin C and retinal together?",
        a: "Yes — but at different times of day. Use Solaire C15 Serum in the morning beneath SPF, and Nuit Profonde Night Cream in the evening. This maximises each ingredient's benefits and minimises irritation.",
      },
      {
        q: "Are your products vegan and cruelty-free?",
        a: "Every AURELLE formula is cruelty-free — we never test on animals. Most formulas are also vegan; the few that contain honey are clearly marked, and the Vegan mark appears on each qualifying product page.",
      },
      {
        q: "Are your products safe during pregnancy?",
        a: "Formulas containing retinal (Nocturne Retinal Serum, Nuit Profonde Night Cream and The Night Ritual) are not recommended during pregnancy. For everything else — including salicylic acid products — please consult your physician before changing your routine.",
      },
    ],
  },
  {
    category: "Offers & Promotions",
    items: [
      {
        q: "How do promotions combine?",
        a: "Seasonal sale prices are applied automatically to selected formulas. Mix & Match (buy 2, get the 3rd at 50% off) applies to full-price cleansers, toners, masks and exfoliators, and our routine offer takes 10% off a cleanser, serum and moisturizer bought together. One discount code can then be added on top at checkout.",
      },
      {
        q: "Who can use WELCOME10?",
        a: "WELCOME10 is reserved for a first order. In this demonstration store, a first order is detected from orders placed in your own browser.",
      },
      {
        q: "Are the countdown timers real?",
        a: "Yes — each countdown runs to the end date configured for that campaign, shown beside it. When a campaign ends, its prices revert automatically and the timer disappears.",
      },
    ],
  },
  {
    category: "Sustainability",
    items: [
      {
        q: "How does the refill programme work?",
        a: "Velours Daily Moisturizer is available as a refill pod that clicks into your original glass jar. Refills for our serums are arriving in 2027. Return empty AURELLE glass with your next order and we will recycle it for you.",
      },
      {
        q: "What is your packaging made from?",
        a: "Heavy recyclable glass, aluminium and FSC-certified paper. Our outer boxes are printed with vegetable inks and contain no plastic film.",
      },
    ],
  },
];
