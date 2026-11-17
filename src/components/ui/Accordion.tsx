"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type ReactNode } from "react";
import { MinusIcon, PlusIcon } from "./Icons";
import { EASE } from "./Motion";

export function AccordionItem({
  title,
  children,
  defaultOpen = false,
  size = "md",
}: {
  title: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  size?: "md" | "lg";
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className="border-b border-line">
      <h3>
        <button
          type="button"
          id={`${id}-btn`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={() => setOpen((v) => !v)}
          className={`flex w-full items-center justify-between gap-6 text-left ${size === "lg" ? "py-6" : "py-5"}`}
        >
          <span className={size === "lg" ? "font-serif text-2xl leading-snug sm:text-[1.7rem]" : "eyebrow"}>{title}</span>
          <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
            <motion.span animate={{ rotate: open ? 90 : 0, opacity: open ? 0 : 1 }} transition={{ duration: 0.4 }} className="absolute">
              <PlusIcon size={16} />
            </motion.span>
            <motion.span animate={{ opacity: open ? 1 : 0 }} transition={{ duration: 0.4 }} className="absolute">
              <MinusIcon size={16} />
            </motion.span>
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-panel`}
            role="region"
            aria-labelledby={`${id}-btn`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="pb-6 text-[0.95rem] leading-relaxed text-umber">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
