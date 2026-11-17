"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { ButtonLink } from "../ui/Button";
import { EASE, SplitText } from "../ui/Motion";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  // Delay the entrance so it follows the intro loader on first visit
  const d = 0.25;

  return (
    <section ref={ref} className="relative h-[100svh] min-h-[640px] overflow-hidden bg-sand" aria-labelledby="hero-title">
      <motion.div className="absolute inset-0" style={reduce ? undefined : { y: imgY }}>
        <motion.div
          className="absolute inset-0"
          initial={reduce ? false : { scale: 1.16 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.6, ease: EASE, delay: d }}
        >
          <Image
            src="/images/hero.jpg"
            alt="A frosted ivory AURELLE serum with a champagne collar resting on a marble tray beside soft knitwear"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[28%_50%] sm:object-center"
          />
        </motion.div>
      </motion.div>

      {/* Legibility washes */}
      <div className="absolute inset-0 bg-gradient-to-t from-ivory via-ivory/30 to-transparent sm:hidden" />
      <div className="absolute inset-0 hidden bg-gradient-to-l from-ivory/50 via-ivory/0 to-transparent sm:block" />

      <motion.div
        className="container-luxe relative flex h-full flex-col justify-end pb-16 sm:justify-center sm:pb-0 sm:pt-28"
        style={reduce ? undefined : { y: textY, opacity: fade }}
      >
        <div className="sm:ml-auto sm:w-[52%] lg:w-[46%]">
          <motion.p
            className="eyebrow text-umber"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: d + 0.2 }}
          >
            Formulated in Grasse · Nº 01 Lumière
          </motion.p>
          <SplitText
            id="hero-title"
            as="h1"
            immediate
            delay={d + 0.3}
            text={"The quiet\nart of _radiance_"}
            className="display mt-6 text-[clamp(3.4rem,8.4vw,8.5rem)] text-ink"
          />
          <motion.p
            className="mt-8 max-w-md text-[1.05rem] leading-relaxed text-umber"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: EASE, delay: d + 0.9 }}
          >
            Researched actives, composed like fine fragrance. Considered rituals for skin that looks calm,
            luminous and entirely your own.
          </motion.p>
          <motion.div
            className="mt-10 flex flex-wrap gap-3"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: EASE, delay: d + 1.05 }}
          >
            <ButtonLink href="/shop" arrow>
              Shop the collection
            </ButtonLink>
            <ButtonLink href="/about" variant="outline">
              Our philosophy
            </ButtonLink>
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll cue */}
      <motion.div
        className="absolute bottom-8 left-[var(--gutter)] hidden items-center gap-4 sm:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: d + 1.4 }}
        style={reduce ? undefined : { opacity: fade }}
      >
        <span className="relative block h-14 w-px overflow-hidden bg-ink/15">
          <motion.span
            className="absolute inset-x-0 top-0 h-1/2 bg-ink"
            animate={reduce ? undefined : { y: ["-100%", "200%"] }}
            transition={{ duration: 2.2, ease: [0.65, 0, 0.35, 1], repeat: Infinity }}
          />
        </span>
        <span className="eyebrow text-umber">Scroll to discover</span>
      </motion.div>
    </section>
  );
}
