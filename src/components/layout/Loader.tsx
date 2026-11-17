"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { EASE } from "../ui/Motion";
import { useStorageItem, writeStorageItem } from "@/lib/hooks";

const KEY = "aurelle:intro";
const LETTERS = "AURELLE".split("");

/**
 * First-visit intro. Rendered on the server so it covers the page from first paint;
 * an inline script in <head> hides it instantly for visitors who have already seen it this session.
 */
export function Loader() {
  const seen = useStorageItem(KEY, "session") === "1";
  const reduce = useReducedMotion();
  const [done, setDone] = useState(false);
  const visible = !seen && !reduce && !done;

  useEffect(() => {
    if (seen || reduce) return;
    const t = window.setTimeout(() => {
      setDone(true);
      writeStorageItem(KEY, "1", "session");
    }, 2100);
    return () => window.clearTimeout(t);
  }, [seen, reduce]);

  useEffect(() => {
    if (visible) document.documentElement.dataset.loading = "1";
    else delete document.documentElement.dataset.loading;
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          data-loader
          aria-hidden
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ivory"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="flex flex-col items-center">
            <div className="flex overflow-hidden font-serif text-5xl font-light tracking-[0.4em] sm:text-7xl">
              {LETTERS.map((l, i) => (
                <motion.span
                  key={i}
                  className="inline-block"
                  initial={{ y: "105%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1, ease: EASE, delay: 0.15 + i * 0.07 }}
                >
                  {l}
                </motion.span>
              ))}
            </div>
            <div className="mt-8 h-px w-40 overflow-hidden bg-line">
              <motion.div
                className="h-px origin-left bg-ink"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1], delay: 0.2 }}
              />
            </div>
            <motion.p
              className="eyebrow mt-6 text-taupe"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.7 }}
            >
              Skincare · Grasse
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export const introScript = `try{if(sessionStorage.getItem("${KEY}")==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.dataset.intro="seen"}}catch(e){}`;
