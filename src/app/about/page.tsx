import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal, RevealImage, SplitText, Stagger, StaggerItem, Parallax } from "@/components/ui/Motion";
import { ButtonLink } from "@/components/ui/Button";
import { promises } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "AURELLE was founded in Grasse in 2014 by cosmetic chemist Hélène Marchetti to create skincare with the rigour of a laboratory and the soul of a fragrance house.",
  alternates: { canonical: "/about" },
};

const TIMELINE = [
  { year: "2014", title: "A laboratory above a perfumer's atelier", body: "Hélène Marchetti opens a two-room laboratory in the old town of Grasse." },
  { year: "2016", title: "Lumière Hydra Serum", body: "Our first formula — two years and 63 iterations in the making — sells out in eleven days." },
  { year: "2019", title: "Refill, not repurchase", body: "We introduce heavy refillable glass and our first refill pods, cutting packaging by 62%." },
  { year: "2023", title: "Independent clinical testing", body: "Every formula is now evaluated by independent dermatological institutes in Lyon and Milan." },
  { year: "2026", title: "Écran Mineral SPF 50", body: "Forty-one iterations later, an invisible mineral sunscreen for every skin tone." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Our story"
        title={"Science, composed\nlike _fragrance_"}
        crumbs={[{ href: "/", label: "Home" }, { label: "Our Story" }]}
        intro="AURELLE was born in Grasse — the perfume capital of the world — from a simple conviction: skincare should be as rigorous as medicine and as pleasurable as fine fragrance."
      />

      <section className="container-luxe">
        <RevealImage
          src="/images/eucalyptus-serum.jpg"
          alt="A serum dropper resting on a wooden board among linen and eucalyptus"
          sizes="100vw"
          className="aspect-[4/5] sm:aspect-[16/8]"
          imgClassName="tone-warm object-[50%_60%]"
          parallax={10}
        />
      </section>

      <section className="container-luxe py-28 sm:py-40">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="eyebrow text-taupe">Nº 01 — The founder</p>
            </Reveal>
            <SplitText as="h2" text={"“I wanted formulas\nworth _slowing down_ for.”"} className="display mt-5 text-[clamp(2.4rem,4.4vw,4.2rem)] !leading-[1.02]" />
            <Reveal delay={0.1}>
              <p className="mt-8 text-sm text-taupe">Hélène Marchetti, founder & head formulator</p>
            </Reveal>
          </div>
          <Reveal delay={0.15} className="space-y-6 text-[1.05rem] leading-relaxed text-umber lg:col-span-6 lg:col-start-7">
            <p>
              Hélène trained as a cosmetic chemist in Paris and spent a decade developing formulas for some of Europe&rsquo;s
              largest beauty houses. She grew frustrated by an industry that chose between efficacy and pleasure — clinical
              products that felt punishing, or beautiful ones that did very little.
            </p>
            <p>
              In 2014 she returned to Grasse, where she grew up among the jasmine and rose fields, and opened a small
              laboratory above a perfumer&rsquo;s atelier. Her method was simple and uncompromising: start with the most
              researched actives at clinically meaningful concentrations, then compose the texture, scent and ritual with the
              patience of a perfumer.
            </p>
            <p>
              Twelve years later, every AURELLE formula is still developed in that same building, by a team of eleven chemists,
              botanists and dermatologists.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-sand py-28 sm:py-40" aria-labelledby="values-title">
        <div className="container-luxe">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Reveal>
                <p className="eyebrow text-taupe">Nº 02 — Our promises</p>
              </Reveal>
              <SplitText id="values-title" as="h2" text={"Quiet luxury,\n_clear conscience_"} className="display mt-5 text-[clamp(2.4rem,4.4vw,4.2rem)]" />
            </div>
          </div>
          <Stagger className="mt-16 grid gap-px bg-line-strong sm:grid-cols-2 lg:grid-cols-4">
            {promises.map((p, i) => (
              <StaggerItem key={p.title} className="bg-sand p-8 sm:p-10">
                <span className="font-serif text-5xl font-light text-champagne-deep">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-10 font-serif text-2xl">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-umber">{p.body}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="container-luxe py-28 sm:py-40" aria-labelledby="timeline-title">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <Reveal>
                <p className="eyebrow text-taupe">Nº 03 — Milestones</p>
              </Reveal>
              <SplitText id="timeline-title" as="h2" text={"Twelve years\nin _Grasse_"} className="display mt-5 text-[clamp(2.4rem,4.4vw,4.2rem)]" />
              <Parallax speed={30} className="mt-12 hidden w-3/4 lg:block">
                <RevealImage src="/images/botanical.jpg" alt="A single green stem against a white wall" sizes="30vw" className="aspect-[4/5]" />
              </Parallax>
            </div>
          </div>
          <ol className="lg:col-span-6 lg:col-start-7">
            {TIMELINE.map((t, i) => (
              <Reveal as="li" key={t.year} delay={i * 0.05} className="grid grid-cols-[5.5rem_1fr] gap-6 border-t border-line py-10 last:border-b sm:grid-cols-[8rem_1fr]">
                <span className="font-serif text-4xl font-light text-champagne-deep sm:text-5xl">{t.year}</span>
                <div>
                  <h3 className="font-serif text-2xl leading-tight sm:text-3xl">{t.title}</h3>
                  <p className="mt-3 leading-relaxed text-umber">{t.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink py-28 text-ivory sm:py-40">
        <div className="container-luxe grid items-center gap-14 lg:grid-cols-12">
          <RevealImage src="/images/stones.jpg" alt="Warm stones and orchids during a massage ritual" sizes="(min-width:1024px) 45vw, 100vw" className="aspect-[4/3] lg:col-span-6" parallax={8} />
          <div className="lg:col-span-5 lg:col-start-8">
            <Reveal>
              <p className="eyebrow text-champagne">Visit the atelier</p>
            </Reveal>
            <SplitText as="h2" accent="text-champagne" text={"An afternoon\nin _Grasse_"} className="display mt-5 text-[clamp(2.4rem,4.4vw,4.2rem)]" />
            <Reveal delay={0.1}>
              <p className="mt-8 leading-relaxed text-ivory/75">
                Our atelier at 14 Boulevard Victor Hugo welcomes guests for personal skin consultations, formulation
                workshops and seasonal rituals. Appointments are complimentary for members of the AURELLE circle.
              </p>
              <ButtonLink href="/contact" variant="ghost" arrow className="mt-10">
                Book a consultation
              </ButtonLink>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
