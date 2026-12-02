// Serve dist via http.server e confere console (erros), requests 4xx, peso transferido. Também file://.
import { createRequire } from "node:module"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url"; import http from "node:http"; import fs from "node:fs";
const here = path.dirname(fileURLToPath(import.meta.url)); const dist = path.join(here, "..", "dist");
const { chromium } = createRequire(import.meta.url)("D:/Projetos ClaudeCode/PIXEL-RAIN/brand-system-pixel-rain/node_modules/playwright");
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".txt": "text/plain", ".json": "application/json" };
const srv = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html")); fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; r.end(); } else { r.setHeader("content-type", types[path.extname(f)] || "application/octet-stream"); r.end(d); } }); }).listen(0);
const port = srv.address().port; const b = await chromium.launch({ channel: "chrome" });
for (const [name, u] of [["http", `http://localhost:${port}/`], ["file", pathToFileURL(path.join(dist, "index.html")).href]]) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); const errs = [], bad = []; let bytes = 0;
  p.on("console", m => { if (m.type() === "error" || m.type() === "warning") errs.push(m.text().slice(0, 110)); }); p.on("pageerror", e => errs.push("PAGEERROR " + e.message));
  p.on("response", async r => { if (r.status() >= 400) bad.push(r.status() + " " + r.url()); try { bytes += (await r.body()).length; } catch {} });
  await p.goto(u, { waitUntil: "load" }); for (let y = 0; y < 21000; y += 600) { await p.mouse.wheel(0, 600); await p.waitForTimeout(40); } await p.waitForTimeout(800);
  const fonts = await p.evaluate(() => [...document.fonts].filter(f => f.status === "loaded").map(f => f.family + " " + f.weight));
  console.log(name, "erros/avisos:", JSON.stringify(errs), "4xx:", JSON.stringify(bad), "bytes≈" + Math.round(bytes / 1024) + " KB", "fontes carregadas:", fonts.length);
}
await b.close(); srv.close();
