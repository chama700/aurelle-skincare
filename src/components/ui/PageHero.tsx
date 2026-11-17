import Link from "next/link";
import type { ReactNode } from "react";
import { Reveal, SplitText } from "./Motion";

export interface Crumb {
  href?: string;
  label: string;
}

export function Breadcrumbs({ items, className = "" }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-2 text-xs text-taupe">
        {items.map((c, i) => (
          <li key={i} className="flex items-center gap-2">
            {c.href ? (
              <Link href={c.href} className="link-underline hover:text-ink">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {c.label}
              </span>
            )}
            {i < items.length - 1 && <span aria-hidden>/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHero({
  eyebrow,
  title,
  intro,
  crumbs,
  children,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  crumbs?: Crumb[];
  children?: ReactNode;
  align?: "left" | "center";
}) {
  const center = align === "center";
  return (
    <header className="container-luxe pb-14 pt-[calc(112px+3rem)] sm:pb-20 sm:pt-[calc(112px+4.5rem)]">
      {crumbs && <Breadcrumbs items={crumbs} className={`mb-10 ${center ? "flex justify-center" : ""}`} />}
      <div className={center ? "mx-auto max-w-4xl text-center" : "grid gap-8 lg:grid-cols-12 lg:items-end"}>
        <div className={center ? "" : "lg:col-span-8"}>
          <Reveal>
            <p className="eyebrow text-taupe">{eyebrow}</p>
          </Reveal>
          <SplitText as="h1" immediate delay={0.3} text={title} className="display mt-5 text-[clamp(3rem,7vw,7rem)]" />
        </div>
        {intro && (
          <Reveal delay={0.5} className={center ? "mx-auto mt-8 max-w-xl" : "lg:col-span-4"}>
            <div className="text-[1.05rem] leading-relaxed text-umber">{intro}</div>
          </Reveal>
        )}
      </div>
      {children}
    </header>
  );
}
