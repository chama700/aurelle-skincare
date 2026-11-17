import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How AURELLE collects, uses and protects your personal information.",
  alternates: { canonical: "/privacy" },
};

const SECTIONS = [
  {
    h: "Who we are",
    p: [
      "AURELLE Skincare SAS (“AURELLE”, “we”, “us”) is a skincare house registered in Grasse, France, at 14 Boulevard Victor Hugo, 06130 Grasse. We are the controller of the personal data described in this policy.",
      "This website is a demonstration storefront. No real orders are processed and no payment information is transmitted or stored on our servers.",
    ],
  },
  {
    h: "Information we collect",
    p: [
      "Information you give us: your name, email address, delivery address, phone number and order details when you place an order, subscribe to our letter, write a review or contact client care.",
      "Information collected automatically: device and browser type, pages visited and interactions with our website, collected through strictly necessary cookies and — only with your consent — analytics cookies.",
      "On this demonstration site, your bag, wishlist, recently viewed products and demo orders are stored locally in your own browser (localStorage) and never leave your device.",
    ],
  },
  {
    h: "How we use your information",
    p: [
      "To process and deliver your orders, provide client care and handle returns (performance of a contract).",
      "To send our monthly letter and personalised recommendations, only where you have opted in (consent). You may unsubscribe at any time.",
      "To improve our website, prevent fraud and meet our legal and accounting obligations (legitimate interest and legal obligation).",
    ],
  },
  {
    h: "Sharing your information",
    p: [
      "We never sell your personal data. We share it only with trusted processors who help us operate — payment providers, delivery partners, email and hosting services — under contracts that require them to protect it.",
    ],
  },
  {
    h: "International transfers",
    p: [
      "Where data is transferred outside the European Economic Area, we rely on European Commission adequacy decisions or Standard Contractual Clauses to ensure an equivalent level of protection.",
    ],
  },
  {
    h: "How long we keep it",
    p: [
      "Order records are kept for ten years to meet French accounting law. Marketing preferences are kept until you unsubscribe. Client care correspondence is kept for three years.",
    ],
  },
  {
    h: "Your rights",
    p: [
      "Under the GDPR you may access, correct, delete or port your data, object to or restrict its processing, and withdraw consent at any time. To exercise these rights, write to privacy@aurelle.example. You may also lodge a complaint with the CNIL (www.cnil.fr).",
    ],
  },
  {
    h: "Cookies",
    p: [
      "We use strictly necessary cookies to keep your bag and session working. Analytics and marketing cookies are only set with your consent and can be withdrawn at any time.",
    ],
  },
  {
    h: "Changes to this policy",
    p: ["We may update this policy from time to time. The latest version will always be published on this page."],
  },
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title={"Privacy _policy_"}
        crumbs={[{ href: "/", label: "Home" }, { label: "Privacy Policy" }]}
        intro="Last updated 1 October 2026. Your trust matters as much as your skin — here is exactly how we handle your information."
      />
      <section className="container-luxe pb-28 sm:pb-40">
        <div className="grid gap-16 border-t border-line pt-14 lg:grid-cols-12">
          <nav aria-label="Contents" className="lg:col-span-3">
            <ol className="space-y-3 text-sm lg:sticky lg:top-32">
              {SECTIONS.map((s, i) => (
                <li key={s.h}>
                  <a href={`#${slug(s.h)}`} className="link-underline text-umber hover:text-ink">
                    {String(i + 1).padStart(2, "0")} — {s.h}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <article className="max-w-2xl space-y-14 lg:col-span-7 lg:col-start-5">
            {SECTIONS.map((s, i) => (
              <section key={s.h} id={slug(s.h)} className="scroll-mt-32">
                <h2 className="font-serif text-3xl font-light">
                  <span className="mr-3 text-champagne-deep">{String(i + 1).padStart(2, "0")}</span>
                  {s.h}
                </h2>
                {s.p.map((p, j) => (
                  <p key={j} className="mt-4 leading-relaxed text-umber">
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </article>
        </div>
      </section>
    </>
  );
}
