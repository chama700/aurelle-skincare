// Records real element positions (CSS px, page coordinates) so the reel's camera
// moves, scroll stops and cursor clicks land exactly on the captured UI.
import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.BASE_URL || "http://localhost:4000";
const browser = await chromium.launch({ channel: "chrome" });
const out = {};

async function measure(kind, path, extra = {}) {
  const desktop = kind === "desktop";
  const ctx = await browser.newContext({
    viewport: desktop ? { width: 1440, height: 900 } : { width: 390, height: 844 },
    isMobile: !desktop,
    hasTouch: !desktop,
    reducedMotion: "reduce",
  });
  await ctx.addInitScript(() => sessionStorage.setItem("aurelle:intro", "1"));
  const page = await ctx.newPage();
  await page.goto(BASE + path, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: `.sticky{position:relative!important;top:auto!important}` });
  await page.waitForTimeout(600);
  const data = await page.evaluate((extra) => {
    const rect = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height };
    };
    const sections = {};
    for (const h of document.querySelectorAll("main h1, main h2, footer")) {
      const label = (h.tagName === "FOOTER" ? "footer" : h.textContent.trim().replace(/\s+/g, " ")).slice(0, 40);
      sections[label] = rect(h);
    }
    const named = {};
    for (const [k, sel] of Object.entries(extra)) {
      const [css, text] = sel.split("|");
      const els = [...document.querySelectorAll(css)].filter((e) => !text || e.textContent.includes(text));
      named[k] = rect(els.find((e) => e.getBoundingClientRect().width > 0) || els[0]);
    }
    return { height: document.documentElement.scrollHeight, sections, named };
  }, extra);
  out[`${kind}${path}`] = data;
  await ctx.close();
}

await measure("desktop", "/", { navShop: "nav[aria-label=Primary] li|Shop", heroCta: "a|Shop skincare" });
await measure("desktop", "/shop", { filters: "aside[aria-label=Filters]", grid: "main ul|" });
await measure("desktop", "/products/solaire-c15-serum", { addToBag: "button|Add to bag", price: "main p|You save" });
await measure("mobile", "/");
await measure("mobile", "/shop");
await measure("mobile", "/products/solaire-c15-serum");
writeFileSync(join(ROOT, "captures", "layout.json"), JSON.stringify(out, null, 1));
await browser.close();
console.log(JSON.stringify(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, { height: v.height, sections: Object.fromEntries(Object.entries(v.sections).map(([s, r]) => [s, r && Math.round(r.y)])), named: v.named }])), null, 1));
