"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState, type ReactNode } from "react";
import { saveOrder, useStore, type OrderRecord } from "@/lib/store";
import { formatPrice, shippingMethods, type ShippingMethodId } from "@/lib/commerce";
import { priceCart } from "@/lib/promotions";
import { useNow } from "@/lib/hooks";
import { ProductVisual } from "../product/ProductVisual";
import { DiscountForm } from "../cart/DiscountForm";
import { FreeShippingMeter } from "../cart/FreeShippingMeter";
import { Nudges, TotalsList } from "../cart/TotalsList";
import { CardIcon, ChevronDown, LockIcon } from "../ui/Icons";
import { EASE } from "../ui/Motion";
import { ButtonLink } from "../ui/Button";

const COUNTRIES = ["France", "United States", "United Kingdom", "Germany", "Italy", "Spain", "Switzerland", "Canada", "Australia", "United Arab Emirates", "Singapore"];
type PaymentId = "card" | "paypal" | "applepay";
const PAYMENTS: { id: PaymentId; label: string; note: string }[] = [
  { id: "card", label: "Credit or debit card", note: "Visa, Mastercard, Amex" },
  { id: "paypal", label: "PayPal", note: "Demo — you would be redirected to PayPal" },
  { id: "applepay", label: "Apple Pay", note: "Demo — you would confirm on your device" },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Form = {
  email: string;
  news: boolean;
  firstName: string;
  lastName: string;
  address: string;
  apartment: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
  method: ShippingMethodId;
  payment: PaymentId;
  terms: boolean;
  gift: boolean;
  giftNote: string;
  cardName: string;
  cardNumber: string;
  expiry: string;
  cvc: string;
};

const EMPTY: Form = {
  email: "",
  news: false,
  firstName: "",
  lastName: "",
  address: "",
  apartment: "",
  city: "",
  postalCode: "",
  country: "France",
  phone: "",
  method: "standard",
  payment: "card",
  terms: false,
  gift: false,
  giftNote: "",
  cardName: "",
  cardNumber: "",
  expiry: "",
  cvc: "",
};

const DEMO: Partial<Form> = {
  email: "camille.laurent@example.com",
  firstName: "Camille",
  lastName: "Laurent",
  address: "27 Rue de Grenelle",
  apartment: "Apt 4B",
  city: "Paris",
  postalCode: "75007",
  country: "France",
  phone: "+33 6 12 34 56 78",
  cardName: "Camille Laurent",
  cardNumber: "4242 4242 4242 4242",
  expiry: "12/29",
  cvc: "123",
  terms: true,
};

function luhn(num: string) {
  const digits = num.replace(/\D/g, "");
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return digits.length >= 13 && sum % 10 === 0;
}

function validate(f: Form) {
  const e: Partial<Record<keyof Form, string>> = {};
  if (!EMAIL_RE.test(f.email.trim())) e.email = "Enter a valid email address.";
  if (!f.firstName.trim()) e.firstName = "Enter your first name.";
  if (!f.lastName.trim()) e.lastName = "Enter your last name.";
  if (f.address.trim().length < 4) e.address = "Enter your street address.";
  if (!f.city.trim()) e.city = "Enter your city.";
  if (f.postalCode.trim().length < 3) e.postalCode = "Enter a valid postal code.";
  if (f.phone && f.phone.replace(/\D/g, "").length < 7) e.phone = "Enter a valid phone number.";
  if (!f.terms) e.terms = "Please accept the demo terms to continue.";
  if (f.payment !== "card") return e;
  if (!f.cardName.trim()) e.cardName = "Enter the name on the card.";
  if (!luhn(f.cardNumber)) e.cardNumber = "Enter a valid card number (try 4242 4242 4242 4242).";
  const m = f.expiry.match(/^(\d{2})\/(\d{2})$/);
  if (!m) e.expiry = "Use MM/YY.";
  else {
    const month = Number(m[1]);
    const year = 2000 + Number(m[2]);
    const now = new Date();
    const expired = year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1);
    if (month < 1 || month > 12) e.expiry = "Enter a valid month.";
    else if (expired) e.expiry = "This card has expired.";
  }
  if (!/^\d{3,4}$/.test(f.cvc)) e.cvc = "3 or 4 digits.";
  return e;
}

