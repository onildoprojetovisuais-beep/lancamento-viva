// Rolagem real, SEM PR.revealAll: cada [data-reveal] que entra na viewport deve ganhar .is-in e ficar visível em <=1,5s.
// Uso: DIST=<pasta> node qa/scroll-real.mjs   (lista texto que permanece invisível depois de a seção passar)
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const PW = process.env.PW_PATH || "D:/Projetos ClaudeCode/PIXEL-RAIN/brand-system-pixel-rain/node_modules/playwright";
const { chromium } = createRequire(import.meta.url)(PW);
const url = pathToFileURL(path.join(path.resolve(process.env.DIST || path.join(here, "..", "dist")), "index.html")).href;
let b; try { b = await chromium.launch({ channel: "chrome" }); } catch { b = await chromium.launch(); }
let fails = 0;
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log("ERRO JS:", e.message));
  await p.goto(url); await p.waitForLoadState("load"); await p.waitForTimeout(400);
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  const seen = new Map(); // el index -> first time in viewport (ms)
  const bad = new Set();
  const t0 = Date.now();
  const snap = () => p.evaluate((t) => {
    const out = [];
    document.querySelectorAll("[data-reveal]").forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const inView = r.bottom > 0 && r.top < innerHeight * 0.85 && r.height > 0;
      const cs = getComputedStyle(el);
      out.push({ i, inView, below: r.top >= innerHeight, isIn: el.classList.contains("is-in"), op: +cs.opacity, clip: cs.clipPath,
        sec: (el.closest("section") || {}).id || "?", tag: el.tagName.toLowerCase() + "." + String(el.className).split(/\s+/)[0], txt: (el.textContent || "").trim().slice(0, 40) });
    });
    return out;
  });
  for (let y = 0; y <= H; y += 120) {
    await p.mouse.wheel(0, 120); await p.waitForTimeout(60);
    const s = await snap(); const now = Date.now() - t0;
    s.forEach((e) => { if (e.inView && !seen.has(e.i)) seen.set(e.i, now); });
  }
  // para cada elemento que ficou visível: aguardar 1,5s a partir do 1º momento na viewport (simula parada) e checar
  await p.waitForTimeout(1600);
  const fin = await snap();
  const issues = [];
  fin.forEach((e) => {
    const everIn = seen.has(e.i);
    const invisible = e.op < 0.99 || (e.clip && e.clip !== "none" && !/inset\(-/.test(e.clip) && !/-4%/.test(e.clip));
    if (!e.isIn || invisible) issues.push(`${e.sec} ${e.tag} "${e.txt}" is-in=${e.isIn} op=${e.op} clip=${e.clip} passou=${everIn}`);
  });
  const total = fin.length;
  console.log(`--- ${w}x${h}: ${total} reveals, ${issues.length} invisíveis/sem .is-in após rolagem completa`);
  issues.forEach((s) => console.log("  FAIL " + s)); fails += issues.length;
  // teste de latência: parar em cada reveal e medir até visível (<=1,5s)
  const modes = await p.evaluate(() => [...new Set([...document.querySelectorAll("[data-reveal]")].map((e) => e.getAttribute("data-reveal")))]);
  console.log("  modos presentes:", modes.join(","));
  await ctx.close();
}
// Latência por modo: rola a cada alvo, espera 1,5s, exige visível
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto(url); await p.waitForTimeout(400);
  const n = await p.evaluate(() => document.querySelectorAll("[data-reveal]").length);
  let slow = 0;
  for (let i = 0; i < n; i++) {
    await p.evaluate((i) => { const el = document.querySelectorAll("[data-reveal]")[i]; const r = el.getBoundingClientRect(); scrollTo({ top: scrollY + r.top - innerHeight * 0.4, behavior: "instant" }); }, i);
    await p.waitForTimeout(1500);
    const ok = await p.evaluate((i) => { const el = document.querySelectorAll("[data-reveal]")[i]; const cs = getComputedStyle(el); return el.classList.contains("is-in") && +cs.opacity > 0.99; }, i);
    if (!ok) { slow++; console.log(`  LENTO/FAIL ${w}: #${i}`); }
  }
  console.log(`latência ${w}x${h}: ${n - slow}/${n} visíveis em <=1,5s`); fails += slow;
}
await b.close();
console.log(fails ? `RESULTADO: ${fails} falhas` : "RESULTADO: OK");
process.exit(fails ? 1 : 0);
