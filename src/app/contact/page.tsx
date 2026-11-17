import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal, RevealImage } from "@/components/ui/Motion";
import { ContactForm } from "@/components/forms/ContactForm";

export const metadata: Metadata = {
  title: "Contact & Client Care",
  description: "Reach the AURELLE client care team for product advice, order support or to book a consultation at our Grasse atelier.",
  alternates: { canonical: "/contact" },
};

const DETAILS = [
  { label: "Client care", lines: ["care@aurelle.example", "+33 4 93 00 00 00", "Mon–Fri, 9am–6pm CET"] },
  { label: "The atelier", lines: ["14 Boulevard Victor Hugo", "06130 Grasse, France", "Tue–Sat, 10am–7pm"] },
  { label: "Press", lines: ["press@aurelle.example"] },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Client care"
        title={"We would love\nto _hear from you_"}
        crumbs={[{ href: "/", label: "Home" }, { label: "Contact" }]}
        intro={
          <>
            Product advice, order questions or a consultation at our atelier — our team of skin specialists replies within one
            business day. You may also find an answer in our{" "}
            <Link href="/faq" className="link-underline-static text-ink">
              FAQ
            </Link>
            .
          </>
        }
      />
      <section className="container-luxe pb-28 sm:pb-40">
        <div className="grid gap-16 border-t border-line pt-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
          <aside className="lg:col-span-4 lg:col-start-9">
            <Reveal className="space-y-10">
              {DETAILS.map((d) => (
                <div key={d.label}>
                  <p className="eyebrow text-taupe">{d.label}</p>
                  <address className="mt-3 leading-relaxed">
                    {d.lines.map((l) => (
                      <span key={l} className="block">
                        {l.includes("@") ? (
                          <a href={`mailto:${l}`} className="link-underline">
                            {l}
                          </a>
                        ) : (
                          l
                        )}
                      </span>
                    ))}
                  </address>
                </div>
              ))}
            </Reveal>
            <RevealImage src="/images/pump-tulips.jpg" alt="A pump bottle beside folded towels and pink tulips" sizes="(min-width:1024px) 30vw, 100vw" className="mt-14 aspect-[4/3]" delay={0.2} />
          </aside>
        </div>
      </section>
    </>
  );
}
