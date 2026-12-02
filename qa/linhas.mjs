// Auditoria de quebra de linha: renderiza em 360 e 1440, lista linhas (nao finais) terminadas em palavra curta e ultimas linhas com 1 palavra (viuva).
// Uso: node qa/linhas.mjs [--list]
import { createRequire } from "node:module"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const PW = process.env.PW_PATH || "D:/Projetos ClaudeCode/PIXEL-RAIN/brand-system-pixel-rain/node_modules/playwright";
const { chromium } = createRequire(import.meta.url)(PW);
const url = pathToFileURL(path.join(path.resolve(process.env.DIST || path.join(here, "..", "dist")), "index.html")).href;
let b; try { b = await chromium.launch({ channel: "chrome" }); } catch { b = await chromium.launch(); }
const SHORT = "a o as os e de da do das dos em no na nos nas um uma que com por para ao à se ou não mais";
const list = process.argv.includes("--list");
for (const w of [360, 1440]) {
  const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage();
  await p.goto(url); await p.waitForTimeout(500);
  await p.evaluate(() => { PR.revealAll(); document.querySelectorAll(".acc").forEach((a) => a.classList.add("is-open")); document.querySelectorAll("[hidden]").forEach((e) => { if (e.id !== "s08-ph") e.hidden = false; }); });
  await p.waitForTimeout(900);
  const res = await p.evaluate((SHORT) => {
    const short = new Set(SHORT.split(" ")); const out = { end: [], widow: [] };
    const sec = (n) => { const s = n.parentElement.closest("section"); return s ? s.id : "hdr"; };
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const blocks = new Map();
    for (let n; (n = tw.nextNode());) {
      const el = n.parentElement; if (!el || ["SCRIPT", "STYLE"].includes(el.tagName) || el.closest("svg,.sr-only,[aria-hidden='true']")) continue;
      const cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.display === "none") continue;
      let blk = el; while (blk && getComputedStyle(blk).display.startsWith("inline")) blk = blk.parentElement;
      if (!blocks.has(blk)) blocks.set(blk, []); blocks.get(blk).push(n);
    }
    for (const [blk, nodes] of blocks) {
      const words = [];
      for (const n of nodes) { const t = n.textContent; const re = /[^\s\u00a0]+/g; let m; while ((m = re.exec(t))) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const q = r.getClientRects(); if (!q.length) continue; words.push({ t: m[0], top: Math.round(q[q.length - 1].top), l: q[q.length - 1].left }); } }
      if (!words.length) continue;
      const lines = []; for (const wd of words) { const L = lines[lines.length - 1]; if (L && Math.abs(L[0].top - wd.top) < 6) L.push(wd); else lines.push([wd]); }
      if (lines.length < 2) continue;
      const txt = (L) => L.map((x) => x.t).join(" ");
      lines.slice(0, -1).forEach((L) => { const last = L[L.length - 1].t.toLowerCase().replace(/[.,;:!?]/g, ""); if (short.has(last)) out.end.push(sec(nodes[0]) + " | " + txt(L)); });
      const F = lines[lines.length - 1]; if (F.length === 1 && (F[0].t.replace(/[^\p{L}\p{N}]/gu, "").length <= 8 || blk.closest("h1,h2,h3,h4,h5,.title,.btn"))) out.widow.push(sec(nodes[0]) + " | " + txt(lines[lines.length - 2]) + " / " + txt(F));
    }
    return out;
  }, SHORT);
  const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  console.log(`[${w}] linhas terminadas em palavra curta: ${res.end.length} | ultima linha com 1 palavra (<=8 letras, ou qualquer uma em titulo/botao): ${res.widow.length} | overflow ${ov}`);
  if (list) { res.end.forEach((x) => console.log("  END  " + x)); res.widow.forEach((x) => console.log("  WID  " + x)); }
}
await b.close();
