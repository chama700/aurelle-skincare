"use client";

import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { useStore } from "@/lib/store";
import { concernLabels, defaultVariant, getCategoryName, isInStock, skinTypeLabels } from "@/lib/products";
import { textureLabels } from "@/lib/taxonomy";
import { ProductVisual } from "./ProductVisual";
import { WishlistButton } from "./WishlistButton";
import { BadgeStack, PriceTag, PromoHint, useProductBadges } from "./PriceTag";
import { EyeIcon, PlusIcon, Rating } from "../ui/Icons";

export function ProductCard({
  product,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  aspect = "aspect-[4/5]",
  layout = "grid",
  priority = false,
}: {
  product: Product;
  sizes?: string;
  aspect?: string;
  layout?: "grid" | "list";
  priority?: boolean;
}) {
  const { addToCart, setQuickView } = useStore();
  const v = defaultVariant(product);
  const href = `/products/${product.slug}`;
  const badges = useProductBadges(product);
  const available = isInStock(product);
  const multi = product.variants.length > 1;

  const quickAdd = () => (multi ? setQuickView(product.slug) : addToCart(product.slug, v.id, 1));

  const media = (
    <div className={`relative ${aspect} overflow-hidden`} style={{ background: product.visual.tone }}>
      <Link href={href} className="absolute inset-0 block" aria-label={product.name} tabIndex={-1}>
        <ProductVisual
          spec={product.visual}
          className={`absolute inset-0 h-full w-full transition-transform duration-[1.2s] ease-[var(--ease-luxe)] group-hover/card:scale-[1.05] ${
            available ? "" : "opacity-70 grayscale-[0.3]"
          }`}
        />
        {/* Editorial image revealed on hover (pointer devices only) */}
        <div className="absolute inset-0 hidden [clip-path:inset(100%_0_0_0)] transition-[clip-path] duration-[0.9s] ease-[var(--ease-luxe)] group-hover/card:[clip-path:inset(0_0_0_0)] [@media(hover:hover)]:block">
          <Image
            src={product.lifestyle}
            alt=""
            fill
            sizes={sizes}
            priority={priority}
            className="tone-warm scale-110 object-cover transition-transform duration-[1.4s] ease-[var(--ease-luxe)] group-hover/card:scale-100"
          />
        </div>
      </Link>

      <BadgeStack badges={badges} className="absolute left-2.5 top-2.5 sm:left-3.5 sm:top-3.5" />

      <WishlistButton
        slug={product.slug}
        name={product.name}
        className="absolute right-1.5 top-1.5 h-10 w-10 transition-colors hover:bg-ivory/70 sm:right-2.5 sm:top-2.5"
      />

      {/* Pointer devices: quick view + quick add slide up together */}
      <div className="absolute inset-x-3 bottom-3 hidden translate-y-[calc(100%+1rem)] gap-1.5 transition-transform duration-700 ease-[var(--ease-luxe)] focus-within:translate-y-0 group-hover/card:translate-y-0 [@media(hover:hover)]:flex">
        <button
          type="button"
          onClick={() => setQuickView(product.slug)}
          className="flex h-11 w-11 shrink-0 items-center justify-center bg-ivory transition-colors hover:bg-ink hover:text-ivory"
          aria-label={`Quick view ${product.name}`}
        >
          <EyeIcon size={17} />
        </button>
        <button
          type="button"
          onClick={quickAdd}
          disabled={!available}
          className="eyebrow flex h-11 flex-1 items-center justify-between bg-ivory px-4 !text-[0.6rem] transition-colors hover:bg-ink hover:text-ivory disabled:cursor-not-allowed disabled:opacity-80 disabled:hover:bg-ivory disabled:hover:text-taupe"
          aria-label={available ? (multi ? `Choose a size of ${product.name}` : `Add ${product.name}, ${v.label}, to bag`) : `${product.name} is sold out`}
        >
          <span>{available ? (multi ? "Choose size" : "Quick add") : "Sold out"}</span>
          <span className="price normal-case tracking-normal">{v.size}</span>
        </button>
      </div>

      {/* Touch devices: compact add */}
      {available && (
        <button
          type="button"
          onClick={quickAdd}
          className="absolute bottom-2 right-2 flex h-10 w-10 items-center justify-center bg-ivory/90 [@media(hover:hover)]:hidden"
          aria-label={multi ? `Choose a size of ${product.name}` : `Add ${product.name} to bag`}
        >
          <PlusIcon size={18} />
        </button>
      )}
    </div>
  );

  if (layout === "list") {
    return (
      <article className="group/card grid grid-cols-[minmax(120px,38%)_1fr] gap-5 border-b border-line pb-8 sm:grid-cols-[240px_1fr] sm:gap-10">
        {media}
        <div className="flex min-w-0 flex-col py-1">
          <p className="eyebrow text-taupe">{getCategoryName(product.category)}</p>
          <h3 className="mt-2 font-serif text-2xl leading-[1.1] sm:text-[2rem]">
            <Link href={href} className="hover:text-umber">
              {product.name}
            </Link>
          </h3>
          <p className="mt-1 text-sm text-taupe">{product.subtitle}</p>
          <div className="mt-3 flex items-center gap-2 text-xs text-taupe">
            <Rating value={product.rating} size={11} />
            <span className="price">
              {product.rating.toFixed(1)} ({product.reviewCount.toLocaleString("en-US")})
            </span>
          </div>
          <p className="mt-4 hidden max-w-xl text-[0.95rem] leading-relaxed text-umber sm:block">{product.shortDescription}</p>
          <dl className="mt-4 hidden flex-wrap gap-x-6 gap-y-1 text-xs text-taupe md:flex">
            <div className="flex gap-1.5">
              <dt>Texture</dt>
              <dd className="text-ink">{textureLabels[product.texture]}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt>For</dt>
              <dd className="text-ink">{product.skinTypes.length === 5 ? "All skin types" : product.skinTypes.map((s) => skinTypeLabels[s]).join(", ")}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt>Targets</dt>
              <dd className="text-ink">{product.concerns.slice(0, 2).map((c) => concernLabels[c]).join(", ")}</dd>
            </div>
          </dl>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-5">
            <div>
              <PriceTag product={product} showFrom size="md" />
              <PromoHint product={product} className="mt-1" />
            </div>
            <button
              type="button"
              onClick={quickAdd}
              disabled={!available}
              className="eyebrow h-11 border border-ink px-5 transition-colors hover:bg-ink hover:text-ivory disabled:border-line-strong disabled:text-taupe disabled:hover:bg-transparent"
            >
              {available ? (multi ? "Choose size" : "Add to bag") : "Sold out"}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group/card relative">
      {media}
      <div className="mt-4 flex flex-col gap-1 sm:mt-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-[1.2rem] leading-[1.15] sm:text-[1.4rem]">
            <Link href={href} className="hover:text-umber">
              {product.name}
            </Link>
          </h3>
        </div>
        <p className="text-[0.8rem] leading-snug text-taupe">{product.subtitle}</p>
        <PriceTag product={product} showFrom size="sm" className="mt-1.5" />
        <div className="mt-1 flex items-center gap-2 text-[0.7rem] text-taupe">
          <Rating value={product.rating} size={10} />
          <span className="price">({product.reviewCount.toLocaleString("en-US")})</span>
        </div>
        <PromoHint product={product} className="mt-0.5 !text-[0.7rem]" />
      </div>
    </article>
  );
}
