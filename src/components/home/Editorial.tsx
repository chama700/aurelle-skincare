"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { defaultVariant, getProduct } from "@/lib/products";
import { PriceTag } from "../product/PriceTag";
import { useStore } from "@/lib/store";
import { ProductVisual } from "../product/ProductVisual";
import { Reveal, SplitText } from "../ui/Motion";

export function Editorial() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1.15, 1.02]);
  const product = getProduct("elixir-dor-facial-oil")!;
  const { addToCart } = useStore();

  return (
    <section ref={ref} className="relative h-[110svh] min-h-[680px] overflow-hidden bg-ink" aria-labelledby="editorial-title">
      <motion.div className="absolute inset-[-6%_0]" style={reduce ? undefined : { y, scale }}>
        <Image
          src="/images/oils-candle.jpg"
          alt="Hands warming a botanical oil beside amber bottles and a lit candle"
          fill
          sizes="100vw"
          className="object-cover object-[60%_50%]"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-ink/25 to-transparent" />

      <div className="container-luxe relative flex h-full flex-col justify-between py-20 text-ivory sm:py-28">
        <Reveal>
          <p className="eyebrow text-champagne">The evening ritual</p>
        </Reveal>

        <div className="grid items-end gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SplitText
              id="editorial-title"
              as="h2"
              text={"Twelve botanicals.\nOne _golden_ hour."}
              accent="text-champagne"
              className="display text-[clamp(2.8rem,6.6vw,6.6rem)]"
            />
            <Reveal delay={0.15}>
              <p className="mt-8 max-w-md text-[1.05rem] leading-relaxed text-ivory/80">
                Warm four drops of Élixir d&rsquo;Or between your palms, breathe in neroli and wild lavender, and press
                slowly into the skin. The most sensorial minute of your day.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.25} className="lg:col-span-4 lg:col-start-9">
            <div className="flex gap-4 bg-ivory/95 p-4 text-ink backdrop-blur-md">
              <Link href={`/products/${product.slug}`} className="relative h-32 w-26 shrink-0" style={{ background: product.visual.tone }} aria-label={product.name}>
                <ProductVisual spec={product.visual} className="absolute inset-0 h-full w-full" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="eyebrow text-taupe">Shop the ritual</p>
                <Link href={`/products/${product.slug}`} className="mt-2 font-serif text-xl leading-tight hover:text-umber">
                  {product.name}
                </Link>
                <PriceTag product={product} variant={defaultVariant(product)} size="sm" className="mt-1" />
                <p className="text-xs text-taupe">{defaultVariant(product).size}</p>
                <button
                  type="button"
                  onClick={() => addToCart(product.slug, defaultVariant(product).id)}
                  className="eyebrow mt-auto self-start border-b border-ink pb-0.5 pt-3 transition-opacity hover:opacity-60"
                >
                  Add to bag
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
