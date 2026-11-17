"use client";

import { useId, type ReactNode } from "react";
import type { Cap, Glass, ProductVisualSpec, SetItemVisual, VesselShape } from "@/lib/types";

/**
 * Art-directed packaging renders for every AURELLE product.
 * Drawn in SVG so each item shares one consistent studio lighting language.
 */

type Scene = "studio" | "plinth" | "detail" | "bare";

interface Palette {
  base: string;
  shade: string;
  deep: string;
  light: string;
  text: string;
  textSoft: string;
  bulb: string;
  translucent?: boolean;
}

const GLASS: Record<Glass, Palette> = {
  ivory: { base: "#f3eee5", shade: "#ddd3c4", deep: "#c4b7a5", light: "#fffdf9", text: "#2a201a", textSoft: "#7a6c61", bulb: "#efe8dd" },
  amber: { base: "#9b6233", shade: "#744620", deep: "#4d2c14", light: "#d6a26c", text: "#f4e8d6", textSoft: "#e2c9a6", bulb: "#2c221c" },
  olive: { base: "#7c7a59", shade: "#5d5c40", deep: "#3f3f2b", light: "#b4b290", text: "#f3eee3", textSoft: "#ddd8c3", bulb: "#2f2b22" },
  clear: { base: "#efe7da", shade: "#d9cdbb", deep: "#b9a991", light: "#ffffff", text: "#2a201a", textSoft: "#7a6c61", bulb: "#efe8dd", translucent: true },
  umber: { base: "#4a392e", shade: "#33271f", deep: "#211913", light: "#8b7464", text: "#e5cfaa", textSoft: "#bfa98b", bulb: "#211913" },
  sand: { base: "#e7d8c3", shade: "#cfbca2", deep: "#b5a086", light: "#f8f0e4", text: "#2a201a", textSoft: "#6f6155", bulb: "#efe8dd" },
  blush: { base: "#eedcd2", shade: "#d8c1b3", deep: "#c1a596", light: "#fcf3ee", text: "#2a201a", textSoft: "#7a6459", bulb: "#efe8dd" },
};

const CAP: Record<Cap, string[]> = {
  champagne: ["#8d7150", "#c7aa80", "#efdfc2", "#cdb189", "#9c7f58", "#d7bf98", "#86694a"],
  ivory: ["#cfc5b6", "#ebe4d9", "#fbf8f2", "#ede6db", "#d3c9ba", "#e6dfd3", "#c6bcad"],
  umber: ["#1c1511", "#3a2d24", "#5c4a3d", "#3d3027", "#241b16", "#36291f", "#181210"],
  olive: ["#3b3a28", "#5a5940", "#87866a", "#5e5d44", "#3f3e2b", "#56553c", "#363525"],
};

interface ShapeCtx {
  id: (name: string) => string;
  p: Palette;
  cap: Cap;
  spec: ProductVisualSpec;
}

/* ── Reusable defs ─────────────────────────────────────────── */

