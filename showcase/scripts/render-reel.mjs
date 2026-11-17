// Renders reel/index.html frame-by-frame (deterministic timeline) and encodes an H.264 MP4.
// Usage:
//   npm run reel                       → output/aurelle-showcase-reel.mp4 (1080×1920, 30 fps)
//   node scripts/render-reel.mjs --stills 4.5,12,30   → output/stills/frame-<t>.png (quick checks)
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CAP = join(ROOT, "captures");
const OUT = join(ROOT, "output");
const FPS = Number(process.env.FPS || 30);
mkdirSync(OUT, { recursive: true });

// 1. Hand the capture manifests + measured layout to the stage
const captures = {};
for (const d of readdirSync(CAP)) {
  const m = join(CAP, d, "manifest.json");
  if (existsSync(m)) captures[d] = JSON.parse(readFileSync(m, "utf8"));
}
const layout = existsSync(join(CAP, "layout.json")) ? JSON.parse(readFileSync(join(CAP, "layout.json"), "utf8")) : {};
writeFileSync(join(ROOT, "reel", "data.js"), `window.CAPTURES = ${JSON.stringify(captures)};\nwindow.LAYOUT = ${JSON.stringify(layout)};\n`);

// 2. Load the stage
const browser = await chromium.launch({ channel: "chrome", args: ["--allow-file-access-from-files"] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
page.on("pageerror", (e) => console.error("page error:", e.message));
await page.goto(pathToFileURL(join(ROOT, "reel", "index.html")).href, { waitUntil: "networkidle" });
await page.evaluate(() => window.READY);
const DURATION = await page.evaluate(() => window.DURATION);

const stillsArg = process.argv.indexOf("--stills");
if (stillsArg > -1) {
  const dir = join(OUT, "stills");
  mkdirSync(dir, { recursive: true });
  for (const t of process.argv[stillsArg + 1].split(",").map(Number)) {
    await page.evaluate((v) => window.render(v), t);
    await page.screenshot({ path: join(dir, `frame-${t.toFixed(2)}.png`) });
  }
  await browser.close();
  console.log("stills →", dir);
  process.exit(0);
}

// 3. Stream frames into ffmpeg
const file = join(OUT, "aurelle-showcase-reel.mp4");
const ff = spawn("ffmpeg", [
  "-y", "-loglevel", "error",
  "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
  // limited-range BT.709 yuv420p: what Instagram / phones expect
  "-vf", "scale=in_range=full:out_range=tv,format=yuv420p",
  "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-profile:v", "high", "-level", "4.2",
  "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
  "-movflags", "+faststart", "-r", String(FPS),
  file,
], { stdio: ["pipe", "inherit", "inherit"] });

const frames = Math.round(DURATION * FPS);
const started = Date.now();
for (let i = 0; i < frames; i++) {
  await page.evaluate((v) => window.render(v), i / FPS);
  const buf = await page.screenshot({ type: "jpeg", quality: 96 });
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
  if (i % 60 === 0) process.stdout.write(`\r  frame ${i}/${frames}  (${((Date.now() - started) / 1000).toFixed(0)}s)`);
}
ff.stdin.end();
await new Promise((r) => ff.on("close", r));
await browser.close();
console.log(`\n✓ ${file}`);
