"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import type { Product } from "@/lib/types";
import { ProductVisual } from "./ProductVisual";
import { EASE } from "../ui/Motion";
import { ChevronLeft, ChevronRight, CloseIcon, ExpandIcon } from "../ui/Icons";
import { useFocusTrap } from "../layout/useFocusTrap";
import { BadgeStack, useProductBadges } from "./PriceTag";

type Slide =
  | { kind: "render"; scene: "studio" | "plinth" | "detail"; label: string; caption: string }
  | { kind: "photo"; src: string; label: string; caption: string };

export function ProductGallery({ product }: { product: Product }) {
  const slides: Slide[] = [
    { kind: "render", scene: "studio", label: `${product.name} — front`, caption: "Product" },
    { kind: "render", scene: "plinth", label: `${product.name} — in natural light`, caption: "In natural light" },
    { kind: "photo", src: product.lifestyle, label: `${product.name} — ritual`, caption: "The ritual" },
    { kind: "render", scene: "detail", label: `${product.name} — label detail`, caption: "Label detail" },
    { kind: "photo", src: product.detailImage, label: `${product.name} — texture and mood`, caption: "Mood" },
  ];
  const n = slides.length;
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState(1);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [lightbox, setLightbox] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const badges = useProductBadges(product);

  const go = (i: number) => {
    const next = (i + n) % n;
    setDir(next > active || (active === n - 1 && next === 0) ? 1 : -1);
    setActive(next);
  };

  const renderSlide = (s: Slide, sizes: string, priority = false, contain = false) =>
    s.kind === "render" ? (
      <div className="absolute inset-0" style={{ background: product.visual.tone }}>
        <ProductVisual spec={product.visual} scene={s.scene} className="absolute inset-0 h-full w-full" title={s.label} />
      </div>
    ) : (
      <Image src={s.src} alt={s.label} fill sizes={sizes} priority={priority} className={`tone-warm ${contain ? "object-contain" : "object-cover"}`} />
    );

  const arrows = (light = false) => (
    <>
      {([-1, 1] as const).map((d) => (
        <button
          key={d}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            go(active + d);
          }}
          aria-label={d < 0 ? "Previous image" : "Next image"}
          className={`absolute top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center transition-[opacity,background-color] duration-300 ${
            d < 0 ? "left-3" : "right-3"
          } ${light ? "bg-ivory/10 text-ivory hover:bg-ivory/20" : "bg-ivory/80 opacity-0 backdrop-blur-sm hover:bg-ivory focus-visible:opacity-100 group-hover/stage:opacity-100"}`}
        >
          {d < 0 ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
        </button>
      ))}
    </>
  );

  return (
    <div>
      {/* Desktop: thumbnails + stage */}
      <div className="hidden gap-5 lg:grid lg:grid-cols-[88px_1fr]">
        <div className="flex flex-col gap-3" role="tablist" aria-label="Product images" aria-orientation="vertical">
          {slides.map((s, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={active === i}
              aria-label={s.label}
              onClick={() => go(i)}
              className={`relative aspect-[4/5] overflow-hidden transition-opacity duration-500 ${
                active === i ? "opacity-100 outline outline-1 outline-offset-2 outline-ink" : "opacity-55 hover:opacity-100"
              }`}
            >
              {renderSlide(s, "88px")}
            </button>
          ))}
        </div>
        <div
          className="group/stage relative aspect-[4/5] cursor-zoom-in overflow-hidden outline-none"
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label={`${product.name} images — use arrow keys to navigate, Enter to enlarge`}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(active + 1);
            if (e.key === "ArrowLeft") go(active - 1);
            if (e.key === "Enter") setLightbox(true);
          }}
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
          }}
          onMouseLeave={() => setZoom(null)}
          onClick={() => setLightbox(true)}
        >
          <AnimatePresence initial={false} custom={dir}>
            <motion.div
              key={active}
              className="absolute inset-0"
              custom={dir}
              variants={{
                enter: (d: number) => ({ clipPath: d > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)", zIndex: 2 }),
                center: { clipPath: "inset(0% 0% 0% 0%)", zIndex: 2 },
                exit: { zIndex: 1, opacity: 0.99, transition: { duration: 0.9 } },
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.9, ease: EASE }}
            >
              <div
                className="absolute inset-0 transition-transform duration-500 ease-out"
                style={{
                  transform: zoom ? "scale(1.6)" : "scale(1)",
                  transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : "50% 50%",
                }}
              >
                {renderSlide(slides[active], "(min-width: 1024px) 50vw, 100vw", active === 0)}
              </div>
            </motion.div>
          </AnimatePresence>
          <BadgeStack badges={badges} className="absolute left-4 top-4 z-10" />
          {arrows()}
          <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex items-end justify-between">
            <p className="eyebrow bg-ivory/80 px-2.5 py-1.5 !text-[0.6rem]">
              <span className="price">
                {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
              </span>
              <span className="ml-2 text-taupe">{slides[active].caption}</span>
            </p>
            <span className="flex h-9 w-9 items-center justify-center bg-ivory/80 opacity-0 transition-opacity group-hover/stage:opacity-100" aria-hidden>
              <ExpandIcon size={16} />
            </span>
          </div>
        </div>
      </div>

      {/* Mobile: swipe carousel */}
      <div className="lg:hidden">
        <div className="relative">
          <div
            ref={track}
            className="no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory overflow-x-auto"
            onScroll={(e) => {
              const el = e.currentTarget;
              const i = Math.round(el.scrollLeft / el.clientWidth);
              if (i !== active) setActive(i);
            }}
            aria-label="Product images"
          >
            {slides.map((s, i) => (
              <button
                type="button"
                key={i}
                onClick={() => {
                  setActive(i);
                  setLightbox(true);
                }}
                className="relative aspect-[4/5] w-full shrink-0 snap-center"
                aria-label={`Enlarge image ${i + 1} of ${n}: ${s.caption}`}
              >
                {renderSlide(s, "100vw", i === 0)}
              </button>
            ))}
          </div>
          <BadgeStack badges={badges} className="absolute left-0 top-3" />
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto" role="tablist" aria-label="Choose image">
          {slides.map((s, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={active === i}
              aria-label={`Show image ${i + 1}: ${s.caption}`}
              onClick={() => track.current?.scrollTo({ left: i * track.current.clientWidth, behavior: "smooth" })}
              className={`relative aspect-[4/5] w-14 shrink-0 overflow-hidden transition-opacity ${active === i ? "opacity-100 outline outline-1 outline-offset-2 outline-ink" : "opacity-50"}`}
            >
              {renderSlide(s, "56px")}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {lightbox && (
          <Lightbox
            title={product.name}
            count={n}
            active={active}
            caption={slides[active].caption}
            onClose={() => setLightbox(false)}
            onNav={(d) => {
              go(active + d);
              const el = track.current;
              if (el) el.scrollTo({ left: ((active + d + n) % n) * el.clientWidth });
            }}
            arrows={arrows(true)}
          >
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={active}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <ZoomPane>{renderSlide(slides[active], "100vw", false, true)}</ZoomPane>
              </motion.div>
            </AnimatePresence>
          </Lightbox>
        )}
      </AnimatePresence>
    </div>
  );
}

function Lightbox({
  title,
  count,
  active,
  caption,
  onClose,
  onNav,
  arrows,
  children,
}: {
  title: string;
  count: number;
  active: number;
  caption: string;
  onClose: () => void;
  onNav: (d: 1 | -1) => void;
  arrows: React.ReactNode;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, onClose);
  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} — image ${active + 1} of ${count}`}
      className="fixed inset-0 z-[95] flex flex-col bg-ink text-ivory"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") onNav(1);
        if (e.key === "ArrowLeft") onNav(-1);
      }}
      data-lenis-prevent
    >
      <div className="flex h-16 shrink-0 items-center justify-between px-5">
        <p className="eyebrow !text-[0.6rem] text-ivory/70">
          <span className="price text-ivory">
            {active + 1} / {count}
          </span>
          <span className="ml-3">{caption}</span>
        </p>
        <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 flex h-11 w-11 items-center justify-center hover:opacity-70">
          <CloseIcon size={22} />
        </button>
      </div>
      <div className="group/stage relative flex-1">
        {children}
        {arrows}
      </div>
      <p className="py-4 text-center text-xs text-ivory/50">Click or tap the image to zoom · Arrow keys to navigate · Esc to close</p>
    </motion.div>
  );
}

function ZoomPane({ children }: { children: React.ReactNode }) {
  const [z, setZ] = useState<{ x: number; y: number } | null>(null);
  return (
    <div
      className={`absolute inset-0 overflow-hidden ${z ? "cursor-zoom-out" : "cursor-zoom-in"}`}
      onClick={(e) => {
        if (z) return setZ(null);
        const r = e.currentTarget.getBoundingClientRect();
        setZ({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
      }}
      onMouseMove={(e) => {
        if (!z) return;
        const r = e.currentTarget.getBoundingClientRect();
        setZ({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
      }}
    >
      <div
        className="absolute inset-0 mx-auto max-w-[min(100%,80vh)] transition-transform duration-500 ease-out"
        style={{ transform: z ? "scale(2.2)" : "scale(1)", transformOrigin: z ? `${z.x}% ${z.y}%` : "50% 50%" }}
      >
        {children}
      </div>
    </div>
  );
}
