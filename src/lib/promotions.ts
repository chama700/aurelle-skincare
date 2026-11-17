/* ──────────────────────────────────────────────────────────────
   AURELLE — promotions engine
   One configurable source of truth for sale prices, automatic
   cart promotions, coupon codes, shipping and totals. The mini
   cart, cart page, checkout and confirmation all use priceCart().
   ────────────────────────────────────────────────────────────── */

import { getShippingMethod, r2, formatPrice, type ShippingMethod, type ShippingMethodId } from "./commerce";
import type { CategorySlug, Product, Variant } from "./types";

/* ── Configuration ─────────────────────────────────────────── */

export const PROMO_CONFIG = {
  /** standard delivery is complimentary at or above this merchandise total */
  freeShippingThreshold: 95,
};

interface CampaignBase {
  id: string;
  name: string;
  /** short promotional line */
  headline: string;
  description: string;
  /** label shown on product cards */
  badge: string;
  /** ISO dates — a campaign only applies inside its window */
  startsAt: string;
  endsAt?: string;
  /** show a live countdown to `endsAt` */
  countdown?: boolean;
  image: string;
  href: string;
  terms: string;
}

export interface SaleCampaign extends CampaignBase {
  kind: "sale";
  percent: number;
  slugs: string[];
}

export interface MultiBuyCampaign extends CampaignBase {
  kind: "multibuy";
  /** every `groupSize`-th eligible unit (the lowest priced in each group) is discounted */
  groupSize: number;
  percent: number;
  categories: CategorySlug[];
}

export interface BundleCampaign extends CampaignBase {
  kind: "bundle";
  percent: number;
  /** one unit from each group is required */
  groups: { category: CategorySlug; label: string }[];
}

export type Campaign = SaleCampaign | MultiBuyCampaign | BundleCampaign;

export const campaigns: Campaign[] = [
  {
    id: "saison-doree",
    kind: "sale",
    name: "La Saison Dorée",
    headline: "20% off selected radiance formulas",
    description:
      "Our winter edition: seven formulas for luminous, nourished skin through the darker months, each at 20% off for the season.",
    badge: "Saison Dorée",
    percent: 20,
    slugs: [
      "solaire-c15-serum",
      "elixir-dor-facial-oil",
      "brume-essence-mist",
      "eglantine-rosehip-oil",
      "architecte-peptide-serum",
      "argile-rose-clay-mask",
      "velours-daily-moisturizer",
    ],
    startsAt: "2026-11-01T00:00:00Z",
    endsAt: "2027-01-31T22:59:59Z",
    countdown: true,
    image: "/images/amber-pedestal.jpg",
    href: "/offers",
    terms: "Discount applied automatically to selected formulas while the campaign runs. Not combinable with Mix & Match on the same item.",
  },
  {
    id: "nuit-hiver",
    kind: "sale",
    name: "Nuit d’Hiver",
    headline: "15% off night care — limited time",
    description: "A short winter window on the formulas that work while you sleep.",
    badge: "Nuit d’Hiver",
    percent: 15,
    slugs: ["nuit-profonde-night-cream", "nocturne-retinal-serum", "sommeil-overnight-mask", "regard-nuit-eye-balm"],
    startsAt: "2026-11-10T00:00:00Z",
    endsAt: "2026-12-14T22:59:59Z",
    countdown: true,
    image: "/images/night-dropper.jpg",
    href: "/collections/night-rituals",
    terms: "Discount applied automatically to the four listed night formulas until the end date shown.",
  },
  {
    id: "mix-match",
    kind: "multibuy",
    name: "Mix & Match",
    headline: "Buy 2, get the 3rd at 50% off",
    description: "Mix any cleansers, toners, masks and exfoliators. The lowest-priced item in every three is half price.",
    badge: "Buy 2, 3rd 50% off",
    groupSize: 3,
    percent: 50,
    categories: ["cleansers", "essences", "masks", "exfoliators"],
    startsAt: "2026-01-01T00:00:00Z",
    image: "/images/scrub-jar.jpg",
    href: "/offers#mix-match",
    terms: "Applies automatically to full-price cleansers, toners & essences, masks and exfoliators. Items already on sale are excluded.",
  },
  {
    id: "routine-bundle",
    kind: "bundle",
    name: "Build your routine",
    headline: "10% off a cleanser, serum & moisturizer",
    description: "Choose one of each to complete your three-step routine and we take 10% off all three.",
    badge: "Routine −10%",
    percent: 10,
    groups: [
      { category: "cleansers", label: "cleanser" },
      { category: "serums", label: "serum" },
      { category: "moisturizers", label: "moisturizer" },
    ],
    startsAt: "2026-01-01T00:00:00Z",
    image: "/images/spa-flatlay.jpg",
    href: "/#routine",
    terms: "Applies once per order to the highest-priced cleanser, serum and moisturizer that are not already on sale or discounted by Mix & Match.",
  },
];