function Defs({ id, p, cap, liquid }: { id: ShapeCtx["id"]; p: Palette; cap: Cap; liquid?: string }) {
  const c = CAP[cap];
  return (
    <defs>
      <linearGradient id={id("body")} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor={p.deep} />
        <stop offset="0.1" stopColor={p.shade} />
        <stop offset="0.28" stopColor={p.light} />
        <stop offset="0.42" stopColor={p.base} />
        <stop offset="0.72" stopColor={p.base} />
        <stop offset="0.9" stopColor={p.shade} />
        <stop offset="1" stopColor={p.deep} />
      </linearGradient>
      <linearGradient id={id("vshade")} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.18" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.14" />
      </linearGradient>
      <linearGradient id={id("cap")} x1="0" x2="1" y1="0" y2="0">
        {c.map((col, i) => (
          <stop key={i} offset={i / (c.length - 1)} stopColor={col} />
        ))}
      </linearGradient>
      <linearGradient id={id("bulb")} x1="0" x2="1">
        <stop offset="0" stopColor={p.bulb} stopOpacity="1" />
        <stop offset="0.3" stopColor="#fff" stopOpacity="0.35" />
        <stop offset="0.5" stopColor={p.bulb} />
        <stop offset="1" stopColor="#000" stopOpacity="0.35" />
      </linearGradient>
      <linearGradient id={id("liquid")} x1="0" x2="1">
        <stop offset="0" stopColor={shadeHex(liquid ?? "#d29b3e", -0.35)} />
        <stop offset="0.3" stopColor={shadeHex(liquid ?? "#d29b3e", 0.25)} />
        <stop offset="0.6" stopColor={liquid ?? "#d29b3e"} />
        <stop offset="1" stopColor={shadeHex(liquid ?? "#d29b3e", -0.4)} />
      </linearGradient>
      <radialGradient id={id("ground")} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#2a201a" stopOpacity="0.32" />
        <stop offset="0.55" stopColor="#2a201a" stopOpacity="0.12" />
        <stop offset="1" stopColor="#2a201a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={id("cast")} x1="0" x2="1">
        <stop offset="0" stopColor="#2a201a" stopOpacity="0.16" />
        <stop offset="1" stopColor="#2a201a" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={id("plinth")} x1="0" x2="1">
        <stop offset="0" stopColor="#cdbfac" />
        <stop offset="0.35" stopColor="#ebe2d5" />
        <stop offset="0.7" stopColor="#e2d6c6" />
        <stop offset="1" stopColor="#c4b5a1" />
      </linearGradient>
      <linearGradient id={id("plinthTop")} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#f3ece2" />
        <stop offset="1" stopColor="#e4d9ca" />
      </linearGradient>
      <filter id={id("blur")} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
      <filter id={id("blurLg")} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="18" />
      </filter>
    </defs>
  );
}

function shadeHex(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/* Specular highlights on a cylindrical body */
function Specular({ x, y, w, h, r = 0 }: { x: number; y: number; w: number; h: number; r?: number }) {
  return (
    <g pointerEvents="none">
      <rect x={x + w * 0.2} y={y + r * 0.6 + 4} width={w * 0.06} height={h - r * 1.2 - 8} rx={w * 0.03} fill="#fff" opacity="0.42" />
      <rect x={x + w * 0.29} y={y + r * 0.6 + 10} width={w * 0.02} height={h - r * 1.2 - 20} rx={w * 0.01} fill="#fff" opacity="0.35" />
      <rect x={x + w * 0.84} y={y + r * 0.6 + 8} width={w * 0.035} height={h - r * 1.2 - 16} rx={w * 0.02} fill="#fff" opacity="0.18" />
    </g>
  );
}

function Brand({ x, y, color, size = 7.5, spacing = 3.2 }: { x: number; y: number; color: string; size?: number; spacing?: number }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fill={color}
      style={{ fontFamily: "var(--font-sans)", fontSize: size, letterSpacing: spacing, fontWeight: 500 }}
    >
      AURELLE
    </text>
  );
}

function LabelBlock({
  cx,
  top,
  spec,
  p,
  scale = 1,
  paper,
}: {
  cx: number;
  top: number;
  spec: ProductVisualSpec;
  p: Palette;
  scale?: number;
  paper?: { x: number; w: number; h: number };
}) {
  const text = paper ? "#2a201a" : p.text;
  const soft = paper ? "#7a6c61" : p.textSoft;
  const long = spec.label.length > 9;
  return (
    <g>
      {paper && <rect x={paper.x} y={top - 18 * scale} width={paper.w} height={paper.h} fill="#f5efe5" />}
      <Brand x={cx} y={top} color={text} size={7 * scale} spacing={3.4 * scale} />
      <line x1={cx - 9 * scale} x2={cx + 9 * scale} y1={top + 9 * scale} y2={top + 9 * scale} stroke={soft} strokeWidth={0.6} />
      <text
        x={cx}
        y={top + 34 * scale}
        textAnchor="middle"
        fill={text}
        style={{ fontFamily: "var(--font-serif)", fontSize: (long ? 17 : 22) * scale, fontWeight: 400 }}
      >
        {spec.label}
      </text>
      <text
        x={cx}
        y={top + 50 * scale}
        textAnchor="middle"
        fill={soft}
        style={{ fontFamily: "var(--font-sans)", fontSize: 5.6 * scale, letterSpacing: 1.8 * scale, textTransform: "uppercase" }}
      >
        {spec.sublabel.toUpperCase()}
      </text>
    </g>
  );
}

/* ── Vessels ───────────────────────────────────────────────── */

