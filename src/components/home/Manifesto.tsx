"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { TextLink } from "../ui/Button";
import { Reveal } from "../ui/Motion";

const TEXT =
  "We believe skincare should feel less like a regimen and more like a ritual — a few unhurried minutes, morning and night, with formulas that are as rigorous as they are beautiful.";

function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <span className="relative mr-[0.25em] inline-block">
      <motion.span style={{ opacity }}>{word}</motion.span>
    </span>
  );
}

export function Manifesto() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = TEXT.split(" ");

  return (
    <section className="container-luxe py-28 sm:py-40" aria-label="Our philosophy">
      <div className="grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-3">
          <p className="eyebrow text-taupe">Philosophy</p>
        </Reveal>
        <div className="lg:col-span-9">
          <p ref={ref} className="font-serif text-[clamp(2rem,4.2vw,4.1rem)] font-light leading-[1.12] tracking-[-0.01em] text-ink">
            {reduce
              ? TEXT
              : words.map((w, i) => (
                  <Word key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
                ))}
          </p>
          <Reveal delay={0.1} className="mt-12 flex flex-wrap items-center gap-x-12 gap-y-6">
            <TextLink href="/about">Read our story</TextLink>
            <TextLink href="/ingredients">Explore the ingredients</TextLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
