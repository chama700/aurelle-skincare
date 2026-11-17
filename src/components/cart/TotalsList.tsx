"use client";

import { AnimatePresence, motion } from "motion/react";
import { formatPrice } from "@/lib/commerce";
import type { CartTotals } from "@/lib/promotions";
import { TagIcon } from "../ui/Icons";
import { EASE } from "../ui/Motion";

/**
 * The single breakdown used by the mini cart, cart page and checkout so every
 * surface shows identical numbers from the same pricing engine.
 */
export function TotalsList({
  totals,
  shippingMode = "estimate",
  className = "",
  totalLabel,
}: {
  totals: CartTotals;
  /** estimate: standard-delivery estimate · final: selected method at checkout */
  shippingMode?: "estimate" | "final";
  className?: string;
  totalLabel?: string;
}) {
  const { shipping, coupon } = totals;
  const shippingText = shipping.free
    ? shipping.waived > 0
      ? "Complimentary"
      : "Free"
    : formatPrice(shipping.cost);

  return (
    <dl className={`space-y-2.5 text-sm ${className}`}>
      <Row label={totals.saleSavings > 0 ? "Subtotal (at list price)" : "Subtotal"} value={formatPrice(totals.listSubtotal)} />
      <AnimatePresence initial={false}>
        {totals.saleSavings > 0 && (
          <Animated key="sale">
            <Row label="Offer savings" value={`−${formatPrice(totals.saleSavings)}`} tone="success" />
          </Animated>
        )}
        {totals.automatic.map((p) => (
          <Animated key={p.id}>
            <Row label={p.label} hint={p.detail} value={`−${formatPrice(p.amount)}`} tone="success" />
          </Animated>
        ))}
        {coupon?.valid && coupon.amount > 0 && (
          <Animated key="coupon">
            <Row
              label={
                <span className="inline-flex items-center gap-1.5">
                  <TagIcon size={13} /> {coupon.coupon.code}
                </span>
              }
              hint={coupon.coupon.label}
              value={`−${formatPrice(coupon.amount)}`}
              tone="success"
            />
          </Animated>
        )}
      </AnimatePresence>
      <Row
        label={shippingMode === "estimate" ? "Shipping (standard, est.)" : `Shipping · ${shipping.method.label}`}
        hint={shipping.note}
        value={
          shipping.waived > 0 ? (
            <span className="inline-flex items-baseline gap-2">
              <s className="text-taupe">{formatPrice(shipping.method.price)}</s> {shippingText}
            </span>
          ) : (
            shippingText
          )
        }
      />
      <div className="flex items-baseline justify-between border-t border-line pt-4">
        <dt className="font-serif text-2xl">{totalLabel ?? (shippingMode === "estimate" ? "Estimated total" : "Total")}</dt>
        <dd className="price font-serif text-2xl">{formatPrice(totals.total)}</dd>
      </div>
      {totals.totalSavings > 0 && (
        <p className="price text-right text-xs text-success">You save {formatPrice(totals.totalSavings)} on this order</p>
      )}
    </dl>
  );
}

function Animated({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="overflow-hidden"
    >
      {children}
    </motion.div>
  );
}

function Row({
  label,
  value,
  hint,
  tone,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: string;
  tone?: "success";
}) {
  return (
    <div className={`flex items-start justify-between gap-4 ${tone === "success" ? "text-success" : ""}`}>
      <dt className={tone ? "" : "text-taupe"}>
        {label}
        {hint && <span className={`block text-xs ${tone ? "text-success/75" : "text-taupe/80"}`}>{hint}</span>}
      </dt>
      <dd className="price shrink-0 text-right">{value}</dd>
    </div>
  );
}

/** Promotion nudges ("add one more…") shown under cart totals. */
export function Nudges({ totals, className = "" }: { totals: CartTotals; className?: string }) {
  if (!totals.nudges.length) return null;
  return (
    <ul className={`space-y-1.5 ${className}`}>
      {totals.nudges.map((n) => (
        <li key={n} className="flex gap-2 text-xs leading-relaxed text-olive">
          <span aria-hidden className="mt-[0.45em] h-1 w-1 shrink-0 rounded-full bg-olive" />
          {n}
        </li>
      ))}
    </ul>
  );
}
