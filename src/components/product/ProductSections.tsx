"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useId, useState } from "react";
import type { Finish, Product, Texture } from "@/lib/types";
import { useStore } from "@/lib/store";
import { useNow } from "@/lib/hooks";
import { formatPrice, r2 } from "@/lib/commerce";
import { getCampaign, getPrice, isLive } from "@/lib/promotions";
import { buildFaq } from "@/lib/product-faq";
import { defaultVariant, getBoughtTogether, getRoutineFor, isInStock } from "@/lib/products";
import { finishLabels, ritualSteps, textureLabels, usageLabels } from "@/lib/taxonomy";
import { AccordionItem } from "../ui/Accordion";
import { BenefitIcon, CheckIcon, PlusIcon } from "../ui/Icons";
import { EASE, Reveal } from "../ui/Motion";
import { ProductVisual } from "./ProductVisual";
import { PriceTag } from "./PriceTag";

/* ── Benefits ──────────────────────────────────────────────── */

export function BenefitsBand({ product }: { product: Product }) {
  return (
    <section className="container-luxe py-20 sm:py-28" aria-labelledby="benefits-title">
      <div className="grid gap-10 border-t border-line pt-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-3">
          <p className="eyebrow text-taupe">What it does</p>
          <h2 id="benefits-title" className="display mt-4 text-[clamp(2rem,3vw,2.8rem)]">
            Benefits
          </h2>
        </Reveal>
        <ul className="grid gap-px bg-line sm:grid-cols-2 lg:col-span-9 lg:grid-cols-4">
          {product.benefits.map((b, i) => (
            <Reveal as="li" key={b.text} delay={i * 0.06} className="bg-ivory p-6 sm:p-7">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line-strong text-champagne-deep">
                <BenefitIcon name={b.icon} size={22} />
              </span>
              <p className="mt-6 font-serif text-[1.35rem] leading-snug">{b.text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ── How it works ──────────────────────────────────────────── */

export function HowItWorks({ product }: { product: Product }) {
  const titles = ["On contact", "Within the skin", "Over time"];
  return (
    <section className="bg-ink py-24 text-ivory sm:py-32" aria-labelledby="how-title">
      <div className="container-luxe">
        <div className="grid gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow text-ivory/55">The science, simply</p>
            <h2 id="how-title" className="display mt-5 text-[clamp(2.4rem,4vw,3.8rem)]">
              How it <span className="text-champagne">works</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="self-end lg:col-span-5 lg:col-start-8">
            <p className="text-ivory/70">{product.textureNote}. {finishLabels[product.finish]} finish. {product.scent}.</p>
          </Reveal>
        </div>
        <ol className="mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
          {product.howItWorks.map((text, i) => (
            <Reveal as="li" key={i} delay={0.1 + i * 0.1} className="relative border-t border-ivory/20 pt-8">
              <motion.span
                className="absolute left-0 top-0 h-px origin-left bg-champagne"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, margin: "-15%" }}
                transition={{ duration: 1.4, ease: EASE, delay: 0.3 + i * 0.25 }}
                style={{ width: "100%" }}
              />
              <span className="price font-serif text-5xl font-light text-champagne">{String(i + 1).padStart(2, "0")}</span>
              <p className="eyebrow mt-6 text-ivory/55">{titles[i] ?? `Step ${i + 1}`}</p>
              <p className="mt-3 text-[1.05rem] leading-relaxed text-ivory/85">{text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ── Texture & finish compare (editorial, not clinical) ───── */

const SHEEN: Record<Finish, number> = { matte: 0.04, natural: 0.14, satin: 0.26, dewy: 0.42 };

function Swatch({ texture, id }: { texture: Texture; id: string }) {
  switch (texture) {
    case "gel":
      return (
        <g>
          <path d="M120 210c-20-40 30-90 90-80s110 20 120 60-30 80-100 80-95-20-110-60z" fill="#dfe8e6" opacity="0.55" />
          <path d="M150 190c10-30 60-40 100-30" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.8" fill="none" />
          <ellipse cx="270" cy="230" rx="14" ry="8" fill="#fff" opacity="0.7" />
        </g>
      );
    case "cream":
    case "balm":
      return (
        <g>
          <path d="M110 230c0-50 50-90 110-90s110 40 110 90c0 30-50 45-110 45s-110-15-110-45z" fill={texture === "balm" ? "#f1dfc0" : "#fbf6ee"} />
          <path d="M150 210c30-30 90-40 130-5M170 235c25-15 60-18 90 0" stroke={`url(#${id}-ridge)`} strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M215 150c-6-22 10-36 4-52" stroke="#fbf6ee" strokeWidth="14" strokeLinecap="round" fill="none" />
        </g>
      );
    case "oil":
    case "serum":
      return (
        <g>
          {[
            [150, 190, 26],
            [215, 225, 34],
            [280, 180, 22],
            [250, 130, 14],
            [175, 255, 12],
          ].map(([x, y, r], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={r} fill={texture === "oil" ? "#e2b866" : "#efe2c9"} opacity={texture === "oil" ? 0.75 : 0.8} />
              <ellipse cx={x - r * 0.3} cy={y - r * 0.35} rx={r * 0.3} ry={r * 0.18} fill="#fff" opacity="0.75" />
            </g>
          ))}
        </g>
      );
    case "lotion":
      return (
        <g>
          <path d="M90 220c40-50 180-70 250-20-30 40-200 60-250 20z" fill="#fbf7f0" opacity="0.92" />
          <path d="M140 210c50-20 110-25 160-10" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.9" fill="none" />
        </g>
      );
    case "mist":
      return (
        <g fill="#ffffff">
          {Array.from({ length: 70 }, (_, i) => {
            const a = (i * 137.5 * Math.PI) / 180;
            const rr = 12 + (i % 23) * 5.4;
            return <circle key={i} cx={215 + Math.cos(a) * rr * 1.3} cy={200 + Math.sin(a) * rr * 0.8} r={1.5 + (i % 4)} opacity={0.35 + (i % 5) * 0.12} />;
          })}
        </g>
      );
    case "clay":
      return (
        <g>
          <path d="M100 225c10-55 70-90 130-85s100 45 100 85c-5 35-60 50-120 48s-115-13-110-48z" fill="#d8b2a3" />
          <path d="M140 210c25-20 60-25 95-20" stroke="#c99f8f" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      );
  }
}

export function TextureCompare({ product }: { product: Product }) {
  const [pos, setPos] = useState(50);
  const uid = useId().replace(/:/g, "");
  const sheen = SHEEN[product.finish];
  const skin = "#e7cdb6";

  return (
    <section className="container-luxe py-24 sm:py-32" aria-labelledby="texture-title">
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Reveal>
            <p className="eyebrow text-taupe">Before & after · editorial</p>
            <h2 id="texture-title" className="display mt-5 text-[clamp(2.2rem,3.6vw,3.4rem)]">
              From <span className="text-umber">{textureLabels[product.texture].toLowerCase()}</span> to {finishLabels[product.finish].toLowerCase()}
            </h2>
            <p className="mt-6 max-w-sm leading-relaxed text-umber">
              How {product.name} looks the moment it meets skin, and once it has settled. Drag the handle to compare.
            </p>
            <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-line pt-6 text-sm">
              <div>
                <dt className="eyebrow !text-[0.55rem] text-taupe">On application</dt>
                <dd className="mt-1">{product.textureNote}</dd>
              </div>
              <div>
                <dt className="eyebrow !text-[0.55rem] text-taupe">Once absorbed</dt>
                <dd className="mt-1">{finishLabels[product.finish]} finish</dd>
              </div>
            </dl>
          </Reveal>
        </div>
        <Reveal delay={0.1} className="lg:col-span-7 lg:col-start-6">
          <div className="relative aspect-[4/3] select-none overflow-hidden" style={{ background: skin }}>
            {/* After: settled finish */}
            <svg viewBox="0 0 430 320" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
              <defs>
                <radialGradient id={`${uid}-sheen`} cx="58%" cy="38%" r="55%">
                  <stop offset="0" stopColor="#fff" stopOpacity={sheen} />
                  <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </radialGradient>
                <filter id={`${uid}-grain`}>
                  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
                  <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.32  0 0 0 0 0.25  0 0 0 0.10 0" />
                </filter>
              </defs>
              <rect width="430" height="320" fill={skin} />
              <rect width="430" height="320" filter={`url(#${uid}-grain)`} opacity={1 - sheen} />
              <rect width="430" height="320" fill={`url(#${uid}-sheen)`} />
            </svg>
            {/* Before: product on skin */}
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              <svg viewBox="0 0 430 320" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
                <defs>
                  <linearGradient id={`${uid}-ridge`} x1="0" x2="1">
                    <stop offset="0" stopColor="#e8dccb" />
                    <stop offset="1" stopColor="#fff" />
                  </linearGradient>
                  <filter id={`${uid}-grain2`}>
                    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
                    <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.32  0 0 0 0 0.25  0 0 0 0.14 0" />
                  </filter>
                </defs>
                <rect width="430" height="320" fill="#e2c6ae" />
                <rect width="430" height="320" filter={`url(#${uid}-grain2)`} />
                <Swatch texture={product.texture} id={uid} />
              </svg>
            </div>
            <span className="eyebrow pointer-events-none absolute left-4 top-4 bg-ivory/85 px-2 py-1 !text-[0.55rem]">On application</span>
            <span className="eyebrow pointer-events-none absolute right-4 top-4 bg-ivory/85 px-2 py-1 !text-[0.55rem]">Settled</span>
            <div className="pointer-events-none absolute inset-y-0 w-px bg-ivory" style={{ left: `${pos}%` }}>
              <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-ivory text-ink shadow-[0_6px_20px_rgba(42,32,26,0.2)]">
                <svg viewBox="0 0 20 10" className="h-2.5 w-5" fill="none" stroke="currentColor" strokeWidth="1.2">
                  <path d="M5 1 1 5l4 4M15 1l4 4-4 4" />
                </svg>
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={pos}
              onChange={(e) => setPos(Number(e.target.value))}
              aria-label="Compare texture on application and once settled"
              className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>
          <p className="meta mt-3 text-taupe">Editorial illustration of texture and finish — not a clinical before/after result.</p>
        </Reveal>
      </div>
    </section>
  );
}

/* ── Complete your routine ─────────────────────────────────── */

export function CompleteRoutine({ product }: { product: Product }) {
  const { addManyToCart } = useStore();
  const now = useNow();
  if (product.category === "sets") return null;
  const others = getRoutineFor(product, 3);
  if (!others.length) return null;
  const routine = [...others, product].sort((a, b) => a.ritualStep - b.ritualStep);
  const missing = others.filter(isInStock);
  const bundle = getCampaign("routine-bundle");
  const total = r2(missing.reduce((s, p) => s + getPrice(p, defaultVariant(p), now).price, 0));

  return (
    <section className="bg-sand py-24 sm:py-32" aria-labelledby="routine-title">
      <div className="container-luxe">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Reveal>
            <p className="eyebrow text-taupe">Complete your routine</p>
            <h2 id="routine-title" className="display mt-5 text-[clamp(2.2rem,4vw,3.6rem)]">
              The ritual <span className="text-umber">around it</span>
            </h2>
          </Reveal>
          {missing.length > 0 && (
            <Reveal delay={0.1} className="flex flex-col items-start gap-2 sm:items-end">
              <button
                type="button"
                onClick={() => addManyToCart(missing.map((p) => ({ slug: p.slug })))}
                className="eyebrow h-12 bg-ink px-6 text-ivory transition-colors hover:bg-umber"
              >
                Add the {missing.length} other steps · <span className="price">{formatPrice(total)}</span>
              </button>
              {bundle && isLive(bundle, now) && (
                <p className="meta text-olive">Cleanser + serum + moisturizer in one bag: {bundle.kind === "bundle" ? bundle.percent : 10}% off automatically</p>
              )}
            </Reveal>
          )}
        </div>
        <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {routine.map((p, i) => {
            const current = p.slug === product.slug;
            return (
              <Reveal as="li" key={p.slug} delay={i * 0.07} className={`relative flex flex-col bg-ivory p-5 ${current ? "outline outline-1 outline-ink" : ""}`}>
                <p className="eyebrow flex items-center justify-between text-taupe">
                  <span>
                    Step {p.ritualStep} · {ritualSteps[p.ritualStep]}
                  </span>
                  {current && <span className="text-ink">You&rsquo;re here</span>}
                </p>
                <Link href={`/products/${p.slug}`} className="group relative mt-4 block aspect-square overflow-hidden" style={{ background: p.visual.tone }}>
                  <ProductVisual spec={p.visual} className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-105" />
                </Link>
                <Link href={`/products/${p.slug}`} className="mt-4 font-serif text-xl leading-tight hover:text-umber">
                  {p.name}
                </Link>
                <p className="mt-1 text-xs text-taupe">{usageLabels[p.usage]}</p>
                <PriceTag product={p} size="sm" showFrom className="mt-auto pt-3" />
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* ── Frequently bought together ────────────────────────────── */

export function BoughtTogether({ product }: { product: Product }) {
  const { addManyToCart } = useStore();
  const now = useNow();
  const others = getBoughtTogether(product);
  const all = isInStock(product) ? [product, ...others] : others;
  const [off, setOff] = useState<string[]>([]);
  if (others.length === 0 || all.length < 2) return null;
  const chosen = all.filter((p) => !off.includes(p.slug));
  const priceOf = (p: Product) => getPrice(p, defaultVariant(p), now);
  const total = r2(chosen.reduce((s, p) => s + priceOf(p).price, 0));
  const list = r2(chosen.reduce((s, p) => s + (priceOf(p).compareAt ?? priceOf(p).price), 0));

  return (
    <section className="container-luxe py-24 sm:py-28" aria-labelledby="fbt-title">
      <div className="border-t border-line pt-10">
        <Reveal>
          <p className="eyebrow text-taupe">Frequently bought together</p>
          <h2 id="fbt-title" className="display mt-4 text-[clamp(2rem,3.2vw,3rem)]">
            Often <span className="text-umber">paired</span>
          </h2>
        </Reveal>
        <div className="mt-12 grid items-center gap-10 lg:grid-cols-12">
          <ul className="flex items-center gap-2 sm:gap-4 lg:col-span-7">
            {all.map((p, i) => {
              const on = !off.includes(p.slug);
              return (
                <li key={p.slug} className="flex flex-1 items-center gap-2 sm:gap-4">
                  {i > 0 && <PlusIcon size={16} className="shrink-0 text-taupe" />}
                  <Link
                    href={`/products/${p.slug}`}
                    className={`relative block aspect-[4/5] flex-1 overflow-hidden transition-opacity duration-500 ${on ? "" : "opacity-35"}`}
                    style={{ background: p.visual.tone }}
                    aria-label={p.name}
                  >
                    <ProductVisual spec={p.visual} className="absolute inset-0 h-full w-full" />
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="lg:col-span-5">
            <ul className="space-y-3">
              {all.map((p) => {
                const on = !off.includes(p.slug);
                const v = defaultVariant(p);
                return (
                  <li key={p.slug}>
                    <label className="flex cursor-pointer items-start gap-3 text-sm">
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => setOff((o) => (on ? [...o, p.slug] : o.filter((s) => s !== p.slug)))}
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden
                        className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border border-line-strong transition-colors peer-checked:border-ink peer-checked:bg-ink peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2"
                      >
                        <CheckIcon size={10} className={`text-ivory ${on ? "opacity-100" : "opacity-0"}`} />
                      </span>
                      <span className="flex-1">
                        {p.slug === product.slug ? <span className="text-taupe">This item: </span> : null}
                        {p.name} <span className="text-taupe">· {v.size}</span>
                      </span>
                      <PriceTag product={p} variant={v} size="sm" showPercent={false} />
                    </label>
                  </li>
                );
              })}
            </ul>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
              <p className="price">
                <span className="text-sm text-taupe">Total </span>
                <span className="font-serif text-2xl">{formatPrice(total)}</span>
                {list > total && <s className="ml-2 text-sm text-taupe">{formatPrice(list)}</s>}
              </p>
              <button
                type="button"
                disabled={!chosen.length}
                onClick={() => addManyToCart(chosen.map((p) => ({ slug: p.slug })))}
                className="eyebrow h-12 bg-ink px-6 text-ivory transition-colors hover:bg-umber disabled:bg-line-strong"
              >
                Add {chosen.length === all.length ? "all" : chosen.length} to bag
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Product FAQ (generated from product data) ─────────────── */

export function ProductFAQ({ product }: { product: Product }) {
  const faq = buildFaq(product);
  return (
    <section className="container-luxe py-24 sm:py-28" aria-labelledby="pfaq-title">
      <div className="grid gap-10 border-t border-line pt-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <p className="eyebrow text-taupe">Questions</p>
          <h2 id="pfaq-title" className="display mt-4 text-[clamp(2rem,3.2vw,3rem)]">
            Good to <span className="text-umber">know</span>
          </h2>
          <Link href="/faq" className="eyebrow link-underline-static mt-8 inline-block pb-1">
            All questions
          </Link>
        </Reveal>
        <div className="lg:col-span-8">
          {faq.map((f, i) => (
            <AccordionItem key={f.q} title={f.q} size="lg" defaultOpen={i === 0}>
              <p className="max-w-2xl leading-relaxed">{f.a}</p>
            </AccordionItem>
          ))}
        </div>
      </div>
    </section>
  );
}

