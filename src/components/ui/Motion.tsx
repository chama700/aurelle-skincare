"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type HTMLMotionProps,
  type Variants,
} from "motion/react";
import Image, { type ImageProps } from "next/image";
import { useRef, type ElementType, type ReactNode } from "react";

export const EASE = [0.22, 1, 0.36, 1] as const;

/* ── Reveal: fade + rise when entering the viewport ───────── */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  as = "div",
  amount = 0.25,
  ...rest
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "section" | "li" | "article" | "header" | "p" | "span";
  amount?: number;
} & Omit<HTMLMotionProps<"div">, "children">) {
  const reduce = useReducedMotion();
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 1.1, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Comp>
  );
}

/* ── Stagger container + item ─────────────────────────────── */
const staggerParent: Variants = {
  hidden: {},
  show: (stagger: number = 0.08) => ({ transition: { staggerChildren: stagger } }),
};
const staggerChild: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease: EASE } },
};

export function Stagger({
  children,
  className,
  stagger = 0.08,
  amount = 0.15,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  amount?: number;
  as?: "div" | "ul" | "ol" | "section";
}) {
  const reduce = useReducedMotion();
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      className={className}
      variants={staggerParent}
      custom={stagger}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount }}
    >
      {children}
    </Comp>
  );
}

export function StaggerItem({
  children,
  className,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "li" | "article";
}) {
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp className={className} variants={staggerChild}>
      {children}
    </Comp>
  );
}

/* ── Split headline: each word rises from behind a mask ───── */
export function SplitText({
  text,
  className,
  as = "h2",
  delay = 0,
  stagger = 0.06,
  immediate = false,
  accent = "text-umber",
  id,
}: {
  id?: string;
  text: string;
  /** colour applied to _italic_ words */
  accent?: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  delay?: number;
  stagger?: number;
  /** animate on mount rather than on scroll into view */
  immediate?: boolean;
}) {
  const reduce = useReducedMotion();
  const Tag = as as ElementType;
  const lines = text.split("\n");
  const trigger = immediate ? { animate: "show" } : { whileInView: "show", viewport: { once: true, amount: 0.4 } };

  return (
    <Tag id={id} className={className} aria-label={text.replace(/\n/g, " ").replace(/_/g, "")}>
      <motion.span
        aria-hidden
        className="block"
        initial={reduce ? false : "hidden"}
        {...trigger}
        transition={{ staggerChildren: stagger, delayChildren: delay }}
      >
        {lines.map((line, li) => {
          let italic = false;
          const words = line.split(" ");
          return (
            <span key={li} className="block">
              {words.map((word, wi) => {
                let clean = word;
                if (clean.startsWith("_")) {
                  italic = true;
                  clean = clean.slice(1);
                }
                const isItalic = italic;
                if (clean.endsWith("_") || /_[.,!?;:]$/.test(clean)) {
                  clean = clean.replace(/_([.,!?;:]?)$/, "$1");
                  italic = false;
                }
                return (
                  <span key={`${li}-${wi}`} className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
                    <motion.span
                      className={`inline-block ${isItalic ? accent : ""}`}
                      variants={{
                        hidden: { y: "110%", rotate: 2 },
                        show: { y: "0%", rotate: 0, transition: { duration: 1.15, ease: EASE } },
                      }}
                    >
                      {clean}
                      {wi < words.length - 1 ? "\u00A0" : ""}
                    </motion.span>
                  </span>
                );
              })}
            </span>
          );
        })}
      </motion.span>
    </Tag>
  );
}

/* ── Image reveal: clip-path wipe + settle scale ───────────── */
export function RevealImage({
  className = "",
  imgClassName = "",
  direction = "up",
  delay = 0,
  parallax = 0,
  ...img
}: ImageProps & {
  className?: string;
  imgClassName?: string;
  direction?: "up" | "left" | "right";
  delay?: number;
  /** parallax travel in percent of the frame height */
  parallax?: number;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${parallax}%`, `${parallax}%`]);
  const from =
    direction === "up" ? "inset(100% 0% 0% 0%)" : direction === "left" ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)";

  // The observer sits on an unclipped wrapper: a fully clipped element never reports as intersecting.
  return (
    <motion.div
      ref={ref}
      className={`relative ${className}`}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
    >
      <motion.div
        className="absolute inset-0 overflow-hidden"
        variants={{
          hidden: { clipPath: from },
          show: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.4, ease: EASE, delay } },
        }}
      >
        <motion.div
          className="absolute inset-0"
          style={parallax && !reduce ? { y, scale: 1 + parallax / 50 } : undefined}
        >
          <motion.div
            className="absolute inset-0"
            variants={{
              hidden: { scale: 1.18 },
              show: { scale: 1, transition: { duration: 1.8, ease: EASE, delay } },
            }}
          >
            <Image {...img} alt={img.alt} className={`object-cover ${imgClassName}`} fill={img.fill ?? true} />
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/* ── Parallax wrapper for arbitrary content ───────────────── */
export function Parallax({
  children,
  className,
  speed = 10,
}: {
  children: ReactNode;
  className?: string;
  /** travel in px, positive moves slower than scroll */
  speed?: number;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [speed, -speed]);
  return (
    <motion.div ref={ref} className={className} style={reduce ? undefined : { y }}>
      {children}
    </motion.div>
  );
}

/* ── Thin animated rule ───────────────────────────────────── */
export function Rule({ className = "", delay = 0 }: { className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      aria-hidden
      className={`block h-px origin-left bg-line-strong ${className}`}
      initial={reduce ? false : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.4, ease: EASE, delay }}
    />
  );
}
