"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { CheckIcon, ChevronDown } from "../ui/Icons";
import { EASE } from "../ui/Motion";
import { Button } from "../ui/Button";

const TOPICS = ["Product advice", "An existing order", "Returns & exchanges", "Book an atelier consultation", "Press & partnerships", "Something else"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Fields = { name: string; email: string; topic: string; order: string; message: string };

export function ContactForm() {
  const [f, setF] = useState<Fields>({ name: "", email: "", topic: TOPICS[0], order: "", message: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [ref, setRef] = useState("");

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setF({ ...f, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: undefined });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (f.name.trim().length < 2) errs.name = "Please tell us your name.";
    if (!EMAIL_RE.test(f.email.trim())) errs.email = "Please enter a valid email address.";
    if (f.message.trim().length < 10) errs.message = "Please write a message of at least 10 characters.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      document.getElementById(`contact-${first}`)?.focus();
      return;
    }
    setStatus("sending");
    window.setTimeout(() => {
      setRef(`CC-${Math.floor(100000 + Math.random() * 899999)}`);
      setStatus("sent");
    }, 900);
  };

  const err = (k: keyof Fields) =>
    errors[k] ? (
      <span id={`contact-${k}-err`} className="mt-1.5 block text-xs text-error">
        {errors[k]}
      </span>
    ) : null;

  return (
    <AnimatePresence mode="wait" initial={false}>
      {status === "sent" ? (
        <motion.div
          key="sent"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="border border-line bg-porcelain p-10"
          role="status"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-ink/30">
            <CheckIcon size={20} />
          </span>
          <p className="mt-8 font-serif text-4xl leading-tight">Thank you, {f.name.split(" ")[0]}.</p>
          <p className="mt-4 max-w-md leading-relaxed text-umber">
            Your message has been received. A member of our client care team will reply to <strong className="font-medium">{f.email}</strong> within
            one business day.
          </p>
          <p className="mt-6 text-sm text-taupe">Reference {ref} · Demo form — no message was sent.</p>
          <button
            type="button"
            className="eyebrow link-underline-static mt-8 pb-1"
            onClick={() => {
              setF({ name: "", email: "", topic: TOPICS[0], order: "", message: "" });
              setStatus("idle");
            }}
          >
            Send another message
          </button>
        </motion.div>
      ) : (
        <motion.form key="form" onSubmit={submit} noValidate exit={{ opacity: 0 }} className="grid gap-8 sm:grid-cols-2">
          <label className="block">
            <span className="eyebrow text-taupe">Full name</span>
            <input id="contact-name" autoComplete="name" value={f.name} onChange={set("name")} className="field" aria-invalid={!!errors.name} aria-describedby={errors.name ? "contact-name-err" : undefined} />
            {err("name")}
          </label>
          <label className="block">
            <span className="eyebrow text-taupe">Email</span>
            <input id="contact-email" type="email" autoComplete="email" value={f.email} onChange={set("email")} className="field" aria-invalid={!!errors.email} aria-describedby={errors.email ? "contact-email-err" : undefined} />
            {err("email")}
          </label>
          <label className="relative block">
            <span className="eyebrow text-taupe">Topic</span>
            <select id="contact-topic" value={f.topic} onChange={set("topic")} className="field cursor-pointer appearance-none pr-6">
              {TOPICS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <ChevronDown size={14} className="pointer-events-none absolute bottom-3.5 right-0" />
          </label>
          <label className="block">
            <span className="eyebrow text-taupe">Order number (optional)</span>
            <input id="contact-order" value={f.order} onChange={set("order")} placeholder="AUR-000000" className="field placeholder:text-mist" />
          </label>
          <label className="block sm:col-span-2">
            <span className="eyebrow text-taupe">Message</span>
            <textarea id="contact-message" rows={5} value={f.message} onChange={set("message")} className="field resize-none" aria-invalid={!!errors.message} aria-describedby={errors.message ? "contact-message-err" : undefined} />
            {err("message")}
          </label>
          <div className="flex flex-wrap items-center justify-between gap-6 sm:col-span-2">
            <p className="max-w-xs text-xs text-taupe">We reply within one business day. Your details are handled according to our privacy policy.</p>
            <Button type="submit" arrow disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Send message"}
            </Button>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