export type CouponKind = "percent" | "shipping";

export interface Coupon {
  code: string;
  label: string;
  kind: CouponKind;
  value: number;
  minSubtotal?: number;
  firstOrderOnly?: boolean;
}

export const coupons: Coupon[] = [
  { code: "WELCOME10", label: "10% off your first order", kind: "percent", value: 10, firstOrderOnly: true },
  { code: "RITUAL15", label: "15% off orders over $150", kind: "percent", value: 15, minSubtotal: 150 },
  { code: "GRASSE", label: "Complimentary delivery, any method", kind: "shipping", value: 0 },
];

/* ── Campaign helpers ──────────────────────────────────────── */

/**
 * `now` is null during server rendering and hydration. Campaigns are then
 * assumed to be within their window; the client re-checks with the real time.
 */
export function isLive(c: Campaign, now: number | null) {
  if (now === null) return true;
  if (now < Date.parse(c.startsAt)) return false;
  if (c.endsAt && now > Date.parse(c.endsAt)) return false;
  return true;
}

export function liveCampaigns(now: number | null) {
  return campaigns.filter((c) => isLive(c, now));
}

export function getCampaign(id: string) {
  return campaigns.find((c) => c.id === id);
}

export function saleFor(product: Product, now: number | null): SaleCampaign | undefined {
  return campaigns
    .filter((c): c is SaleCampaign => c.kind === "sale" && c.slugs.includes(product.slug) && isLive(c, now))
    .sort((a, b) => b.percent - a.percent)[0];
}

export function multiBuyFor(product: Product, now: number | null): MultiBuyCampaign | undefined {
  return campaigns.find(
    (c): c is MultiBuyCampaign => c.kind === "multibuy" && c.categories.includes(product.category) && isLive(c, now),
  );
}

export interface PriceInfo {
  price: number;
  /** original price, shown struck through */
  compareAt?: number;
  percentOff?: number;
  campaign?: SaleCampaign;
  kind: "regular" | "sale" | "set";
}

export function getPrice(product: Product, variant: Variant, now: number | null): PriceInfo {
  const sale = saleFor(product, now);
  if (sale) {
    const price = r2(variant.price * (1 - sale.percent / 100));
    return { price, compareAt: variant.price, percentOff: sale.percent, campaign: sale, kind: "sale" };
  }
  if (variant.compareAt && variant.compareAt > variant.price) {
    return {
      price: variant.price,
      compareAt: variant.compareAt,
      percentOff: Math.round((1 - variant.price / variant.compareAt) * 100),
      kind: "set",
    };
  }
  return { price: variant.price, kind: "regular" };
}

/** True when a product is discounted right now (sale or bundle value). */
export function isOnOffer(product: Product, now: number | null) {
  return product.variants.some((v) => getPrice(product, v, now).kind !== "regular");
}

/* ── Cart pricing pipeline ─────────────────────────────────── */

export interface CartInput {
  slug: string;
  variantId: string;
  qty: number;
  product: Product;
  variant: Variant;
}

