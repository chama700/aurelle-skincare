"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { categories, concernLabels, ingredientLabels, isInStock, productIngredients, products as allProducts, skinTypeLabels } from "@/lib/products";
import { textureLabels } from "@/lib/taxonomy";
import { searchProducts } from "@/lib/search";
import { getPrice, saleFor, isOnOffer } from "@/lib/promotions";
import { defaultVariant } from "@/lib/products";
import { useNow } from "@/lib/hooks";
import type { CategorySlug, Concern, IngredientSlug, Product, SkinType, Texture } from "@/lib/types";
import { ProductCard } from "../product/ProductCard";
import { ChevronDown, CloseIcon, FilterIcon, GridIcon, ListIcon } from "../ui/Icons";
import { EASE } from "../ui/Motion";
import { useFocusTrap } from "../layout/useFocusTrap";

/* ── Configuration ─────────────────────────────────────────── */

const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "best-selling", label: "Best selling" },
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "rating", label: "Highest rated" },
] as const;
type SortId = (typeof SORTS)[number]["id"];

const PRICES = [
  { id: "under-40", label: "Under $40", test: (n: number) => n < 40 },
  { id: "40-70", label: "$40 – $70", test: (n: number) => n >= 40 && n < 70 },
  { id: "70-100", label: "$70 – $100", test: (n: number) => n >= 70 && n < 100 },
  { id: "100-plus", label: "$100 and above", test: (n: number) => n >= 100 },
] as const;

const RATINGS = [
  { id: "4.8", label: "4.8 & up", min: 4.8 },
  { id: "4.5", label: "4.5 & up", min: 4.5 },
  { id: "4", label: "4.0 & up", min: 4 },
] as const;

const PAGE = 12;

type MultiKey = "category" | "skin" | "concern" | "texture" | "ingredient" | "price";
type FlagKey = "stock" | "sale" | "new";
type FacetKey = MultiKey | FlagKey | "rating" | "q";

interface Filters {
  q: string;
  category: string[];
  skin: string[];
  concern: string[];
  texture: string[];
  ingredient: string[];
  price: string[];
  rating: string | null;
  stock: boolean;
  sale: boolean;
  new: boolean;
}

function list(v: string | null) {
  return v ? v.split(",").filter(Boolean) : [];
}

function readFilters(params: URLSearchParams): Filters {
  return {
    q: params.get("q") ?? "",
    category: list(params.get("category")),
    skin: list(params.get("skin")),
    concern: list(params.get("concern")),
    texture: list(params.get("texture")),
    ingredient: list(params.get("ingredient")),
    price: list(params.get("price")),
    rating: params.get("rating"),
    stock: params.get("stock") === "in",
    sale: params.get("sale") === "1",
    new: params.get("new") === "1",
  };
}

function priceOf(p: Product, now: number | null) {
  return getPrice(p, defaultVariant(p), now).price;
}

/** Apply every active facet, optionally skipping one (for live facet counts). */
function applyFilters(base: Product[], f: Filters, now: number | null, skip?: FacetKey) {
  let r = base;
  if (f.category.length && skip !== "category") r = r.filter((p) => f.category.includes(p.category));
  if (f.skin.length && skip !== "skin") r = r.filter((p) => f.skin.some((s) => p.skinTypes.includes(s as SkinType)));
  if (f.concern.length && skip !== "concern") r = r.filter((p) => f.concern.some((c) => p.concerns.includes(c as Concern)));
  if (f.texture.length && skip !== "texture") r = r.filter((p) => f.texture.includes(p.texture));
  if (f.ingredient.length && skip !== "ingredient")
    r = r.filter((p) => f.ingredient.some((i) => productIngredients(p).includes(i as IngredientSlug)));
  if (f.price.length && skip !== "price")
    r = r.filter((p) => f.price.some((id) => PRICES.find((x) => x.id === id)?.test(priceOf(p, now))));
  if (f.rating && skip !== "rating") {
    const min = RATINGS.find((x) => x.id === f.rating)?.min ?? 0;
    r = r.filter((p) => p.rating >= min);
  }
  if (f.stock && skip !== "stock") r = r.filter(isInStock);
  if (f.sale && skip !== "sale") r = r.filter((p) => isOnOffer(p, now));
  if (f.new && skip !== "new") r = r.filter((p) => p.isNew);
  return r;
}

