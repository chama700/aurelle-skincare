"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { categories, products } from "@/lib/products";
import { ArrowRight } from "../ui/Icons";
import { EASE, Reveal, SplitText } from "../ui/Motion";

const ITEMS = categories.map((c) => ({ slug: c.slug, name: c.name, image: c.image, line: c.blurb }));

const count = (slug: string) => products.filter((p) => p.category === slug).length;

export function Categories() {
  const [active, setActive] = useState(0);
  const item = ITEMS[active];

  return (
    <section className="bg-sand py-28 sm:py-40" aria-labelledby="categories-title">
      <div className="container-luxe">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow text-taupe">Shop by category</p>
            </Reveal>
            <SplitText id="categories-title" as="h2" text="Find your _ritual_" className="display mt-5 text-[clamp(2.6rem,5.4vw,5.2rem)]" />

            <ul className="mt-14 border-t border-line-strong">
              {ITEMS.map((c, i) => (
                <li key={c.slug} className="border-b border-line-strong">
                  <Link
                    href={`/shop?category=${c.slug}`}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className="group flex items-center gap-5 py-4 sm:py-5"
                  >
                    <span className="eyebrow w-8 text-taupe tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span
                      className={`font-serif text-[clamp(1.7rem,3vw,2.7rem)] font-light leading-none transition-[transform,color] duration-700 ease-[var(--ease-luxe)] group-hover:translate-x-3 ${
                        active === i ? "text-ink lg:translate-x-3" : "text-ink lg:text-taupe/80"
                      }`}
                    >
                      {c.name}
                    </span>
                    <sup className="eyebrow -mt-4 text-taupe">{count(c.slug)}</sup>
                    <span className="ml-auto hidden text-sm text-taupe md:block">{c.line}</span>
                    <ArrowRight
                      size={18}
                      className={`shrink-0 transition-all duration-700 ease-[var(--ease-luxe)] ${
                        active === i ? "translate-x-0 opacity-100" : "-translate-x-3 opacity-0"
                      } group-hover:translate-x-0 group-hover:opacity-100`}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Preview — sticky on desktop */}
          <div className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-32">
              <div className="relative aspect-[4/5] overflow-hidden">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={item.slug}
                    className="absolute inset-0"
                    initial={{ clipPath: "inset(100% 0% 0% 0%)", zIndex: 2 }}
                    animate={{ clipPath: "inset(0% 0% 0% 0%)", zIndex: 2 }}
                    exit={{ zIndex: 1, opacity: 0.99, transition: { duration: 0.9 } }}
                    transition={{ duration: 0.9, ease: EASE }}
                  >
                    <motion.div
                      className="absolute inset-0"
                      initial={{ scale: 1.15 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 1.4, ease: EASE }}
                    >
                      <Image src={item.image} alt="" fill sizes="40vw" className="tone-warm object-cover" />
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="mt-5 flex items-baseline justify-between">
                <p className="font-serif text-2xl">{item.name}</p>
                <p className="eyebrow text-taupe">{count(item.slug)} formulas</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
