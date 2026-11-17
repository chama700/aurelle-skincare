"use client";

import { ButtonLink } from "../ui/Button";
import { Parallax, Reveal, RevealImage, SplitText } from "../ui/Motion";

const STATS = [
  { value: "12", unit: "years", label: "of research in our Grasse laboratory" },
  { value: "35", unit: "formulas", label: "each with a fully disclosed ingredient list" },
  { value: "20", unit: "actives", label: "documented in our open ingredient library" },
];

export function Story() {
  return (
    <section className="container-luxe py-28 sm:py-40" aria-labelledby="story-title">
      <div className="grid items-start gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="relative lg:col-span-6">
          <RevealImage
            src="/images/amber-pedestal.jpg"
            alt="An amber glass dropper bottle on a turned wooden pedestal in soft window light"
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="aspect-[4/5] w-full sm:w-[82%]"
            parallax={8}
          />
          <Parallax speed={60} className="absolute -bottom-14 right-0 w-[46%] sm:-bottom-20 sm:w-[40%]">
            <RevealImage
              src="/images/portrait-freckles.jpg"
              alt="Portrait of a woman with freckles resting her chin on her hand"
              sizes="(min-width: 1024px) 20vw, 45vw"
              className="aspect-[3/4] w-full border-[10px] border-ivory"
              delay={0.25}
            />
          </Parallax>
        </div>

        <div className="pt-16 lg:col-span-5 lg:col-start-8 lg:pt-24">
          <Reveal>
            <p className="eyebrow text-taupe">Our story</p>
          </Reveal>
          <SplitText
            id="story-title"
            as="h2"
            text={"Born among the\n_flower fields_ of Grasse"}
            className="display mt-5 text-[clamp(2.4rem,4.6vw,4.4rem)] !leading-[1]"
          />
          <Reveal delay={0.1}>
            <p className="mt-8 text-[1.05rem] leading-relaxed text-umber">
              AURELLE began in 2014 in a small laboratory above a perfumer&rsquo;s atelier in Grasse. Our founder, a
              cosmetic chemist trained in Paris, set out to create skincare with the efficacy of a clinic and the
              soul of a fragrance house.
            </p>
            <p className="mt-5 text-[1.05rem] leading-relaxed text-umber">
              Today every formula is still developed there — tested by independent dermatologists, bottled in heavy
              refillable glass, and composed with the same patience as fine perfume.
            </p>
          </Reveal>

          <dl className="mt-12 grid grid-cols-3 gap-4 border-t sm:gap-6 border-line pt-8">
            {STATS.map((s, i) => (
              <Reveal key={s.label} delay={0.1 + i * 0.08} className="min-w-0">
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="font-serif text-4xl font-light leading-none sm:text-6xl">{s.value}</span>
                  <span className="ml-1 inline-block font-serif text-lg text-taupe sm:text-xl">{s.unit}</span>
                  <p className="mt-3 text-xs leading-relaxed text-taupe">{s.label}</p>
                </dd>
              </Reveal>
            ))}
          </dl>
          <Reveal delay={0.2} className="mt-12">
            <ButtonLink href="/about" variant="outline" arrow>
              Discover the house
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
