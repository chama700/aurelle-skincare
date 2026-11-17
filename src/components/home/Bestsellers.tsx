"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { getBestsellers, isInStock, products } from "@/lib/products";
import { ProductCard } from "../product/ProductCard";
import { EASE, Reveal, SplitText } from "../ui/Motion";
import { TextLink } from "../ui/Button";

const TABS = [
  { id: "best", label: "Best sellers", filter: () => getBestsellers(4) },
  { id: "rated", label: "Highest rated", filter: () => [...products].filter(isInStock).sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount).slice(0, 4) },
  { id: "night", label: "Night rituals", filter: () => products.filter((p) => p.collections.includes("night-rituals")).slice(0, 4) },
] as const;

export function Bestsellers() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("best");
  const list = TABS.find((t) => t.id === tab)!.filter();

  return (
    <section className="container-luxe pb-28 sm:pb-40" aria-labelledby="bestsellers-title">
      <div className="flex flex-col gap-8 border-t border-line pt-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Reveal>
            <p className="eyebrow text-taupe">The collection</p>
          </Reveal>
          <SplitText
            id="bestsellers-title"
            as="h2"
            text="Most _loved_ formulas"
            className="display mt-5 text-[clamp(2.6rem,5.4vw,5.2rem)]"
          />
        </div>
        <Reveal delay={0.1} className="flex flex-col items-start gap-6 sm:items-end">
          <div role="tablist" aria-label="Filter featured products" className="flex flex-wrap gap-x-6 gap-y-2">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`eyebrow relative pb-2 transition-colors ${tab === t.id ? "text-ink" : "text-taupe hover:text-ink"}`}
              >
                {t.label}
                {tab === t.id && (
                  <motion.span layoutId="tab-underline" className="absolute inset-x-0 bottom-0 h-px bg-ink" transition={{ duration: 0.6, ease: EASE }} />
                )}
              </button>
            ))}
          </div>
        </Reveal>
      </div>

      <div className="no-scrollbar -mx-[var(--gutter)] mt-12 overflow-x-auto px-[var(--gutter)] sm:mx-0 sm:overflow-visible sm:px-0" role="tabpanel">
        <AnimatePresence mode="wait">
          <motion.ul
            key={tab}
            className="grid w-max auto-cols-[72vw] grid-flow-col gap-4 sm:w-auto sm:grid-flow-row sm:grid-cols-2 sm:gap-x-6 sm:gap-y-14 lg:grid-cols-4"
            initial="hidden"
            animate="show"
            exit="exit"
            variants={{ show: { transition: { staggerChildren: 0.08 } } }}
          >
            {list.map((p) => (
              <motion.li
                key={p.slug}
                variants={{
                  hidden: { opacity: 0, y: 30 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
                  exit: { opacity: 0, y: -10, transition: { duration: 0.3 } },
                }}
              >
                <ProductCard product={p} />
              </motion.li>
            ))}
          </motion.ul>
        </AnimatePresence>
      </div>

      <Reveal className="mt-14 flex justify-center">
        <TextLink href="/collections/best-sellers">Shop all best sellers</TextLink>
      </Reveal>
    </section>
  );
}