export interface PricedLine extends CartInput {
  key: string;
  unit: number;
  compareAt?: number;
  campaign?: SaleCampaign;
  /** total at list price */
  listTotal: number;
  /** total after product-level sale pricing */
  lineTotal: number;
}

export interface AppliedPromo {
  id: string;
  label: string;
  detail: string;
  amount: number;
}

export interface CouponState {
  coupon: Coupon;
  valid: boolean;
  amount: number;
  freeShipping: boolean;
  message?: string;
}

export interface CartTotals {
  lines: PricedLine[];
  itemCount: number;
  listSubtotal: number;
  /** after product sale prices */
  subtotal: number;
  saleSavings: number;
  automatic: AppliedPromo[];
  coupon: CouponState | null;
  discountTotal: number;
  /** subtotal minus automatic promotions and coupon */
  merchandiseTotal: number;
  shipping: { method: ShippingMethod; cost: number; free: boolean; waived: number; note?: string };
  freeShipping: { threshold: number; remaining: number; progress: number; qualified: boolean };
  total: number;
  totalSavings: number;
  /** gentle suggestions to unlock a promotion */
  nudges: string[];
}

interface Unit {
  lineKey: string;
  price: number;
  product: Product;
  onSale: boolean;
  promo?: string;
}

export function priceCart(
  items: CartInput[],
  opts: { code: string | null; method?: ShippingMethodId; firstOrder: boolean; now: number | null },
): CartTotals {
  const { now } = opts;
  const lines: PricedLine[] = items.map((i) => {
    const info = getPrice(i.product, i.variant, now);
    return {
      ...i,
      key: `${i.slug}:${i.variantId}`,
      unit: info.price,
      compareAt: info.compareAt,
      campaign: info.campaign,
      listTotal: r2((info.kind === "set" ? info.price : i.variant.price) * i.qty),
      lineTotal: r2(info.price * i.qty),
    };
  });

  const itemCount = lines.reduce((s, l) => s + l.qty, 0);
  const listSubtotal = r2(lines.reduce((s, l) => s + l.listTotal, 0));
  const subtotal = r2(lines.reduce((s, l) => s + l.lineTotal, 0));
  const saleSavings = r2(listSubtotal - subtotal);

  // Expand to individual units so promotions never touch the same unit twice
  const units: Unit[] = lines.flatMap((l) =>
    Array.from({ length: l.qty }, () => ({ lineKey: l.key, price: l.unit, product: l.product, onSale: Boolean(l.campaign) })),
  );

  const automatic: AppliedPromo[] = [];
  const nudges: string[] = [];

  for (const c of liveCampaigns(now)) {
    if (c.kind === "multibuy") {
      const eligible = units
        .filter((u) => !u.onSale && !u.promo && c.categories.includes(u.product.category))
        .sort((a, b) => b.price - a.price);
      let amount = 0;
      let freeCount = 0;
      eligible.forEach((u, i) => {
        if ((i + 1) % c.groupSize === 0) {
          amount += u.price * (c.percent / 100);
          u.promo = c.id;
          freeCount++;
        }
      });
      if (amount > 0) {
        automatic.push({
          id: c.id,
          label: c.name,
          detail: `${freeCount} item${freeCount > 1 ? "s" : ""} at ${c.percent}% off`,
          amount: r2(amount),
        });
      }
      const remainder = eligible.length % c.groupSize;
      if (eligible.length > 0 && remainder === c.groupSize - 1) {
        nudges.push(`Add one more cleanser, toner, mask or exfoliator — it's ${c.percent}% off with Mix & Match.`);
      }
    }

    if (c.kind === "bundle") {
      const picks = c.groups.map((g) =>
        units.filter((u) => !u.promo && !u.onSale && u.product.category === g.category).sort((a, b) => b.price - a.price)[0],
      );
      if (picks.every(Boolean)) {
        const amount = picks.reduce((s, u) => s + u!.price * (c.percent / 100), 0);
        picks.forEach((u) => (u!.promo = c.id));
        automatic.push({ id: c.id, label: c.name, detail: `${c.percent}% off a cleanser, serum & moisturizer`, amount: r2(amount) });
      } else {
        const missing = c.groups.filter((_, i) => !picks[i]);
        if (missing.length === 1 && units.length > 0) {
          nudges.push(`Add a ${missing[0].label} to complete your routine and save ${c.percent}% on all three.`);
        }
      }
    }
  }

  const automaticTotal = r2(automatic.reduce((s, a) => s + a.amount, 0));
  const afterAutomatic = r2(subtotal - automaticTotal);

  // Coupon
  let coupon: CouponState | null = null;
  const rule = opts.code ? coupons.find((c) => c.code === opts.code) : undefined;
  if (rule) {
    const check = checkCoupon(rule, afterAutomatic, opts.firstOrder);
    coupon = {
      coupon: rule,
      valid: check.ok,
      message: check.ok ? undefined : check.message,
      freeShipping: check.ok && rule.kind === "shipping",
      amount: check.ok && rule.kind === "percent" ? r2(afterAutomatic * (rule.value / 100)) : 0,
    };
  }

  const discountTotal = r2(automaticTotal + (coupon?.amount ?? 0));
  const merchandiseTotal = r2(Math.max(0, subtotal - discountTotal));

  // Shipping
  const threshold = PROMO_CONFIG.freeShippingThreshold;
  const qualified = merchandiseTotal >= threshold;
  const method = getShippingMethod(opts.method ?? "standard");
  let cost = method.price;
  let note: string | undefined;
  if (coupon?.freeShipping) {
    cost = 0;
    note = `${coupon.coupon.code} applied`;
  } else if (method.id === "standard" && qualified) {
    cost = 0;
    note = `Complimentary over ${formatPrice(threshold)}`;
  }
  if (itemCount === 0) cost = 0;
  const waived = r2(method.price - cost);

  const total = r2(merchandiseTotal + cost);

  return {
    lines,
    itemCount,
    listSubtotal,
    subtotal,
    saleSavings,
    automatic,
    coupon,
    discountTotal,
    merchandiseTotal,
    shipping: { method, cost, free: cost === 0, waived: itemCount ? waived : 0, note },
    freeShipping: {
      threshold,
      remaining: r2(Math.max(0, threshold - merchandiseTotal)),
      progress: Math.min(1, merchandiseTotal / threshold),
      qualified,
    },
    total,
    totalSavings: r2(saleSavings + discountTotal + (itemCount ? waived : 0)),
    nudges,
  };
}

