"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Concern, Product, SkinType } from "@/lib/types";
import { concernLabels, defaultVariant, isInStock, products, skinTypeLabels } from "@/lib/products";
import { ritualSteps } from "@/lib/taxonomy";
import { formatPrice } from "@/lib/commerce";
import { priceCart } from "@/lib/promotions";
import { useNow } from "@/lib/hooks";
import { useStore } from "@/lib/store";
import { ProductVisual } from "../product/ProductVisual";
import { PriceTag } from "../product/PriceTag";
import { EASE, Reveal, SplitText } from "../ui/Motion";
import { MoonIcon, SunIcon } from "../ui/Icons";

type Moment = "morning" | "evening";

const STEPS: Record<Moment, number[]> = {
  morning: [1, 2, 3, 4, 5],
  evening: [1, 2, 3, 4],
};

/** Ranked candidates for one ritual step, given the client's answers. */
function candidates(step: number, skin: SkinType, concern: Concern, moment: Moment): Product[] {
  return products
    .filter(
      (p) =>
        p.ritualStep === step &&
        p.category !== "sets" &&
        p.category !== "eye-care" &&
        isInStock(p) &&
        (p.usage === "both" || p.usage === moment),
    )
    .map((p) => ({
      p,
      score:
        (p.skinTypes.includes(skin) ? 10 : -20) +
        (p.concerns.includes(concern) ? 8 : 0) +
        (p.usage === moment ? 2 : 0) +
        p.rating +
        p.sales / 4000,
    }))
    .sort((a, b) => b.score - a.score)
    .filter((x) => x.score > 0)
    .map((x) => x.p);
}

export function RoutineBuilder() {
  const { addManyToCart } = useStore();
  const now = useNow();
  const [skin, setSkin] = useState<SkinType>("combination");
  const [concern, setConcern] = useState<Concern>("dehydration");
  const [moment, setMoment] = useState<Moment>("morning");
  // per-step index into the candidate list ("swap")
  const [picks, setPicks] = useState<Record<string, number>>({});

  const key = `${skin}|${concern}|${moment}`;
  const steps = STEPS[moment]
    .map((step) => {
      const list = candidates(step, skin, concern, moment);
      if (!list.length) return null;
      const i = (picks[`${key}|${step}`] ?? 0) % list.length;
      return { step, product: list[i], alternatives: list.length };
    })
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const totals = priceCart(
    steps.map((s) => ({ slug: s.product.slug, variantId: defaultVariant(s.product).id, qty: 1, product: s.product, variant: defaultVariant(s.product) })),
    { code: null, firstOrder: false, now },
  );
  const automatic = totals.automatic.reduce((sum, a) => sum + a.amount, 0);

  const chip = (on: boolean) =>
    `h-10 border px-4 text-[0.85rem] transition-colors duration-300 ${on ? "border-ink bg-ink text-ivory" : "border-line-strong hover:border-ink"}`;

  return (
    <section id="routine" className="scroll-mt-28 bg-sand py-28 sm:py-40" aria-labelledby="routine-builder-title">
      <div className="container-luxe">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow text-taupe">Routine builder</p>
            </Reveal>
            <SplitText id="routine-builder-title" as="h2" text={"Your ritual,\n_composed for you_"} className="display mt-5 text-[clamp(2.6rem,5.4vw,5.2rem)]" />
          </div>
          <Reveal delay={0.1} className="lg:col-span-4 lg:col-start-9">
            <p className="leading-relaxed text-umber">
              Three questions, one considered routine. Each step is matched to your skin type and main concern from our in-stock formulas — swap any step you
              like.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-10 border-t border-line-strong pt-10 lg:grid-cols-12">
          {/* Questions */}
          <div className="space-y-9 lg:col-span-4">
            <fieldset>
              <legend className="eyebrow mb-4 text-taupe">1 · Your skin type</legend>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(skinTypeLabels) as SkinType[]).map((s) => (
                  <button key={s} type="button" aria-pressed={skin === s} onClick={() => setSkin(s)} className={chip(skin === s)}>
                    {skinTypeLabels[s]}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="eyebrow mb-4 text-taupe">2 · Your main concern</legend>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(concernLabels) as Concern[]).map((c) => (
                  <button key={c} type="button" aria-pressed={concern === c} onClick={() => setConcern(c)} className={chip(concern === c)}>
                    {concernLabels[c]}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="eyebrow mb-4 text-taupe">3 · When</legend>
              <div className="flex gap-2">
                {(["morning", "evening"] as const).map((m) => (
                  <button key={m} type="button" aria-pressed={moment === m} onClick={() => setMoment(m)} className={`${chip(moment === m)} flex items-center gap-2`}>
                    {m === "morning" ? <SunIcon size={15} /> : <MoonIcon size={15} />}
                    {m === "morning" ? "Morning" : "Evening"}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          {/* Result */}
          <div className="lg:col-span-8" aria-live="polite">
            <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
              <AnimatePresence mode="popLayout" initial={false}>
                {steps.map((s, i) => (
                  <motion.li
                    key={`${s.step}-${s.product.slug}`}
                    layout
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE, delay: i * 0.05 } }}
                    exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
                    className="flex flex-col bg-ivory p-3"
                  >
                    <p className="eyebrow !text-[0.55rem] text-taupe">
                      {s.step} · {ritualSteps[s.step]}
                    </p>
                    <Link href={`/products/${s.product.slug}`} className="group relative mt-3 block aspect-[4/5] overflow-hidden" style={{ background: s.product.visual.tone }}>
                      <ProductVisual spec={s.product.visual} className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-105" />
                    </Link>
                    <Link href={`/products/${s.product.slug}`} className="mt-3 font-serif text-[1.05rem] leading-tight hover:text-umber">
                      {s.product.name}
                    </Link>
                    <PriceTag product={s.product} size="sm" showPercent={false} className="mt-1" />
                    {s.alternatives > 1 && (
                      <button
                        type="button"
                        onClick={() => setPicks((p) => ({ ...p, [`${key}|${s.step}`]: (p[`${key}|${s.step}`] ?? 0) + 1 }))}
                        className="eyebrow link-underline-static mt-auto self-start pb-0.5 pt-3 !text-[0.55rem] text-taupe hover:text-ink"
                      >
                        Swap ({s.alternatives})
                      </button>
                    )}
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>

            <div className="mt-8 flex flex-col gap-5 border-t border-line-strong pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="price">
                  <span className="font-serif text-3xl">{formatPrice(totals.merchandiseTotal)}</span>
                  {totals.listSubtotal > totals.merchandiseTotal && <s className="ml-2 text-taupe">{formatPrice(totals.listSubtotal)}</s>}
                </p>
                <p className="mt-1 text-sm text-taupe">
                  {steps.length} steps
                  {automatic > 0 && <span className="text-success"> · includes {totals.automatic.map((a) => a.label).join(" & ")} (−{formatPrice(automatic)})</span>}
                  {totals.saleSavings > 0 && <span className="text-success"> · offer prices applied</span>}
                </p>
              </div>
              <button
                type="button"
                onClick={() => addManyToCart(steps.map((s) => ({ slug: s.product.slug })))}
                className="eyebrow h-13 bg-ink px-8 text-ivory transition-colors hover:bg-umber"
              >
                Add the routine to bag
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
