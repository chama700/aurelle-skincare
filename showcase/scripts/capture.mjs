// Captures the live AURELLE storefront (desktop + mobile + themes + interaction states).
// Usage: start the site (npm run build && npm start in the app), then `npm run capture` here.
// BASE_URL defaults to http://localhost:4000.
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "captures");
const BASE = process.env.BASE_URL || "http://localhost:4000";
const THEMES = ["ivoire", "sauge", "rose", "mineral"];

const browser = await chromium.launch({ channel: "chrome" });
const log = (...a) => console.log("•", ...a);

async function context(kind, theme = "ivoire") {
  const desktop = kind === "desktop";
  const ctx = await browser.newContext({
    viewport: desktop ? { width: 1440, height: 900 } : { width: 390, height: 844 },
    deviceScaleFactor: desktop ? 1.5 : 3,
    isMobile: !desktop,
    hasTouch: !desktop,
    reducedMotion: "reduce", // the site renders every reveal in its final state
  });
  await ctx.addInitScript((t) => {
    sessionStorage.setItem("aurelle:intro", "1");
    localStorage.setItem("aurelle:theme", t);
  }, theme);
  return ctx;
}

/** Hide the temporary theme-preview switcher (not part of the storefront). */
async function clean(page) {
  await page.evaluate(() => {
    for (const b of document.querySelectorAll("button")) {
      if (/^Theme ·/.test(b.textContent?.trim() || "")) b.parentElement.style.display = "none";
    }
  });
}

async function settle(page, ms = 700) {
  await page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const imgs = [...document.images].filter((i) => {
      const r = i.getBoundingClientRect();
      return r.bottom > -50 && r.top < innerHeight + 50;
    });
    await Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 4000); }))));
  });
  await page.waitForTimeout(150);
}

async function open(page, path) {
  await page.goto(BASE + path, { waitUntil: "networkidle" });
  await clean(page);
  await settle(page, 900);
}

/** Scroll the real page viewport by viewport and stitch a tall, seamless capture. */
async function tiles(page, name, { max = 99 } = {}) {
  const dir = join(OUT, name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(join(dir, "tiles"), { recursive: true });
  await page.addStyleTag({ content: `.sticky{position:relative!important;top:auto!important}` });
  const vh = page.viewportSize().height;
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  const total = Math.min(H, max * vh);
  const offsets = [];
  for (let i = 0, y = 0; y < total; i++, y += vh) {
    const yy = Math.min(y, H - vh);
    await page.evaluate((v) => window.scrollTo(0, v), yy);
    await settle(page, 450);
    // Fixed chrome: keep only the top header, and only in the first frame
    await page.evaluate((first) => {
      for (const el of document.querySelectorAll("body *")) {
        if (getComputedStyle(el).position !== "fixed") continue;
        const top = el.getBoundingClientRect().top;
        if (!first || top > innerHeight / 2) el.style.visibility = "hidden";
      }
    }, i === 0);
    await page.screenshot({ path: join(dir, "tiles", `${String(i).padStart(3, "0")}.png`) });
    offsets.push(yy);
  }
  await page.evaluate(() => {
    for (const el of document.querySelectorAll("body *")) el.style.visibility = "";
    window.scrollTo(0, 0);
  });
  writeFileSync(join(dir, "tiles.json"), JSON.stringify({ offsets, total, vh }));
  execFileSync("python3", [join(ROOT, "scripts", "stitch.py"), dir], { stdio: "inherit" });
  log(name, `${offsets.length} tiles`);
}

async function shot(page, name) {
  mkdirSync(dirname(join(OUT, name)), { recursive: true });
  await page.screenshot({ path: join(OUT, name) });
  log(name);
}

/* ── Desktop ─────────────────────────────────────────────── */
{
  const ctx = await context("desktop");
  const page = await ctx.newPage();

  await open(page, "/");
  await shot(page, "desktop/home-hero.png");
  await page.locator("nav[aria-label=Primary] li").first().hover();
  await page.waitForTimeout(1300);
  await shot(page, "desktop/home-megamenu.png");
  await page.mouse.move(700, 800);
  await page.waitForTimeout(900);
  await tiles(page, "desktop-home");

  await open(page, "/");
  await page.getByRole("button", { name: "Search" }).first().click();
  await page.waitForTimeout(700);
  await page.keyboard.type("serum", { delay: 60 });
  await page.waitForTimeout(1200);
  await shot(page, "desktop/search.png");

  await open(page, "/shop");
  await tiles(page, "desktop-shop", { max: 4 });

  await open(page, "/shop?concern=dehydration&sort=rating");
  await shot(page, "desktop/shop-filtered.png");

  await open(page, "/collections");
  await tiles(page, "desktop-collections", { max: 2 });

  await open(page, "/offers");
  await tiles(page, "desktop-offers", { max: 3 });

  await open(page, "/products/solaire-c15-serum");
  await tiles(page, "desktop-pdp", { max: 9 });

  // Bag: add two products, the drawer opens on the second
  await open(page, "/products/lumiere-hydra-serum");
  await page.getByRole("button", { name: /^Add to bag/ }).first().click();
  await page.waitForTimeout(900);
  await page.keyboard.press("Escape");
  await open(page, "/products/solaire-c15-serum");
  await page.getByRole("button", { name: /^Add to bag/ }).first().click();
  await page.waitForTimeout(1500);
  await shot(page, "desktop/cart-drawer.png");
  await page.keyboard.press("Escape");

  await open(page, "/cart");
  await shot(page, "desktop/cart-page.png");
  await open(page, "/checkout");
  await shot(page, "desktop/checkout.png");
  await ctx.close();
}

/* ── Themes (same pages, four palettes) ──────────────────── */
for (const t of THEMES) {
  const ctx = await context("desktop", t);
  const page = await ctx.newPage();
  for (const [path, name] of [["/", "home"], ["/shop", "shop"], ["/products/solaire-c15-serum", "pdp"]]) {
    await open(page, path);
    await shot(page, `themes/${t}-${name}.png`);
  }
  await open(page, "/");
  await page.evaluate(() => window.scrollTo(0, 900));
  await settle(page, 500);
  await page.evaluate(() => {
    for (const el of document.querySelectorAll("body *")) {
      if (getComputedStyle(el).position === "fixed" && !el.closest("header")) el.style.visibility = "hidden";
    }
  });
  await shot(page, `themes/${t}-goals.png`);
  await ctx.close();
}

/* ── Mobile ──────────────────────────────────────────────── */
{
  const ctx = await context("mobile");
  const page = await ctx.newPage();

  await open(page, "/");
  await shot(page, "mobile/home-hero.png");
  await tiles(page, "mobile-home");

  await open(page, "/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.waitForTimeout(1300);
  await shot(page, "mobile/menu.png");

  await open(page, "/shop");
  await tiles(page, "mobile-shop", { max: 5 });
  await open(page, "/shop");
  await page.getByRole("button", { name: /^Filter/ }).first().click();
  await page.waitForTimeout(1200);
  await shot(page, "mobile/filters.png");

  await open(page, "/products/solaire-c15-serum");
  await tiles(page, "mobile-pdp", { max: 6 });
  await open(page, "/products/solaire-c15-serum");
  await page.getByRole("button", { name: /^Add to bag/ }).first().click();
  await page.waitForTimeout(1500);
  await shot(page, "mobile/cart-drawer.png");
  await ctx.close();
}

await browser.close();
log("done →", OUT);
