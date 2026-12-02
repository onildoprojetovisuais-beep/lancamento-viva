// Interações reais: acordeões s05/s07 (mouse+teclado, altura), âncoras, hero->s02, s08 placeholder e wa.me, REDUCED, sem JS.
import { createRequire } from "node:module";
import path from "node:path"; import fs from "node:fs"; import os from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(import.meta.url)("D:/Projetos ClaudeCode/PIXEL-RAIN/brand-system-pixel-rain/node_modules/playwright");
const dist = path.join(here, "..", "dist");
const url = pathToFileURL(path.join(dist, "index.html")).href;
const b = await chromium.launch({ channel: "chrome" });
let fail = 0; const ok = (c, m) => { console.log((c ? "OK   " : "FAIL ") + m); if (!c) fail++; };
const shots = path.join(here, "shots");

for (const [w, h] of [[360, 800], [1440, 900]]) {
  console.log("--- " + w + "x" + h);
  const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto(url); await p.waitForTimeout(600);
  ok(await p.evaluate(() => document.documentElement.scrollWidth) <= w, "sem overflow horizontal (topo)");
  await p.click("#s01 a[href='#s02']"); await p.waitForTimeout(1800);
  const t2 = await p.evaluate(() => document.getElementById("s02").getBoundingClientRect().top);
  ok(Math.abs(t2) < 6, "botão do hero rola para #s02 (top=" + Math.round(t2) + ")");
  for (const sid of ["s05", "s07"]) {
    const btns = await p.$$(`#${sid} .acc__btn`);
    ok(btns.length > 0, `${sid}: ${btns.length} acordeões`);
    let bad = 0;
    for (const [i, bt] of btns.entries()) {
      if (await bt.getAttribute("aria-expanded") === "true") { await bt.scrollIntoViewIfNeeded(); await bt.click(); await p.waitForTimeout(700); } // itens abertos por padrão: fecha antes
      await bt.scrollIntoViewIfNeeded(); await bt.click(); await p.waitForTimeout(1100);
      const r = await bt.evaluate(el => { const it = el.closest(".acc"); const pn = it.querySelector(".acc__panel"); const inn = pn.querySelector(".acc__inner");
        return { exp: el.getAttribute("aria-expanded"), hid: pn.hidden, ph: pn.getBoundingClientRect().height, ih: inn.scrollHeight, sw: document.documentElement.scrollWidth, ow: inn.scrollWidth - inn.clientWidth }; });
      if (r.exp !== "true" || r.hid || r.ph + 2 < r.ih || r.sw > w || r.ow > 1) { bad++; console.log("   problema", sid, i, JSON.stringify(r)); }
    }
    ok(bad === 0, `${sid}: abrir todos (mouse) sem corte, sem overflow`);
    await p.evaluate(s => document.getElementById(s).scrollIntoView(), sid);
    await p.screenshot({ path: path.join(shots, `int-${sid}-open-${w}.png`) });
    const tb = await p.evaluate(s => [...document.querySelectorAll(`#${s} table`)].map(t => t.scrollWidth - t.parentElement.clientWidth), sid);
    if (tb.length) ok(tb.every(x => x <= 1), `${sid}: tabelas sem rolagem horizontal ${JSON.stringify(tb)}`);
    for (const bt of btns) { await bt.scrollIntoViewIfNeeded(); await bt.click(); await p.waitForTimeout(500); }
    await p.waitForTimeout(700);
    const open = await p.$$eval(`#${sid} .acc__btn`, a => a.filter(x => x.getAttribute("aria-expanded") === "true").length);
    ok(open === 0, `${sid}: fechar todos (mouse), abertos restantes=${open}`);
    const first = (await p.$$(`#${sid} .acc__btn`))[0]; await first.scrollIntoViewIfNeeded(); await first.focus();
    await p.keyboard.press("Enter"); await p.waitForTimeout(900);
    const e1 = await first.getAttribute("aria-expanded");
    await p.keyboard.press("Space"); await p.waitForTimeout(900);
    const e2 = await first.getAttribute("aria-expanded");
    ok(e1 === "true" && e2 === "false", `${sid}: teclado Enter abre / Espaço fecha`);
  }
  const hh = await p.evaluate(() => document.querySelector(".hdr").getBoundingClientRect().height);
  for (let n = 1; n <= 8; n++) {
    const id = "s0" + n;
    if (w >= 1180) await p.click(`.hdr__link[data-nav='${id}']`); else { await p.click(".hdr__toggle"); await p.waitForTimeout(400); await p.click(`.hdr__link[data-nav='${id}']`); }
    await p.waitForTimeout(1600);
    const r = await p.evaluate(id => { const s = document.getElementById(id); const t = s.querySelector("h1,h2").getBoundingClientRect(); return { st: Math.round(s.getBoundingClientRect().top), ht: Math.round(t.top), sw: document.documentElement.scrollWidth, cur: document.querySelector(".hdr__link[aria-current='true']")?.dataset.nav }; }, id);
    ok(r.ht >= hh - 2 && r.sw <= w, `âncora ${id}: topo da seção=${r.st}, título y=${r.ht} (header ${Math.round(hh)}), ativo=${r.cur}`);
    await p.screenshot({ path: path.join(shots, `anc-${id}-${w}.png`) });
  }
  const s8 = await p.evaluate(() => { const a = document.getElementById("s08-cta"); const ph = document.getElementById("s08-ph"); return { href: a.getAttribute("href"), dis: a.getAttribute("aria-disabled"), phv: ph && !ph.hidden }; });
  ok(!s8.href && s8.dis === "true" && s8.phv, "s08 placeholder: sem href, aria-disabled, rótulo visível");
  ok(errs.length === 0, "sem erros de JS " + errs.join("|"));
  await ctx.close();
}
{
  const tmp = path.join(os.tmpdir(), "_wa-test.html");
  fs.writeFileSync(tmp, fs.readFileSync(path.join(dist, "index.html"), "utf8").replace('whatsappNumber: ""', 'whatsappNumber: "5521999990000"'));
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await p.goto(pathToFileURL(tmp).href); await p.waitForTimeout(500);
  const r = await p.evaluate(() => { const a = document.getElementById("s08-cta"); return { href: a.href, t: a.target, ph: !!document.getElementById("s08-ph") }; });
  const exp = "https://wa.me/5521999990000?text=" + encodeURIComponent("Oi, Nil! Analisei a proposta do lançamento do VIVA e quero alinhar os próximos passos.");
  ok(r.href === exp && r.t === "_blank" && !r.ph, "s08 com número fictício: wa.me correto " + r.href.slice(0, 70));
  fs.writeFileSync(tmp, "");
}
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" }); const p = await ctx.newPage();
  await p.goto(url); await p.waitForTimeout(500);
  const r = await p.evaluate(() => { let hid = 0; document.querySelectorAll("[data-reveal]").forEach(e => { const c = getComputedStyle(e); if (+c.opacity < 0.99 || (c.clipPath !== "none" && c.clipPath !== "")) hid++; }); return { hid, n: document.querySelectorAll("[data-reveal]").length }; });
  ok(r.hid === 0, `REDUCED: ${r.n} reveals visíveis sem rolar (ocultos=${r.hid})`);
  await ctx.close();
}
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false }); const p = await ctx.newPage();
  await p.goto(url); await p.waitForTimeout(500);
  const r = await p.evaluate(() => { let hid = 0, tot = 0; document.querySelectorAll("section *").forEach(e => { if (!e.textContent.trim() || e.children.length) return; if (e.closest(".sr-only")) return; tot++; const c = getComputedStyle(e); if (+c.opacity < 0.99 || c.visibility === "hidden" || c.display === "none") { hid++; console.log("   oculto sem JS:", e.tagName, e.className, e.textContent.slice(0, 40)); } }); return { hid, tot, panelsHidden: [...document.querySelectorAll(".acc__panel")].filter(x => getComputedStyle(x).display === "none").length, sw: document.documentElement.scrollWidth }; });
  console.log("   sem JS:", JSON.stringify(r));
  ok(r.panelsHidden === 0 && r.sw <= 390 && r.hid === 0, "sem JS: tudo legível, painéis abertos, sem overflow");
  await p.screenshot({ path: path.join(shots, "nojs-390.png") });
  await ctx.close();
}
await b.close(); console.log(fail ? "FALHAS: " + fail : "TUDO OK");
