"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { categories, concernLabels, getProduct, products, skinTypeLabels } from "@/lib/products";
import { collections } from "@/lib/collections";
import { getCampaign, isLive } from "@/lib/promotions";
import { useNow } from "@/lib/hooks";
import type { Concern, SkinType } from "@/lib/types";
import { ProductVisual } from "../product/ProductVisual";
import { PriceTag } from "../product/PriceTag";
import { Countdown } from "../promo/Countdown";
import { EASE } from "../ui/Motion";

const col = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE, delay: 0.08 + i * 0.06 } }),
};

export function MegaMenu({ onNavigate, onEnter }: { onNavigate: () => void; onEnter: () => void }) {
  const now = useNow();
  const featured = getProduct("solaire-c15-serum")!;
  const campaign = getCampaign("saison-doree");
  const live = campaign && isLive(campaign, now);
  const count = (slug: string) => products.filter((p) => p.category === slug).length;

  return (
    <motion.div
      id="mega-menu"
      onMouseEnter={onEnter}
      className="absolute inset-x-0 top-full hidden overflow-hidden border-t border-line bg-ivory lg:block"
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      animate={{ clipPath: "inset(0 0 0% 0)" }}
      exit={{ clipPath: "inset(0 0 100% 0)" }}
      transition={{ duration: 0.75, ease: EASE }}
    >
      <div className="container-luxe grid grid-cols-12 gap-8 py-10 xl:gap-10">
        <motion.div custom={0} variants={col} initial="hidden" animate="show" className="col-span-3">
          <p className="eyebrow mb-5 text-taupe">Shop by category</p>
          <ul className="space-y-1.5">
            <li>
              <Link href="/shop" onClick={onNavigate} className="group flex items-baseline justify-between font-serif text-xl leading-tight transition-colors hover:text-champagne-deep">
                All products <span className="price font-sans text-xs text-taupe">{products.length}</span>
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/shop?category=${c.slug}`}
                  onClick={onNavigate}
                  className="flex items-baseline justify-between font-serif text-xl leading-tight transition-colors hover:text-champagne-deep"
                >
                  {c.name} <span className="price font-sans text-xs text-taupe">{count(c.slug)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div custom={1} variants={col} initial="hidden" animate="show" className="col-span-2">
          <p className="eyebrow mb-5 text-taupe">Collections</p>
          <ul className="space-y-2.5">
            <li>
              <Link href="/offers" onClick={onNavigate} className="link-underline text-[0.92rem] text-champagne-deep">
                Offers & sale
              </Link>
            </li>
            {collections.map((c) => (
              <li key={c.slug}>
                <Link href={`/collections/${c.slug}`} onClick={onNavigate} className="link-underline text-[0.92rem]">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div custom={2} variants={col} initial="hidden" animate="show" className="col-span-2">
          <p className="eyebrow mb-5 text-taupe">Skin concern</p>
          <ul className="space-y-2.5">
            {(Object.keys(concernLabels) as Concern[]).map((k) => (
              <li key={k}>
                <Link href={`/shop?concern=${k}`} onClick={onNavigate} className="link-underline text-[0.92rem]">
                  {concernLabels[k]}
                </Link>
              </li>
            ))}
          </ul>
          <p className="eyebrow mb-5 mt-8 text-taupe">Skin type</p>
          <ul className="flex flex-wrap gap-x-3 gap-y-2">
            {(Object.keys(skinTypeLabels) as SkinType[]).map((k) => (
              <li key={k}>
                <Link href={`/shop?skin=${k}`} onClick={onNavigate} className="link-underline text-[0.92rem]">
                  {skinTypeLabels[k]}
                </Link>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div custom={3} variants={col} initial="hidden" animate="show" className="col-span-2">
          <Link href={`/products/${featured.slug}`} onClick={onNavigate} className="group block">
            <div className="relative aspect-[4/5] overflow-hidden" style={{ background: featured.visual.tone }}>
              <ProductVisual
                spec={featured.visual}
                scene="plinth"
                className="absolute inset-0 h-full w-full transition-transform duration-[1.2s] ease-[var(--ease-luxe)] group-hover:scale-[1.04]"
              />
              <span className="eyebrow absolute left-3 top-3 bg-ivory/85 px-2 py-1 !text-[0.55rem]">Most loved</span>
            </div>
            <p className="mt-3 font-serif text-lg leading-tight">{featured.name}</p>
            <PriceTag product={featured} size="sm" showFrom />
          </Link>
        </motion.div>

        <motion.div custom={4} variants={col} initial="hidden" animate="show" className="col-span-3">
          {campaign && live ? (
            <Link href={campaign.href} onClick={onNavigate} className="group relative block aspect-[4/4.4] overflow-hidden bg-ink text-ivory">
              <Image
                src={campaign.image}
                alt=""
                fill
                sizes="25vw"
                className="tone-warm object-cover opacity-70 transition-transform duration-[1.4s] ease-[var(--ease-luxe)] group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
              <div className="absolute inset-x-5 bottom-5">
                <p className="eyebrow text-champagne">Limited season</p>
                <p className="mt-2 font-serif text-3xl leading-tight">{campaign.name}</p>
                <p className="mt-1 text-sm text-ivory/80">{campaign.headline}</p>
                <Countdown campaign={campaign} variant="inline" className="mt-3 text-sm text-ivory" />
              </div>
            </Link>
          ) : (
            <Link href="/collections/gifts-and-sets" onClick={onNavigate} className="group relative block aspect-[4/4.4] overflow-hidden">
              <Image src="/images/spa-flatlay.jpg" alt="" fill sizes="25vw" className="tone-warm object-cover transition-transform duration-[1.4s] group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/55 to-transparent" />
              <p className="absolute inset-x-5 bottom-5 font-serif text-3xl leading-tight text-ivory">Rituals, wrapped by hand in Grasse</p>
            </Link>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
