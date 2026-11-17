"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { CheckIcon } from "../ui/Icons";

/** Copies a promo code, or applies it to the bag directly. */
export function CopyCode({ code }: { code: string }) {
  const { applyCoupon, notify, itemCount } = useStore();
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(code);
          } catch {
            /* clipboard may be unavailable; still show feedback */
          }
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        }}
        className="price flex h-11 items-center gap-2 border border-dashed border-ink/60 px-4 text-sm tracking-[0.18em] transition-colors hover:bg-ink hover:text-ivory"
        aria-label={`Copy code ${code}`}
      >
        {code}
        <span className="eyebrow !text-[0.55rem] !tracking-[0.14em] text-taupe">{copied ? <CheckIcon size={12} /> : "Copy"}</span>
      </button>
      <button
        type="button"
        onClick={() => {
          const r = applyCoupon(code);
          if (r.ok) notify(itemCount ? `${code} applied to your bag` : `${code} saved — it will apply once your bag qualifies`);
          else notify(r.message);
        }}
        className="eyebrow link-underline-static h-11 px-2 !text-[0.58rem]"
      >
        Apply to bag
      </button>
    </div>
  );
}
