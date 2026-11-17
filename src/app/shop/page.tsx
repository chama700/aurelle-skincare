import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/ui/PageHero";
import { ShopView } from "@/components/shop/ShopView";
import { categories, products } from "@/lib/products";

export const metadata: Metadata = {
  title: "Shop All Skincare",
  description:
    "Explore all AURELLE formulas — cleansers, serums, moisturizers, eye care, sunscreens, masks, exfoliators, facial oils and sets. Filter by skin type, concern, texture and ingredient.",
  alternates: { canonical: "/shop" },
};

function GridFallback() {
  return (
    <div className="container-luxe pb-28" aria-hidden>
      <div className="mb-10 h-[68px] border-y border-line" />
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="hidden lg:col-span-3 lg:block" />
        <div className="grid grid-cols-2 gap-x-6 gap-y-16 lg:col-span-9 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i}>
              <div className="aspect-[4/5] animate-pulse bg-sand" />
              <div className="mt-5 h-5 w-2/3 bg-sand" />
              <div className="mt-2 h-4 w-1/2 bg-sand/70" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <>
      <PageHero
        eyebrow={`The collection · ${products.length} formulas · ${categories.length} categories`}
        title={"Shop _all_ skincare"}
        crumbs={[{ href: "/", label: "Home" }, { label: "Shop" }]}
        intro="Every formula is developed in our Grasse laboratory with a fully disclosed ingredient list. Filter by skin type, concern, texture or key ingredient."
      />
      <Suspense fallback={<GridFallback />}>
        <ShopView />
      </Suspense>
    </>
  );
}
