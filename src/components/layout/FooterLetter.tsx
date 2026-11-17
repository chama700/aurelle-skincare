"use client";

import { usePathname } from "next/navigation";
import { NewsletterForm } from "../ui/NewsletterForm";

/** Footer sign-up. Omitted on the homepage, which closes with its own newsletter section. */
export function FooterLetter() {
  const pathname = usePathname();
  if (pathname === "/") {
    return (
      <div className="lg:col-span-5">
        <p className="eyebrow text-champagne">AURELLE</p>
        <p className="mt-5 max-w-md font-serif text-4xl font-light leading-[1.05] sm:text-5xl">
          Formulated slowly, <span className="text-champagne">in Grasse</span>, since 2014.
        </p>
      </div>
    );
  }
  return (
    <div className="lg:col-span-5">
      <p className="eyebrow text-champagne">The AURELLE letter</p>
      <p className="mt-5 max-w-md font-serif text-4xl font-light leading-[1.05] sm:text-5xl">
        Rituals, research and quiet luxuries — once a month.
      </p>
      <div className="mt-10 max-w-md">
        <NewsletterForm tone="light" source="footer" />
      </div>
    </div>
  );
}
