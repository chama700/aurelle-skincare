import type { Metadata } from "next";
import Link from "next/link";
import { collections, getCollectionProducts } from "@/lib/collections";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal, RevealImage } from "@/components/ui/Motion";
import { TextLink } from "@/components/ui/Button";
import { ProductVisual } from "@/components/product/ProductVisual";

export const metadata: Metadata = {
  title: "Collections",
  description: "Best Sellers, New Arrivals, The Essentials, The Radiance Edit, Night Rituals and Gifts & Sets — explore AURELLE's curated skincare collections.",
  alternates: { canonical: "/collections" },
};

export default function CollectionsPage() {
  return (
    <>
      <PageHero
        eyebrow="Curated edits"
        title={"The _collections_"}
        crumbs={[{ href: "/", label: "Home" }, { label: "Collections" }]}
        intro={`${collections.length} edits composed around a moment, a concern or a gesture. Each one a complete, considered ritual.`}
      />
      <div className="container-luxe pb-28 sm:pb-40">
        {collections.map((c, i) => {
          const all = getCollectionProducts(c);
          const items = all.slice(0, 3);
          const flip = i % 2 === 1;
          return (
            <section key={c.slug} className="grid items-center gap-10 border-t border-line py-16 sm:py-24 lg:grid-cols-12 lg:gap-16" aria-labelledby={`col-${c.slug}`}>
              <Link href={`/collections/${c.slug}`} className={`group block lg:col-span-6 ${flip ? "lg:order-2 lg:col-start-7" : ""}`}>
                <RevealImage
                  src={c.image}
                  alt={c.name}
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="aspect-[5/6] transition-transform duration-[1.2s] sm:aspect-[4/3] lg:aspect-[5/6]"
                  imgClassName="tone-warm transition-transform duration-[1.6s] ease-[var(--ease-luxe)] group-hover:scale-105"
                  direction={flip ? "right" : "left"}
                  parallax={6}
                />
              </Link>
              <div className={`lg:col-span-5 ${flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-8"}`}>
                <Reveal>
                  <p className="eyebrow text-taupe">
                    {c.kicker} · {all.length} formulas
                  </p>
                  <h2 id={`col-${c.slug}`} className="display mt-5 text-[clamp(2.6rem,5vw,4.8rem)]">
                    <Link href={`/collections/${c.slug}`} className="hover:text-umber">
                      {c.name}
                    </Link>
                  </h2>
                  <p className="mt-6 max-w-md leading-relaxed text-umber">{c.description}</p>
                </Reveal>
                <Reveal delay={0.15} className="mt-10 grid grid-cols-3 gap-3">
                  {items.map((p) => (
                    <Link key={p.slug} href={`/products/${p.slug}`} className="group block" aria-label={p.name}>
                      <div className="relative aspect-[4/5] overflow-hidden" style={{ background: p.visual.tone }}>
                        <ProductVisual spec={p.visual} className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-105" />
                      </div>
                      <p className="mt-2 text-xs leading-snug text-taupe">{p.name}</p>
                    </Link>
                  ))}
                </Reveal>
                <Reveal delay={0.25} className="mt-10">
                  <TextLink href={`/collections/${c.slug}`}>Explore {c.name}</TextLink>
                </Reveal>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
