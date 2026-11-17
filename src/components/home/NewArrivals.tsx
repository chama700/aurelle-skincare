import Link from "next/link";
import { getNewArrivals } from "@/lib/products";
import { ProductVisual } from "../product/ProductVisual";
import { PriceTag } from "../product/PriceTag";
import { ProductCard } from "../product/ProductCard";
import { Reveal, SplitText } from "../ui/Motion";
import { TextLink } from "../ui/Button";
import { textureLabels } from "@/lib/taxonomy";

const fmt = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });

/** One large featured launch with an editorial caption, and the next arrivals in a quiet column. */
export function NewArrivals() {
  const [lead, ...others] = getNewArrivals(4);
  if (!lead) return null;
  return (
    <section className="container-luxe py-28 sm:py-40" aria-labelledby="new-title">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <Reveal>
            <p className="eyebrow text-taupe">Just arrived · {fmt.format(new Date(lead.addedAt))}</p>
          </Reveal>
          <SplitText id="new-title" as="h2" text="New _arrivals_" className="display mt-5 text-[clamp(2.6rem,5.4vw,5.2rem)]" />
          <Reveal delay={0.1} className="mt-12">
            <Link href={`/products/${lead.slug}`} className="group relative block aspect-[5/4] overflow-hidden" style={{ background: lead.visual.tone }}>
              <ProductVisual
                spec={lead.visual}
                scene="plinth"
                className="absolute inset-0 h-full w-full transition-transform duration-[1.4s] ease-[var(--ease-luxe)] group-hover:scale-[1.03]"
              />
              <span className="eyebrow absolute left-5 top-5 bg-ink px-2.5 py-1.5 !text-[0.58rem] text-ivory">New</span>
            </Link>
          </Reveal>
          <Reveal delay={0.15} className="mt-8 grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <Link href={`/products/${lead.slug}`} className="font-serif text-4xl leading-tight hover:text-umber">
                {lead.name}
              </Link>
              <p className="mt-2 max-w-md text-umber">{lead.shortDescription}</p>
              <p className="meta mt-3 text-taupe">
                {textureLabels[lead.texture]} · {lead.textureNote}
              </p>
            </div>
            <PriceTag product={lead} size="lg" showFrom />
          </Reveal>
        </div>
        <div className="lg:col-span-4 lg:col-start-9 lg:pt-40">
          <ul className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-1">
            {others.map((p, i) => (
              <Reveal as="li" key={p.slug} delay={0.1 + i * 0.08} className={i === 2 ? "col-span-2 lg:col-span-1" : ""}>
                <ProductCard product={p} aspect="aspect-[5/4]" sizes="(min-width: 1024px) 28vw, 50vw" />
              </Reveal>
            ))}
          </ul>
          <Reveal className="mt-12">
            <TextLink href="/collections/new-arrivals">All new arrivals</TextLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
