import { createRequire } from "node:module"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(import.meta.url)("D:/Projetos ClaudeCode/PIXEL-RAIN/brand-system-pixel-rain/node_modules/playwright");
const [sel, ...vps] = process.argv.slice(2); const b = await chromium.launch({ channel: "chrome" });
for (const v of vps) { const [w, h] = v.split("x").map(Number); const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto(pathToFileURL(path.join(here, "..", "dist", "index.html")).href); await p.evaluate(() => PR.revealAll()); await p.waitForTimeout(800);
  const el = p.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
  await el.screenshot({ path: path.join(here, "shots", `el-${sel.replace(/\W+/g, "_")}-${w}.png`) }); }
await b.close();
