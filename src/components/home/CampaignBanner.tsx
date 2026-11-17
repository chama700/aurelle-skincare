"use client";

import Image from "next/image";
import Link from "next/link";
import { getCampaign, isLive } from "@/lib/promotions";
import { getProductsBySlugs } from "@/lib/products";
import { useNow } from "@/lib/hooks";
import { ProductVisual } from "../product/ProductVisual";
import { PriceTag } from "../product/PriceTag";
import { Countdown } from "../promo/Countdown";
import { ButtonLink } from "../ui/Button";
import { Reveal, SplitText } from "../ui/Motion";

/** Full-bleed night campaign band — only rendered while the campaign is running. */
export function CampaignBanner() {
  const now = useNow();
  const c = getCampaign("nuit-hiver");
  if (!c || c.kind !== "sale" || !isLive(c, now)) return null;
  const items = getProductsBySlugs(c.slugs);

  return (
    <section className="relative overflow-hidden bg-ink text-ivory" aria-labelledby="nuit-title">
      <Image src={c.image} alt="" fill sizes="100vw" className="object-cover opacity-50" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/30" />
      <div className="container-luxe relative grid gap-14 py-24 sm:py-32 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-6">
          <Reveal>
            <p className="eyebrow text-champagne">
              Limited time · −{c.percent}% night care
            </p>
          </Reveal>
          <SplitText id="nuit-title" as="h2" text={"Nuit _d’Hiver_"} accent="text-champagne" className="display mt-5 text-[clamp(3rem,6.4vw,6.4rem)]" />
          <Reveal delay={0.15}>
            <p className="mt-6 max-w-md text-[1.05rem] leading-relaxed text-ivory/75">{c.description}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <ButtonLink href={c.href} variant="light" arrow>
                Shop night care
              </ButtonLink>
              <p className="text-sm text-ivory/70">
                Ends in <Countdown campaign={c} variant="inline" className="text-ivory" />
              </p>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.2} className="lg:col-span-5 lg:col-start-8">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
            {items.map((p) => (
              <li key={p.slug}>
                <Link href={`/products/${p.slug}`} className="group flex items-center gap-3 bg-ivory/[0.06] p-2.5 backdrop-blur-sm transition-colors hover:bg-ivory/[0.12]">
                  <span className="relative h-16 w-13 shrink-0 overflow-hidden" style={{ background: p.visual.tone }}>
                    <ProductVisual spec={p.visual} className="absolute inset-0 h-full w-full" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm">{p.name}</span>
                    <PriceTag product={p} size="sm" tone="light" showPercent={false} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
