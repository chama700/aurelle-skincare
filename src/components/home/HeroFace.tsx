"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { defaultVariant, getProduct, products } from "@/lib/products";
import { useStore } from "@/lib/store";
import { ButtonLink } from "../ui/Button";
import { EASE, SplitText } from "../ui/Motion";
import { ProductVisual } from "../product/ProductVisual";
import { PriceTag } from "../product/PriceTag";
import { PlusIcon, Star } from "../ui/Icons";

const reviewTotal = products.reduce((s, p) => s + p.reviewCount, 0);
const ratingAvg = products.reduce((s, p) => s + p.rating * p.reviewCount, 0) / reviewTotal;

/** Full-bleed campaign hero: clean-skin portrait, headline left, floating product card. */
export function HeroFace() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { addToCart } = useStore();
  const featured = getProduct("solaire-c15-serum")!;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const d = 0.25;

  const rise = (delay: number) => ({
    initial: reduce ? false : ({ opacity: 0, y: 18 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1.1, ease: EASE, delay: d + delay },
  });

  return (
    <section ref={ref} className="relative h-[100svh] min-h-[680px] overflow-hidden bg-[#ece1db] lg:bg-[#efc1b1]" aria-labelledby="hero-title">
      <motion.div className="absolute inset-0" style={reduce ? undefined : { y: imgY }}>
        <motion.div
          className="absolute inset-0"
          initial={reduce ? false : { scale: 1.08, opacity: 0.6 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 2.4, ease: EASE, delay: d }}
        >
          <Image
            src="/images/home/hero-face.jpg"
            alt="Portrait of a woman with clean, dewy bare skin and eyes closed against a soft blush backdrop"
            fill
            priority
            sizes="100vw"
            className="hidden object-cover object-[center_30%] lg:block"
          />
          {/* Portrait crop for phones and tablets: face on top, copy below */}
          <div className="absolute inset-x-0 top-0 h-[50%] sm:h-[62%] lg:hidden">
            <Image
              src="/images/home/face-portrait.jpg"
              alt="Portrait of a woman with clean, glowing bare skin against a soft blush backdrop"
              fill
              priority
              sizes="100vw"
              className="object-cover object-[50%_22%]"
            />
          </div>
        </motion.div>
      </motion.div>

      {/* Legibility washes — light, so the skin stays the hero */}
      <div className="absolute inset-x-0 top-[28%] h-[22.5%] bg-gradient-to-t from-[#ece1db] to-transparent sm:top-[36%] sm:h-[26.5%] lg:hidden" />
      <div className="absolute inset-0 hidden bg-gradient-to-r from-[#efc1b1]/60 via-[#efc1b1]/0 to-transparent lg:block" />

      <motion.div className="container-luxe relative flex h-full flex-col justify-end pb-10 sm:pb-16 lg:justify-center lg:pb-0 lg:pt-24" style={reduce ? undefined : { opacity: fade }}>
        <div className="max-w-[40rem]">
          <motion.p {...rise(0.1)} className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-ivory/50 px-4 py-2 backdrop-blur-md">
            <span className="size-1.5 rounded-full bg-champagne-deep" />
            <span className="eyebrow text-umber">New season · Skin-first ritual</span>
          </motion.p>
          <SplitText
            id="hero-title"
            as="h1"
            immediate
            delay={d + 0.25}
            text={"Clean skin,\n_quietly radiant._"}
            accent="text-champagne-deep"
            className="display mt-7 text-[clamp(2.9rem,7vw,7rem)] !font-light !leading-[0.98] text-ink"
          />
          <motion.p {...rise(0.8)} className="mt-5 max-w-md text-[0.98rem] sm:mt-7 sm:text-[1.05rem] leading-relaxed text-umber">
            Researched actives in sensorial textures. A short, honest routine for skin that looks calm, even and lit from within.
          </motion.p>
          <motion.div {...rise(0.95)} className="mt-7 flex flex-wrap gap-3 sm:mt-9">
            <ButtonLink href="/shop" arrow className="rounded-full !px-6 sm:!px-8">
              Shop skincare
            </ButtonLink>
            <ButtonLink href="/#routine" variant="outline" className="rounded-full bg-ivory/40 !px-6 backdrop-blur-md sm:!px-8">
              Find my routine
            </ButtonLink>
          </motion.div>
          <motion.div {...rise(1.1)} className="mt-6 flex sm:mt-9 items-center gap-3 text-sm text-umber">
            <span className="flex text-ink" aria-hidden>
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} size={13} />
              ))}
            </span>
            <span className="price">
              {ratingAvg.toFixed(1)} · {reviewTotal.toLocaleString("en-US")} reviews
            </span>
          </motion.div>
        </div>
      </motion.div>

      {/* Floating product card */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: EASE, delay: d + 1.3 }}
        className="absolute bottom-8 right-[var(--gutter)] hidden w-[21rem] items-center gap-4 rounded-3xl border border-ivory/60 bg-ivory/55 p-3 pr-4 shadow-[0_30px_60px_-30px_rgb(74_44_30/0.45)] backdrop-blur-xl lg:flex"
      >
        <Link href={`/products/${featured.slug}`} className="relative size-20 shrink-0 overflow-hidden rounded-2xl" style={{ background: featured.visual.tone }}>
          <ProductVisual spec={featured.visual} className="absolute inset-0 h-full w-full" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="eyebrow !text-[0.55rem] text-taupe">Most loved</p>
          <Link href={`/products/${featured.slug}`} className="mt-1 block truncate font-serif text-[0.95rem] font-medium hover:text-umber">
            {featured.name}
          </Link>
          <PriceTag product={featured} size="sm" showPercent={false} className="mt-0.5" />
        </div>
        <button
          type="button"
          onClick={() => addToCart(featured.slug, defaultVariant(featured).id)}
          aria-label={`Add ${featured.name} to bag`}
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-ivory transition-colors hover:bg-umber"
        >
          <PlusIcon size={16} />
        </button>
      </motion.div>
    </section>
  );
}
