import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { campaigns, coupons, endDateLabel, isOnOffer, PROMO_CONFIG } from "@/lib/promotions";
import { formatPrice } from "@/lib/commerce";
import { categories, getProduct, products } from "@/lib/products";
import { Breadcrumbs } from "@/components/ui/PageHero";
import { Reveal, SplitText } from "@/components/ui/Motion";
import { ShopView } from "@/components/shop/ShopView";
import { Countdown } from "@/components/promo/Countdown";
import { CopyCode } from "@/components/promo/CopyCode";
import { ProductCard } from "@/components/product/ProductCard";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Offers & Sale",
  description:
    "Current AURELLE offers: La Saison Dorée at 20% off selected formulas, Buy 2 get the 3rd at 50% off, routine bundles, value sets and complimentary shipping.",
  alternates: { canonical: "/offers" },
};

export default function OffersPage() {
  const sale = campaigns.filter((c) => c.kind === "sale");
  const multibuy = campaigns.find((c) => c.kind === "multibuy");
  const bundle = campaigns.find((c) => c.kind === "bundle");
  // Server render treats configured campaigns as live; the grid re-checks on the client
  const onOffer = products.filter((p) => isOnOffer(p, null));
  const mixMatchExamples =
    multibuy && multibuy.kind === "multibuy"
      ? products.filter((p) => multibuy.categories.includes(p.category) && !isOnOffer(p, null) && p.variants.some((v) => v.stock > 0)).slice(0, 4)
      : [];
  const lead = sale[0];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-ivory">
        <Image src={lead?.image ?? "/images/amber-pedestal.jpg"} alt="" fill priority sizes="100vw" className="tone-warm object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-ink/10" />
        <div className="container-luxe relative grid gap-12 pb-16 pt-[calc(112px+3rem)] sm:pb-24 sm:pt-[calc(112px+5rem)] lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Offers" }]} className="mb-10 [&_a]:text-ivory/70 [&_li]:text-ivory/60 [&_span]:text-ivory" />
            <Reveal>
              <p className="eyebrow text-champagne">Offers & sale · {onOffer.length} formulas reduced</p>
            </Reveal>
            <SplitText as="h1" immediate delay={0.3} text={lead ? lead.name : "Offers"} className="display mt-5 text-[clamp(3.2rem,8vw,8rem)]" />
            {lead && (
              <Reveal delay={0.5}>
                <p className="mt-6 max-w-xl text-lg leading-relaxed text-ivory/80">{lead.description}</p>
              </Reveal>
            )}
          </div>
          {lead && (
            <Reveal delay={0.6} className="lg:col-span-4 lg:col-start-9">
              <p className="eyebrow mb-5 text-ivory/60">Season ends in</p>
              <Countdown campaign={lead} tone="light" />
              <ButtonLink href="#on-sale" variant="light" className="mt-8">
                Shop the offers
              </ButtonLink>
            </Reveal>
          )}
        </div>
      </section>

      {/* Campaign index */}
      <section className="container-luxe py-20 sm:py-28" aria-labelledby="campaigns-title">
        <Reveal>
          <p className="eyebrow text-taupe">Running now</p>
          <h2 id="campaigns-title" className="display mt-4 text-[clamp(2.2rem,4vw,3.6rem)]">
            Every way to <span className="text-umber">save</span>
          </h2>
        </Reveal>
        <ul className="mt-12 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {campaigns.map((c, i) => (
            <Reveal as="li" key={c.id} delay={i * 0.06} className="flex flex-col bg-ivory p-6 sm:p-8">
              <p className="eyebrow text-champagne-deep">{c.badge}</p>
              <p className="mt-4 font-serif text-3xl leading-tight">{c.name}</p>
              <p className="mt-2 text-umber">{c.headline}</p>
              <p className="mt-4 text-sm leading-relaxed text-taupe">{c.terms}</p>
              <div className="mt-auto pt-6">
                {c.endsAt ? (
                  <p className="meta text-taupe">
                    Until {endDateLabel(c.endsAt)}
                    {c.countdown && (
                      <>
                        {" "}
                        · <Countdown campaign={c} variant="inline" />
                      </>
                    )}
                  </p>
                ) : (
                  <p className="meta text-taupe">Ongoing</p>
                )}
                <Link href={c.href} className="eyebrow link-underline-static mt-4 inline-block pb-0.5">
                  {c.kind === "bundle" ? "Build your routine" : c.kind === "multibuy" ? "How it works" : "Shop now"}
                </Link>
              </div>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* Codes & shipping */}
      <section className="bg-sand py-20 sm:py-24" aria-labelledby="codes-title">
        <div className="container-luxe grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow text-taupe">Promo codes</p>
            <h2 id="codes-title" className="display mt-4 text-[clamp(2rem,3.4vw,3rem)]">
              Codes for <span className="text-umber">your bag</span>
            </h2>
            <p className="mt-5 max-w-sm text-umber">
              One code per order, applied after automatic offers. Standard shipping is always complimentary over{" "}
              {formatPrice(PROMO_CONFIG.freeShippingThreshold)}.
            </p>
          </Reveal>
          <ul className="divide-y divide-line-strong border-y border-line-strong lg:col-span-7 lg:col-start-6">
            {coupons.map((c) => (
              <li key={c.code} className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-serif text-2xl leading-tight">{c.label}</p>
                  <p className="mt-1 text-sm text-taupe">
                    {c.firstOrderOnly ? "First order only" : c.minSubtotal ? `Minimum ${formatPrice(c.minSubtotal)} after offers` : "Any order"}
                  </p>
                </div>
                <CopyCode code={c.code} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Sale grid */}
      <section id="on-sale" className="scroll-mt-32 pt-20 sm:pt-28" aria-labelledby="sale-title">
        <div className="container-luxe mb-10">
          <Reveal>
            <p className="eyebrow text-taupe">The sale</p>
            <h2 id="sale-title" className="display mt-4 text-[clamp(2.2rem,4vw,3.6rem)]">
              Reduced <span className="text-umber">formulas & sets</span>
            </h2>
          </Reveal>
        </div>
        <Suspense fallback={<div className="container-luxe h-[60vh]" aria-hidden />}>
          <ShopView base={onOffer} lock={{ sale: true }} emptyHint="All current offers have ended. New seasonal edits are announced to our newsletter first." />
        </Suspense>
      </section>

      {/* Mix & Match */}
      {multibuy && multibuy.kind === "multibuy" && (
        <section id="mix-match" className="scroll-mt-32 border-t border-line bg-porcelain py-20 sm:py-28" aria-labelledby="mm-title">
          <div className="container-luxe grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <p className="eyebrow text-taupe">{multibuy.badge}</p>
              <h2 id="mm-title" className="display mt-4 text-[clamp(2.2rem,4vw,3.6rem)]">
                {multibuy.name}
              </h2>
              <p className="mt-5 text-umber">{multibuy.description}</p>
              <ol className="mt-8 space-y-4 border-t border-line pt-6 text-sm">
                {[
                  `Choose any three from ${multibuy.categories.map((c) => categories.find((x) => x.slug === c)?.name).join(", ")}.`,
                  "Add them to your bag — no code needed.",
                  `The lowest-priced item in each set of three is ${multibuy.percent}% off.`,
                ].map((t, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="font-serif text-xl leading-none text-champagne-deep">{i + 1}</span>
                    {t}
                  </li>
                ))}
              </ol>
              <p className="meta mt-6 text-taupe">{multibuy.terms}</p>
            </Reveal>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-10 lg:col-span-8 lg:grid-cols-4">
              {mixMatchExamples.map((p) => (
                <li key={p.slug}>
                  <ProductCard product={p} sizes="(min-width: 1024px) 16vw, 50vw" />
                </li>
              ))}
            </ul>
          </div>
          <div className="container-luxe mt-12 flex flex-wrap gap-3">
            {multibuy.categories.map((c) => (
              <ButtonLink key={c} href={`/shop?category=${c}`} variant="outline">
                {categories.find((x) => x.slug === c)?.name}
              </ButtonLink>
            ))}
          </div>
        </section>
      )}

      {/* Bundle */}
      {bundle && bundle.kind === "bundle" && (
        <section className="container-luxe py-20 sm:py-28" aria-labelledby="bundle-title">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <Reveal>
              <p className="eyebrow text-taupe">{bundle.badge}</p>
              <h2 id="bundle-title" className="display mt-4 text-[clamp(2.2rem,4vw,3.6rem)]">
                {bundle.name}
              </h2>
              <p className="mt-5 max-w-md text-umber">{bundle.description}</p>
              <p className="meta mt-4 max-w-md text-taupe">{bundle.terms}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/#routine" arrow>
                  Use the routine builder
                </ButtonLink>
                <ButtonLink href="/collections/gifts-and-sets" variant="outline">
                  Or choose a set
                </ButtonLink>
              </div>
            </Reveal>
            <Reveal delay={0.1} className="grid grid-cols-3 gap-3">
              {["douceur-cleansing-gel", "lumiere-hydra-serum", "nuage-gel-cream"].map((slug) => {
                const p = getProduct(slug);
                return p ? <ProductCard key={slug} product={p} sizes="16vw" /> : null;
              })}
            </Reveal>
          </div>
        </section>
      )}
    </>
  );
}
