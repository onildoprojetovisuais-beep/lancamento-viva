// Detecta texto cortado/estourando: elementos de texto cujo scrollWidth > clientWidth (ou que passam da viewport) em varias larguras.
import { createRequire } from "node:module"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(import.meta.url)(process.env.PW_PATH || "D:/Projetos ClaudeCode/PIXEL-RAIN/brand-system-pixel-rain/node_modules/playwright");
const b = await chromium.launch({ channel: "chrome" }); let bad = 0;
for (const w of [360, 390, 768, 1024, 1280, 1440]) { const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage();
  await p.goto(pathToFileURL(path.join(here, "..", "dist", "index.html")).href); await p.evaluate(() => { PR.revealAll(); document.querySelectorAll(".acc").forEach((a) => a.classList.add("is-open")); }); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const o = []; document.querySelectorAll("#s01 *,#s02 *,#s03 *,#s04 *,#s05 *,#s06 *,#s07 *,#s08 *").forEach((e) => { if (!e.childNodes.length || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return; const rc = e.getBoundingClientRect(); if (!rc.width || getComputedStyle(e).display === "inline") return; if (e.scrollWidth > e.clientWidth + 1 || rc.right > innerWidth + 1) o.push(e.tagName + "." + e.className + " " + e.clientWidth + "<" + e.scrollWidth + " | " + e.textContent.trim().slice(0, 40)); }); return o; });
  console.log(w, r.length ? r : "ok"); bad += r.length; }
await b.close(); process.exit(bad ? 1 : 0);
