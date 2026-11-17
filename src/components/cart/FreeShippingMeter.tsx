"use client";

import { motion } from "motion/react";
import { formatPrice } from "@/lib/commerce";
import type { CartTotals } from "@/lib/promotions";
import { EASE } from "../ui/Motion";

export function FreeShippingMeter({ totals }: { totals: CartTotals }) {
  const { remaining, progress, qualified, threshold } = totals.freeShipping;
  const viaCoupon = totals.coupon?.freeShipping;
  return (
    <div>
      <p className="text-sm" aria-live="polite">
        {viaCoupon ? (
          <>Complimentary shipping unlocked with {totals.coupon!.coupon.code}</>
        ) : qualified ? (
          <>Your order ships complimentary — with two deluxe samples</>
        ) : (
          <>
            You are <span className="price font-medium">{formatPrice(remaining)}</span> away from complimentary standard shipping
          </>
        )}
      </p>
      <div
        className="mt-3 h-[3px] w-full bg-line"
        role="progressbar"
        aria-label={`Progress towards free shipping at ${formatPrice(threshold)}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round((viaCoupon ? 1 : progress) * 100)}
      >
        <motion.div
          className={`h-full origin-left ${qualified || viaCoupon ? "bg-olive" : "bg-ink"}`}
          initial={false}
          animate={{ scaleX: viaCoupon ? 1 : progress }}
          transition={{ duration: 0.9, ease: EASE }}
        />
      </div>
    </div>
  );
}
