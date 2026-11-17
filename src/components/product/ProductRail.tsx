"use client";

import { useStore } from "@/lib/store";
import { getProductsBySlugs } from "@/lib/products";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { Reveal, SplitText, Stagger, StaggerItem } from "../ui/Motion";

export function ProductRail({
  eyebrow,
  title,
  products,
  className = "",
}: {
  eyebrow: string;
  title: string;
  products: Product[];
  className?: string;
}) {
  if (!products.length) return null;
  return (
    <section className={`container-luxe py-20 sm:py-28 ${className}`}>
      <div className="border-t border-line pt-10">
        <Reveal>
          <p className="eyebrow text-taupe">{eyebrow}</p>
        </Reveal>
        <SplitText as="h2" text={title} className="display mt-5 text-[clamp(2.2rem,4vw,3.8rem)]" />
      </div>
      <Stagger
        as="ul"
        className="no-scrollbar -mx-[var(--gutter)] mt-12 grid auto-cols-[68vw] grid-flow-col gap-4 overflow-x-auto px-[var(--gutter)] sm:mx-0 sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-4"
      >
        {products.map((p) => (
          <StaggerItem as="li" key={p.slug}>
            <ProductCard product={p} />
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

export function RecentlyViewed({ exclude }: { exclude?: string }) {
  const { recent, hydrated } = useStore();
  if (!hydrated) return null;
  const list = getProductsBySlugs(recent.filter((s) => s !== exclude)).slice(0, 4);
  return <ProductRail eyebrow="Your journey" title="Recently _viewed_" products={list} />;
}
