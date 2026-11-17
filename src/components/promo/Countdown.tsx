"use client";

import { useNow } from "@/lib/hooks";
import { endDateLabel, isLive, type Campaign } from "@/lib/promotions";


function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Live countdown to a campaign's configured end date. The end date is always
 * shown alongside it, and the timer disappears once the campaign has ended.
 */
export function Countdown({
  campaign,
  variant = "blocks",
  tone = "dark",
  className = "",
}: {
  campaign: Campaign;
  variant?: "blocks" | "inline";
  tone?: "dark" | "light";
  className?: string;
}) {
  const now = useNow(1000);
  if (!campaign.endsAt || !campaign.countdown) return null;
  const end = Date.parse(campaign.endsAt);
  const ended = now !== null && !isLive(campaign, now);
  const p = now === null ? null : parts(end - now);
  const muted = tone === "light" ? "text-ivory/60" : "text-taupe";

  if (ended) {
    return <p className={`meta ${muted} ${className}`}>This offer ended on {endDateLabel(campaign.endsAt)}.</p>;
  }

  if (variant === "inline") {
    return (
      <span className={`price inline-flex items-center gap-1.5 ${className}`} suppressHydrationWarning>
        <span className="sr-only">Offer ends in </span>
        {p ? (
          <span aria-hidden>
            {p.d}d {pad(p.h)}h {pad(p.m)}m {pad(p.s)}s
          </span>
        ) : (
          <span aria-hidden>— d —h —m —s</span>
        )}
        {p && (
          <span className="sr-only">
            {p.d} days {p.h} hours {p.m} minutes
          </span>
        )}
      </span>
    );
  }

  const cells: [string, string][] = p
    ? [
        [String(p.d), p.d === 1 ? "Day" : "Days"],
        [pad(p.h), "Hrs"],
        [pad(p.m), "Min"],
        [pad(p.s), "Sec"],
      ]
    : [
        ["—", "Days"],
        ["—", "Hrs"],
        ["—", "Min"],
        ["—", "Sec"],
      ];

  return (
    <div className={className}>
      <div className="flex items-start gap-2 sm:gap-3" role="timer" aria-label={`Offer ends ${endDateLabel(campaign.endsAt)}`}>
        {cells.map(([v, l], i) => (
          <div key={l} className="flex items-start gap-2 sm:gap-3">
            <div className="text-center">
              <span className="price block min-w-[2.6ch] font-serif text-[clamp(2rem,3.4vw,3rem)] font-light leading-none">{v}</span>
              <span className={`eyebrow mt-2 block !text-[0.55rem] ${muted}`}>{l}</span>
            </div>
            {i < cells.length - 1 && <span className={`font-serif text-[clamp(1.6rem,2.6vw,2.4rem)] font-light leading-none ${muted}`}>:</span>}
          </div>
        ))}
      </div>
      <p className={`meta mt-4 ${muted}`}>
        Demo campaign · ends {endDateLabel(campaign.endsAt)}, 23:59 CET
      </p>
    </div>
  );
}
