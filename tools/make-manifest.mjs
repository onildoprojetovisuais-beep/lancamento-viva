// Gera assets/MANIFEST.md a partir de tools/_assets.json (saida de prepare-assets.mjs).
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const rows = JSON.parse(fs.readFileSync(path.join(here, "_assets.json"), "utf8"));
const use = {
  "fonts/rizoma-light.woff2": "Já declarada em tokens.css (títulos, peso 300). Não referenciar.",
  "fonts/rizoma-regular.woff2": "Já declarada em tokens.css (400).",
  "fonts/rizoma-medium.woff2": "Já declarada em tokens.css (500).",
  "fonts/inter-var.woff2": "Já declarada em tokens.css (Inter variável 100–900, subset latino).",
  "pixel/logo-black.webp": "Logo Pixel Rain preto (com tagline). Header/fechamento em fundo claro. Proporção 7,9:1.",
  "pixel/logo-white.webp": "Logo Pixel Rain branco. Header/fechamento/marca d'água em dark (s01, s04, s08).",
  "pixel/icone-black.svg": "Ícone Pixel Rain preto (vetor, 3228x3496). Marca d'água discreta em light; favicon.",
  "pixel/icone-white.svg": "Ícone Pixel Rain branco (vetor). Marca d'água discreta em dark (s01, s04, s08).",
  "viva/logo.svg": "LOGO VIVA VETOR, fill=currentColor: tinge por CSS (color: var(--viva-motriz|--viva-campo|--viva-navy)). Preferir este em qualquer cor. Inline ou <img> (em <img> sai preto; para cor use inline/mask).",
  "viva/simbolo.svg": "Símbolo VIVA vetor, currentColor. Só como marca (nunca como bússola/norte narrativo).",
  "viva/logo-vermelha.webp": "Logo VIVA vermelho (#EE2629), sem fundo. Serve em light e em dark navy. s01, s08.",
  "viva/logo-cinza.webp": "Logo VIVA cinza-claro (#EDEDED), sem fundo. Para dark (s01, s04, s08).",
  "viva/logo-azul.webp": "Logo VIVA azul-marinho, sem fundo. SÓ em fundo claro (s02, s03). Invisível no navy.",
  "viva/logo-vermelha-azul.webp": "Logo VIVA V vermelho + IVA azul-marinho. SÓ em fundo claro. Invisível em dark.",
  "viva/simbolo-vermelho.webp": "Símbolo (V) vermelho, sem fundo. Light e dark.",
  "viva/simbolo-cinza.webp": "Símbolo cinza-claro, sem fundo. Dark.",
  "viva/simbolo-azul.webp": "Símbolo azul-marinho, sem fundo. Light.",
  "viva/pattern.svg": "Pattern oficial (setas V vermelhas/azuis/cinza) em vetor 1938x1143, fundo transparente. Cinzas claros somem em navy: em dark usar com opacidade baixa/mask, ou preferir pattern.webp sobre bloco claro.",
  "viva/pattern.webp": "Pattern oficial raster com fundo branco. Para blocos/colunas claros (ex.: s02, s03) ou como ilustração da identidade.",
  "viva/degrade.webp": "Degradê oficial (azul-marinho -> vermelho, laranja e branco-gelo embaixo). SÓ dark: s01 (hero, atmosfera), s04, s08. Usar com contenção, com máscara/opacidade; não em light.",
  "viva/paleta.webp": "Paleta oficial (#EE2629, #000541, #EDEDED, #1A1A1A). Referência; uso opcional em s02.",
  "viva/aplicacao-cartao-visita.webp": "Cartão de visita (degradê). s02 (Brand já construída).",
  "viva/aplicacao-papelaria.webp": "Papelaria/pasta com pattern. s02.",
  "viva/aplicacao-caderno.webp": "Caderno com degradê e símbolo. s04 (brinde/experiência) ou s02.",
  "viva/aplicacao-kit-brinde.webp": "Kit brinde (caixa, caderno, caneta, caneca). s04, s05 (como apoio visual de etapa).",
  "viva/aplicacao-caneca-credencial.webp": "Caneca e credencial. s04 (credenciamento).",
  "viva/aplicacao-ecobag.webp": "Ecobag com pattern. s04/s05.",
  "viva/aplicacao-placa-sala-totem.webp": "Placa de sala + totem. s04 (sinalização), s05.",
  "viva/aplicacao-sala-reuniao.webp": "Sala de reunião com logo na parede. s01 (apoio) ou s08. Imagem clara: cuidado em dark.",
  "viva/aplicacao-parede-pattern.webp": "Parede com forma navy e pattern. s02/s04 (ambientação).",
  "viva/aplicacao-site-celular.webp": "Site no notebook + celular. s02 (universo digital), s03. Não apresentar como interface oficial do VIVA.",
  "viva/aplicacao-app-celular.webp": "App no celular (mockup conceitual da marca). s02/s03. Não vender como produto/métrica real.",
  "viva/aplicacao-dashboard.webp": "Dashboard no iMac (mockup conceitual). s02/s03. Não inventar métrica: usar como identidade, com legenda neutra.",
};
const sec = { fonts: "Fontes", pixel: "Pixel Rain", viva: "VIVA" };
let md = `# MANIFEST de assets\n\nGerado por \`tools/make-manifest.mjs\` (a partir de \`tools/prepare-assets.mjs\`). Caminhos relativos à raiz do dist: \`assets/...\`.\nWebP com alpha onde houver transparência. Origem: deck Pixel Rain (\`Parceria Criativa/apresentacao/assets/pixel\`) e \`VIVA/brand-assets\`.\n\n**Excluídas de propósito:** Aplicações 14, 15, 16 (levam a marca CRED MHS, outro cliente) e 13, 17, 18 (trazem texto/foto de outra copy). Não misturar identidades.\n\n`;
for (const g of ["fonts", "pixel", "viva"]) {
  md += `## ${sec[g]}\n\n| arquivo | dimensões | peso | uso sugerido |\n|---|---|---|---|\n`;
  for (const r of rows.filter((x) => x.rel.startsWith(`assets/${g}/`))) {
    const k = r.rel.replace("assets/", "");
    md += `| \`${r.rel}\` | ${r.dim} | ${r.kb} KB | ${use[k] || "-"} |\n`;
  }
  md += "\n";
}
md += `## Guia rápido por seção\n\n- **s01 Hero (dark):** \`viva/degrade.webp\` (atmosfera, com máscara), \`viva/logo-cinza.webp\` ou \`logo.svg\`, \`viva/simbolo-*.webp\`, \`pixel/logo-white.webp\` / \`icone-white.svg\` (assinatura).\n- **s02 O momento (light):** \`viva/aplicacao-cartao-visita\`, \`papelaria\`, \`parede-pattern\`, \`site-celular\`, \`app-celular\`, \`dashboard\`, \`pattern.webp\`, \`paleta.webp\`.\n- **s03 Visão e funil (light):** SVG fino inline; \`viva/simbolo-azul/vermelho\` como marca.\n- **s04 Experiência (dark):** \`viva/degrade.webp\`, \`aplicacao-placa-sala-totem\`, \`caneca-credencial\`, \`kit-brinde\`, \`ecobag\`, \`sala-reuniao\`; imagens conceituais levam o rótulo "Referência conceitual, não é projeto aprovado". Falta imagem do túnel: usar \`.ph\`.\n- **s05–s07 (light):** quase sem imagem; \`pixel/icone-black.svg\` discreto.\n- **s08 Encerramento (dark):** \`viva/logo-cinza\`/\`logo.svg\`, \`degrade.webp\`, \`pixel/logo-white.webp\`.\n\nDegradê e imagens de fundo: só em seções dark. Nada de gradiente em light.\n`;
fs.writeFileSync(path.join(here, "..", "assets", "MANIFEST.md"), md);
console.log("MANIFEST.md ok");