function Dropper({ id, p, spec }: ShapeCtx) {
  const body = "M136,274 Q136,250 160,250 L240,250 Q264,250 264,274 L264,422 Q264,440 246,440 L154,440 Q136,440 136,422 Z";
  return (
    <g>
      {/* bulb */}
      <path d="M182,200 L182,142 Q182,106 200,106 Q218,106 218,142 L218,200 Z" fill={p.bulb} />
      <path d="M182,200 L182,142 Q182,106 200,106 Q218,106 218,142 L218,200 Z" fill={`url(#${id("bulb")})`} opacity="0.9" />
      {/* collar */}
      <rect x="168" y="196" width="64" height="46" rx="3" fill={`url(#${id("cap")})`} />
      {[204, 212, 220, 228].map((y) => (
        <line key={y} x1="168" x2="232" y1={y} y2={y} stroke="#000" strokeOpacity="0.06" />
      ))}
      <rect x="178" y="240" width="44" height="12" fill={p.shade} />
      {/* body */}
      <path d={body} fill={`url(#${id("body")})`} opacity={p.translucent ? 0.55 : 1} />
      {p.translucent && (
        <>
          <clipPath id={id("clip")}>
            <path d={body} />
          </clipPath>
          <rect x="136" y="292" width="128" height="150" fill={`url(#${id("liquid")})`} clipPath={`url(#${id("clip")})`} opacity="0.92" />
          <ellipse cx="200" cy="292" rx="64" ry="3" fill={shadeHex(spec.liquid ?? "#d29b3e", 0.35)} opacity="0.7" clipPath={`url(#${id("clip")})`} />
        </>
      )}
      <path d={body} fill={`url(#${id("vshade")})`} />
      <Specular x={136} y={250} w={128} h={190} r={24} />
      <LabelBlock cx={200} top={322} spec={spec} p={p} paper={p.translucent ? { x: 152, w: 96, h: 84 } : undefined} />
      <text x="200" y="426" textAnchor="middle" fill={p.translucent ? "#2a201a" : p.textSoft} style={{ fontFamily: "var(--font-sans)", fontSize: 5, letterSpacing: 1.2 }} opacity="0.8">
        {spec.volume ?? "30 ML · 1.0 FL OZ"}
      </text>
    </g>
  );
}

function Pump({ id, p, spec }: ShapeCtx) {
  const body = "M142,246 Q142,206 182,206 L218,206 Q258,206 258,246 L258,424 Q258,440 242,440 L158,440 Q142,440 142,424 Z";
  return (
    <g>
      <path d="M224,124 L268,126 Q272,127 272,131 L272,133 Q272,136 268,136 L224,138 Z" fill={`url(#${id("cap")})`} />
      <rect x="176" y="116" width="50" height="28" rx="4" fill={`url(#${id("cap")})`} />
      <rect x="193" y="144" width="14" height="30" fill={`url(#${id("cap")})`} />
      <rect x="176" y="170" width="48" height="40" rx="3" fill={`url(#${id("cap")})`} />
      {[180, 190, 200].map((y) => (
        <line key={y} x1="176" x2="224" y1={y} y2={y} stroke="#000" strokeOpacity="0.07" />
      ))}
      <path d={body} fill={`url(#${id("body")})`} />
      <path d={body} fill={`url(#${id("vshade")})`} />
      <Specular x={142} y={206} w={116} h={234} r={40} />
      <LabelBlock cx={200} top={290} spec={spec} p={p} />
      <text x="200" y="420" textAnchor="middle" fill={p.textSoft} style={{ fontFamily: "var(--font-sans)", fontSize: 5, letterSpacing: 1.2 }}>
        {spec.volume ?? "150 ML · 5.0 FL OZ"}
      </text>
    </g>
  );
}

function Jar({ id, p, spec }: ShapeCtx) {
  const body = "M92,316 L308,316 L308,420 Q308,440 288,440 L112,440 Q92,440 92,420 Z";
  return (
    <g>
      <path d={body} fill={`url(#${id("body")})`} />
      <path d={body} fill={`url(#${id("vshade")})`} />
      <rect x="92" y="316" width="216" height="6" fill="#000" opacity="0.12" />
      <Specular x={92} y={316} w={216} h={124} r={10} />
      {/* lid */}
      <rect x="86" y="240" width="228" height="80" rx="5" fill={`url(#${id("cap")})`} />
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1="86" x2="314" y1={250 + i * 8} y2={250 + i * 8} stroke="#000" strokeOpacity="0.045" />
      ))}
      <rect x="86" y="240" width="228" height="4" rx="2" fill="#fff" opacity="0.35" />
      <Brand x={200} y={286} color={spec.cap === "champagne" ? "#6e5538" : CAP[spec.cap][0]} size={8} spacing={4.4} />
      <LabelBlock cx={200} top={346} spec={{ ...spec, label: spec.label }} p={p} scale={0.92} />
    </g>
  );
}

