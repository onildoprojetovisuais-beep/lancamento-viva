import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
const { chromium } = createRequire(import.meta.url)("D:/Projetos ClaudeCode/PIXEL-RAIN/brand-system-pixel-rain/node_modules/playwright");
const [w,h]=(process.argv[2]||"1440x900").split("x").map(Number);
const b=await chromium.launch({channel:"chrome"}); const p=await b.newPage({viewport:{width:w,height:h}});
await p.goto(pathToFileURL(path.resolve("dist-s04/index.html")).href);
await p.evaluate(()=>document.documentElement.classList.add("force"));
for (const f of [0.02,0.3,0.55,0.85]) {
  await p.evaluate(f=>{const s=document.getElementById("s04");const t=s.offsetTop+(s.offsetHeight-innerHeight)*f;scrollTo(0,t);document.querySelectorAll("[data-reveal]").forEach(e=>e.classList.add("is-in"));},f);
  await p.waitForTimeout(700);
  await p.screenshot({path:`qa/shots/s04-vp-${w}-${Math.round(f*100)}.png`});
}
await b.close();
