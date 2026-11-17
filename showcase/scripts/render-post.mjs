// Renders instagram/index.html → output/aurelle-instagram-showcase.png (1080×1350) and an @2x master.
// Run `npm run reel` (or at least its data.js step) first so reel/data.js exists.
import { chromium } from "playwright-core";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const browser = await chromium.launch({ channel: "chrome", args: ["--allow-file-access-from-files"] });
for (const [scale, name] of [[1, "aurelle-instagram-showcase.png"], [2, "aurelle-instagram-showcase@2x.png"]]) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: scale });
  await page.goto(pathToFileURL(join(ROOT, "instagram", "index.html")).href, { waitUntil: "networkidle" });
  await page.evaluate(() => window.READY);
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(ROOT, "output", name) });
  console.log("✓ output/" + name);
  await page.close();
}
await browser.close();