function Tube({ id, p, spec }: ShapeCtx) {
  const body = "M164,392 C154,330 144,210 138,122 L138,108 L262,108 L262,122 C256,210 246,330 236,392 Z";
  return (
    <g>
      <rect x="134" y="92" width="132" height="20" fill={p.shade} />
      {Array.from({ length: 16 }).map((_, i) => (
        <line key={i} x1={138 + i * 8} x2={138 + i * 8} y1="94" y2="110" stroke="#000" strokeOpacity="0.08" />
      ))}
      <path d={body} fill={`url(#${id("body")})`} />
      <path d={body} fill={`url(#${id("vshade")})`} />
      <rect x="168" y="122" width="6" height="250" rx="3" fill="#fff" opacity="0.45" />
      <rect x="230" y="128" width="4" height="230" rx="2" fill="#fff" opacity="0.16" />
      <rect x="170" y="388" width="60" height="10" fill={p.shade} />
      <rect x="164" y="396" width="72" height="44" rx="4" fill={`url(#${id("cap")})`} />
      {[404, 412, 420, 428].map((y) => (
        <line key={y} x1="164" x2="236" y1={y} y2={y} stroke="#000" strokeOpacity="0.06" />
      ))}
      <LabelBlock cx={200} top={176} spec={spec} p={p} />
      <text x="200" y="356" textAnchor="middle" fill={p.textSoft} style={{ fontFamily: "var(--font-sans)", fontSize: 5, letterSpacing: 1.2 }}>
        {spec.volume ?? "50 ML · 1.7 FL OZ"}
      </text>
    </g>
  );
}

function Airless({ id, p, spec }: ShapeCtx) {
  const body = "M168,206 L232,206 L232,428 Q232,440 220,440 L180,440 Q168,440 168,428 Z";
  return (
    <g>
      <path d="M166,214 L166,126 Q166,112 180,112 L220,112 Q234,112 234,126 L234,214 Z" fill={`url(#${id("cap")})`} />
      <rect x="166" y="200" width="68" height="3" fill="#000" opacity="0.1" />
      <path d={body} fill={`url(#${id("body")})`} />
      <path d={body} fill={`url(#${id("vshade")})`} />
      <rect x="178" y="222" width="4" height="200" rx="2" fill="#fff" opacity="0.5" />
      <g transform="rotate(-90 200 330)">
        <Brand x={200} y={306} color={p.text} size={6.5} spacing={3} />
        <text x="200" y="336" textAnchor="middle" fill={p.text} style={{ fontFamily: "var(--font-serif)", fontSize: 24 }}>
          {spec.label}
        </text>
        <text x="200" y="350" textAnchor="middle" fill={p.textSoft} style={{ fontFamily: "var(--font-sans)", fontSize: 5.2, letterSpacing: 1.8 }}>
          {spec.sublabel.toUpperCase()}
        </text>
      </g>
    </g>
  );
}

function Mist({ id, p, spec }: ShapeCtx) {
  const body = "M148,232 Q148,212 168,212 L232,212 Q252,212 252,232 L252,426 Q252,440 238,440 L162,440 Q148,440 148,426 Z";
  return (
    <g>
      <rect x="176" y="128" width="48" height="58" rx="10" fill={`url(#${id("cap")})`} />
      <circle cx="184" cy="146" r="2.4" fill="#000" opacity="0.35" />
      <rect x="170" y="182" width="60" height="34" rx="3" fill={`url(#${id("cap")})`} />
      {[190, 198, 206].map((y) => (
        <line key={y} x1="170" x2="230" y1={y} y2={y} stroke="#000" strokeOpacity="0.06" />
      ))}
      <path d={body} fill={`url(#${id("body")})`} />
      <path d={body} fill={`url(#${id("vshade")})`} />
      <Specular x={148} y={212} w={104} h={228} r={28} />
      <LabelBlock cx={200} top={292} spec={spec} p={p} scale={0.95} />
      <text x="200" y="420" textAnchor="middle" fill={p.textSoft} style={{ fontFamily: "var(--font-sans)", fontSize: 5, letterSpacing: 1.2 }}>
        {spec.volume ?? "100 ML · 3.4 FL OZ"}
      </text>
    </g>
  );
}

