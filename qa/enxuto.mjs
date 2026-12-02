import { createRequire } from "node:module"; const { chromium } = createRequire(import.meta.url)(process.env.PW_PATH || "D:/Projetos ClaudeCode/PIXEL-RAIN/brand-system-pixel-rain/node_modules/playwright");
import path from "node:path"; import { pathToFileURL } from "node:url";
const url = pathToFileURL(path.resolve("dist/index.html")).href;
const b = await chromium.launch({ channel: "chrome" });
let fails = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
for (const [w, h] of [[360, 800], [768, 1024], [1440, 900]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(url); await p.waitForTimeout(400);
  console.log(`--- ${w}x${h}`);
  const btns = await p.$$eval(".acc__btn", (a) => a.map((x) => x.id));
  // rolagem real até o fim p/ disparar reveals
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += Math.round(h * 0.6)) { await p.mouse.wheel(0, Math.round(h * 0.6)); await p.waitForTimeout(60); }
  await p.waitForTimeout(500);
  const inv = await p.evaluate(() => [...document.querySelectorAll("[data-reveal]")].filter((e) => !e.closest(".acc__panel") && getComputedStyle(e).opacity < 0.5).length);
  ok(inv === 0, `reveals invisíveis após rolagem real: ${inv}`);
  // abre todos, independentes
  for (const id of btns) { await p.evaluate((id) => document.getElementById(id).scrollIntoView({ block: "center" }), id); await p.click("#" + id); await p.waitForTimeout(450); }
  const exp = await p.$$eval(".acc__btn", (a) => a.map((x) => x.getAttribute("aria-expanded")));
  ok(exp.every((e) => e === "true"), `todos ${exp.length} expandires abrem e permanecem abertos`);
  const ov = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: innerWidth }));
  ok(ov.sw <= ov.vw, `sem rolagem horizontal com tudo aberto (${ov.sw}/${ov.vw})`);
  const tb = await p.$$eval(".deliv", (t) => t.filter((x) => x.scrollWidth > x.clientWidth + 1).length);
  ok(tb === 0, `tabelas sem rolagem horizontal`);
  await p.screenshot({ path: `qa/shots/enxuto-aberto-${w}.png`, fullPage: true });
  ok(errs.length === 0, `sem erros JS ${errs.join("|")}`);
  for (const id of btns) { await p.evaluate((id) => document.getElementById(id).scrollIntoView({ block: "center" }), id); await p.click("#" + id); await p.waitForTimeout(200); }
  await p.waitForTimeout(600);
  const exp2 = await p.$$eval(".acc__btn", (a) => a.map((x) => x.getAttribute("aria-expanded")));
  ok(exp2.every((e) => e === "false"), "fecham de volta");
  const words = await p.evaluate(() => { const r = []; document.querySelectorAll("main section").forEach((s) => { const c = s.cloneNode(true); c.querySelectorAll(".acc__panel,.sr-only,[hidden],script,style").forEach((e) => e.remove()); r.push(s.id + "=" + (c.innerText||c.textContent).trim().split(/\s+/).filter(Boolean).length); }); return r.join(" "); });
  console.log("palavras visíveis:", words);
  await p.screenshot({ path: `qa/shots/enxuto-${w}.png`, fullPage: true });
}
await b.close(); console.log(fails ? `${fails} FALHAS` : "TUDO OK");
