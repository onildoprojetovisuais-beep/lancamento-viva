// QA: screenshots por seção + checagem de overflow horizontal.
// Uso:  node qa/shoot.mjs 4            -> seção 4 nas 4 resoluções padrão
//       node qa/shoot.mjs 4,5 360x800  -> seções 4 e 5, só 360x800
//       node qa/shoot.mjs all          -> as 8 seções
// Env:  DIST=<pasta do build> (padrão dist) · WAIT=<s extra após reveals, padrão 1.4> · REDUCED=1 (emula prefers-reduced-motion)
//       NOFORCE=1 (não força .is-in nos reveals: testa o scroll real) · PW_PATH=<caminho do playwright>
// Saída: qa/shots/sNN-WxH.png (seção inteira) e sNN-WxH-fold.png (primeira dobra com header).
import { createRequire } from "node:module";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const PW = process.env.PW_PATH || "D:/Projetos ClaudeCode/PIXEL-RAIN/brand-system-pixel-rain/node_modules/playwright";
const { chromium } = createRequire(import.meta.url)(PW);
const dist = path.resolve(process.env.DIST || path.join(here, "..", "dist"));
const url = pathToFileURL(path.join(dist, "index.html")).href;
const arg = (i, d) => process.argv[i] || d;
const secArg = arg(2, "all");
const secs = (secArg === "all" ? "1,2,3,4,5,6,7,8" : secArg).split(",").map((s) => Number(s.replace(/^s/i, "")));
const ress = arg(3, "360x800,768x1024,1440x900,1920x1080").split(",");
const WAIT = Math.round(parseFloat(process.env.WAIT || "1.4") * 1000);
const out = path.join(here, "shots");
fs.mkdirSync(out, { recursive: true });

let browser;
try { browser = await chromium.launch({ channel: "chrome" }); } catch { browser = await chromium.launch(); }
const sel = (e) => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : "");

for (const r of ress) {
  const [w, h] = r.split("x").map(Number);
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: process.env.REDUCED ? "reduce" : "no-preference" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log("ERRO JS:", e.message));
  p.on("console", (m) => { if (m.type() === "error" && !/CORS policy|ERR_FAILED/.test(m.text())) console.log("console.error:", m.text()); });
  await p.goto(url);
  await p.waitForLoadState("load");
  // percorre a página para disparar lazy-load e observers, volta ao topo
  await p.evaluate(async () => { const H = document.documentElement.scrollHeight; for (let y = 0; y < H; y += innerHeight * 0.7) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 90)); } scrollTo({ top: 0, behavior: 'instant' }); });
  if (!process.env.NOFORCE) await p.evaluate(() => window.PR && window.PR.revealAll());
  await p.evaluate(() => Promise.all(Array.from(document.images).map((i) => (i.complete ? 1 : new Promise((r) => { i.onload = i.onerror = r; })))));
  await p.evaluate(() => document.fonts && document.fonts.ready);
  await p.waitForTimeout(WAIT);

  const doc = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, bw: document.body.scrollWidth, iw: innerWidth }));
  console.log(`[${r}] documento: scrollWidth=${doc.sw} body=${doc.bw} viewport=${doc.iw} ${doc.sw > doc.iw ? "<< ESTOURO HORIZONTAL" : "ok"}`);

  for (const n of secs) {
    const id = "s" + String(n).padStart(2, "0");
    const el = p.locator("#" + id);
    if (!(await el.count())) { console.log(`[${r}] ${id}: não existe`); continue; }
    const bad = await p.evaluate(({ id }) => {
      const s = document.getElementById(id), W = innerWidth, res = [];
      const name = (e) => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : "");
      s.querySelectorAll("*").forEach((e) => {
        if (e.closest("[data-allow-overflow]")) return;
        const b = e.getBoundingClientRect(); if (!b.width && !b.height) return;
        if (b.right > W + 1 || b.left < -1) {
          // ignora se algum ancestral (até a seção) recorta o overflow
          for (let a = e.parentElement; a && a !== s.parentElement; a = a.parentElement) { const o = getComputedStyle(a); if (a !== s && /(hidden|clip|auto|scroll)/.test(o.overflowX) && a.getBoundingClientRect().right <= W + 1 && a.getBoundingClientRect().left >= -1) return; }
          res.push(name(e) + ` [${Math.round(b.left)}..${Math.round(b.right)}]`);
        }
      });
      return res.slice(0, 8);
    }, { id });
    console.log(`[${r}] ${id}: ${bad.length ? "OVERFLOW -> " + bad.join(" | ") : "sem overflow horizontal"}`);
    await el.screenshot({ path: path.join(out, `${id}-${r}.png`) });
    await p.evaluate((id) => { const s = document.getElementById(id); scrollTo({ top: s.getBoundingClientRect().top + scrollY, behavior: 'instant' }); }, id);
    await p.waitForTimeout(450);
    await p.screenshot({ path: path.join(out, `${id}-${r}-fold.png`) });
  }
  await ctx.close();
}
await browser.close();
console.log("ok ->", out);
