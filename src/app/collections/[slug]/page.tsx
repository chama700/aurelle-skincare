import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { collections, getCollection, getCollectionProducts } from "@/lib/collections";
import { Breadcrumbs } from "@/components/ui/PageHero";
import { Reveal, SplitText } from "@/components/ui/Motion";
import { ShopView } from "@/components/shop/ShopView";
import { TextLink } from "@/components/ui/Button";

export function generateStaticParams() {
  return collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = getCollection(slug);
  if (!c) return { title: "Collection not found" };
  return {
    title: c.name,
    description: c.description,
    alternates: { canonical: `/collections/${c.slug}` },
    openGraph: { title: `${c.name} — AURELLE`, description: c.description, images: [{ url: c.image }] },
  };
}

export default function CollectionPage({ params }: PageProps<"/collections/[slug]">) {
  return (
    <Suspense fallback={<div className="h-[80vh] bg-sand" aria-hidden />}>
      <CollectionContent params={params} />
    </Suspense>
  );
}

async function CollectionContent({ params }: { params: PageProps<"/collections/[slug]">["params"] }) {
  const { slug } = await params;
  const c = getCollection(slug);
  if (!c) notFound();
  const items = getCollectionProducts(c);
  const others = collections.filter((x) => x.slug !== c.slug);

  return (
    <>
      <section className="relative flex min-h-[86svh] items-end overflow-hidden bg-ink text-ivory">
        <Image src={c.image} alt="" fill priority sizes="100vw" className="tone-warm object-cover opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-ink/30" />
        <div className="container-luxe relative pb-16 pt-40 sm:pb-24">
          <Breadcrumbs
            items={[{ href: "/", label: "Home" }, { href: "/collections", label: "Collections" }, { label: c.name }]}
            className="mb-10 [&_a]:text-ivory/70 [&_li]:text-ivory/60 [&_span]:text-ivory"
          />
          <Reveal>
            <p className="eyebrow text-champagne">
              {c.kicker} · {items.length} formulas
            </p>
          </Reveal>
          <SplitText as="h1" immediate delay={0.3} text={c.name} className="display mt-5 text-[clamp(3.4rem,9vw,9rem)]" />
          <Reveal delay={0.5}>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-ivory/80">{c.description}</p>
          </Reveal>
        </div>
      </section>

      <section className="pt-12 sm:pt-16" aria-label={`${c.name} products`}>
        <Suspense fallback={<div className="container-luxe h-[60vh]" aria-hidden />}>
          <ShopView base={items} />
        </Suspense>
      </section>

      <section className="container-luxe pb-28 sm:pb-40" aria-labelledby="more-collections">
        <div className="border-t border-line pt-10">
          <p className="eyebrow text-taupe">Continue exploring</p>
          <h2 id="more-collections" className="display mt-5 text-[clamp(2.2rem,4vw,3.8rem)]">
            Other <span className="text-umber">collections</span>
          </h2>
        </div>
        <ul className="mt-12 grid gap-6 sm:grid-cols-3">
          {others.slice(0, 3).map((o) => (
            <li key={o.slug}>
              <Link href={`/collections/${o.slug}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image src={o.image} alt="" fill sizes="(min-width: 640px) 33vw, 100vw" className="tone-warm object-cover transition-transform duration-[1.4s] ease-[var(--ease-luxe)] group-hover:scale-105" />
                </div>
                <p className="eyebrow mt-5 text-taupe">{o.kicker}</p>
                <p className="mt-2 font-serif text-3xl">{o.name}</p>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-14">
          <TextLink href="/shop">Shop all products</TextLink>
        </div>
      </section>
    </>
  );
}
