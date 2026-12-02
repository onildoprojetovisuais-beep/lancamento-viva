// build.mjs — monta dist/index.html autossuficiente (CSS/JS inline) a partir de src/.
// Uso:  node build.mjs [--watch] [--sections <dir>] [--out <dir>]
//   --sections  pasta com sNN.html|css|js (padrão src/sections)
//   --out       pasta de saída (padrão dist)
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const SRC = path.join(ROOT, "src");
const SECTIONS = path.resolve(ROOT, opt("--sections", "src/sections"));
const OUT = path.resolve(ROOT, opt("--out", "dist"));
const ASSETS = path.join(ROOT, "assets");

const NAMES = ["Início", "O momento", "Visão e funil", "Experiência", "Escopo", "Cronograma", "Investimento", "Próximo passo"];
const DEFAULT_THEME = { 1: "dark", 2: "light", 3: "light", 4: "dark", 5: "light", 6: "light alt", 7: "light", 8: "dark" };
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "");
const gz = (s) => zlib.gzipSync(s).length;
const kb = (n) => (n / 1024).toFixed(1) + " KB";

// caminhos de assets relativos à raiz do dist: ../assets/x, /assets/x -> assets/x
const fixPaths = (s) => s.replace(/(["'(=\s])(?:\.\.\/|\.\/)*\/?assets\//g, "$1assets/");

// cola palavra curta (artigo, preposição, conjunção) à seguinte com &nbsp;, só em nós de texto
// (fora de tags, atributos, script, style, svg, comentários e placeholders {{...}})
const SHORT_WORDS = "a|o|as|os|e|de|da|do|das|dos|em|no|na|nos|nas|um|uma|que|com|por|para|ao|à|se|ou|não|mais";
const SHORT_RE = new RegExp("(?<![\\p{L}\\p{N}])(" + SHORT_WORDS + ")[ \\t\\r\\n]+(?=[^\\s<])", "giu");
const SKIP_RE = /(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>|<!--[\s\S]*?-->|<[^>]+>|\{\{[^}]*\}\})/i;
const nbspShort = (html) => html.split(SKIP_RE).map((t, i) => (i % 2 ? t : t.replace(SHORT_RE, "$1&nbsp;"))).join("");

function lint(id, theme, css, warns) {
  const strip = css.replace(/\/\*[\s\S]*?\*\//g, "");
  if (/#[0-9a-fA-F]{3,8}\b/.test(strip.replace(/url\([^)]*\)/g, ""))) warns.push(`${id}.css: hex fora de tokens`);
  if (/\b100vh\b/.test(strip)) warns.push(`${id}.css: 100vh (use min-height + svh)`);
  if (/(linear|radial|conic)-gradient/.test(strip) && !theme.startsWith("dark")) warns.push(`${id}.css: gradiente em seção light`);
  if (/font-family\s*:(?!\s*var\()/.test(strip)) warns.push(`${id}.css: font-family sem var(--font-*)`);
  if (/@import|https?:\/\//.test(strip)) warns.push(`${id}.css: recurso externo`);
}

function build() {
  const t0 = Date.now();
  const warns = [];
  const css = [read(path.join(SRC, "tokens.css")), read(path.join(SRC, "base.css"))];
  const js = [`/* config */\n${read(path.join(SRC, "config.js"))}`, `/* shared */\n${read(path.join(SRC, "shared.js"))}`];
  const parts = [];
  const status = [];

  for (let n = 1; n <= 8; n++) {
    const nn = String(n).padStart(2, "0"), id = `s${nn}`;
    const hf = path.join(SECTIONS, `${id}.html`);
    let body = read(hf), have = fs.existsSync(hf);
    let theme = DEFAULT_THEME[n];
    const m = /^\s*<!--\s*theme:\s*(light|dark)(\s+alt)?\s*-->\s*/i.exec(body);
    if (m) { theme = m[1].toLowerCase() + (m[2] ? " alt" : ""); body = body.slice(m[0].length); }
    const dark = theme.startsWith("dark"), alt = theme.endsWith("alt");
    if (!have) {
      body = `<div class="sec__inner sec-ph"><div class="ph" style="--ph-ratio:auto;min-height:40svh"><div><p class="eyebrow">${nn} — ${NAMES[n - 1]}</p><h2 id="${id}-title" class="title" style="margin-block:.5em">Seção ${nn}</h2><span class="ph__tag">PLACEHOLDER · seção ${id} ainda não construída</span></div></div></div>`;
    }
    const c = read(path.join(SECTIONS, `${id}.css`));
    if (c) { css.push(`/* ${id} */\n${c}`); lint(id, theme, c, warns); }
    const j = read(path.join(SECTIONS, `${id}.js`));
    if (j) js.push(`/* ${id} */\ntry { (function () {\n${j}\n})(); } catch (e) { if (window.console) console.error("${id}", e); }`);
    parts.push(`<section id="${id}" class="sec${alt ? " sec--alt" : ""}" data-theme="${dark ? "dark" : "light"}" aria-labelledby="${id}-title">\n${nbspShort(body.trim())}\n</section>`);
    status.push(`${id}${have ? "" : "(placeholder)"}${c ? " css" : ""}${j ? " js" : ""}`);
    if (have && !new RegExp(`id=["']${id}-title["']`).test(body)) warns.push(`${id}.html: falta h2#${id}-title`);
  }

  const cssAll = fixPaths(css.join("\n"));
  const jsAll = fixPaths(js.join("\n")).replace(/<\/script/gi, "<\\/script");
  let html = read(path.join(SRC, "index.src.html"));
  html = html.replace("{{CSS}}", () => cssAll).replace("{{SECTIONS}}", () => fixPaths(parts.join("\n\n"))).replace("{{JS}}", () => jsAll);

  fs.mkdirSync(OUT, { recursive: true });
  fs.rmSync(path.join(OUT, "assets"), { recursive: true, force: true });
  // copia só os assets referenciados no HTML/CSS/JS (o resto fica na origem; use --all-assets para copiar tudo)
  const used = new Set((html.match(/assets\/[A-Za-z0-9_.\/-]+\.[A-Za-z0-9]+/g) || []).map((x) => x.slice(7)));
  fs.cpSync(ASSETS, path.join(OUT, "assets"), { recursive: true, filter: (src) => { if (src.endsWith(".md")) return false; if (flag("--all-assets") || fs.statSync(src).isDirectory()) return true; return used.has(path.relative(ASSETS, src).split(path.sep).join("/")); } });
  fs.writeFileSync(path.join(OUT, "index.html"), html);
  fs.writeFileSync(path.join(OUT, "robots.txt"), "User-agent: *\nDisallow: /\n");
  fs.writeFileSync(path.join(OUT, "vercel.json"), JSON.stringify({ headers: [{ source: "/(.*)", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }] }] }, null, 2) + "\n");

  console.log(`build ok (${Date.now() - t0} ms) -> ${path.relative(ROOT, OUT) || OUT}/index.html  ${kb(Buffer.byteLength(html))}`);
  console.log(`  seções: ${status.join(" | ")}`);
  console.log(`  CSS ${kb(Buffer.byteLength(cssAll))} (gz ${kb(gz(cssAll))})  JS ${kb(Buffer.byteLength(jsAll))} (gz ${kb(gz(jsAll))}, meta < 15 KB gz)`);
  warns.forEach((w) => console.log("  AVISO", w));
}

try { build(); } catch (e) { console.error("build falhou:", e.message); if (!flag("--watch")) process.exit(1); }
if (flag("--watch")) {
  let timer = null;
  const again = () => { clearTimeout(timer); timer = setTimeout(() => { try { build(); } catch (e) { console.error("build falhou:", e.message); } }, 120); };
  for (const d of [SRC, SECTIONS, ASSETS]) if (fs.existsSync(d)) fs.watch(d, { recursive: true }, again);
  console.log("observando src/ e assets/ (Ctrl+C para sair)");
}
