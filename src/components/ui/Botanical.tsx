import type { BotanicalKey } from "@/lib/content";

const r = (n: number) => Math.round(n * 100) / 100;

/** Fine-line botanical illustrations used across ingredient storytelling. */
export function Botanical({ kind, className = "" }: { kind: BotanicalKey; className?: string }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 0.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <svg viewBox="0 0 200 240" className={className} aria-hidden>
      <g {...common}>
        {kind === "droplet" && (
          <>
            <path d="M100 30 C 70 90, 52 120, 52 152 a48 48 0 0 0 96 0 C148 120 130 90 100 30 Z" />
            <path d="M76 150 a24 24 0 0 0 20 30" />
            <circle cx="150" cy="70" r="10" />
            <circle cx="46" cy="90" r="6" />
            <path d="M30 210 q35 -12 70 0 t70 0" />
            <path d="M44 222 q28 -9 56 0 t56 0" />
          </>
        )}
        {kind === "citrus" && (
          <>
            <circle cx="100" cy="128" r="62" />
            <circle cx="100" cy="128" r="52" />
            {Array.from({ length: 10 }).map((_, i) => {
              const a = (i / 10) * Math.PI * 2;
              return <path key={i} d={`M100 128 L${r(100 + Math.cos(a) * 50)} ${r(128 + Math.sin(a) * 50)}`} />;
            })}
            <path d="M100 66 q-6 -24 10 -40" />
            <path d="M110 30 q30 -6 44 14 q-26 12 -44 -14 Z" />
          </>
        )}
        {kind === "olive" && (
          <>
            <path d="M40 210 Q 90 140 170 30" />
            {[0.2, 0.35, 0.5, 0.65, 0.8].map((t, i) => {
              const x = 40 + 130 * t;
              const y = 210 - 180 * t;
              const s = i % 2 ? 1 : -1;
              return (
                <path key={i} d={`M${x} ${y} q${s * 26} ${-6} ${s * 44} ${-30} q${-s * 30} ${2} ${-s * 44} ${30} Z`} />
              );
            })}
            <ellipse cx="86" cy="168" rx="9" ry="12" transform="rotate(-30 86 168)" />
            <ellipse cx="124" cy="112" rx="9" ry="12" transform="rotate(-30 124 112)" />
          </>
        )}
        {kind === "rose" && (
          <>
            <path d="M100 96 c-14 -10 -12 -30 4 -32 c18 -2 20 22 6 30" />
            <path d="M90 100 c-22 -4 -30 -36 -6 -48 c24 -12 50 6 42 32 c-4 14 -18 20 -36 16 Z" />
            <path d="M80 108 c-30 -2 -42 -42 -16 -62 M126 92 c18 -14 14 -44 -8 -54" />
            <path d="M74 112 c10 18 46 20 56 -6" />
            <path d="M100 116 Q 98 170 104 228" />
            <path d="M102 160 q-30 -10 -44 8 q24 12 44 -8 Z" />
            <path d="M103 190 q28 -14 44 2 q-24 14 -44 -2 Z" />
          </>
        )}
        {kind === "chamomile" && (
          <>
            {[{ x: 70, y: 80 }, { x: 132, y: 110 }].map((c, j) => (
              <g key={j}>
                <circle cx={c.x} cy={c.y} r="9" />
                {Array.from({ length: 14 }).map((_, i) => {
                  const a = (i / 14) * Math.PI * 2;
                  const x1 = r(c.x + Math.cos(a) * 12);
                  const y1 = r(c.y + Math.sin(a) * 12);
                  const x2 = r(c.x + Math.cos(a) * 30);
                  const y2 = r(c.y + Math.sin(a) * 30);
                  return <path key={i} d={`M${x1} ${y1} L${x2} ${y2}`} />;
                })}
              </g>
            ))}
            <path d="M70 110 Q 80 170 96 228 M132 142 Q 118 190 100 228" />
            <path d="M84 170 q-18 -2 -26 -16 M114 180 q20 -4 28 -18" />
          </>
        )}
        {kind === "buckthorn" && (
          <>
            <path d="M60 220 Q 100 140 120 30" />
            {Array.from({ length: 9 }).map((_, i) => {
              const t = 0.12 + i * 0.09;
              const x = r(60 + 60 * t + 20 * Math.sin(t * 3));
              const y = 220 - 190 * t;
              return <circle key={i} cx={x + (i % 2 ? 9 : -9)} cy={y} r="6.5" />;
            })}
            <path d="M118 50 q30 -20 50 -10 M112 90 q-36 -12 -56 0 M104 130 q34 -6 50 10" />
          </>
        )}
        {kind === "oat" && (
          <>
            <path d="M100 228 Q 98 140 104 30" />
            {Array.from({ length: 6 }).map((_, i) => {
              const y = 60 + i * 26;
              const s = i % 2 ? 1 : -1;
              return <ellipse key={i} cx={100 + s * 18} cy={y} rx="8" ry="15" transform={`rotate(${s * 30} ${100 + s * 18} ${y})`} />;
            })}
          </>
        )}
        {kind === "mushroom" && (
          <>
            <path d="M40 120 C 40 60, 160 60, 160 120 Z" />
            <path d="M58 120 q42 14 84 0" />
            <path d="M88 124 q-4 50 -10 100 h44 q-6 -50 -10 -100" />
            <path d="M70 100 q10 -14 22 -18 M108 82 q16 2 26 14" />
          </>
        )}
      </g>
    </svg>
  );
}
