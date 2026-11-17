import Image from "next/image";
import Link from "next/link";
import type { Concern } from "@/lib/types";
import { categories, concernLabels, getProduct, products } from "@/lib/products";
import { PROMO_CONFIG } from "@/lib/promotions";
import { formatPrice } from "@/lib/commerce";
import { ProductVisual } from "../product/ProductVisual";
import { PriceTag } from "../product/PriceTag";
import { ButtonLink } from "../ui/Button";
import { Reveal, SplitText, Stagger, StaggerItem } from "../ui/Motion";
import { ArrowRight, InstagramIcon, LeafIcon, ReturnIcon, ShieldIcon, TruckIcon } from "../ui/Icons";

/* ── Trust bar ───────────────────────────────────────────────── */

const TRUST = [
  { Icon: TruckIcon, title: `Free shipping over ${formatPrice(PROMO_CONFIG.freeShippingThreshold)}`, note: "Dispatched within 24 hours" },
  { Icon: ReturnIcon, title: "30-day returns", note: "Even when opened" },
  { Icon: ShieldIcon, title: "Dermatologically tested", note: "On sensitive skin" },
  { Icon: LeafIcon, title: "Refillable glass", note: "Cruelty-free formulas" },
];

export function TrustBar() {
  return (
    <section aria-label="Our promises" className="border-b border-line bg-porcelain">
      <ul className="container-luxe no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto py-7 lg:grid lg:grid-cols-4 lg:overflow-visible lg:py-8">
        {TRUST.map(({ Icon, title, note }) => (
          <li key={title} className="flex shrink-0 snap-start items-center gap-4 lg:shrink">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sand text-umber">
              <Icon size={18} />
            </span>
            <span className="min-w-0">
              <span className="block font-serif text-[0.9rem] font-medium leading-snug">{title}</span>
              <span className="block text-xs text-taupe">{note}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── Shop by skin goal — bento ───────────────────────────────── */

const GOALS: { concern: Concern; title: string; line: string; image: string; alt: string; area: string }[] = [
  {
    concern: "dehydration",
    title: "Deep hydration",
    line: "Plump, bouncy, comfortable skin",
    image: "/images/home/dew.jpg",
    alt: "Close-up of a cheek covered in fresh water droplets",
    area: "col-span-2 row-span-2 aspect-[4/5] sm:aspect-auto",
  },
  {
    concern: "dark-spots",
    title: "Radiance",
    line: "Brighter, more even-looking tone",
    image: "/images/home/serum-drop.jpg",
    alt: "A drop of golden serum falling from a glass pipette onto a fingertip",
    area: "col-span-1 row-span-2 aspect-[3/5] sm:aspect-auto",
  },
  {
    concern: "fine-lines",
    title: "Fine lines",
    line: "Smoother, firmer-looking",
    image: "/images/home/cream.jpg",
    alt: "A silky swirl of ivory cream",
    area: "col-span-1 aspect-[3/4] sm:aspect-auto",
  },
  {
    concern: "redness",
    title: "Calm & redness",
    line: "Soothed, settled skin",
    image: "/images/home/calm.jpg",
    alt: "A hand resting gently on a calm, bare neck and jawline",
    area: "col-span-2 aspect-[16/10] sm:col-span-1 sm:aspect-auto",
  },
];

export function SkinGoals() {
  const count = (c: Concern) => products.filter((p) => p.concerns.includes(c)).length;
  return (
    <section className="py-24 sm:py-32" aria-labelledby="goals-title">
      <div className="container-luxe">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Reveal>
              <p className="eyebrow text-taupe">Shop by skin goal</p>
            </Reveal>
            <SplitText id="goals-title" as="h2" text={"What does your skin\n_need today?_"} className="display mt-5 text-[clamp(2.4rem,4.6vw,4.4rem)]" />
          </div>
          <Reveal delay={0.1} className="-mx-[var(--gutter)] min-w-0 lg:mx-0">
            <ul className="no-scrollbar flex gap-2 overflow-x-auto px-[var(--gutter)] lg:max-w-xl lg:flex-wrap lg:justify-end lg:overflow-visible lg:px-0" aria-label="Shop by category">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/shop?category=${c.slug}`}
                    className="inline-flex h-10 items-center whitespace-nowrap rounded-full border border-line-strong px-4 text-[0.82rem] transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-ivory"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Stagger className="mt-12 grid grid-cols-2 gap-3 sm:h-[44rem] sm:grid-cols-4 sm:grid-rows-2 sm:gap-4">
          {GOALS.map((g) => (
            <StaggerItem key={g.concern} className={g.area}>
              <Link href={`/shop?concern=${g.concern}`} className="group relative block h-full overflow-hidden rounded-[1.75rem] bg-sand">
                <Image
                  src={g.image}
                  alt={g.alt}
                  fill
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-luxe)] group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/5 to-transparent" />
                <span className="price absolute left-4 top-4 rounded-full bg-ivory/80 px-3 py-1.5 text-[0.7rem] font-medium backdrop-blur-md">
                  {count(g.concern)} formulas
                </span>
                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 text-ivory sm:inset-x-6 sm:bottom-6">
                  <div className="min-w-0">
                    <p className="font-serif text-[1.15rem] font-medium leading-tight sm:text-2xl">{g.title}</p>
                    <p className="mt-1 hidden text-sm text-ivory/85 sm:block">{g.line}</p>
                  </div>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ivory text-ink transition-transform duration-500 ease-[var(--ease-luxe)] group-hover:-rotate-45">
                    <ArrowRight size={15} />
                  </span>
                </div>
                <span className="sr-only">Shop {concernLabels[g.concern]}</span>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ── The everyday ritual ─────────────────────────────────────── */

const STEPS = [
  { n: "01", label: "Cleanse", slug: "douceur-cleansing-gel", note: "Morning & evening, on damp skin" },
  { n: "02", label: "Treat", slug: "solaire-c15-serum", note: "Three drops, pressed in" },
  { n: "03", label: "Moisturise", slug: "velours-daily-moisturizer", note: "Seal in hydration" },
  { n: "04", label: "Protect", slug: "ecran-mineral-spf50", note: "Every morning, last step" },
];

export function EverydayRitual() {
  return (
    <section className="bg-porcelain py-24 sm:py-32" aria-labelledby="ritual-title">
      <div className="container-luxe grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="relative min-w-0 lg:col-span-6">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-sand">
            <Image
              src="/images/home/hands-jar.jpg"
              alt="Hands holding an open frosted glass jar of cream"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-5 left-5 right-5 flex items-center justify-between gap-4 rounded-2xl border border-ivory/70 bg-ivory/75 px-5 py-4 shadow-[0_24px_50px_-30px_rgb(74_44_30/0.5)] backdrop-blur-xl sm:left-auto sm:right-8 sm:w-80">
            <div>
              <p className="eyebrow !text-[0.55rem] text-taupe">The everyday ritual</p>
              <p className="mt-1 font-serif text-[0.95rem] font-medium">4 steps · about 4 minutes</p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-full bg-sand text-umber">
              <LeafIcon size={16} />
            </span>
          </div>
        </Reveal>

        <div className="min-w-0 lg:col-span-6">
          <Reveal>
            <p className="eyebrow text-taupe">How to use it</p>
          </Reveal>
          <SplitText id="ritual-title" as="h2" text={"Four steps.\n_Visible calm._"} className="display mt-5 text-[clamp(2.4rem,4.6vw,4.4rem)]" />
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-md leading-relaxed text-umber">
              No twelve-step routines. Each step does one job well, and the textures are built to layer in seconds.
            </p>
          </Reveal>

          <Stagger className="mt-10 space-y-3">
            {STEPS.map((s) => {
              const p = getProduct(s.slug)!;
              return (
                <StaggerItem key={s.n}>
                  <Link
                    href={`/products/${p.slug}`}
                    className="group flex items-center gap-4 rounded-2xl border border-line bg-ivory p-3 pr-5 transition-[border-color,box-shadow] duration-500 hover:border-line-strong hover:shadow-[0_18px_40px_-28px_rgb(74_44_30/0.45)]"
                  >
                    <span className="relative size-16 shrink-0 overflow-hidden rounded-xl" style={{ background: p.visual.tone }}>
                      <ProductVisual spec={p.visual} className="absolute inset-0 h-full w-full" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="eyebrow !text-[0.55rem] text-taupe">
                        {s.n} · {s.label}
                      </span>
                      <span className="mt-1 block truncate font-serif font-medium">{p.name}</span>
                      <span className="block truncate text-xs text-taupe">{s.note}</span>
                    </span>
                    <PriceTag product={p} size="sm" showPercent={false} className="hidden shrink-0 sm:flex" />
                    <ArrowRight size={15} className="shrink-0 text-taupe transition-transform duration-500 group-hover:translate-x-1 group-hover:text-ink" />
                  </Link>
                </StaggerItem>
              );
            })}
          </Stagger>

          <Reveal delay={0.15} className="mt-9">
            <ButtonLink href="/#routine" arrow className="rounded-full">
              Personalise my routine
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ── Skin diary — editorial moodboard ────────────────────────── */

const DIARY = [
  { src: "/images/home/face-portrait.jpg", alt: "Portrait of a woman with glowing bare skin", cls: "row-span-2", pos: "object-[50%_30%]" },
  { src: "/images/home/diary-robe.jpg", alt: "A smiling woman in a towel wrap pressing cream into her cheek", cls: "lg:col-span-2", pos: "object-[50%_40%]" },
  { src: "/images/home/diary-patches.jpg", alt: "Pink hydrogel eye patches, a clear gel swatch and rose petals", cls: "lg:row-span-2", pos: "object-center" },
  { src: "/images/home/diary-mask.jpg", alt: "A woman applying a soft pink clay mask", cls: "col-span-2", pos: "object-[50%_35%]" },
];

export function SkinDiary() {
  return (
    <section className="py-24 sm:py-32" aria-labelledby="diary-title">
      <div className="container-luxe">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Reveal>
              <p className="eyebrow text-taupe">The skin diary</p>
            </Reveal>
            <SplitText id="diary-title" as="h2" text={"Moments from\n_the ritual_"} className="display mt-5 text-[clamp(2.4rem,4.6vw,4.4rem)]" />
          </div>
          <Reveal delay={0.1}>
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-line-strong px-5 text-sm transition-colors hover:border-ink hover:bg-ink hover:text-ivory"
            >
              <InstagramIcon size={16} /> @aurelle.skin
            </a>
          </Reveal>
        </div>
        <Stagger className="mt-12 grid grid-flow-dense auto-rows-[11rem] grid-cols-2 gap-3 sm:auto-rows-[16rem] sm:gap-4 lg:grid-cols-4">
          {DIARY.map((d) => (
            <StaggerItem key={d.src} className={`group relative overflow-hidden rounded-[1.5rem] bg-sand ${d.cls}`}>
              <Image src={d.src} alt={d.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className={`object-cover ${d.pos} transition-transform duration-[1.4s] ease-[var(--ease-luxe)] group-hover:scale-[1.05]`} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
