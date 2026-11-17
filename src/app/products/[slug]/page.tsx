import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getBoughtTogether, getProduct, getRelatedProducts, getRoutineFor, products } from "@/lib/products";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchase } from "@/components/product/ProductPurchase";
import { Reviews } from "@/components/product/Reviews";
import { ProductRail, RecentlyViewed } from "@/components/product/ProductRail";
import { ProductStory } from "@/components/product/ProductStory";
import { BenefitsBand, BoughtTogether, CompleteRoutine, HowItWorks, ProductFAQ, TextureCompare } from "@/components/product/ProductSections";
import { buildFaq } from "@/lib/product-faq";
import { getPrice } from "@/lib/promotions";
import { SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: `${product.name} — ${product.subtitle}`,
    description: product.shortDescription,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: `${product.name} — AURELLE`,
      description: product.shortDescription,
      images: [{ url: product.lifestyle, alt: product.name }],
    },
  };
}

function ProductSkeleton() {
  return (
    <div className="container-luxe pt-[calc(112px+3rem)]" aria-hidden>
      <div className="grid gap-16 lg:grid-cols-12">
        <div className="aspect-[4/5] animate-pulse bg-sand lg:col-span-7" />
        <div className="space-y-4 lg:col-span-5">
          <div className="h-4 w-1/3 bg-sand" />
          <div className="h-14 w-4/5 bg-sand" />
          <div className="h-5 w-1/2 bg-sand/70" />
          <div className="mt-10 h-13 w-full bg-sand" />
        </div>
      </div>
    </div>
  );
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: { params: PageProps<"/products/[slug]">["params"] }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const shown = new Set([...getRoutineFor(product, 3), ...getBoughtTogether(product)].map((p) => p.slug));
  const related = getRelatedProducts(product, 16)
    .filter((p) => !shown.has(p.slug))
    .slice(0, 4);
  const url = `${SITE_URL}/products/${product.slug}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.shortDescription,
      image: [`${SITE_URL}${product.lifestyle}`, `${SITE_URL}${product.detailImage}`],
      brand: { "@type": "Brand", name: product.brand },
      sku: product.variants[0].sku,
      category: product.category,
      aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.reviewCount },
      offers: product.variants.map((v) => ({
        "@type": "Offer",
        sku: v.sku,
        name: v.label,
        // Server render assumes configured campaigns are live (see useNow)
        price: getPrice(product, v, null).price,
        priceCurrency: "USD",
        availability: v.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
        url,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: buildFaq(product).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE_URL}/shop` },
        { "@type": "ListItem", position: 3, name: product.name, item: url },
      ],
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="container-luxe pt-[calc(112px+1.5rem)] sm:pt-[calc(112px+3rem)]">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <div className="lg:sticky lg:top-28">
              <ProductGallery product={product} />
            </div>
          </div>
          <div className="lg:col-span-5">
            <ProductPurchase product={product} />
          </div>
        </div>
      </section>
      <BenefitsBand product={product} />
      <ProductStory product={product} />
      <HowItWorks product={product} />
      <TextureCompare product={product} />
      <CompleteRoutine product={product} />
      <BoughtTogether product={product} />
      <Reviews product={product} />
      <ProductFAQ product={product} />
      <ProductRail eyebrow="You may also like" title="Related _formulas_" products={related} />
      <RecentlyViewed exclude={product.slug} />
    </>
  );
}
