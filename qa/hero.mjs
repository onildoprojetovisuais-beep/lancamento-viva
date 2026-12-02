// QA do hero: mede se titulo, subtitulo, 3 dados e CTA cabem na primeira dobra (sem rolar) em 10 telas e salva prints.
// Uso: node qa/hero.mjs   -> qa/shots/hero-WxH.png (dobra) e hero-s02-1440.png (hero + s02)
import { createRequire } from "node:module"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(import.meta.url)(process.env.PW_PATH || "D:/Projetos ClaudeCode/PIXEL-RAIN/brand-system-pixel-rain/node_modules/playwright");
const url = pathToFileURL(path.join(here, "..", "dist", "index.html")).href;
const sizes = ["360x640", "390x844", "412x915", "768x1024", "1024x768", "1280x720", "1366x768", "1440x900", "1536x864", "1920x1080"];
const shots = process.env.SHOTS ? process.env.SHOTS.split(",") : ["360x640", "390x844", "768x1024", "1440x900", "1920x1080"];
let b; try { b = await chromium.launch({ channel: "chrome" }); } catch { b = await chromium.launch(); }
let bad = 0;
for (const s of sizes) {
  const [w, h] = s.split("x").map(Number);
  const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
  await p.goto(url); await p.waitForLoadState("load"); await p.waitForTimeout(2600);
  const m = await p.evaluate(() => {
    const q = (s) => document.querySelector(s).getBoundingClientRect();
    const hs = [...document.querySelectorAll("#s01 .s01-fact")].map((e) => e.getBoundingClientRect().bottom);
    return { cta: q("#s01 .s01-cta").bottom, facts: Math.max(...hs), sub: q("#s01 .s01-sub").bottom, title: q("#s01 .s01-title").bottom, sw: document.documentElement.scrollWidth, vw: innerWidth, secH: q("#s01").height,
      titleW: Math.max(...[...document.querySelectorAll("#s01 .s01-line__in")].map((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().right; })) };
  });
  const ok = m.cta <= h && m.facts <= h && m.sw <= m.vw && m.titleW <= m.vw;
  if (!ok) bad++;
  console.log("titleW", Math.round(m.titleW)); console.log(s.padEnd(10), ok ? "OK " : "FALHA", "cta", Math.round(m.cta), "fatos", Math.round(m.facts), "titulo", Math.round(m.title), "secao", Math.round(m.secH), "scrollW", m.sw, "/", m.vw);
  if (shots.includes(s)) await p.screenshot({ path: path.join(here, "shots", `hero-${s}.png`) });
  if (s === "1440x900") { await p.evaluate(() => window.PR && window.PR.revealAll && window.PR.revealAll()); await p.screenshot({ path: path.join(here, "shots", "hero-s02-1440.png"), clip: { x: 0, y: 0, width: 1440, height: 900 } });
    await p.evaluate(() => scrollTo({ top: 520, behavior: "instant" })); await p.waitForTimeout(900); await p.screenshot({ path: path.join(here, "shots", "hero-s02-1440-transicao.png") }); }
  await ctx.close();
}
await b.close(); process.exit(bad ? 1 : 0);
