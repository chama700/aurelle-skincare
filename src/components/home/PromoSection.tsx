"use client";

import Image from "next/image";
import { getCampaign, isLive } from "@/lib/promotions";
import { getProductsBySlugs } from "@/lib/products";
import { useNow } from "@/lib/hooks";
import { ProductCard } from "../product/ProductCard";
import { Countdown } from "../promo/Countdown";
import { ButtonLink } from "../ui/Button";
import { Reveal, SplitText } from "../ui/Motion";

/** Seasonal sale: a dark editorial panel with the live countdown beside the reduced formulas. */
export function PromoSection() {
  const now = useNow();
  const c = getCampaign("saison-doree");
  if (!c || c.kind !== "sale" || !isLive(c, now)) return null;
  const items = getProductsBySlugs(c.slugs).slice(0, 6);

  return (
    <section className="bg-ink text-ivory" aria-labelledby="promo-title">
      <div className="grid lg:grid-cols-12">
        <div className="relative min-w-0 overflow-hidden lg:col-span-5">
          <Image src={c.image} alt="" fill sizes="(min-width: 1024px) 42vw, 100vw" className="tone-warm object-cover opacity-55" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/40 via-ink/60 to-ink" />
          <div className="relative flex h-full flex-col justify-between gap-16 px-[var(--gutter)] py-20 sm:py-28 lg:px-12 xl:px-16">
            <div>
              <Reveal>
                <p className="eyebrow text-champagne">Limited season · −{c.percent}%</p>
              </Reveal>
              <SplitText id="promo-title" as="h2" text={c.name} accent="text-champagne" className="display mt-5 text-[clamp(2.8rem,5vw,5rem)]" />
              <Reveal delay={0.15}>
                <p className="mt-6 max-w-sm leading-relaxed text-ivory/75">{c.description}</p>
              </Reveal>
            </div>
            <Reveal delay={0.2}>
              <Countdown campaign={c} tone="light" />
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/offers" variant="light" arrow>
                  Shop the offers
                </ButtonLink>
              </div>
              <p className="meta mt-6 max-w-sm text-ivory/45">{c.terms}</p>
            </Reveal>
          </div>
        </div>
        <div className="min-w-0 bg-porcelain px-[var(--gutter)] py-14 text-ink sm:py-20 lg:col-span-7 lg:px-10 xl:px-14">
          <ul className="no-scrollbar -mx-[var(--gutter)] grid auto-cols-[62vw] grid-flow-col gap-4 overflow-x-auto px-[var(--gutter)] sm:auto-cols-[38vw] lg:mx-0 lg:grid-flow-row lg:grid-cols-3 lg:gap-x-5 lg:gap-y-12 lg:overflow-visible lg:px-0">
            {items.map((p) => (
              <li key={p.slug}>
                <ProductCard product={p} sizes="(min-width: 1024px) 18vw, 60vw" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
