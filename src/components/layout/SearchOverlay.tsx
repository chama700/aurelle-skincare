"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useDeferredValue, useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { matchCategories, matchConcerns, matchIngredients, popularSearches, searchProducts } from "@/lib/search";
import { getBestsellers, getCategoryName, getNewArrivals } from "@/lib/products";
import type { Product } from "@/lib/types";
import { ArrowRight, ClockIcon, CloseIcon, SearchIcon } from "../ui/Icons";
import { EASE } from "../ui/Motion";
import { ProductVisual } from "../product/ProductVisual";
import { PriceTag } from "../product/PriceTag";
import { useFocusTrap } from "./useFocusTrap";

/** Wrap matched terms in <mark> for scannable suggestions. */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (q.length < 2) return <>{text}</>;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-champagne/35 text-inherit">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

export function SearchOverlay() {
  const { searchOpen, setSearchOpen, searches, rememberSearch, clearSearches } = useStore();
  const [q, setQ] = useState("");
  const deferred = useDeferredValue(q);
  const [active, setActive] = useState(-1);
  const router = useRouter();
  const pathname = usePathname();
  const panel = useRef<HTMLDivElement>(null);
  const close = () => setSearchOpen(false);
  useFocusTrap(panel, searchOpen, close);

  useEffect(() => {
    setSearchOpen(false);
  }, [pathname, setSearchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "/" && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSearchOpen]);

  const term = deferred.trim();
  const results = term ? searchProducts(term) : [];
  const cats = term ? matchCategories(term).slice(0, 4) : [];
  const ings = term ? matchIngredients(term).slice(0, 4) : [];
  const concerns = term ? matchConcerns(term).slice(0, 3) : [];
  const hasAny = results.length + cats.length + ings.length + concerns.length > 0;
  const showing: Product[] = term ? results.slice(0, 6) : getBestsellers(4);
  const fallback = [...getBestsellers(3), ...getNewArrivals(3)].filter((p, i, a) => a.indexOf(p) === i).slice(0, 4);

  const submit = (value: string) => {
    const v = value.trim();
    if (!v) return;
    rememberSearch(v);
    close();
    router.push(`/shop?q=${encodeURIComponent(v)}`);
  };

  const go = (href: string, remember?: string) => {
    if (remember) rememberSearch(remember);
    close();
    router.push(href);
  };

  // Keyboard navigation through the product suggestions
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showing.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(showing.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(-1, a - 1));
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      go(`/products/${showing[active].slug}`, q);
    }
  };

  return (
    <AnimatePresence
      onExitComplete={() => {
        setQ("");
        setActive(-1);
      }}
    >
      {searchOpen && (
        <motion.div className="fixed inset-0 z-[80]" initial="hidden" animate="show" exit="hidden">
          <motion.div
            className="absolute inset-0 bg-ink/35 backdrop-blur-[2px]"
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
            transition={{ duration: 0.5 }}
            onClick={close}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label="Search"
            data-lenis-prevent
            className="absolute inset-x-0 top-0 max-h-[100dvh] overflow-y-auto bg-ivory"
            variants={{ hidden: { y: "-100%" }, show: { y: "0%" } }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <div className="container-luxe py-6 sm:py-10">
              <div className="flex items-center justify-between">
                <p className="eyebrow text-taupe">Search AURELLE</p>
                <button type="button" onClick={close} aria-label="Close search" className="-mr-2 flex h-11 w-11 items-center justify-center hover:opacity-60">
                  <CloseIcon size={22} />
                </button>
              </div>
              <form
                role="search"
                className="mt-4 flex items-center gap-4 border-b border-ink pb-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  submit(q);
                }}
              >
                <SearchIcon size={26} className="shrink-0 text-taupe" />
                <label htmlFor="site-search" className="sr-only">
                  Search products, ingredients or concerns
                </label>
                <input
                  id="site-search"
                  data-autofocus
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setActive(-1);
                  }}
                  onKeyDown={onKeyDown}
                  placeholder="Serums, vitamin C, sensitive skin…"
                  className="w-full bg-transparent font-serif text-3xl font-light outline-none placeholder:text-mist sm:text-5xl"
                  autoComplete="off"
                  role="combobox"
                  aria-expanded={showing.length > 0}
                  aria-controls="search-results"
                  aria-activedescendant={active >= 0 ? `sr-${showing[active]?.slug}` : undefined}
                />
                {q && (
                  <button
                    type="button"
                    onClick={() => setQ("")}
                    className="flex h-10 w-10 shrink-0 items-center justify-center text-taupe hover:text-ink"
                    aria-label="Clear search"
                  >
                    <CloseIcon size={18} />
                  </button>
                )}
                {q && (
                  <button type="submit" className="eyebrow hidden shrink-0 items-center gap-2 sm:flex">
                    All results <ArrowRight size={14} />
                  </button>
                )}
              </form>

              {!term && (
                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  {searches.length > 0 && (
                    <div>
                      <div className="mb-3 flex items-center gap-4">
                        <span className="eyebrow text-taupe">Recent</span>
                        <button type="button" onClick={clearSearches} className="eyebrow link-underline-static pb-0.5 !text-[0.55rem] text-taupe hover:text-ink">
                          Clear
                        </button>
                      </div>
                      <ul className="flex flex-wrap gap-2">
                        {searches.map((s) => (
                          <li key={s}>
                            <button
                              type="button"
                              onClick={() => setQ(s)}
                              className="flex items-center gap-2 border border-line-strong px-3.5 py-1.5 text-sm transition-colors hover:border-ink"
                            >
                              <ClockIcon size={13} className="text-taupe" /> {s}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div>
                    <span className="eyebrow mb-3 block text-taupe">Popular</span>
                    <ul className="flex flex-wrap gap-2">
                      {popularSearches.map((s) => (
                        <li key={s}>
                          <button
                            type="button"
                            onClick={() => setQ(s)}
                            className="border border-line-strong px-3.5 py-1.5 text-sm transition-colors hover:border-ink hover:bg-ink hover:text-ivory"
                          >
                            {s}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <div className="mt-10 grid gap-10 lg:grid-cols-12">
                {term && hasAny && (cats.length > 0 || ings.length > 0 || concerns.length > 0) && (
                  <div className="space-y-8 lg:col-span-3">
                    {cats.length > 0 && (
                      <SuggestionGroup title="Categories">
                        {cats.map((c) => (
                          <SuggestionLink key={c.slug} onClick={() => go(`/shop?category=${c.slug}`, q)} count={c.count}>
                            <Highlight text={c.name} query={term} />
                          </SuggestionLink>
                        ))}
                      </SuggestionGroup>
                    )}
                    {ings.length > 0 && (
                      <SuggestionGroup title="Ingredients">
                        {ings.map((i) => (
                          <SuggestionLink key={i.slug} onClick={() => go(`/shop?ingredient=${i.slug}`, q)} count={i.count}>
                            <Highlight text={i.name} query={term} />
                          </SuggestionLink>
                        ))}
                      </SuggestionGroup>
                    )}
                    {concerns.length > 0 && (
                      <SuggestionGroup title="Concerns">
                        {concerns.map((c) => (
                          <SuggestionLink key={c.slug} onClick={() => go(`/shop?concern=${c.slug}`, q)}>
                            <Highlight text={c.name} query={term} />
                          </SuggestionLink>
                        ))}
                      </SuggestionGroup>
                    )}
                  </div>
                )}

                <div className={term && (cats.length || ings.length || concerns.length) ? "lg:col-span-9" : "lg:col-span-12"}>
                  <p className="eyebrow mb-5 text-taupe" aria-live="polite">
                    {term
                      ? results.length
                        ? `${results.length} product${results.length === 1 ? "" : "s"}`
                        : hasAny
                          ? "No products by name — try a suggestion"
                          : `No results for “${term}”`
                      : "Most loved"}
                  </p>
                  {term && !hasAny ? (
                    <div>
                      <p className="max-w-lg text-taupe">
                        Check the spelling, or try an ingredient such as “hyaluronic”, a concern like “redness”, or a texture like “gel”. In the meantime, these are
                        loved by many:
                      </p>
                      <ProductGrid products={fallback} query="" activeIndex={-1} onPick={(p) => go(`/products/${p.slug}`)} />
                    </div>
                  ) : (
                    <ProductGrid products={showing} query={term} activeIndex={active} onPick={(p) => go(`/products/${p.slug}`, term ? q : undefined)} />
                  )}
                  {term && results.length > 6 && (
                    <button type="button" onClick={() => submit(q)} className="eyebrow link-underline-static mt-8 inline-flex items-center gap-2 pb-0.5">
                      View all {results.length} results <ArrowRight size={13} />
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-10 hidden text-xs text-taupe sm:block">
                Tip: press <kbd className="border border-line-strong px-1.5 py-0.5 font-sans">/</kbd> or{" "}
                <kbd className="border border-line-strong px-1.5 py-0.5 font-sans">⌘K</kbd> anywhere to search · ↑↓ to choose · Enter to open
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SuggestionGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="eyebrow mb-3 text-taupe">{title}</p>
      <ul className="space-y-1">{children}</ul>
    </div>
  );
}

function SuggestionLink({ children, onClick, count }: { children: React.ReactNode; onClick: () => void; count?: number }) {
  return (
    <li>
      <button type="button" onClick={onClick} className="group flex w-full items-baseline justify-between gap-3 py-1 text-left font-serif text-xl hover:text-champagne-deep">
        <span>{children}</span>
        {count !== undefined && <span className="price font-sans text-xs text-taupe">{count}</span>}
      </button>
    </li>
  );
}

function ProductGrid({
  products,
  query,
  activeIndex,
  onPick,
}: {
  products: Product[];
  query: string;
  activeIndex: number;
  onPick: (p: Product) => void;
}) {
  return (
    <ul id="search-results" role="listbox" aria-label="Products" className="mt-2 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-6">
      {products.map((p, i) => (
        <motion.li
          key={p.slug}
          id={`sr-${p.slug}`}
          role="option"
          aria-selected={activeIndex === i}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.04 * i }}
        >
          <Link
            href={`/products/${p.slug}`}
            onClick={(e) => {
              e.preventDefault();
              onPick(p);
            }}
            className={`group block ${activeIndex === i ? "outline outline-1 outline-offset-4 outline-ink" : ""}`}
          >
            <div className="relative aspect-[4/5] overflow-hidden" style={{ background: p.visual.tone }}>
              <ProductVisual
                spec={p.visual}
                className="absolute inset-0 h-full w-full transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:scale-105"
              />
            </div>
            <p className="eyebrow mt-3 !text-[0.55rem] text-taupe">{getCategoryName(p.category)}</p>
            <p className="mt-1 font-serif text-lg leading-tight">
              <Highlight text={p.name} query={query} />
            </p>
            <PriceTag product={p} size="sm" showFrom showPercent={false} />
          </Link>
        </motion.li>
      ))}
    </ul>
  );
}
