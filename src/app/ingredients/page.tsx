import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ingredients } from "@/lib/content";
import { getProductsBySlugs } from "@/lib/products";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal, SplitText, Stagger, StaggerItem } from "@/components/ui/Motion";
import { Botanical } from "@/components/ui/Botanical";
import { ProductVisual } from "@/components/product/ProductVisual";

export const metadata: Metadata = {
  title: "Our Ingredients",
  description:
    "From bio-fermented hyaluronic acid to wild-harvested Kakadu plum — discover the ingredients behind every AURELLE formula, where they come from and why we use them.",
  alternates: { canonical: "/ingredients" },
};

const NEVER = [
  "Parabens",
  "Sulphates (SLS & SLES)",
  "Mineral oil",
  "Synthetic fragrance",
  "Phthalates",
  "Microplastics",
  "Formaldehyde donors",
  "Animal-derived ingredients",
];

export default function IngredientsPage() {
  return (
    <>
      <PageHero
        eyebrow="The ingredient library"
        title={"Nature,\n_measured_"}
        crumbs={[{ href: "/", label: "Home" }, { label: "Ingredients" }]}
        intro="We pair the most researched actives with botanicals sourced from small growers. Every ingredient is chosen for evidence first — and traced to its origin."
      />

      <nav aria-label="Ingredient index" className="container-luxe pb-16">
        <ul className="flex flex-wrap gap-2 border-t border-line pt-8">
          {ingredients.map((i) => (
            <li key={i.slug}>
              <a href={`#${i.slug}`} className="block border border-line-strong px-4 py-2 text-sm transition-colors hover:border-ink hover:bg-ink hover:text-ivory">
                {i.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="container-luxe">
        {ingredients.map((ing, idx) => {
          const items = getProductsBySlugs(ing.products);
          const flip = idx % 2 === 1;
          return (
            <section
              key={ing.slug}
              id={ing.slug}
              className="grid scroll-mt-32 items-center gap-10 border-t border-line py-16 sm:py-24 lg:grid-cols-12 lg:gap-16"
              aria-labelledby={`${ing.slug}-title`}
            >
              <Reveal className={`relative lg:col-span-5 ${flip ? "lg:order-2 lg:col-start-8" : ""}`}>
                <div className="relative aspect-[4/5] overflow-hidden" style={{ background: ing.tone }}>
                  {ing.image ? (
                    <Image src={ing.image} alt={`${ing.name}, ${ing.origin}`} fill sizes="(min-width: 1024px) 40vw, 100vw" className="tone-warm object-cover" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Botanical kind={ing.illustration} className="h-3/5 w-3/5 text-olive" />
                    </div>
                  )}
                  <span className="eyebrow absolute left-4 top-4 bg-ivory/85 px-2.5 py-1.5 !text-[0.6rem]">{ing.origin}</span>
                </div>
              </Reveal>
              <div className={`lg:col-span-6 ${flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-7"}`}>
                <Reveal>
                  <div className="flex items-start justify-between gap-6">
                    <div>
                      <p className="eyebrow text-taupe">
                        {String(idx + 1).padStart(2, "0")} · {ing.family}
                      </p>
                      <h2 id={`${ing.slug}-title`} className="display mt-4 text-[clamp(2.6rem,4.6vw,4.4rem)]">
                        {ing.name}
                      </h2>
                      <p className="mt-2 font-serif text-xl text-taupe">{ing.latin}</p>
                    </div>
                    <Botanical kind={ing.illustration} className="hidden h-28 w-24 shrink-0 text-champagne-deep sm:block" />
                  </div>
                  <p className="mt-8 font-serif text-2xl font-light leading-snug">{ing.summary}</p>
                  <p className="mt-5 leading-relaxed text-umber">{ing.story}</p>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {ing.benefits.map((b) => (
                      <li key={b} className="border border-line-strong px-3 py-1.5 text-xs">
                        {b}
                      </li>
                    ))}
                  </ul>
                </Reveal>
                <Reveal delay={0.1} className="mt-10 border-t border-line pt-6">
                  <p className="eyebrow mb-4 text-taupe">Found in</p>
                  <ul className="flex flex-wrap gap-4">
                    {items.map((p) => (
                      <li key={p.slug}>
                        <Link href={`/products/${p.slug}`} className="group flex items-center gap-3">
                          <span className="relative block h-16 w-13 overflow-hidden" style={{ background: p.visual.tone }}>
                            <ProductVisual spec={p.visual} className="absolute inset-0 h-full w-full" />
                          </span>
                          <span className="text-sm link-underline">{p.name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>
            </section>
          );
        })}
      </div>

      <section className="mt-16 bg-olive py-28 text-ivory sm:py-36" aria-labelledby="never-title">
        <div className="container-luxe grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="eyebrow text-ivory/60">Our never list</p>
            </Reveal>
            <SplitText id="never-title" as="h2" accent="text-champagne" text={"What we\n_leave out_"} className="display mt-5 text-[clamp(2.6rem,5vw,4.8rem)]" />
            <Reveal delay={0.1}>
              <p className="mt-8 max-w-md leading-relaxed text-ivory/75">
                More than 1,600 ingredients are excluded from our laboratory — a list that goes well beyond EU regulation.
                These are the ones our clients ask about most.
              </p>
            </Reveal>
          </div>
          <Stagger as="ul" className="grid grid-cols-2 gap-px bg-ivory/15 lg:col-span-6 lg:col-start-7">
            {NEVER.map((n) => (
              <StaggerItem as="li" key={n} className="flex items-center gap-4 bg-olive px-2 py-6 sm:px-6">
                <span className="h-px w-5 bg-champagne" aria-hidden />
                <span className="font-serif text-xl sm:text-2xl">{n}</span>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </>
  );
}
