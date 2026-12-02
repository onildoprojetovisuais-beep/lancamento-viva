// Percorre a página em rolagem real (sem revealAll), capturando a viewport a cada ~80% de altura. Gera folhas de contato.
import { createRequire } from "node:module";
import path from "node:path"; import fs from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(import.meta.url)("D:/Projetos ClaudeCode/PIXEL-RAIN/brand-system-pixel-rain/node_modules/playwright");
const url = pathToFileURL(path.join(here, "..", process.env.DIST || "dist", "index.html")).href;
const b = await chromium.launch({ channel: "chrome" });
const VPS = (process.argv[2] || "360x800,390x844,768x1024,1440x900,1920x1080").split(",").map(s => s.split("x").map(Number));
const out = path.join(here, "shots", "tour");
for (const [w, h] of VPS) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  const errs = []; p.on("console", m => { if (m.type() === "error") errs.push(m.text()); }); p.on("pageerror", e => errs.push(e.message));
  await p.goto(url); await p.waitForTimeout(800);
  let H = await p.evaluate(() => document.documentElement.scrollHeight);
  const ov = await p.evaluate(() => document.documentElement.scrollWidth);
  const files = []; let i = 0;
  for (let y = 0; y < H - h + 1 || i === 0; y += Math.round(h * 0.8)) {
    for (let k = 0; k < 6; k++) { await p.mouse.wheel(0, 0); await p.evaluate(v => scrollTo(0, v), Math.min(y, H - h)); await p.waitForTimeout(60); }
    await p.waitForTimeout(900);
    H = await p.evaluate(() => document.documentElement.scrollHeight);
    const f = `${w}-${String(i++).padStart(2, "0")}.png`; await p.screenshot({ path: path.join(out, f) }); files.push(f);
    if (y >= H - h) break;
  }
  console.log(w + "x" + h, "H=" + H, "scrollWidth=" + ov, "shots=" + files.length, "erros:", errs.join(" | ") || "-");
  fs.writeFileSync(path.join(out, `${w}.json`), JSON.stringify(files));
  // folhas de contato
  const per = w < 600 ? 6 : w < 1000 ? 4 : 4, cols = w < 600 ? 6 : w < 1000 ? 4 : 2;
  const cw = w < 600 ? 300 : w < 1000 ? 380 : 760;
  for (let s = 0; s * per < files.length; s++) {
    const part = files.slice(s * per, s * per + per);
    const html = `<body style="margin:0;background:#888;display:grid;grid-template-columns:repeat(${cols},${cw}px);gap:6px;padding:6px;width:max-content">` + part.map(f => `<div><img src="${pathToFileURL(path.join(out, f)).href}" style="width:${cw}px;display:block"><small style="color:#fff;font:12px sans-serif">${f}</small></div>`).join("");
    const q = await b.newPage({ viewport: { width: cols * (cw + 6) + 6, height: 600 } });
    fs.writeFileSync(path.join(out, "_sheet.html"), html); await q.goto(pathToFileURL(path.join(out, "_sheet.html")).href); await q.waitForTimeout(400);
    await q.screenshot({ path: path.join(out, `sheet-${w}-${s}.png`), fullPage: true }); await q.close();
  }
}
await b.close();