function Balm({ id, p, spec }: ShapeCtx) {
  const body = "M110,372 L290,372 L290,426 Q290,440 276,440 L124,440 Q110,440 110,426 Z";
  return (
    <g>
      <path d={body} fill={`url(#${id("body")})`} />
      <path d={body} fill={`url(#${id("vshade")})`} />
      <rect x="110" y="372" width="180" height="5" fill="#000" opacity="0.15" />
      <rect x="104" y="318" width="192" height="58" rx="5" fill={`url(#${id("cap")})`} />
      {Array.from({ length: 6 }).map((_, i) => (
        <line key={i} x1="104" x2="296" y1={326 + i * 8} y2={326 + i * 8} stroke="#000" strokeOpacity="0.045" />
      ))}
      <Brand x={200} y={340} color="#5a4430" size={7} spacing={4} />
      <text x="200" y="362" textAnchor="middle" fill="#4a3826" style={{ fontFamily: "var(--font-serif)", fontSize: 17 }}>
        {spec.label} {spec.sublabel}
      </text>
      <text x="200" y="414" textAnchor="middle" fill={p.textSoft} style={{ fontFamily: "var(--font-sans)", fontSize: 5.5, letterSpacing: 1.6 }}>
        {spec.volume ?? "30 ML · MULTI-USE BALM"}
      </text>
    </g>
  );
}

function Bottle({ id, p, spec }: ShapeCtx) {
  const body = "M146,236 Q146,214 168,210 L182,206 L182,192 L218,192 L218,206 L232,210 Q254,214 254,236 L254,424 Q254,440 238,440 L162,440 Q146,440 146,424 Z";
  return (
    <g>
      {/* screw cap */}
      <rect x="176" y="132" width="48" height="64" rx="4" fill={`url(#${id("cap")})`} />
      {Array.from({ length: 7 }).map((_, i) => (
        <line key={i} x1="176" x2="224" y1={142 + i * 7} y2={142 + i * 7} stroke="#000" strokeOpacity="0.06" />
      ))}
      <rect x="176" y="132" width="48" height="3" rx="1.5" fill="#fff" opacity="0.35" />
      <path d={body} fill={`url(#${id("body")})`} opacity={p.translucent ? 0.55 : 1} />
      {p.translucent && (
        <>
          <clipPath id={id("bclip")}>
            <path d={body} />
          </clipPath>
          <rect x="146" y="252" width="108" height="190" fill={`url(#${id("liquid")})`} clipPath={`url(#${id("bclip")})`} opacity="0.9" />
          <ellipse cx="200" cy="252" rx="54" ry="2.6" fill={shadeHex(spec.liquid ?? "#d29b3e", 0.35)} opacity="0.7" clipPath={`url(#${id("bclip")})`} />
        </>
      )}
      <path d={body} fill={`url(#${id("vshade")})`} />
      <Specular x={146} y={210} w={108} h={230} r={26} />
      <LabelBlock cx={200} top={300} spec={spec} p={p} scale={0.92} paper={p.translucent ? { x: 160, w: 80, h: 80 } : undefined} />
      <text x="200" y="422" textAnchor="middle" fill={p.translucent ? "#2a201a" : p.textSoft} style={{ fontFamily: "var(--font-sans)", fontSize: 5, letterSpacing: 1.2 }} opacity="0.85">
        {spec.volume ?? "150 ML · 5.0 FL OZ"}
      </text>
    </g>
  );
}

