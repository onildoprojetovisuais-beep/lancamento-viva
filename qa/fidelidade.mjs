// Fidelidade: (1) texto visivel de dist (sem nbsp) vs baseline anterior (opcional, BASE=arquivo) ; (2) cada linha de COPY.md aparece no texto da pagina.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)); const root = path.join(here, "..");
const txt = (h) => h.replace(/<(script|style|svg)[\s\S]*?<\/\1>/gi, " ").replace(/<!--[\s\S]*?-->/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|\u00a0/g, " ").replace(/&amp;/g, "&").replace(/&[a-z]+;/g, " ");
const norm = (s) => s.toLowerCase().replace(/[\s\u00a0]+/g, " ").replace(/\s*([.,;:!?—|·])\s*/g, "$1 ").replace(/\s+/g, " ").trim();
const flat = (x) => x.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
const page = norm(txt(fs.readFileSync(path.join(root, "dist/index.html"), "utf8")));
const pageFlat = flat(page); let fail = 0;
if (process.env.BASE) { const A = norm(txt(fs.readFileSync(process.env.BASE, "utf8"))).split(" "), B = page.split(" "); let i = 0, j = 0, diffs = []; while (i < A.length && j < B.length) { if (A[i] === B[j]) { i++; j++; } else { diffs.push(A.slice(i, i + 6).join(" ") + "  =>  " + B.slice(j, j + 6).join(" ")); // resync
  let k = B.indexOf(A[i], j); let m = A.indexOf(B[j], i); if (k >= 0 && (m < 0 || k - j <= m - i)) j = k; else if (m >= 0) i = m; else { i++; j++; } } } console.log("baseline x novo (palavras):", diffs.length, "trechos diferentes"); diffs.slice(0, 12).forEach((d) => console.log("  ", d)); }
const copy = fs.readFileSync(path.join(root, "COPY.md"), "utf8").split(/\r?\n/).slice(1).filter((l) => l.trim() &&!/^(>|<!--|---|\|[-: |]+\|$)/.test(l.trim()));
for (let l of copy) { l = l.replace(/^#+\s*/, "").replace(/^[-*]\s+/, "").replace(/\*\*/g, "").replace(/[\[\]]/g, "");
  const cells = l.startsWith("|") ? l.split("|").map((c) => c.trim()).filter(Boolean) : [l];
  for (const c of cells) { const n = norm(c); if (!n || n === "entregável" || n === "quantidade") continue; if (/^\d+ — /.test(n) || /^etapa \d+ — /.test(n) || /^\d+\. /.test(n) || n.includes("|")) { const parts = n.split(/ — |\. | \| /).map((x) => x.trim()).filter(Boolean); for (const q of parts) if (!pageFlat.includes(flat(q))) { fail++; console.log("FALTA:", q); } continue; }
    if (!pageFlat.includes(flat(n))) { // pode estar dividido por <br>/partes: testa por frases
      const sub = n.split(/(?<=[.!?:;]) /).filter(Boolean); const miss = sub.filter((q) => !pageFlat.includes(flat(q))); if (miss.length) { fail++; console.log("FALTA:", miss.join(" / ").slice(0, 120)); } } } }
console.log(fail ? `COPY: ${fail} linha(s) nao encontradas` : "COPY: todas as linhas encontradas no texto da pagina");
process.exit(fail ? 1 : 0);
