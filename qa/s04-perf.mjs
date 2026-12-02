// Mede long tasks, frames, Recalculate Style e Layout durante a rolagem da s04 (390x844, CPU 4x).
// Uso: DIST=dist-s04 node qa/s04-perf.mjs   (ou DIST=dist para o antes)
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
const { chromium } = createRequire(import.meta.url)("D:/Projetos ClaudeCode/PIXEL-RAIN/brand-system-pixel-rain/node_modules/playwright");
const url = pathToFileURL(path.resolve(process.env.DIST || "dist", "index.html")).href;
const W = +(process.env.W || 390), H = +(process.env.H || 844);
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: W < 700, isMobile: W < 700 });
const c = await p.context().newCDPSession(p);
await p.addInitScript(() => { window.__lt = []; window.__fr = []; try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push(e.duration))).observe({ entryTypes: ["longtask"] }); } catch {} });
await p.addInitScript(s => { window.__SEC = s; }, process.env.SEC || "s04"); await p.goto(url); await p.waitForTimeout(800);
await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
await c.send("Performance.enable");
const m0 = Object.fromEntries((await c.send("Performance.getMetrics")).metrics.map(x => [x.name, x.value]));
const r = await p.evaluate(async () => {
  const s = document.getElementById(window.__SEC||"s04"); const a = s.offsetTop - innerHeight, z = s.offsetTop + s.offsetHeight;
  const out = { frames: 0, slow: 0, max: 0 }; let last = performance.now(); const t0 = last;
  await new Promise(res => { let y = a; (function tick(t) { const d = t - last; last = t; out.frames++; if (d > 20) out.slow++; if (d > out.max) out.max = d; y += 14; scrollTo(0, y); if (y < z) requestAnimationFrame(tick); else res(); })(performance.now()); });
  out.ms = Math.round(performance.now() - t0); out.long = window.__lt.length; out.longSum = Math.round(window.__lt.reduce((a, b) => a + b, 0)); out.secH = s.offsetHeight;
  return out;
});
const m1 = Object.fromEntries((await c.send("Performance.getMetrics")).metrics.map(x => [x.name, x.value]));
const d = k => +(((m1[k] - m0[k]) * 1000).toFixed(0));
console.log(JSON.stringify({ dist: process.env.DIST || "dist", vp: `${W}x${H}`, ...r, fps: +(r.frames / r.ms * 1000).toFixed(1), styleMs: d("RecalcStyleDuration"), layoutMs: d("LayoutDuration"), scriptMs: d("ScriptDuration"), taskMs: d("TaskDuration"), styleCount: m1.RecalcStyleCount - m0.RecalcStyleCount }));
await b.close();
