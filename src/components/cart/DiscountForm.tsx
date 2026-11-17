"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useStore } from "@/lib/store";
import type { CartTotals } from "@/lib/promotions";
import { CloseIcon, TagIcon } from "../ui/Icons";

export function DiscountForm({ compact = false, totals: override }: { compact?: boolean; totals?: CartTotals }) {
  const store = useStore();
  const { applyCoupon, removeCoupon } = store;
  const totals = override ?? store.totals;
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(!compact);
  const applied = totals.coupon;

  if (applied) {
    return (
      <div
        className={`flex items-center justify-between gap-3 border border-dashed px-4 py-3 text-sm ${
          applied.valid ? "border-olive/60 bg-olive/[0.04]" : "border-error/50"
        }`}
      >
        <div className="flex min-w-0 items-start gap-3">
          <TagIcon size={16} className={`mt-0.5 shrink-0 ${applied.valid ? "text-olive" : "text-error"}`} />
          <div className="min-w-0">
            <p className="eyebrow">{applied.coupon.code}</p>
            <p className="mt-0.5 text-taupe">{applied.coupon.label}</p>
            {!applied.valid && applied.message && (
              <p role="alert" className="mt-1 text-xs text-error">
                {applied.message}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => removeCoupon()}
          className="flex h-9 w-9 shrink-0 items-center justify-center hover:bg-sand"
          aria-label={`Remove code ${applied.coupon.code}`}
        >
          <CloseIcon size={16} />
        </button>
      </div>
    );
  }

  return (
    <div>
      {compact && (
        <button type="button" className="eyebrow link-underline-static pb-1" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? "Hide promo code" : "Add a promo code"}
        </button>
      )}
      <AnimatePresence initial={false}>
        {open && (
          <motion.form
            initial={compact ? { height: 0, opacity: 0 } : false}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="overflow-hidden"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (!code.trim()) {
                setError("Enter a promo code.");
                return;
              }
              const r = applyCoupon(code);
              if (r.ok) {
                setError(null);
                setCode("");
              } else setError(r.message);
            }}
          >
            <div className={`flex items-end gap-3 ${compact ? "pt-3" : ""}`}>
              <label className="relative flex-1">
                <span className="sr-only">Promo code</span>
                <input
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    setError(null);
                  }}
                  placeholder="Promo code"
                  className="field !pt-2 uppercase placeholder:normal-case placeholder:text-taupe/70"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "discount-error" : "discount-hint"}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                />
              </label>
              <button type="submit" className="eyebrow h-10 border border-ink px-5 transition-colors hover:bg-ink hover:text-ivory">
                Apply
              </button>
            </div>
            {error ? (
              <p id="discount-error" role="alert" className="mt-2 text-xs text-error">
                {error}
              </p>
            ) : (
              <p id="discount-hint" className="mt-2 text-xs text-taupe">
                Demo codes: WELCOME10 (first order), RITUAL15 (over $150), GRASSE (free shipping)
              </p>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