export type CouponResult = { ok: true; coupon: Coupon } | { ok: false; message: string };

function checkCoupon(rule: Coupon, base: number, firstOrder: boolean): { ok: true } | { ok: false; message: string } {
  if (rule.firstOrderOnly && !firstOrder) {
    return { ok: false, message: `${rule.code} is reserved for a first order — this browser has placed one before.` };
  }
  if (rule.minSubtotal && base < rule.minSubtotal) {
    return {
      ok: false,
      message: `${rule.code} applies from ${formatPrice(rule.minSubtotal)} — add ${formatPrice(rule.minSubtotal - base)} more.`,
    };
  }
  return { ok: true };
}

/** Validate a code typed by the customer against the current bag. */
export function validateCoupon(raw: string, base: number, firstOrder: boolean): CouponResult {
  const code = raw.trim().toUpperCase();
  if (!code) return { ok: false, message: "Please enter a code." };
  const rule = coupons.find((c) => c.code === code);
  if (!rule) return { ok: false, message: "This code isn't recognised. Please check and try again." };
  const check = checkCoupon(rule, base, firstOrder);
  return check.ok ? { ok: true, coupon: rule } : check;
}

const fmtDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });

/** Campaign end date in the brand's timezone, e.g. "31 January 2027". */
export function endDateLabel(iso: string) {
  return fmtDate.format(new Date(iso));
}
