// Teste dos componentes compartilhados contra um build (use com os fragmentos de src/sections/_demo).
//   node build.mjs --sections src/sections/_demo --out <tmp>   &&   DIST=<tmp> node qa/components.mjs
import { createRequire } from "node:module";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const PW = process.env.PW_PATH || "D:/Projetos ClaudeCode/PIXEL-RAIN/brand-system-pixel-rain/node_modules/playwright";
const { chromium } = createRequire(import.meta.url)(PW);
const dist = path.resolve(process.env.DIST || path.join(here, "..", "dist"));
const url = pathToFileURL(path.join(dist, "index.html")).href;
const out = path.join(here, "shots"); fs.mkdirSync(out, { recursive: true });
let b; try { b = await chromium.launch({ channel: "chrome" }); } catch { b = await chromium.launch(); }
const ok = (c, m) => console.log((c ? "PASS " : "FAIL ") + m);
const jump = (p, id) => p.evaluate((id) => { const s = document.getElementById(id); scrollTo({ top: s.getBoundingClientRect().top + scrollY, behavior: "instant" }); }, id);

for (const [w, h] of [[360, 800], [1440, 900]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto(url); await p.waitForTimeout(500);
  console.log(`--- ${w}x${h}`);
  // acordeão: independente + anima
  await jump(p, "s02"); await p.waitForTimeout(300);
  const heights = () => p.evaluate(() => [...document.querySelectorAll("#s02 .acc__panel")].map((e) => Math.round(e.getBoundingClientRect().height)));
  const h0 = await heights(); ok(h0[0] === 0 && h0[1] === 0 && h0[2] > 0, `estado inicial painéis [${h0}] (aberto só o 3º)`);
  await p.click("#d1-btn"); await p.waitForTimeout(120);
  const hMid = (await heights())[0]; await p.waitForTimeout(900);
  const hEnd = (await heights())[0];
  ok(hMid > 0 && hMid < hEnd, `anima altura (meio ${hMid}px < fim ${hEnd}px)`);
  await p.click("#d2-btn"); await p.waitForTimeout(900);
  const h2 = await heights(); ok(h2[0] > 0 && h2[1] > 0 && h2[2] > 0, `abrir o 2º não fecha os outros [${h2}]`);
  ok((await p.getAttribute("#d1-btn", "aria-expanded")) === "true", "aria-expanded=true ao abrir");
  await p.screenshot({ path: path.join(out, `demo-acc-open-${w}x${h}.png`) });
  await p.click("#d1-btn"); await p.waitForTimeout(900);
  const h3 = await heights(); ok(h3[0] === 0 && h3[1] > 0, `fechar o 1º mantém o 2º [${h3}]`);
  await p.focus("#d3-btn"); await p.keyboard.press("Enter"); await p.waitForTimeout(900);
  ok((await heights())[2] === 0, "teclado (Enter) fecha o 3º");
  // tabela sem rolagem horizontal
  await p.click("#d1-btn"); await p.waitForTimeout(900);
  const tb = await p.evaluate(() => { const t = document.querySelector("#s02 .deliv"), r = t.getBoundingClientRect(); return { right: Math.round(r.right), left: Math.round(r.left), sw: t.scrollWidth, cw: t.clientWidth, doc: document.documentElement.scrollWidth, vw: innerWidth }; });
  ok(tb.right <= tb.vw && tb.doc <= tb.vw, `tabela cabe: ${JSON.stringify(tb)}`);
  await p.locator("#s02").screenshot({ path: path.join(out, `demo-deliv-${w}x${h}.png`) });
  // header muda de tema
  const themeAt = async (id, off = 0) => { await p.evaluate(({ id, off }) => { const s = document.getElementById(id); scrollTo({ top: s.getBoundingClientRect().top + scrollY + off, behavior: "instant" }); }, { id, off }); await p.waitForTimeout(350); return p.getAttribute(".hdr", "data-theme"); };
  const t1 = await themeAt("s01", 0), t2 = await themeAt("s02", 200), t3 = await themeAt("s04", 100);
  ok(t1 === "dark" && t2 === "light" && t3 === "dark", `tema do header por seção: s01=${t1} s02=${t2} s04=${t3}`);
  await themeAt("s02", 200); await p.screenshot({ path: path.join(out, `demo-header-light-${w}x${h}.png`) });
  await themeAt("s04", 100); await p.screenshot({ path: path.join(out, `demo-header-dark-${w}x${h}.png`) });
  const cur = await p.evaluate(() => document.querySelector('.hdr__link[aria-current="true"]')?.dataset.nav);
  ok(cur === "s04", `nav ativo = ${cur}`);
  const prog = await p.evaluate(() => parseFloat(document.querySelector(".hdr").style.getPropertyValue("--progress")));
  ok(prog > 0 && prog <= 1, `progresso = ${prog}`);
  // menu mobile
  if (w < 1180) {
    await p.click(".hdr__toggle"); await p.waitForTimeout(350);
    ok((await p.getAttribute(".hdr__toggle", "aria-expanded")) === "true", "menu abre (aria-expanded)");
    await p.screenshot({ path: path.join(out, `demo-menu-${w}x${h}.png`) });
    await p.keyboard.press("Escape"); await p.waitForTimeout(350);
    ok((await p.getAttribute(".hdr__toggle", "aria-expanded")) === "false" && (await p.evaluate(() => document.activeElement.className)).includes("hdr__toggle"), "Esc fecha e devolve foco");
    await p.click(".hdr__toggle"); await p.click('.hdr__link[data-nav="s02"]'); await p.waitForTimeout(1200);
    ok((await p.getAttribute(".hdr__toggle", "aria-expanded")) === "false", "clicar em âncora fecha o menu");
    const top = await p.evaluate(() => Math.round(document.getElementById("s02").getBoundingClientRect().top));
    ok(Math.abs(top) <= 2, `âncora rolou até a seção (top=${top})`);
  }
  await p.close();
}

// reveals: estado inicial oculto, depois visível; reduced motion: tudo visível sem transição
{
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.goto(url); await p.waitForTimeout(50);
  const el = "#s03 [data-reveal-stagger] > :nth-child(3)";
  await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  const o0 = await p.evaluate((s) => parseFloat(getComputedStyle(document.querySelector(s)).opacity), el);
  await jump(p, "s03"); await p.waitForTimeout(2200);
  const o1 = await p.evaluate((s) => parseFloat(getComputedStyle(document.querySelector(s)).opacity), el);
  ok(o0 < 0.05 && o1 > 0.99, `reveal: opacidade fora da vista=${o0} -> na vista=${o1}`);
  await p.locator("#s03").screenshot({ path: path.join(out, "demo-reveal-1440.png") });
  const r = await (await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" })).newPage();
  await r.goto(url); await r.waitForTimeout(300);
  const vis = await r.evaluate(() => [...document.querySelectorAll("[data-reveal]")].every((e) => parseFloat(getComputedStyle(e).opacity) === 1 && getComputedStyle(e).transitionDuration.split(",").every((x) => parseFloat(x) === 0)));
  ok(vis, "reduced-motion: todos [data-reveal] visíveis sem transição (sem rolar)");
  await r.click("#d1-btn"); await r.waitForTimeout(40);
  ok((await r.evaluate(() => Math.round(document.querySelector("#d1-panel").getBoundingClientRect().height))) > 0, "reduced-motion: acordeão abre instantâneo");
  await jump(r, "s02"); await r.screenshot({ path: path.join(out, "demo-reduced-1440.png") });
  // sem JS
  const n = await (await b.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false })).newPage();
  await n.goto(url);
  const nj = await n.evaluate(() => 1).catch(() => 0);
  const vis2 = await n.locator("#d1-panel").evaluate((e) => e.getBoundingClientRect().height > 0).catch(() => "n/a");
  console.log("sem JS: painel do acordeão visível =", vis2);
}
await b.close();
