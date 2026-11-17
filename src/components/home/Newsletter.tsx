import { NewsletterForm } from "../ui/NewsletterForm";
import { Reveal, RevealImage, SplitText } from "../ui/Motion";

export function Newsletter() {
  return (
    <section className="bg-sand" aria-labelledby="newsletter-title">
      <div className="grid lg:grid-cols-2">
        <RevealImage
          src="/images/hands-jar.jpg"
          alt="Hands holding an open jar of cream against a white shirt"
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="aspect-[4/3] lg:aspect-auto lg:min-h-[640px]"
          direction="left"
          parallax={6}
        />
        <div className="flex items-center px-[var(--gutter)] py-20 lg:px-20 lg:py-28">
          <div className="max-w-lg">
            <Reveal>
              <p className="eyebrow text-taupe">The AURELLE circle</p>
            </Reveal>
            <SplitText
              id="newsletter-title"
              as="h2"
              text={"10% off your\n_first ritual_"}
              className="display mt-5 text-[clamp(2.6rem,5vw,4.8rem)]"
            />
            <Reveal delay={0.1}>
              <p className="mt-6 leading-relaxed text-umber">
                Join our monthly letter for early access to new formulas, ritual guides from our laboratory and private
                invitations to our Grasse atelier.
              </p>
              <div className="mt-10">
                <NewsletterForm source="home" />
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
