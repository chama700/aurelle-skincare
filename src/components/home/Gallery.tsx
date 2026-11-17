"use client";

import Image from "next/image";
import { getProduct } from "@/lib/products";
import { ProductVisual } from "../product/ProductVisual";
import { InstagramIcon } from "../ui/Icons";
import { Parallax, Reveal, SplitText } from "../ui/Motion";

type Tile =
  | { kind: "photo"; src: string; alt: string; aspect: string }
  | { kind: "product"; slug: string; aspect: string };

/* Four offset columns of two tiles — an editorial masonry */
const COLUMNS: { offset: string; speed: number; tiles: Tile[] }[] = [
  {
    offset: "",
    speed: 20,
    tiles: [
      { kind: "photo", src: "/images/linen-dropper.jpg", alt: "Hand holding a serum bottle against white linen", aspect: "aspect-[3/4]" },
      { kind: "photo", src: "/images/eucalyptus-serum.jpg", alt: "Serum dropper on a wooden board with eucalyptus", aspect: "aspect-square" },
    ],
  },
  {
    offset: "sm:pt-28",
    speed: 55,
    tiles: [
      { kind: "product", slug: "solaire-c15-serum", aspect: "aspect-square" },
      { kind: "photo", src: "/images/cream-drip.jpg", alt: "Cream flowing over an outstretched hand", aspect: "aspect-[3/4]" },
    ],
  },
  {
    offset: "pt-14 sm:pt-6",
    speed: 10,
    tiles: [
      { kind: "photo", src: "/images/portrait-rose.jpg", alt: "Portrait of a woman with a loose bun against a terracotta wall", aspect: "aspect-[3/4]" },
      { kind: "product", slug: "velours-daily-moisturizer", aspect: "aspect-square" },
    ],
  },
  {
    offset: "sm:pt-20",
    speed: 40,
    tiles: [
      { kind: "photo", src: "/images/scrub-jar.jpg", alt: "Open jar of polish in raking sunlight", aspect: "aspect-square" },
      { kind: "photo", src: "/images/stones.jpg", alt: "Warm stones placed along the spine during a massage", aspect: "aspect-[3/4]" },
    ],
  },
];

function TileLink({ t }: { t: Tile }) {
  const p = t.kind === "product" ? getProduct(t.slug)! : null;
  return (
    <a
      href="https://instagram.com"
      target="_blank"
      rel="noreferrer"
      className={`group relative block overflow-hidden ${t.aspect}`}
      style={p ? { background: p.visual.tone } : undefined}
      aria-label={`View on Instagram: ${p ? p.name : t.kind === "photo" ? t.alt : ""}`}
    >
      {t.kind === "photo" ? (
        <Image src={t.src} alt="" fill sizes="(min-width: 640px) 25vw, 50vw" className="tone-warm object-cover transition-transform duration-[1.4s] ease-[var(--ease-luxe)] group-hover:scale-105" />
      ) : (
        <ProductVisual spec={p!.visual} scene="plinth" className="absolute inset-0 h-full w-full transition-transform duration-[1.4s] ease-[var(--ease-luxe)] group-hover:scale-105" />
      )}
      <span className="absolute inset-0 flex items-center justify-center bg-ink/0 text-ivory opacity-0 transition-all duration-500 group-hover:bg-ink/30 group-hover:opacity-100">
        <InstagramIcon size={28} />
      </span>
    </a>
  );
}

export function Gallery() {
  return (
    <section className="container-luxe py-28 sm:py-40" aria-labelledby="gallery-title">
      <div className="flex flex-col items-center text-center">
        <Reveal>
          <p className="eyebrow text-taupe">@aurelle.skin</p>
        </Reveal>
        <SplitText id="gallery-title" as="h2" text="Rituals, _shared_" className="display mt-5 text-[clamp(2.6rem,5.4vw,5.2rem)]" />
        <Reveal delay={0.1}>
          <p className="mt-6 max-w-md text-umber">Tag #AurelleRitual for a chance to be featured in our monthly letter.</p>
        </Reveal>
      </div>

      <div className="mt-16 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
        {COLUMNS.map((col, i) => (
          <Parallax key={i} speed={col.speed} className={col.offset}>
            <ul className="flex flex-col gap-3 sm:gap-5">
              {col.tiles.map((t, j) => (
                <li key={j}>
                  <TileLink t={t} />
                </li>
              ))}
            </ul>
          </Parallax>
        ))}
      </div>
    </section>
  );
}
