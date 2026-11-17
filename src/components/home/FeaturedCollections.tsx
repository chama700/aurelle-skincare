import Image from "next/image";
import Link from "next/link";
import { collections, getCollectionProducts } from "@/lib/collections";
import { ArrowRight } from "../ui/Icons";
import { Reveal, SplitText } from "../ui/Motion";

/** Asymmetric mosaic: three image-led edits, then a typographic index of the rest. */
export function FeaturedCollections() {
  const order = ["the-radiance-edit", "night-rituals", "gifts-and-sets", "best-sellers", "new-arrivals", "the-essentials"];
  const list = order.map((s) => collections.find((c) => c.slug === s)!).filter(Boolean);
  const [hero, second, third, ...rest] = list;

  const tile = (c: (typeof list)[number], className: string, sizes: string, delay = 0) => (
    <Reveal delay={delay} className={className}>
      <Link href={`/collections/${c.slug}`} className="group relative block h-full min-h-[320px] overflow-hidden bg-ink text-ivory">
        <Image
          src={c.image}
          alt=""
          fill
          sizes={sizes}
          className="tone-warm object-cover opacity-90 transition-transform duration-[1.6s] ease-[var(--ease-luxe)] group-hover:scale-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
        <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-4 sm:inset-x-8 sm:bottom-8">
          <div>
            <p className="eyebrow text-champagne">
              {c.kicker} · <span className="price">{getCollectionProducts(c).length}</span> formulas
            </p>
            <p className="mt-2 font-serif text-[clamp(2rem,3.2vw,3rem)] leading-none">{c.name}</p>
          </div>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ivory/50 transition-colors duration-500 group-hover:bg-ivory group-hover:text-ink">
            <ArrowRight size={16} />
          </span>
        </div>
      </Link>
    </Reveal>
  );

  return (
    <section className="container-luxe pb-28 sm:pb-40" aria-labelledby="collections-title">
      <div className="flex flex-col gap-6 border-t border-line pt-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Reveal>
            <p className="eyebrow text-taupe">Curated edits</p>
          </Reveal>
          <SplitText id="collections-title" as="h2" text="The _collections_" className="display mt-5 text-[clamp(2.6rem,5.4vw,5.2rem)]" />
        </div>
        <Reveal delay={0.1}>
          <p className="max-w-sm text-umber">Composed around a moment, a concern or a gesture — each one a complete, considered ritual.</p>
        </Reveal>
      </div>

      <div className="mt-12 grid gap-4 lg:grid-cols-12 lg:grid-rows-2 lg:gap-5">
        {tile(hero, "lg:col-span-7 lg:row-span-2 lg:min-h-[720px]", "(min-width: 1024px) 58vw, 100vw")}
        {tile(second, "lg:col-span-5", "(min-width: 1024px) 42vw, 100vw", 0.08)}
        {tile(third, "lg:col-span-5", "(min-width: 1024px) 42vw, 100vw", 0.16)}
      </div>

      <ul className="mt-4 grid border-t border-line sm:grid-cols-3 lg:mt-5">
        {rest.map((c, i) => (
          <Reveal as="li" key={c.slug} delay={i * 0.06} className={`border-b border-line sm:border-b-0 ${i > 0 ? "sm:border-l" : ""}`}>
            <Link href={`/collections/${c.slug}`} className="group flex items-center justify-between gap-4 py-6 sm:px-6 sm:first:pl-0">
              <div>
                <p className="eyebrow text-taupe">{c.kicker}</p>
                <p className="mt-2 font-serif text-3xl leading-none transition-colors group-hover:text-champagne-deep">{c.name}</p>
              </div>
              <span className="price text-sm text-taupe">{getCollectionProducts(c).length}</span>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
