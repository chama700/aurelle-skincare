/* ──────────────────────────────────────────────────────────────
   Shipping + money formatting.
   Promotions and the cart pricing pipeline live in ./promotions.ts
   ────────────────────────────────────────────────────────────── */

export type ShippingMethodId = "standard" | "express" | "courier";

export interface ShippingMethod {
  id: ShippingMethodId;
  label: string;
  eta: string;
  price: number;
  /** business days, used to estimate a delivery window */
  days: [number, number];
}

export const shippingMethods: ShippingMethod[] = [
  { id: "standard", label: "Standard", eta: "3–5 business days", price: 9, days: [3, 5] },
  { id: "express", label: "Express", eta: "1–2 business days", price: 22, days: [1, 2] },
  { id: "courier", label: "Same-day courier", eta: "Select cities, order before 1pm", price: 35, days: [0, 0] },
];

export function getShippingMethod(id: ShippingMethodId) {
  return shippingMethods.find((m) => m.id === id) ?? shippingMethods[0];
}

/** Round to cents — every money calculation passes through here. */
export function r2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

const whole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });

export function formatPrice(n: number) {
  const rounded = r2(n);
  return Number.isInteger(rounded) ? whole.format(rounded) : cents.format(rounded);
}
