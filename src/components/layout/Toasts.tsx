"use client";

import { AnimatePresence, motion } from "motion/react";
import { useStore } from "@/lib/store";
import { EASE } from "../ui/Motion";

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-6 z-[90] flex flex-col items-center gap-2 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, transition: { duration: 0.3 } }}
            transition={{ duration: 0.6, ease: EASE }}
            className="pointer-events-auto flex max-w-full items-center gap-5 bg-ink px-6 py-3.5 text-sm text-ivory shadow-[0_12px_40px_rgba(42,32,26,0.25)]"
          >
            <span className="min-w-0">{t.message}</span>
            {t.action && (
              <button
                type="button"
                onClick={t.action.onClick}
                className="eyebrow shrink-0 border-b border-ivory/40 pb-0.5 !text-[0.6rem] text-champagne transition-colors hover:border-champagne"
              >
                {t.action.label}
              </button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