export function CheckoutView() {
  const router = useRouter();
  const { lines, couponCode, firstOrder, hydrated, clearCart } = useStore();
  const now = useNow();
  const [f, setF] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [placing, setPlacing] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);

  // Price the bag through the same engine as the cart, once per delivery method
  const priced = useMemo(() => {
    const out = {} as Record<ShippingMethodId, ReturnType<typeof priceCart>>;
    for (const m of shippingMethods) out[m.id] = priceCart(lines, { code: couponCode, firstOrder, now, method: m.id });
    return out;
  }, [lines, couponCode, firstOrder, now]);
  const totals = priced[f.method];
  const total = totals.total;

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setF((prev) => ({ ...prev, [k]: v }));
    if (errors[k]) setErrors((prev) => ({ ...prev, [k]: undefined }));
  };

  if (!hydrated) return <div className="container-luxe min-h-[60vh]" aria-busy="true" />;

  if (!lines.length && !placing) {
    return (
      <section className="container-luxe pb-28">
        <div className="border-t border-line pt-14">
          <p className="font-serif text-4xl">Your bag is empty.</p>
          <p className="mt-4 text-umber">Add a formula or two before checking out.</p>
          <ButtonLink href="/shop" arrow className="mt-10">
            Shop the collection
          </ButtonLink>
        </div>
      </section>
    );
  }

  const place = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(f);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      const el = document.getElementById(`co-${first}`);
      el?.focus();
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setPlacing(true);
    const method = totals.shipping.method;
    const digits = f.cardNumber.replace(/\D/g, "");
    const payment =
      f.payment === "card"
        ? { method: "Card", detail: `${digits.startsWith("4") ? "Visa" : digits.startsWith("5") ? "Mastercard" : digits.startsWith("3") ? "Amex" : "Card"} ending ${digits.slice(-4)}` }
        : f.payment === "paypal"
          ? { method: "PayPal", detail: f.email.trim() }
          : { method: "Apple Pay", detail: "Device wallet" };
    const order: OrderRecord = {
      id: `AUR-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      email: f.email.trim(),
      shipping: {
        firstName: f.firstName.trim(),
        lastName: f.lastName.trim(),
        address: f.address.trim(),
        apartment: f.apartment.trim() || undefined,
        city: f.city.trim(),
        postalCode: f.postalCode.trim(),
        country: f.country,
        phone: f.phone.trim() || undefined,
      },
      method: { id: method.id, label: method.label, eta: method.eta, price: totals.shipping.cost, days: method.days },
      payment,
      lines: totals.lines.map((l) => ({
        slug: l.slug,
        name: l.product.name,
        variant: l.variant.label,
        sku: l.variant.sku,
        qty: l.qty,
        unit: l.unit,
        compareAt: l.compareAt,
        total: l.lineTotal,
      })),
      listSubtotal: totals.listSubtotal,
      subtotal: totals.subtotal,
      saleSavings: totals.saleSavings,
      promotions: totals.automatic.map((a) => ({ label: `${a.label} — ${a.detail}`, amount: a.amount })),
      coupon:
        totals.coupon?.valid
          ? { code: totals.coupon.coupon.code, amount: totals.coupon.amount, freeShipping: totals.coupon.freeShipping }
          : null,
      shippingCost: totals.shipping.cost,
      total: totals.total,
      totalSavings: totals.totalSavings,
      giftNote: f.gift && f.giftNote.trim() ? f.giftNote.trim() : undefined,
    };
    window.setTimeout(() => {
      saveOrder(order);
      router.push(`/checkout/confirmation?order=${order.id}`);
      clearCart();
    }, 1600);
  };

  const input = (k: keyof Form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, className = "") => (
    <label className={`block ${className}`}>
      <span className="eyebrow text-taupe">{label}</span>
      <input
        id={`co-${k}`}
        value={f[k] as string}
        onChange={(e) => set(k, e.target.value as never)}
        aria-invalid={Boolean(errors[k])}
        aria-describedby={errors[k] ? `co-${k}-err` : undefined}
        className="field"
        {...props}
      />
      {errors[k] && (
        <span id={`co-${k}-err`} className="mt-1.5 block text-xs text-error">
          {errors[k]}
        </span>
      )}
    </label>
  );

  const summary = (
    <div>
      <ul className="space-y-5">
        {lines.map((l) => (
          <li key={l.key} className="flex items-center gap-4">
            <span className="relative h-20 w-16 shrink-0" style={{ background: l.product.visual.tone }}>
              <ProductVisual spec={l.product.visual} className="absolute inset-0 h-full w-full" />
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[0.65rem] text-ivory">
                {l.qty}
              </span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-serif text-lg leading-tight">{l.product.name}</span>
              <span className="block text-xs text-taupe">{l.variant.label}</span>
            </span>
            <span className="price text-right text-sm">
              {formatPrice(l.lineTotal)}
              {l.compareAt && <s className="block text-xs text-taupe">{formatPrice(l.listTotal)}</s>}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-8 border-t border-line pt-6">
        <FreeShippingMeter totals={totals} />
      </div>
      <div className="mt-6">
        <DiscountForm totals={totals} />
      </div>
      <TotalsList totals={totals} shippingMode="final" className="mt-6 border-t border-line pt-6" />
      <Nudges totals={totals} className="mt-4" />
      <p className="mt-3 text-xs text-taupe">USD · Duties & taxes included</p>
    </div>
  );

  return (
    <section className="container-luxe pb-28 sm:pb-40">
      {/* Mobile summary toggle */}
      <div className="mb-8 border-y border-line lg:hidden">
        <button
          type="button"
          className="flex w-full items-center justify-between py-4"
          aria-expanded={summaryOpen}
          onClick={() => setSummaryOpen((v) => !v)}
        >
          <span className="eyebrow flex items-center gap-2">
            {summaryOpen ? "Hide" : "Show"} order summary <ChevronDown size={14} className={`transition-transform ${summaryOpen ? "rotate-180" : ""}`} />
          </span>
          <span className="font-serif text-2xl tabular-nums">{formatPrice(total)}</span>
        </button>
        <AnimatePresence initial={false}>
          {summaryOpen && (
            <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.5, ease: EASE }} className="overflow-hidden">
              <div className="pb-6">{summary}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid gap-14 lg:grid-cols-12">
        <form onSubmit={place} noValidate className="lg:col-span-7" aria-label="Checkout">
          <div className="mb-10 flex flex-col gap-4 border border-champagne/60 bg-porcelain p-5 text-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="text-umber">
              <span className="font-medium text-ink">Demo checkout.</span> No payment is processed and no order is shipped.
            </p>
            <button
              type="button"
              onClick={() => {
                setF((prev) => ({ ...prev, ...DEMO }));
                setErrors({});
              }}
              className="eyebrow shrink-0 border border-ink px-4 py-2.5 transition-colors hover:bg-ink hover:text-ivory"
            >
              Fill demo details
            </button>
          </div>

          <Step n="01" title="Contact">
            {input("email", "Email", { type: "email", autoComplete: "email", inputMode: "email" })}
            <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm text-umber">
              <input type="checkbox" checked={f.news} onChange={(e) => set("news", e.target.checked)} className="h-4 w-4 accent-ink" />
              Email me about new formulas and private events
            </label>
          </Step>

          <Step n="02" title="Delivery address">
            <div className="grid gap-x-6 gap-y-7 sm:grid-cols-2">
              {input("firstName", "First name", { autoComplete: "given-name" })}
              {input("lastName", "Last name", { autoComplete: "family-name" })}
              {input("address", "Street address", { autoComplete: "address-line1" }, "sm:col-span-2")}
              {input("apartment", "Apartment, suite (optional)", { autoComplete: "address-line2" }, "sm:col-span-2")}
              {input("city", "City", { autoComplete: "address-level2" })}
              {input("postalCode", "Postal code", { autoComplete: "postal-code" })}
              <label className="relative block">
                <span className="eyebrow text-taupe">Country</span>
                <select
                  id="co-country"
                  value={f.country}
                  onChange={(e) => set("country", e.target.value)}
                  autoComplete="country-name"
                  className="field cursor-pointer appearance-none pr-6"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="pointer-events-none absolute bottom-3.5 right-0" />
              </label>
              {input("phone", "Phone (optional)", { type: "tel", autoComplete: "tel" })}
            </div>
          </Step>

          <Step n="03" title="Delivery method">
            <fieldset>
              <legend className="sr-only">Choose a delivery method</legend>
              <div className="space-y-3">
                {shippingMethods.map((m) => {
                  const cost = priced[m.id].shipping.cost;
                  const active = f.method === m.id;
                  return (
                    <label
                      key={m.id}
                      className={`flex cursor-pointer items-center gap-4 border px-5 py-4 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-1 ${
                        active ? "border-ink bg-porcelain" : "border-line-strong hover:border-ink"
                      }`}
                    >
                      <input type="radio" name="method" checked={active} onChange={() => set("method", m.id)} className="sr-only" />
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-ink">
                        <span className={`h-2 w-2 rounded-full bg-ink transition-transform ${active ? "scale-100" : "scale-0"}`} />
                      </span>
                      <span className="flex-1">
                        <span className="block text-[0.95rem]">{m.label}</span>
                        <span className="block text-xs text-taupe">{m.eta}</span>
                      </span>
                      <span className="price text-right text-sm">
                        {cost === 0 ? "Complimentary" : formatPrice(cost)}
                        {cost === 0 && m.price > 0 && <s className="block text-xs text-taupe">{formatPrice(m.price)}</s>}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <label className="mt-6 flex cursor-pointer items-center gap-3 text-sm text-umber">
              <input type="checkbox" checked={f.gift} onChange={(e) => set("gift", e.target.checked)} className="h-4 w-4 accent-ink" />
              This is a gift — add a handwritten note (prices are never included)
            </label>
            <AnimatePresence initial={false}>
              {f.gift && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <label className="mt-4 block">
                    <span className="eyebrow text-taupe">Gift note ({200 - f.giftNote.length} characters left)</span>
                    <textarea
                      rows={3}
                      maxLength={200}
                      value={f.giftNote}
                      onChange={(e) => set("giftNote", e.target.value)}
                      className="field resize-none"
                    />
                  </label>
                </motion.div>
              )}
            </AnimatePresence>
          </Step>

          <Step n="04" title="Payment">
            <p className="-mt-2 mb-6 flex items-start gap-2 text-sm text-taupe">
              <LockIcon size={14} className="mt-0.5 shrink-0" /> Demonstration checkout — no payment is processed and details never leave your browser.
            </p>
            <fieldset>
              <legend className="sr-only">Payment method</legend>
              <div className="divide-y divide-line border border-line-strong">
                {PAYMENTS.map((p) => {
                  const active = f.payment === p.id;
                  return (
                    <div key={p.id} className={active ? "bg-porcelain" : ""}>
                      <label className="flex cursor-pointer items-center gap-4 px-5 py-4 has-[:focus-visible]:outline has-[:focus-visible]:outline-1">
                        <input
                          type="radio"
                          name="payment"
                          checked={active}
                          onChange={() => {
                            set("payment", p.id);
                            setErrors((prev) => ({ ...prev, cardName: undefined, cardNumber: undefined, expiry: undefined, cvc: undefined }));
                          }}
                          className="sr-only"
                        />
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-ink">
                          <span className={`h-2 w-2 rounded-full bg-ink transition-transform ${active ? "scale-100" : "scale-0"}`} />
                        </span>
                        <span className="flex-1">
                          <span className="block text-[0.95rem]">{p.label}</span>
                          <span className="block text-xs text-taupe">{p.note}</span>
                        </span>
                        <PaymentMark id={p.id} />
                      </label>
                      <AnimatePresence initial={false}>
                        {active && p.id === "card" && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.45, ease: EASE }}
                            className="overflow-hidden"
                          >
                            <div className="px-5 pb-6 pt-2">
                              <p className="mb-5 text-xs text-taupe">Test card: 4242 4242 4242 4242 · any future date · any CVC</p>
                          <div className="grid gap-x-6 gap-y-7 sm:grid-cols-2">
                            {input("cardName", "Name on card", { autoComplete: "cc-name" }, "sm:col-span-2")}
                            <label className="block sm:col-span-2">
                              <span className="eyebrow text-taupe">Card number</span>
                              <input
                                id="co-cardNumber"
                                inputMode="numeric"
                                autoComplete="cc-number"
                                value={f.cardNumber}
                                onChange={(e) => {
                                  const v = e.target.value.replace(/\D/g, "").slice(0, 19);
                                  set("cardNumber", v.replace(/(.{4})/g, "$1 ").trim());
                                }}
                                aria-invalid={Boolean(errors.cardNumber)}
                                aria-describedby={errors.cardNumber ? "co-cardNumber-err" : undefined}
                                placeholder="1234 5678 9012 3456"
                                className="field tabular-nums placeholder:text-mist"
                              />
                              {errors.cardNumber && (
                                <span id="co-cardNumber-err" className="mt-1.5 block text-xs text-error">
                                  {errors.cardNumber}
                                </span>
                              )}
                            </label>
                            <label className="block">
                              <span className="eyebrow text-taupe">Expiry</span>
                              <input
                                id="co-expiry"
                                inputMode="numeric"
                                autoComplete="cc-exp"
                                value={f.expiry}
                                placeholder="MM/YY"
                                onChange={(e) => {
                                  const d = e.target.value.replace(/\D/g, "").slice(0, 4);
                                  set("expiry", d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
                                }}
                                aria-invalid={Boolean(errors.expiry)}
                                aria-describedby={errors.expiry ? "co-expiry-err" : undefined}
                                className="field tabular-nums placeholder:text-mist"
                              />
                              {errors.expiry && (
                                <span id="co-expiry-err" className="mt-1.5 block text-xs text-error">
                                  {errors.expiry}
                                </span>
                              )}
                            </label>
                            <label className="block">
                              <span className="eyebrow text-taupe">Security code</span>
                              <input
                                id="co-cvc"
                                inputMode="numeric"
                                autoComplete="cc-csc"
                                value={f.cvc}
                                placeholder="CVC"
                                onChange={(e) => set("cvc", e.target.value.replace(/\D/g, "").slice(0, 4))}
                                aria-invalid={Boolean(errors.cvc)}
                                aria-describedby={errors.cvc ? "co-cvc-err" : undefined}
                                className="field tabular-nums placeholder:text-mist"
                              />
                              {errors.cvc && (
                                <span id="co-cvc-err" className="mt-1.5 block text-xs text-error">
                                  {errors.cvc}
                                </span>
                              )}
                            </label>
                          </div>
                            </div>
                          </motion.div>
                        )}
                        {active && p.id !== "card" && (
                          <motion.p
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden px-5 pb-5 text-sm text-umber"
                          >
                            In a live store you would complete payment with {p.label} after placing the order. Here, the order is simply confirmed.
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </fieldset>
            <label className="mt-6 flex cursor-pointer items-start gap-3 text-sm text-umber">
              <input
                id="co-terms"
                type="checkbox"
                checked={f.terms}
                onChange={(e) => set("terms", e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-ink"
                aria-invalid={Boolean(errors.terms)}
                aria-describedby={errors.terms ? "co-terms-err" : undefined}
              />
              <span>
                I understand this is a demonstration store and accept the{" "}
                <Link href="/privacy" className="link-underline-static">
                  privacy policy
                </Link>
                .
              </span>
            </label>
            {errors.terms && (
              <span id="co-terms-err" className="mt-1.5 block text-xs text-error">
                {errors.terms}
              </span>
            )}
          </Step>

          {Object.keys(errors).some((k) => errors[k as keyof Form]) && (
            <p role="alert" className="mb-6 text-sm text-error">
              Please review the highlighted fields.
            </p>
          )}

          <button
            type="submit"
            disabled={placing}
            className="group relative flex h-15 w-full items-center justify-center gap-3 overflow-hidden bg-ink text-ivory transition-colors hover:bg-umber disabled:cursor-wait"
          >
            <AnimatePresence mode="wait" initial={false}>
              {placing ? (
                <motion.span key="p" className="eyebrow flex items-center gap-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <motion.span
                    className="block h-4 w-4 rounded-full border border-ivory/30 border-t-ivory"
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }}
                  />
                  Confirming your order…
                </motion.span>
              ) : (
                <motion.span key="i" className="eyebrow flex items-center gap-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <LockIcon size={15} /> Place demo order · {formatPrice(total)}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <p className="mt-4 text-center text-xs text-taupe">No payment is taken — this confirms a demonstration order saved in your browser.</p>
        </form>

        <aside className="hidden lg:col-span-4 lg:col-start-9 lg:block" aria-label="Order summary">
          <div className="sticky top-32 bg-porcelain p-8">
            <h2 className="mb-8 font-serif text-3xl">Order summary</h2>
            {summary}
          </div>
        </aside>
      </div>
    </section>
  );
}

function Step({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <fieldset className="mb-14 border-t border-line pt-8">
      <legend className="sr-only">{title}</legend>
      <div aria-hidden className="mb-8 flex items-baseline gap-4">
        <span className="font-serif text-2xl text-champagne-deep">{n}</span>
        <span className="font-serif text-3xl">{title}</span>
      </div>
      {children}
    </fieldset>
  );
}

function PaymentMark({ id }: { id: PaymentId }) {
  if (id === "card") return <CardIcon size={22} className="text-taupe" />;
  if (id === "paypal")
    return (
      <span aria-hidden className="font-sans text-sm font-semibold tracking-tight text-[#253b80]">
        Pay<span className="text-[#179bd7]">Pal</span>
      </span>
    );
  return (
    <span aria-hidden className="flex items-center gap-0.5 text-sm font-medium">
      <svg viewBox="0 0 14 17" className="h-3.5 w-3.5" fill="currentColor">
        <path d="M11.6 9c0-2 1.7-3 1.8-3-1-1.4-2.5-1.6-3-1.6-1.3-.1-2.5.8-3.1.8-.7 0-1.7-.8-2.7-.7C3.2 4.5 2 5.3 1.3 6.5c-1.5 2.5-.4 6.3 1 8.4.7 1 1.5 2.1 2.6 2 1-.1 1.4-.7 2.7-.7s1.6.7 2.7.6c1.1 0 1.8-1 2.5-2 .8-1.1 1.1-2.2 1.1-2.3 0 0-2.3-.9-2.3-3.5zM9.5 3c.6-.7 1-1.6.8-2.6-.8 0-1.8.5-2.4 1.2-.5.6-1 1.6-.8 2.5.9.1 1.8-.4 2.4-1.1z" />
      </svg>
      Pay
    </span>
  );
}
