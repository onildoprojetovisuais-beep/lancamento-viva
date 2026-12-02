// Gera assets/ otimizados a partir das fontes de origem (Pixel Rain deck + VIVA brand-assets).
// Uso: node tools/prepare-assets.mjs   (idempotente; so precisa rodar de novo se a origem mudar)
import { createRequire } from "node:module";
import path from "node:path";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const PW_BASE = process.env.PW_BASE || "D:/Projetos ClaudeCode/PIXEL-RAIN/brand-system-pixel-rain/node_modules";
const sharp = createRequire(import.meta.url)(path.join(PW_BASE, "sharp"));
const WS = path.resolve(root, "..");
const DECK = path.join(WS, "Parceria Criativa", "apresentacao", "assets", "pixel");
const BA = path.join(WS, "VIVA", "brand-assets");
const out = (...p) => path.join(root, "assets", ...p);
const log = [];
const kb = (f) => (fs.statSync(f).size / 1024).toFixed(1);

// ---- fontes
const fonts = [
  [path.join(DECK, "fonts", "RizomaM-Light.otf"), "rizoma-light.woff2"],
  [path.join(DECK, "fonts", "RizomaM-Regular.otf"), "rizoma-regular.woff2"],
  [path.join(DECK, "fonts", "RizomaM-Medium.otf"), "rizoma-medium.woff2"],
  [path.join(BA, "tipografia", "Inter-VariableFont_opsz,wght.ttf"), "inter-var.woff2"],
];
const UNI = "U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+2013-2014,U+2018-201E,U+2022,U+2026,U+2032-2033,U+20AC,U+2212,U+00D7,U+2190-2193,U+2197,U+2192";
for (const [src, name] of fonts) {
  execFileSync("python", ["-m", "fontTools.subset", src, `--unicodes=${UNI}`, "--flavor=woff2", "--layout-features=*", `--output-file=${out("fonts", name)}`]);
}

// ---- copia simples
fs.copyFileSync(path.join(DECK, "logo", "icone-black.svg"), out("pixel", "icone-black.svg"));
fs.copyFileSync(path.join(DECK, "logo", "icone-white.svg"), out("pixel", "icone-white.svg"));
fs.copyFileSync(path.join(BA, "pattern", "PATTERN VIVA VETOR.svg"), out("viva", "pattern.svg"));

const webp = async (src, dst, { w, q = 80, trim = false, lossless = false } = {}) => {
  let p = sharp(src);
  if (trim) p = sharp(await p.trim({ threshold: 8 }).toBuffer());
  if (w) p = p.resize({ width: w, withoutEnlargement: true });
  await p.webp(lossless ? { lossless: true } : { quality: q, alphaQuality: 95, effort: 6 }).toFile(dst);
};

// ---- logos Pixel Rain (8904x1134, ja sem margem)
await webp(path.join(DECK, "logo", "LOGOBLACK.png"), out("pixel", "logo-black.webp"), { w: 1800 });
await webp(path.join(DECK, "logo", "LOGOWHITE.png"), out("pixel", "logo-white.webp"), { w: 1800 });

// ---- VIVA logos / simbolos (sem fundo, recortados no conteudo)
const L = path.join(BA, "logo", "sem-fundo-png");
const S = path.join(BA, "símbolo", "SEM FUNDO");
const logos = { "logo-vermelha": "LOGO VERMELHA SEM FUNDO.png", "logo-cinza": "LOGO CINZA SEM FUNDO.png", "logo-azul": "LOGO AZUL SEM FUNDO.png", "logo-vermelha-azul": "LOGO VERMELHA COM AZUL SEM FUNDO.png" };
for (const [n, f] of Object.entries(logos)) await webp(path.join(L, f), out("viva", n + ".webp"), { w: 1200, trim: true, lossless: true });
const syms = { "simbolo-vermelho": "SIMBOLO VERMELHO SEM FUNDO.png", "simbolo-cinza": "SIMBOLO CINZA SEM FUNDO.png", "simbolo-azul": "SIMBOLO AZUL SEM FUNDO.png" };
for (const [n, f] of Object.entries(syms)) await webp(path.join(S, f), out("viva", n + ".webp"), { w: 800, trim: true, lossless: true });

// ---- SVG vetoriais tingiveis (fill=currentColor, viewBox justo)
async function tintSvg(svgPath, refPng, dst) {
  const { info } = await sharp(refPng).trim({ threshold: 8 }).toBuffer({ resolveWithObject: true });
  const x = -info.trimOffsetLeft, y = -info.trimOffsetTop;
  let s = fs.readFileSync(svgPath, "utf8");
  s = s.replace(/<svg[^>]*>/, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${info.width} ${info.height}" fill="none">`);
  s = s.replace(/fill="(black|#000000|#000)"/gi, 'fill="currentColor"');
  fs.writeFileSync(dst, s);
}
await tintSvg(path.join(BA, "logo", "em-vetor-svg", "LOGO VIVA VETOR.svg"), path.join(L, logos["logo-vermelha"]), out("viva", "logo.svg"));
await tintSvg(path.join(BA, "símbolo", "VETOR", "SIMBOLO VETOR.svg"), path.join(S, syms["simbolo-vermelho"]), out("viva", "simbolo.svg"));

// ---- pattern, degrade, paleta
await webp(path.join(BA, "pattern", "PATTERN VIVA PNG.png"), out("viva", "pattern.webp"), { w: 1600, q: 82 });
await webp(path.join(BA, "degrade", "DEGRADÊ VIVA.png"), out("viva", "degrade.webp"), { w: 1672, q: 78 });
await webp(path.join(BA, "paleta-de-cor", "paleta de cores VIVA.png"), out("viva", "paleta.webp"), { w: 1910, q: 85 });

// ---- aplicacoes (exclui 14/15/16 = marca CRED MHS; 13/17/18 trazem texto de outra copy)
const apps = { 1: "cartao-visita", 2: "papelaria", 3: "caderno", 4: "kit-brinde", 5: "caneca-credencial", 6: "ecobag", 7: "placa-sala-totem", 8: "sala-reuniao", 9: "parede-pattern", 10: "site-celular", 11: "app-celular", 12: "dashboard" };
for (const [i, n] of Object.entries(apps)) await webp(path.join(BA, "aplicações", `Aplicação ${i}.png`), out("viva", `aplicacao-${n}.webp`), { w: 1600, q: 78 });

// ---- manifesto
const rows = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : rows.push(path.join(d, e.name))));
walk(out());
const lines = [];
for (const f of rows.sort()) {
  const rel = path.relative(root, f).split(path.sep).join("/");
  let dim = "-";
  if (/\.(webp|png)$/.test(f)) { const m = await sharp(f).metadata(); dim = `${m.width}x${m.height}${m.hasAlpha ? " alpha" : ""}`; }
  else if (f.endsWith(".svg")) { const m = /viewBox="([^"]+)"/.exec(fs.readFileSync(f, "utf8")); dim = m ? "viewBox " + m[1] : "svg"; }
  lines.push({ rel, dim, kb: kb(f) });
}
fs.writeFileSync(path.join(here, "_assets.json"), JSON.stringify(lines, null, 1));
console.log(lines.map((l) => `${l.rel}\t${l.dim}\t${l.kb}KB`).join("\n"));
