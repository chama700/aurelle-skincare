import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { getBestsellers } from "@/lib/products";

export default function NotFound() {
  const picks = getBestsellers().slice(0, 3);
  return (
    <section className="container-luxe flex min-h-[90svh] flex-col justify-center pb-24 pt-[calc(112px+4rem)]">
      <p className="eyebrow text-taupe">Error 404</p>
      <h1 className="display mt-5 text-[clamp(3.4rem,9vw,9rem)]">
        This page has <span className="text-umber">evaporated</span>.
      </h1>
      <p className="mt-8 max-w-lg text-lg leading-relaxed text-umber">
        Like the finest essences, some things vanish. Let us guide you back to something lasting.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <ButtonLink href="/" arrow>
          Return home
        </ButtonLink>
        <ButtonLink href="/shop" variant="outline">
          Shop all products
        </ButtonLink>
      </div>
      <ul className="mt-16 flex flex-wrap gap-x-8 gap-y-3 border-t border-line pt-8">
        {picks.map((p) => (
          <li key={p.slug}>
            <Link href={`/products/${p.slug}`} className="link-underline font-serif text-2xl">
              {p.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