/* Generic placement helper used by the sets */
function Mini({ children, x, y, s }: { children: ReactNode; x: number; y: number; s: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s}) translate(-200 -440)`}>{children}</g>;
}

function Vessel({ shape, ctx }: { shape: VesselShape; ctx: ShapeCtx }) {
  switch (shape) {
    case "dropper":
      return <Dropper {...ctx} />;
    case "pump":
      return <Pump {...ctx} />;
    case "jar":
      return <Jar {...ctx} />;
    case "tube":
      return <Tube {...ctx} />;
    case "airless":
      return <Airless {...ctx} />;
    case "mist":
      return <Mist {...ctx} />;
    case "balm":
      return <Balm {...ctx} />;
    case "bottle":
      return <Bottle {...ctx} />;
    default:
      return null;
  }
}

function SubVessel({
  base,
  shape,
  glass,
  cap,
  label,
  sublabel,
  liquid,
}: {
  base: ShapeCtx;
  shape: VesselShape;
  glass: Glass;
  cap: Cap;
  label: string;
  sublabel: string;
  liquid?: string;
}) {
  const key = `${shape}-${glass}-${label.replace(/[^a-z0-9]/gi, "")}`;
  const id = (name: string) => base.id(`${key}-${name}`);
  const p = GLASS[glass];
  const spec: ProductVisualSpec = { ...base.spec, shape, glass, cap, label, sublabel, liquid };
  return (
    <g>
      <Defs id={id} p={p} cap={cap} liquid={liquid} />
      <Vessel shape={shape} ctx={{ id, p, cap, spec }} />
    </g>
  );
}

const DEFAULT_SET: SetItemVisual[] = [
  { shape: "pump", glass: "olive", cap: "ivory", label: "Douceur", sublabel: "Cleansing Gel" },
  { shape: "dropper", glass: "ivory", cap: "champagne", label: "Lumière", sublabel: "Hydra Serum" },
  { shape: "tube", glass: "ivory", cap: "champagne", label: "Écran", sublabel: "SPF 50" },
  { shape: "jar", glass: "umber", cap: "champagne", label: "Nuit", sublabel: "Night Cream" },
];

function RitualSet(ctx: ShapeCtx) {
  const items = ctx.spec.items?.length ? ctx.spec.items : DEFAULT_SET;
  const n = items.length;
  const span = n >= 4 ? 220 : 180;
  const start = 200 - span / 2;
  return (
    <g>
      {/* keepsake box */}
      <rect x="40" y="318" width="320" height="122" fill="#e2d5c2" />
      <rect x="40" y="318" width="320" height="122" fill={`url(#${ctx.id("vshade")})`} />
      <rect x="40" y="318" width="320" height="14" fill="#d4c5b0" />
      <rect x="40" y="318" width="320" height="2" fill="#fff" opacity="0.5" />
      <Brand x={200} y={392} color="#7a6c61" size={9} spacing={6} />
      <text x="200" y="414" textAnchor="middle" fill="#7a6c61" style={{ fontFamily: "var(--font-serif)", fontSize: 13 }}>
        {ctx.spec.boxTitle ?? "The Complete Ritual"}
      </text>
      {items.map((it, i) => {
        const wide = it.shape === "jar" || it.shape === "balm";
        const x = n === 1 ? 200 : start + (span / (n - 1)) * i;
        const s = wide ? (n >= 4 ? 0.44 : 0.48) : n >= 4 ? 0.56 : 0.62;
        return (
          <Mini key={`${it.label}-${i}`} x={x} y={330} s={s}>
            <SubVessel base={ctx} {...it} />
          </Mini>
        );
      })}
    </g>
  );
}

function TravelSet(ctx: ShapeCtx) {
  return (
    <g>
      {/* cotton pouch */}
      <path d="M70,220 Q66,200 88,198 L312,198 Q334,200 330,220 L322,430 Q320,442 306,442 L94,442 Q80,442 78,430 Z" fill="#e6dccd" />
      <path d="M70,220 Q66,200 88,198 L312,198 Q334,200 330,220 L322,430 Q320,442 306,442 L94,442 Q80,442 78,430 Z" fill={`url(#${ctx.id("vshade")})`} />
      <path d="M74,232 Q200,246 326,232" stroke="#cbbca7" strokeWidth="2" fill="none" />
      <path d="M74,240 Q200,254 326,240" stroke="#cbbca7" strokeWidth="1" fill="none" strokeDasharray="3 4" />
      <path d="M300,236 q14,40 4,74" stroke="#bfae96" strokeWidth="2" fill="none" />
      <circle cx="304" cy="314" r="4" fill="#bfae96" />
      <Brand x={200} y={288} color="#7a6c61" size={9} spacing={6} />
      <text x="200" y="310" textAnchor="middle" fill="#7a6c61" style={{ fontFamily: "var(--font-serif)", fontSize: 14 }}>
        The Discovery Edit
      </text>
      <Mini x={118} y={446} s={0.34}>
        <SubVessel base={ctx} shape="pump" glass="olive" cap="ivory" label="Douceur" sublabel="Cleanser" />
      </Mini>
      <Mini x={164} y={446} s={0.34}>
        <SubVessel base={ctx} shape="mist" glass="blush" cap="champagne" label="Brume" sublabel="Mist" />
      </Mini>
      <Mini x={208} y={446} s={0.34}>
        <SubVessel base={ctx} shape="dropper" glass="ivory" cap="champagne" label="Lumière" sublabel="Serum" />
      </Mini>
      <Mini x={252} y={446} s={0.34}>
        <SubVessel base={ctx} shape="dropper" glass="clear" cap="champagne" label="Élixir" sublabel="Oil" liquid="#d29b3e" />
      </Mini>
      <Mini x={300} y={446} s={0.3}>
        <SubVessel base={ctx} shape="jar" glass="ivory" cap="champagne" label="Velours" sublabel="Cream" />
      </Mini>
    </g>
  );
}

