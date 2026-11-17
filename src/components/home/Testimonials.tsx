"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { testimonials } from "@/lib/reviews";
import { ArrowLeft, ArrowRight, Rating } from "../ui/Icons";
import { EASE, Reveal } from "../ui/Motion";

export function Testimonials() {
  const [[index, dir], setState] = useState<[number, number]>([0, 1]);
  const [paused, setPaused] = useState(false);
  const n = testimonials.length;
  const go = useCallback((d: number) => setState(([i]) => [(i + d + n) % n, d]), [n]);

  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(() => go(1), 7000);
    return () => window.clearTimeout(t);
  }, [index, paused, go]);

  const t = testimonials[index];

  return (
    <section
      className="relative overflow-hidden bg-porcelain py-28 sm:py-40"
      aria-roledescription="carousel"
      aria-label="Client testimonials"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="container-luxe">
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-3">
            <p className="eyebrow text-taupe">In their words</p>
            <div className="mt-8 flex items-center gap-3">
              <span className="font-serif text-6xl font-light leading-none">4.9</span>
              <div>
                <Rating value={4.9} size={13} />
                <p className="mt-1 text-xs text-taupe">From 8,400+ verified reviews</p>
              </div>
            </div>
          </Reveal>

          <div className="lg:col-span-9">
            <div className="relative min-h-[22rem] sm:min-h-[19rem]" aria-live="polite">
              <AnimatePresence mode="wait" custom={dir}>
                <motion.figure
                  key={index}
                  custom={dir}
                  initial={{ opacity: 0, x: dir * 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: dir * -40 }}
                  transition={{ duration: 0.8, ease: EASE }}
                >
                  <span aria-hidden className="block font-serif text-8xl leading-[0.5] text-champagne">
                    &ldquo;
                  </span>
                  <blockquote className="mt-4 font-serif text-[clamp(1.8rem,3.4vw,3.2rem)] font-light leading-[1.15]">
                    {t.quote}
                  </blockquote>
                  <figcaption className="mt-10 flex items-center gap-4">
                    <span className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-full">
                      <Image src={t.avatar} alt="" fill sizes="48px" className="object-cover grayscale-[30%]" />
                    </span>
                    <span>
                      <span className="block text-sm font-medium">{t.author}</span>
                      <span className="block text-sm text-taupe">{t.detail}</span>
                    </span>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>
            </div>

            <div className="mt-12 flex items-center justify-between border-t border-line pt-6">
              <div className="flex gap-2" role="tablist" aria-label="Select testimonial">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    role="tab"
                    aria-selected={i === index}
                    aria-label={`Testimonial ${i + 1} of ${n}`}
                    onClick={() => setState([i, i > index ? 1 : -1])}
                    className="group flex h-8 items-center"
                  >
                    <span className="relative block h-px w-10 overflow-hidden bg-line-strong">
                      {i === index && (
                        <motion.span
                          key={`${index}-${paused}`}
                          className="absolute inset-0 origin-left bg-ink"
                          initial={{ scaleX: paused ? 1 : 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: paused ? 0 : 7, ease: "linear" }}
                        />
                      )}
                    </span>
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous testimonial"
                  className="flex h-12 w-12 items-center justify-center border border-line-strong transition-colors hover:bg-ink hover:text-ivory"
                >
                  <ArrowLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next testimonial"
                  className="flex h-12 w-12 items-center justify-center border border-line-strong transition-colors hover:bg-ink hover:text-ivory"
                >
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
