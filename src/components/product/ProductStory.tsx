import Link from "next/link";
import type { Product } from "@/lib/types";
import { ingredients } from "@/lib/content";
import { Reveal, RevealImage, SplitText } from "../ui/Motion";

/** Key-ingredient spotlight with percentages and links into the ingredient library. */
export function ProductStory({ product }: { product: Product }) {
  const library = new Set(ingredients.map((i) => i.slug));
  return (
    <section className="bg-sand py-24 sm:py-32" aria-labelledby="formula-title">
      <div className="container-luxe grid items-center gap-14 lg:grid-cols-12">
        <RevealImage
          src={product.lifestyle}
          alt={`${product.name} in an everyday ritual`}
          sizes="(min-width: 1024px) 42vw, 100vw"
          className="aspect-[4/5] lg:col-span-5"
          parallax={8}
        />
        <div className="lg:col-span-6 lg:col-start-7">
          <Reveal>
            <p className="eyebrow text-taupe">Key ingredient spotlight</p>
          </Reveal>
          <SplitText
            id="formula-title"
            as="h2"
            text={product.tagline.replace(/\.$/, "")}
            className="display mt-5 text-[clamp(2.2rem,3.8vw,3.6rem)] !leading-[1.05]"
          />
          <ol className="mt-12">
            {product.keyIngredients.map((k, i) => (
              <Reveal as="li" key={k.name} delay={0.1 + i * 0.08} className="grid grid-cols-[3rem_1fr_auto] gap-4 border-t border-line-strong py-6">
                <span className="font-serif text-3xl font-light text-champagne-deep">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className="font-serif text-2xl leading-tight">{k.name}</p>
                  <p className="mt-2 text-umber">{k.detail}</p>
                  {k.ingredient && library.has(k.ingredient) && (
                    <Link href={`/ingredients#${k.ingredient}`} className="eyebrow link-underline-static mt-3 inline-block pb-0.5 !text-[0.58rem] text-taupe hover:text-ink">
                      In the ingredient library
                    </Link>
                  )}
                </div>
                {k.percent ? <span className="price self-start border border-line-strong px-2 py-1 text-sm">{k.percent}</span> : <span />}
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