/* ── Scene wrappers ────────────────────────────────────────── */

const DETAIL_VIEWBOX: Partial<Record<VesselShape, string>> = {
  dropper: "112 180 176 220",
  pump: "112 230 176 220",
  jar: "70 228 260 220",
  tube: "112 120 176 220",
  airless: "130 180 140 176",
  mist: "116 228 168 210",
  balm: "90 300 220 150",
  bottle: "116 170 168 230",
  set: "40 300 320 150",
  "travel-set": "60 200 280 250",
};

export interface ProductVisualProps {
  spec: ProductVisualSpec;
  scene?: Scene;
  className?: string;
  title?: string;
  priority?: boolean;
}

export function ProductVisual({ spec, scene = "studio", className, title }: ProductVisualProps) {
  const raw = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `v${raw}-${name}`;
  const p = GLASS[spec.glass];
  const ctx: ShapeCtx = { id, p, cap: spec.cap, spec };

  const viewBox = scene === "detail" ? DETAIL_VIEWBOX[spec.shape] ?? "0 0 400 500" : "0 0 400 500";

  const vessel =
    spec.shape === "set" ? <RitualSet {...ctx} /> : spec.shape === "travel-set" ? <TravelSet {...ctx} /> : <Vessel shape={spec.shape} ctx={ctx} />;

  const lift = scene === "plinth" ? -46 : 0;

  return (
    <svg
      viewBox={viewBox}
      className={className}
      role="img"
      aria-label={title ?? `${spec.label} ${spec.sublabel}`}
      preserveAspectRatio="xMidYMid meet"
    >
      <Defs id={id} p={p} cap={spec.cap} liquid={spec.liquid} />

      {scene === "plinth" && (
        <g>
          {/* window light falling across the backdrop */}
          <polygon points="250,0 400,0 400,260 170,500 40,500" fill="#fff" opacity="0.28" filter={`url(#${id("blurLg")})`} />
          <g opacity="0.07" filter={`url(#${id("blur")})`} fill="#2a201a">
            {[
              [330, 60, -35], [300, 110, 30], [345, 150, -40], [312, 200, 28], [352, 236, -48], [322, 282, 22],
            ].map(([x, y, r], i) => (
              <ellipse key={i} cx={x} cy={y} rx="34" ry="9" transform={`rotate(${r} ${x} ${y})`} />
            ))}
            <path d="M330,30 Q318,160 336,300" stroke="#2a201a" strokeWidth="3" fill="none" />
          </g>
          {/* plinth */}
          <ellipse cx="200" cy="482" rx="150" ry="12" fill={`url(#${id("ground")})`} />
          <rect x="70" y="394" width="260" height="90" fill={`url(#${id("plinth")})`} />
          <ellipse cx="200" cy="394" rx="130" ry="12" fill={`url(#${id("plinthTop")})`} />
        </g>
      )}

      {scene !== "bare" && (
        <g transform={`translate(0 ${lift})`}>
          <ellipse cx="200" cy="441" rx={spec.shape === "jar" || spec.shape === "set" ? 150 : 104} ry="9" fill={`url(#${id("ground")})`} />
          {scene !== "plinth" && <path d="M250,444 L390,430 L392,446 L250,450 Z" fill={`url(#${id("cast")})`} filter={`url(#${id("blur")})`} />}
        </g>
      )}

      <g transform={`translate(0 ${lift})`}>{vessel}</g>
    </svg>
  );
}
