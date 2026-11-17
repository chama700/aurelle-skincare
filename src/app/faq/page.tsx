import type { Metadata } from "next";
import Link from "next/link";
import { faqs } from "@/lib/content";
import { PageHero } from "@/components/ui/PageHero";
import { AccordionItem } from "@/components/ui/Accordion";
import { Reveal } from "@/components/ui/Motion";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Shipping, returns, ingredients, sustainability — answers to the questions our clients ask most.",
  alternates: { canonical: "/faq" },
};

const slug = (s: string) => s.toLowerCase().replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.flatMap((c) =>
      c.items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
    ),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero
        eyebrow="Client care"
        title={"Questions,\n_answered_"}
        crumbs={[{ href: "/", label: "Home" }, { label: "FAQ" }]}
        intro="Everything you need to know about orders, returns, our formulas and our commitments."
      />
      <section className="container-luxe pb-28 sm:pb-40">
        <div className="grid gap-16 border-t border-line pt-14 lg:grid-cols-12">
          <nav aria-label="FAQ topics" className="lg:col-span-3">
            <ul className="flex flex-wrap gap-x-6 gap-y-3 lg:sticky lg:top-32 lg:flex-col">
              {faqs.map((c) => (
                <li key={c.category}>
                  <a href={`#${slug(c.category)}`} className="eyebrow link-underline pb-1">
                    {c.category}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-20 lg:col-span-8 lg:col-start-5">
            {faqs.map((c) => (
              <Reveal as="section" key={c.category} className="scroll-mt-32" aria-labelledby={`${slug(c.category)}-h`}>
                <div id={slug(c.category)} className="scroll-mt-32" />
                <h2 id={`${slug(c.category)}-h`} className="font-serif text-4xl font-light">
                  {c.category}
                </h2>
                <div className="mt-6 border-t border-line">
                  {c.items.map((i, idx) => (
                    <AccordionItem key={i.q} title={i.q} size="lg" defaultOpen={idx === 0}>
                      <p className="max-w-2xl">{i.a}</p>
                    </AccordionItem>
                  ))}
                </div>
              </Reveal>
            ))}
            <div className="bg-sand p-10">
              <p className="font-serif text-3xl">Still have a question?</p>
              <p className="mt-3 text-umber">Our skin specialists reply within one business day.</p>
              <ButtonLink href="/contact" arrow className="mt-8">
                Contact client care
              </ButtonLink>
              <p className="mt-6 text-sm text-taupe">
                Or read our <Link href="/privacy" className="link-underline-static">privacy policy</Link>.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
