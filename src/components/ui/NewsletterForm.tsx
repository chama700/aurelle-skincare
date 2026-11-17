"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { ArrowRight, CheckIcon } from "./Icons";
import { EASE } from "./Motion";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function NewsletterForm({ tone = "dark", source = "footer" }: { tone?: "dark" | "light"; source?: string }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "error" | "done">("idle");
  const [message, setMessage] = useState("");
  const light = tone === "light";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setState("error");
      setMessage("Please enter a valid email address.");
      return;
    }
    if (!consent) {
      setState("error");
      setMessage("Please agree to receive our letters.");
      return;
    }
    try {
      const list = JSON.parse(localStorage.getItem("aurelle:newsletter") ?? "[]") as string[];
      localStorage.setItem("aurelle:newsletter", JSON.stringify(Array.from(new Set([...list, email.trim()]))));
    } catch {
      /* ignore */
    }
    setState("done");
  };

  return (
    <div className="relative min-h-[7.5rem]">
      <AnimatePresence mode="wait" initial={false}>
        {state === "done" ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            role="status"
            className="flex items-start gap-4"
          >
            <span className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${light ? "border-ivory/40" : "border-ink/30"}`}>
              <CheckIcon size={16} />
            </span>
            <div>
              <p className="font-serif text-2xl">Welcome to the circle.</p>
              <p className={`mt-1 text-sm ${light ? "text-ivory/70" : "text-taupe"}`}>
                Your 10% welcome code <span className="font-medium tracking-wider">WELCOME10</span> is ready to use at checkout.
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.form key="form" exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4 }} onSubmit={submit} noValidate>
            <div className={`flex items-end gap-3 border-b ${light ? "border-ivory/40 focus-within:border-ivory" : "border-ink/40 focus-within:border-ink"} transition-colors`}>
              <label htmlFor={`${id}-email`} className="sr-only">
                Email address
              </label>
              <input
                id={`${id}-email`}
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (state === "error") setState("idle");
                }}
                placeholder="Your email address"
                aria-invalid={state === "error"}
                aria-describedby={`${id}-msg`}
                className={`w-full bg-transparent py-3 text-base outline-none ${light ? "placeholder:text-ivory/50" : "placeholder:text-taupe/80"}`}
                data-source={source}
              />
              <button type="submit" aria-label="Subscribe" className="group flex h-11 shrink-0 items-center gap-2 eyebrow">
                Subscribe
                <ArrowRight size={16} className="transition-transform duration-500 group-hover:translate-x-1" />
              </button>
            </div>
            <label className={`mt-4 flex cursor-pointer items-start gap-3 text-xs ${light ? "text-ivory/70" : "text-taupe"}`}>
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => {
                  setConsent(e.target.checked);
                  if (state === "error") setState("idle");
                }}
                className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${light ? "accent-ivory" : "accent-ink"}`}
              />
              <span>I would like to receive AURELLE letters. Unsubscribe at any time — see our privacy policy.</span>
            </label>
            <p id={`${id}-msg`} role="alert" className={`mt-2 min-h-4 text-xs ${light ? "text-[#f0c4b6]" : "text-error"}`}>
              {state === "error" ? message : ""}
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
