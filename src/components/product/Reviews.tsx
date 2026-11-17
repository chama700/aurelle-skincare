"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { useStorageItem, writeStorageItem } from "@/lib/hooks";
import type { Product, Review } from "@/lib/types";
import { getReviews } from "@/lib/reviews";
import { Rating, Star } from "../ui/Icons";
import { EASE, Reveal } from "../ui/Motion";

const KEY = (slug: string) => `aurelle:reviews:${slug}`;

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${d} ${months[m - 1]} ${y}`;
}

export function Reviews({ product }: { product: Product }) {
  const seed = useMemo(() => getReviews(product.slug), [product.slug]);
  const raw = useStorageItem(KEY(product.slug));
  const mine = useMemo<Review[]>(() => {
    try {
      return raw ? (JSON.parse(raw) as Review[]) : [];
    } catch {
      return [];
    }
  }, [raw]);
  const [filter, setFilter] = useState<number | null>(null);
  const [writing, setWriting] = useState(false);

  const all = [...mine, ...seed];
  const shown = filter ? all.filter((r) => r.rating === filter) : all;

  // Distribution is modelled on the full review count so the bars feel real
  const dist = useMemo(() => {
    const r = product.rating;
    const five = Math.round(product.reviewCount * Math.min(0.92, (r - 3.6) / 1.45));
    const four = Math.round((product.reviewCount - five) * 0.72);
    const three = Math.round((product.reviewCount - five - four) * 0.6);
    const two = Math.round((product.reviewCount - five - four - three) * 0.55);
    const one = product.reviewCount - five - four - three - two;
    return [five, four, three, two, one];
  }, [product.rating, product.reviewCount]);

  return (
    <section id="reviews" className="container-luxe scroll-mt-32 py-24 sm:py-32" aria-labelledby="reviews-title">
      <div className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Reveal>
            <p className="eyebrow text-taupe">Client reviews</p>
            <h2 id="reviews-title" className="display mt-5 text-[clamp(2.4rem,4vw,3.8rem)]">
              In their <span className="text-umber">words</span>
            </h2>
            <div className="mt-10 flex items-end gap-4">
              <span className="font-serif text-7xl font-light leading-none">{product.rating.toFixed(1)}</span>
              <div className="pb-2">
                <Rating value={product.rating} size={14} />
                <p className="mt-1 text-sm text-taupe">{(product.reviewCount + mine.length).toLocaleString("en-US")} reviews</p>
              </div>
            </div>
            <ul className="mt-8 space-y-2">
              {dist.map((n, i) => {
                const stars = 5 - i;
                const pct = (n / product.reviewCount) * 100;
                return (
                  <li key={stars}>
                    <button
                      type="button"
                      onClick={() => setFilter(filter === stars ? null : stars)}
                      aria-pressed={filter === stars}
                      className={`flex w-full items-center gap-3 text-sm transition-opacity ${filter && filter !== stars ? "opacity-40" : ""}`}
                    >
                      <span className="flex w-8 items-center gap-1 tabular-nums">
                        {stars} <Star size={10} />
                      </span>
                      <span className="relative h-px flex-1 bg-line-strong">
                        <motion.span
                          className="absolute inset-y-0 left-0 bg-ink"
                          initial={{ width: 0 }}
                          whileInView={{ width: `${pct}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1.2, ease: EASE, delay: i * 0.08 }}
                          style={{ height: 1 }}
                        />
                      </span>
                      <span className="w-12 text-right text-taupe tabular-nums">{n.toLocaleString("en-US")}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <button
              type="button"
              onClick={() => setWriting((v) => !v)}
              className="eyebrow mt-10 h-12 border border-ink px-6 transition-colors hover:bg-ink hover:text-ivory"
              aria-expanded={writing}
            >
              {writing ? "Close" : "Write a review"}
            </button>
          </Reveal>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          <AnimatePresence initial={false}>
            {writing && (
              <ReviewForm
                product={product}
                onSubmit={(r) => {
                  writeStorageItem(KEY(product.slug), JSON.stringify([r, ...mine]));
                  setWriting(false);
                  setFilter(null);
                }}
              />
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between border-b border-line pb-4 text-sm text-taupe">
            <span>
              Showing {shown.length} {filter ? `${filter}-star ` : "featured "}
              {shown.length === 1 ? "review" : "reviews"}
            </span>
            {filter && (
              <button type="button" onClick={() => setFilter(null)} className="eyebrow link-underline-static pb-0.5 text-ink">
                Show all
              </button>
            )}
          </div>

          {shown.length === 0 ? (
            <p className="py-10 text-taupe">No featured reviews with this rating yet.</p>
          ) : (
            <ul>
              {shown.map((r, i) => (
                <motion.li
                  key={`${r.author}-${r.date}-${i}`}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: EASE, delay: Math.min(i, 4) * 0.06 }}
                  className="grid gap-4 border-b border-line py-8 sm:grid-cols-[180px_1fr]"
                >
                  <div className="text-sm">
                    <p className="font-medium">{r.author}</p>
                    <p className="text-taupe">{r.location}</p>
                    <p className="mt-2 text-xs text-taupe">Skin: {r.skinType}</p>
                    {r.verified && <p className="mt-1 text-xs text-olive">✓ Verified buyer</p>}
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <Rating value={r.rating} size={12} />
                      <time className="text-xs text-taupe" dateTime={r.date}>
                        {formatDate(r.date)}
                      </time>
                    </div>
                    <p className="mt-3 font-serif text-2xl leading-snug">{r.title}</p>
                    <p className="mt-2 leading-relaxed text-umber">{r.body}</p>
                  </div>
                </motion.li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

function ReviewForm({ product, onSubmit }: { product: Product; onSubmit: (r: Review) => void }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [form, setForm] = useState({ author: "", location: "", title: "", body: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!rating) errs.rating = "Please choose a rating.";
    if (form.author.trim().length < 2) errs.author = "Please add your name.";
    if (form.title.trim().length < 3) errs.title = "Please add a short title.";
    if (form.body.trim().length < 20) errs.body = "Please share at least 20 characters.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const d = new Date();
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    onSubmit({
      productSlug: product.slug,
      author: form.author.trim(),
      location: form.location.trim() || "AURELLE client",
      rating,
      title: form.title.trim(),
      body: form.body.trim(),
      date: iso,
      skinType: "Not specified",
      verified: false,
    });
  };

  const field = (key: keyof typeof form, label: string, multiline = false) => (
    <label className="relative block">
      <span className="eyebrow text-taupe">{label}</span>
      {multiline ? (
        <textarea
          rows={4}
          value={form[key]}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          aria-invalid={Boolean(errors[key])}
          className="field !pt-3 resize-none"
        />
      ) : (
        <input
          value={form[key]}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          aria-invalid={Boolean(errors[key])}
          className="field !pt-2"
        />
      )}
      {errors[key] && <span className="mt-1 block text-xs text-error">{errors[key]}</span>}
    </label>
  );

  return (
    <motion.form
      onSubmit={submit}
      noValidate
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="overflow-hidden"
    >
      <div className="mb-10 grid gap-6 bg-porcelain p-6 sm:grid-cols-2 sm:p-8">
        <div className="sm:col-span-2">
          <p className="font-serif text-2xl">Review {product.name}</p>
          <fieldset className="mt-4">
            <legend className="eyebrow text-taupe">Your rating</legend>
            <div className="mt-2 flex gap-1" onMouseLeave={() => setHover(0)}>
              {[1, 2, 3, 4, 5].map((n) => (
                <label key={n} className="cursor-pointer p-1" onMouseEnter={() => setHover(n)}>
                  <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="peer sr-only" />
                  <span className={`block transition-colors peer-focus-visible:outline peer-focus-visible:outline-1 ${(hover || rating) >= n ? "text-ink" : "text-line-strong"}`}>
                    <Star size={22} />
                  </span>
                  <span className="sr-only">
                    {n} star{n > 1 ? "s" : ""}
                  </span>
                </label>
              ))}
            </div>
            {errors.rating && <span className="text-xs text-error">{errors.rating}</span>}
          </fieldset>
        </div>
        {field("author", "Name")}
        {field("location", "City (optional)")}
        <div className="sm:col-span-2">{field("title", "Title")}</div>
        <div className="sm:col-span-2">{field("body", "Your review", true)}</div>
        <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2">
          <p className="text-xs text-taupe">Demo: your review is saved on this device only.</p>
          <button type="submit" className="eyebrow h-12 bg-ink px-8 text-ivory transition-colors hover:bg-umber">
            Publish review
          </button>
        </div>
      </div>
    </motion.form>
  );
}