function sortProducts(r: Product[], sort: SortId, now: number | null, hasQuery: boolean) {
  const out = [...r];
  switch (sort) {
    case "best-selling":
      return out.sort((a, b) => b.sales - a.sales);
    case "newest":
      return out.sort((a, b) => b.addedAt.localeCompare(a.addedAt));
    case "price-asc":
      return out.sort((a, b) => priceOf(a, now) - priceOf(b, now));
    case "price-desc":
      return out.sort((a, b) => priceOf(b, now) - priceOf(a, now));
    case "rating":
      return out.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    default:
      if (hasQuery) return out; // keep relevance order
      // Featured: in-stock first, then curated weight (bestsellers, offers, new), then sales
      return out.sort((a, b) => {
        const w = (p: Product) =>
          (isInStock(p) ? 100 : 0) + (p.bestseller ? 8 : 0) + (saleFor(p, now) ? 5 : 0) + (p.isNew ? 4 : 0) + p.sales / 1000;
        return w(b) - w(a);
      });
  }
}

/* ── Component ─────────────────────────────────────────────── */

export function ShopView({
  base = allProducts,
  lock = {},
  emptyHint,
}: {
  /** restrict the catalogue, e.g. to a collection */
  base?: Product[];
  /** facets fixed by the page and hidden from the UI */
  lock?: { category?: CategorySlug; sale?: boolean };
  emptyHint?: ReactNode;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const now = useNow();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const drawer = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  useFocusTrap(drawer, drawerOpen, () => setDrawerOpen(false));

  const parsed = readFilters(new URLSearchParams(params.toString()));
  const f: Filters = {
    ...parsed,
    category: lock.category ? [lock.category] : parsed.category,
    sale: lock.sale ? true : parsed.sale,
  };
  const sort = (SORTS.some((s) => s.id === params.get("sort")) ? params.get("sort") : "featured") as SortId;
  const view = params.get("view") === "list" ? "list" : "grid";
  const filterKey = params.toString();

  // Reset pagination whenever filters change (render-phase pattern, no effect needed)
  const [prevKey, setPrevKey] = useState(filterKey);
  if (prevKey !== filterKey) {
    setPrevKey(filterKey);
    setShown(PAGE);
  }

  const update = (patch: Record<string, string | string[] | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      const value = Array.isArray(v) ? v.join(",") : v;
      if (!value) next.delete(k);
      else next.set(k, value);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const toggle = (key: MultiKey, value: string) => {
    const current = f[key];
    update({ [key]: current.includes(value) ? current.filter((x) => x !== value) : [...current, value] });
  };

  // React Compiler memoizes these derivations
  const allowed = new Set(base.map((p) => p.slug));
  const queryBase = f.q ? searchProducts(f.q).filter((p) => allowed.has(p.slug)) : base;
  const results = sortProducts(applyFilters(queryBase, f, now), sort, now, Boolean(f.q));

  const count = (key: FacetKey, predicate: (p: Product) => boolean) =>
    applyFilters(queryBase, f, now, key).filter(predicate).length;

  const tally = new Map<IngredientSlug, number>();
  base.forEach((p) => productIngredients(p).forEach((i) => tally.set(i, (tally.get(i) ?? 0) + 1)));
  const ingredientOptions = [...tally.entries()].sort((a, b) => b[1] - a[1]).map(([slug]) => slug);

  const categoryOptions = categories.filter((c) => base.some((p) => p.category === c.slug));
  const textureOptions = (Object.keys(textureLabels) as Texture[]).filter((t) => base.some((p) => p.texture === t));

  /* Active chips */
  const chips: { key: string; label: string; clear: () => void }[] = [
    ...(f.q ? [{ key: "q", label: `“${f.q}”`, clear: () => update({ q: null }) }] : []),
    ...(lock.category ? [] : f.category.map((c) => ({ key: `c-${c}`, label: categories.find((x) => x.slug === c)?.name ?? c, clear: () => toggle("category", c) }))),
    ...f.skin.map((s) => ({ key: `s-${s}`, label: `${skinTypeLabels[s as SkinType]} skin`, clear: () => toggle("skin", s) })),
    ...f.concern.map((c) => ({ key: `n-${c}`, label: concernLabels[c as Concern], clear: () => toggle("concern", c) })),
    ...f.texture.map((t) => ({ key: `t-${t}`, label: textureLabels[t as Texture], clear: () => toggle("texture", t) })),
    ...f.ingredient.map((i) => ({ key: `i-${i}`, label: ingredientLabels[i as IngredientSlug], clear: () => toggle("ingredient", i) })),
    ...f.price.map((p) => ({ key: `p-${p}`, label: PRICES.find((x) => x.id === p)?.label ?? p, clear: () => toggle("price", p) })),
    ...(f.rating ? [{ key: "r", label: `Rated ${RATINGS.find((x) => x.id === f.rating)?.label}`, clear: () => update({ rating: null }) }] : []),
    ...(f.stock ? [{ key: "st", label: "In stock", clear: () => update({ stock: null }) }] : []),
    ...(f.sale && !lock.sale ? [{ key: "sa", label: "On sale", clear: () => update({ sale: null }) }] : []),
    ...(f.new ? [{ key: "ne", label: "New arrivals", clear: () => update({ new: null }) }] : []),
  ];

  const clearAll = () =>
    update({ q: null, category: null, skin: null, concern: null, texture: null, ingredient: null, price: null, rating: null, stock: null, sale: null, new: null });

  const visible = results.slice(0, shown);

  const filters = (
    <div>
      <FilterGroup title="Availability & offers" defaultOpen>
        <ToggleRow label="In stock only" checked={f.stock} count={count("stock", isInStock)} onChange={() => update({ stock: f.stock ? null : "in" })} />
        {!lock.sale && (
          <ToggleRow label="On sale" checked={f.sale} count={count("sale", (p) => isOnOffer(p, now))} onChange={() => update({ sale: f.sale ? null : "1" })} />
        )}
        <ToggleRow label="New arrivals" checked={f.new} count={count("new", (p) => Boolean(p.isNew))} onChange={() => update({ new: f.new ? null : "1" })} />
      </FilterGroup>

      {!lock.category && categoryOptions.length > 1 && (
        <FilterGroup title="Category" defaultOpen count={f.category.length}>
          {categoryOptions.map((c) => (
            <CheckRow
              key={c.slug}
              label={c.name}
              checked={f.category.includes(c.slug)}
              count={count("category", (p) => p.category === c.slug)}
              onChange={() => toggle("category", c.slug)}
            />
          ))}
        </FilterGroup>
      )}

      <FilterGroup title="Skin type" defaultOpen count={f.skin.length}>
        {(Object.keys(skinTypeLabels) as SkinType[]).map((s) => (
          <CheckRow
            key={s}
            label={skinTypeLabels[s]}
            checked={f.skin.includes(s)}
            count={count("skin", (p) => p.skinTypes.includes(s))}
            onChange={() => toggle("skin", s)}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Skin concern" defaultOpen count={f.concern.length}>
        {(Object.keys(concernLabels) as Concern[]).map((c) => (
          <CheckRow
            key={c}
            label={concernLabels[c]}
            checked={f.concern.includes(c)}
            count={count("concern", (p) => p.concerns.includes(c))}
            onChange={() => toggle("concern", c)}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Texture" count={f.texture.length} defaultOpen={f.texture.length > 0}>
        <div className="flex flex-wrap gap-2 pt-1">
          {textureOptions.map((t) => {
            const n = count("texture", (p) => p.texture === t);
            const on = f.texture.includes(t);
            return (
              <button
                key={t}
                type="button"
                onClick={() => toggle("texture", t)}
                aria-pressed={on}
                disabled={!n && !on}
                className={`h-9 border px-3.5 text-[0.8rem] transition-colors disabled:opacity-35 ${
                  on ? "border-ink bg-ink text-ivory" : "border-line-strong hover:border-ink"
                }`}
              >
                {textureLabels[t]} <span className={`price ml-1 text-[0.7rem] ${on ? "text-ivory/60" : "text-taupe"}`}>{n}</span>
              </button>
            );
          })}
        </div>
      </FilterGroup>

      <FilterGroup title="Key ingredient" count={f.ingredient.length} defaultOpen={f.ingredient.length > 0}>
        <IngredientList
          options={ingredientOptions}
          selected={f.ingredient}
          count={(i) => count("ingredient", (p) => productIngredients(p).includes(i))}
          onToggle={(i) => toggle("ingredient", i)}
        />
      </FilterGroup>

      <FilterGroup title="Price" count={f.price.length} defaultOpen={f.price.length > 0}>
        {PRICES.map((p) => (
          <CheckRow
            key={p.id}
            label={p.label}
            checked={f.price.includes(p.id)}
            count={count("price", (x) => p.test(priceOf(x, now)))}
            onChange={() => toggle("price", p.id)}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Customer rating" count={f.rating ? 1 : 0} defaultOpen={Boolean(f.rating)}>
        {RATINGS.map((r) => (
          <RadioRow
            key={r.id}
            name="rating"
            label={r.label}
            checked={f.rating === r.id}
            count={count("rating", (p) => p.rating >= r.min)}
            onChange={() => update({ rating: f.rating === r.id ? null : r.id })}
          />
        ))}
      </FilterGroup>
    </div>
  );

  const sortSelect = (
    <label className="relative flex items-center gap-3">
      <span className="eyebrow hidden text-taupe sm:inline">Sort</span>
      <select
        value={sort}
        onChange={(e) => update({ sort: e.target.value === "featured" ? null : e.target.value })}
        className="h-11 cursor-pointer appearance-none bg-transparent pr-6 text-sm outline-none"
        aria-label="Sort products"
      >
        {SORTS.map((s) => (
          <option key={s.id} value={s.id}>
            {s.label}
          </option>
        ))}
      </select>
      <ChevronDown size={14} className="pointer-events-none absolute right-0" />
    </label>
  );

  const countLabel = (
    <span className="price">
      {results.length} {results.length === 1 ? "product" : "products"}
    </span>
  );

  const tabs = !lock.category && categoryOptions.length > 1;
  const allActive = f.category.length === 0;

  return (
    <div className="container-luxe pb-28 sm:pb-40" ref={top}>
      {tabs && (
        <nav aria-label="Categories" className="no-scrollbar -mx-[var(--gutter)] mb-4 overflow-x-auto px-[var(--gutter)]">
          <ul className="flex min-w-max gap-2">
            <li>
              <button
                type="button"
                onClick={() => update({ category: null })}
                aria-pressed={allActive}
                className={`h-10 border px-4 text-[0.82rem] transition-colors ${allActive ? "border-ink bg-ink text-ivory" : "border-line-strong hover:border-ink"}`}
              >
                All <span className={`price ml-1 text-[0.7rem] ${allActive ? "text-ivory/60" : "text-taupe"}`}>{applyFilters(queryBase, f, now, "category").length}</span>
              </button>
            </li>
            {categoryOptions.map((c) => {
              const on = f.category.length === 1 && f.category[0] === c.slug;
              const n = count("category", (p) => p.category === c.slug);
              return (
                <li key={c.slug}>
                  <button
                    type="button"
                    onClick={() => update({ category: on ? null : c.slug })}
                    aria-pressed={on}
                    className={`h-10 border px-4 text-[0.82rem] transition-colors ${on ? "border-ink bg-ink text-ivory" : "border-line-strong hover:border-ink"}`}
                  >
                    {c.name} <span className={`price ml-1 text-[0.7rem] ${on ? "text-ivory/60" : "text-taupe"}`}>{n}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
      {/* Toolbar */}
      <div className="sticky top-[var(--sticky-top)] z-20 transition-[top] duration-700 ease-[var(--ease-luxe)] -mx-[var(--gutter)] mb-8 flex items-center justify-between gap-4 border-y border-line bg-ivory/92 px-[var(--gutter)] py-2 backdrop-blur-md">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="eyebrow flex h-11 items-center gap-2 lg:hidden"
            aria-haspopup="dialog"
          >
            <FilterIcon size={18} /> Filters {chips.length > 0 && <span className="price flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[0.6rem] text-ivory">{chips.length}</span>}
          </button>
          <p className="hidden text-sm text-taupe lg:block" aria-live="polite">
            {countLabel}
          </p>
        </div>
        <div className="flex items-center gap-4 sm:gap-6">
          {sortSelect}
          <div className="hidden items-center border-l border-line pl-4 sm:flex" role="group" aria-label="Layout">
            {(["grid", "list"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => update({ view: v === "grid" ? null : "list" })}
                aria-pressed={view === v}
                aria-label={v === "grid" ? "Grid view" : "List view"}
                className={`flex h-10 w-10 items-center justify-center transition-opacity ${view === v ? "opacity-100" : "opacity-35 hover:opacity-70"}`}
              >
                {v === "grid" ? <GridIcon size={18} /> : <ListIcon size={18} />}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-12 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block" aria-label="Filters">
          <div className="no-scrollbar sticky top-[calc(var(--sticky-top)+84px)] max-h-[calc(100vh-var(--sticky-top)-104px)] transition-[top] duration-700 ease-[var(--ease-luxe)] overflow-y-auto pr-4" data-lenis-prevent>
            <div className="flex items-center justify-between pb-2">
              <p className="font-serif text-2xl">Refine</p>
              {chips.length > 0 && (
                <button type="button" onClick={clearAll} className="eyebrow link-underline-static pb-0.5 text-taupe hover:text-ink">
                  Clear all
                </button>
              )}
            </div>
            {filters}
          </div>
        </aside>

        <div className="min-w-0 lg:col-span-9">
          <AnimatePresence initial={false}>
            {chips.length > 0 && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="overflow-hidden"
              >
                <div className="mb-8 flex flex-wrap items-center gap-2">
                  <AnimatePresence initial={false} mode="popLayout">
                    {chips.map((c) => (
                      <motion.button
                        layout
                        key={c.key}
                        type="button"
                        onClick={c.clear}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.3 }}
                        className="flex h-9 items-center gap-2 border border-line-strong bg-porcelain px-3 text-[0.8rem] transition-colors hover:border-ink"
                        aria-label={`Remove filter ${c.label}`}
                      >
                        {c.label} <CloseIcon size={11} />
                      </motion.button>
                    ))}
                  </AnimatePresence>
                  <button type="button" onClick={clearAll} className="eyebrow link-underline-static ml-2 pb-0.5">
                    Clear all
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="mb-6 text-sm text-taupe lg:hidden" aria-live="polite">
            {countLabel}
          </p>

          {results.length === 0 ? (
            <div className="border border-line px-6 py-20 text-center sm:px-8">
              <p className="font-serif text-4xl">No formulas match — yet.</p>
              <p className="mx-auto mt-4 max-w-md text-taupe">
                {emptyHint ?? "Try removing a filter, or search for an ingredient such as vitamin C, retinal or niacinamide."}
              </p>
              <button type="button" onClick={clearAll} className="eyebrow mt-8 border border-ink px-6 py-3 transition-colors hover:bg-ink hover:text-ivory">
                Clear all filters
              </button>
            </div>
          ) : view === "list" ? (
            <ul className="space-y-8">
              <AnimatePresence initial={false} mode="popLayout">
                {visible.map((p, i) => (
                  <motion.li
                    key={p.slug}
                    layout
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE, delay: Math.min(i % PAGE, 6) * 0.04 } }}
                    exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  >
                    <ProductCard product={p} layout="list" sizes="240px" />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          ) : (
            <ul className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 sm:gap-y-14 xl:grid-cols-3">
              <AnimatePresence initial={false} mode="popLayout">
                {visible.map((p, i) => (
                  <motion.li
                    key={p.slug}
                    layout
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE, delay: Math.min(i % PAGE, 8) * 0.04 } }}
                    exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
                  >
                    <ProductCard product={p} priority={i < 3} sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 33vw, 50vw" />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}

          {results.length > 0 && (
            <div className="mx-auto mt-16 flex max-w-xs flex-col items-center text-center sm:mt-20">
              <p className="price text-sm text-taupe">
                Showing {visible.length} of {results.length}
              </p>
              <div className="mt-3 h-px w-full bg-line-strong">
                <motion.div
                  className="h-px origin-left bg-ink"
                  initial={false}
                  animate={{ scaleX: visible.length / results.length }}
                  transition={{ duration: 0.8, ease: EASE }}
                />
              </div>
              {shown < results.length && (
                <button
                  type="button"
                  onClick={() => setShown((s) => s + PAGE)}
                  className="eyebrow mt-8 h-12 w-full border border-ink transition-colors hover:bg-ink hover:text-ivory"
                >
                  Load {Math.min(PAGE, results.length - shown)} more
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div className="fixed inset-0 z-[85] lg:hidden" initial="hidden" animate="show" exit="hidden">
            <motion.div
              className="absolute inset-0 bg-ink/40"
              variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
              transition={{ duration: 0.4 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div
              ref={drawer}
              role="dialog"
              aria-modal="true"
              aria-label="Filter and sort"
              className="absolute inset-y-0 left-0 flex w-[min(420px,92vw)] flex-col bg-ivory"
              variants={{ hidden: { x: "-100%" }, show: { x: "0%" } }}
              transition={{ duration: 0.6, ease: EASE }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={{ left: 0.5, right: 0 }}
              onDragEnd={(_, info) => {
                if (info.offset.x < -100 || info.velocity.x < -500) setDrawerOpen(false);
              }}
            >
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <p className="font-serif text-2xl">Filter & sort</p>
                <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close filters" className="-mr-2 flex h-11 w-11 items-center justify-center">
                  <CloseIcon size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-2" data-lenis-prevent onPointerDownCapture={(e) => e.stopPropagation()}>
                <FilterGroup title="Sort by" defaultOpen>
                  {SORTS.map((s) => (
                    <RadioRow key={s.id} name="sort-m" label={s.label} checked={sort === s.id} onChange={() => update({ sort: s.id === "featured" ? null : s.id })} />
                  ))}
                </FilterGroup>
                {filters}
              </div>
              <div className="grid grid-cols-2 gap-3 border-t border-line p-5">
                <button type="button" onClick={clearAll} className="eyebrow h-12 border border-ink">
                  Clear all
                </button>
                <button type="button" onClick={() => setDrawerOpen(false)} className="eyebrow h-12 bg-ink text-ivory">
                  Show <span className="price ml-1">{results.length}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Filter primitives ─────────────────────────────────────── */

function FilterGroup({ title, children, defaultOpen = false, count = 0 }: { title: string; children: ReactNode; defaultOpen?: boolean; count?: number }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-line">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-between py-4">
        <span className="eyebrow flex items-center gap-2">
          {title}
          {count > 0 && <span className="price flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[0.55rem] tracking-normal text-ivory">{count}</span>}
        </span>
        <ChevronDown size={14} className={`transition-transform duration-500 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="pb-5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Count({ n }: { n?: number }) {
  if (n === undefined) return null;
  return <span className="price text-xs text-taupe">{n}</span>;
}

function CheckRow({ label, checked, onChange, count }: { label: string; checked: boolean; onChange: () => void; count?: number }) {
  const disabled = count === 0 && !checked;
  return (
    <label className={`group flex items-center gap-3 py-1.5 text-[0.9rem] ${disabled ? "cursor-default opacity-40" : "cursor-pointer"}`}>
      <input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} className="peer sr-only" />
      <span
        aria-hidden
        className="flex h-4 w-4 shrink-0 items-center justify-center border border-line-strong transition-colors peer-checked:border-ink peer-checked:bg-ink peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2 group-hover:border-ink"
      >
        <svg viewBox="0 0 12 12" className={`h-2.5 w-2.5 text-ivory transition-opacity ${checked ? "opacity-100" : "opacity-0"}`}>
          <path d="m2.5 6.2 2.2 2.2 4.8-4.8" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </span>
      <span className={`flex-1 ${checked ? "text-ink" : "text-umber"}`}>{label}</span>
      <Count n={count} />
    </label>
  );
}

function RadioRow({ label, checked, onChange, count, name }: { label: string; checked: boolean; onChange: () => void; count?: number; name: string }) {
  return (
    <label className="group flex cursor-pointer items-center gap-3 py-1.5 text-[0.9rem]">
      <input type="radio" name={name} checked={checked} onChange={onChange} onClick={checked ? onChange : undefined} className="peer sr-only" />
      <span
        aria-hidden
        className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-line-strong transition-colors peer-checked:border-ink peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2 group-hover:border-ink"
      >
        <span className={`h-2 w-2 rounded-full bg-ink transition-transform ${checked ? "scale-100" : "scale-0"}`} />
      </span>
      <span className={`flex-1 ${checked ? "text-ink" : "text-umber"}`}>{label}</span>
      <Count n={count} />
    </label>
  );
}

function ToggleRow({ label, checked, onChange, count }: { label: string; checked: boolean; onChange: () => void; count?: number }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 py-1.5 text-[0.9rem]">
      <span className={`flex-1 ${checked ? "text-ink" : "text-umber"}`}>{label}</span>
      <Count n={count} />
      <input type="checkbox" role="switch" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden
        className="relative h-5 w-9 shrink-0 rounded-full border border-line-strong bg-sand transition-colors peer-checked:border-ink peer-checked:bg-ink peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2"
      >
        <span className={`absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full transition-all duration-300 ${checked ? "left-[18px] bg-ivory" : "left-0.5 bg-ink/60"}`} />
      </span>
    </label>
  );
}

function IngredientList({
  options,
  selected,
  count,
  onToggle,
}: {
  options: IngredientSlug[];
  selected: string[];
  count: (i: IngredientSlug) => number;
  onToggle: (i: IngredientSlug) => void;
}) {
  const [all, setAll] = useState(false);
  const list = all ? options : options.slice(0, 8);
  return (
    <div>
      {list.map((i) => (
        <CheckRow key={i} label={ingredientLabels[i]} checked={selected.includes(i)} count={count(i)} onChange={() => onToggle(i)} />
      ))}
      {options.length > 8 && (
        <button type="button" onClick={() => setAll((v) => !v)} className="eyebrow link-underline-static mt-3 pb-0.5 text-taupe hover:text-ink">
          {all ? "Show fewer" : `Show all ${options.length}`}
        </button>
      )}
    </div>
  );
}
