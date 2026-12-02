# MANIFEST de assets

Gerado por `tools/make-manifest.mjs` (a partir de `tools/prepare-assets.mjs`). Caminhos relativos à raiz do dist: `assets/...`.
WebP com alpha onde houver transparência. Origem: deck Pixel Rain (`Parceria Criativa/apresentacao/assets/pixel`) e `VIVA/brand-assets`.

**Excluídas de propósito:** Aplicações 14, 15, 16 (levam a marca CRED MHS, outro cliente) e 13, 17, 18 (trazem texto/foto de outra copy). Não misturar identidades.

## Fontes

| arquivo | dimensões | peso | uso sugerido |
|---|---|---|---|
| `assets/fonts/inter-var.woff2` | - | 90.5 KB | Já declarada em tokens.css (Inter variável 100–900, subset latino). |
| `assets/fonts/rizoma-light.woff2` | - | 27.7 KB | Já declarada em tokens.css (títulos, peso 300). Não referenciar. |
| `assets/fonts/rizoma-medium.woff2` | - | 27.9 KB | Já declarada em tokens.css (500). |
| `assets/fonts/rizoma-regular.woff2` | - | 27.9 KB | Já declarada em tokens.css (400). |

## Pixel Rain

| arquivo | dimensões | peso | uso sugerido |
|---|---|---|---|
| `assets/pixel/icone-black.svg` | viewBox 0 0 3228 3496 | 1.3 KB | Ícone Pixel Rain preto (vetor, 3228x3496). Marca d'água discreta em light; favicon. |
| `assets/pixel/icone-white.svg` | viewBox 0 0 3228 3496 | 1.3 KB | Ícone Pixel Rain branco (vetor). Marca d'água discreta em dark (s01, s04, s08). |
| `assets/pixel/logo-black.webp` | 1800x229 alpha | 24.1 KB | Logo Pixel Rain preto (com tagline). Header/fechamento em fundo claro. Proporção 7,9:1. |
| `assets/pixel/logo-white.webp` | 1800x229 alpha | 29.0 KB | Logo Pixel Rain branco. Header/fechamento/marca d'água em dark (s01, s04, s08). |

## VIVA

| arquivo | dimensões | peso | uso sugerido |
|---|---|---|---|
| `assets/viva/aplicacao-app-celular.webp` | 1600x941 alpha | 56.1 KB | App no celular (mockup conceitual da marca). s02/s03. Não vender como produto/métrica real. |
| `assets/viva/aplicacao-caderno.webp` | 1600x941 alpha | 132.6 KB | Caderno com degradê e símbolo. s04 (brinde/experiência) ou s02. |
| `assets/viva/aplicacao-caneca-credencial.webp` | 1600x941 alpha | 42.4 KB | Caneca e credencial. s04 (credenciamento). |
| `assets/viva/aplicacao-cartao-visita.webp` | 1600x941 alpha | 100.4 KB | Cartão de visita (degradê). s02 (Brand já construída). |
| `assets/viva/aplicacao-dashboard.webp` | 1600x941 alpha | 54.3 KB | Dashboard no iMac (mockup conceitual). s02/s03. Não inventar métrica: usar como identidade, com legenda neutra. |
| `assets/viva/aplicacao-ecobag.webp` | 1600x941 alpha | 38.2 KB | Ecobag com pattern. s04/s05. |
| `assets/viva/aplicacao-kit-brinde.webp` | 1600x941 alpha | 41.4 KB | Kit brinde (caixa, caderno, caneta, caneca). s04, s05 (como apoio visual de etapa). |
| `assets/viva/aplicacao-papelaria.webp` | 1600x941 alpha | 38.1 KB | Papelaria/pasta com pattern. s02. |
| `assets/viva/aplicacao-parede-pattern.webp` | 1600x941 alpha | 24.1 KB | Parede com forma navy e pattern. s02/s04 (ambientação). |
| `assets/viva/aplicacao-placa-sala-totem.webp` | 1600x941 alpha | 43.0 KB | Placa de sala + totem. s04 (sinalização), s05. |
| `assets/viva/aplicacao-sala-reuniao.webp` | 1600x941 alpha | 50.5 KB | Sala de reunião com logo na parede. s01 (apoio) ou s08. Imagem clara: cuidado em dark. |
| `assets/viva/aplicacao-site-celular.webp` | 1600x941 alpha | 95.6 KB | Site no notebook + celular. s02 (universo digital), s03. Não apresentar como interface oficial do VIVA. |
| `assets/viva/degrade.webp` | 1672x941 | 10.6 KB | Degradê oficial (azul-marinho -> vermelho, laranja e branco-gelo embaixo). SÓ dark: s01 (hero, atmosfera), s04, s08. Usar com contenção, com máscara/opacidade; não em light. |
| `assets/viva/logo-azul.webp` | 1051x382 alpha | 5.5 KB | Logo VIVA azul-marinho, sem fundo. SÓ em fundo claro (s02, s03). Invisível no navy. |
| `assets/viva/logo-cinza.webp` | 1051x383 alpha | 5.5 KB | Logo VIVA cinza-claro (#EDEDED), sem fundo. Para dark (s01, s04, s08). |
| `assets/viva/logo-vermelha-azul.webp` | 1051x383 alpha | 5.6 KB | Logo VIVA V vermelho + IVA azul-marinho. SÓ em fundo claro. Invisível em dark. |
| `assets/viva/logo-vermelha.webp` | 1051x383 alpha | 5.6 KB | Logo VIVA vermelho (#EE2629), sem fundo. Serve em light e em dark navy. s01, s08. |
| `assets/viva/logo.svg` | viewBox 428 365 1051 383 | 1.4 KB | LOGO VIVA VETOR, fill=currentColor: tinge por CSS (color: var(--viva-motriz|--viva-campo|--viva-navy)). Preferir este em qualquer cor. Inline ou <img> (em <img> sai preto; para cor use inline/mask). |
| `assets/viva/paleta.webp` | 1910x1098 alpha | 8.2 KB | Paleta oficial (#EE2629, #000541, #EDEDED, #1A1A1A). Referência; uso opcional em s02. |
| `assets/viva/pattern.svg` | viewBox 0 0 1938 1143 | 24.2 KB | Pattern oficial (setas V vermelhas/azuis/cinza) em vetor 1938x1143, fundo transparente. Cinzas claros somem em navy: em dark usar com opacidade baixa/mask, ou preferir pattern.webp sobre bloco claro. |
| `assets/viva/pattern.webp` | 1600x944 alpha | 100.0 KB | Pattern oficial raster com fundo branco. Para blocos/colunas claros (ex.: s02, s03) ou como ilustração da identidade. |
| `assets/viva/simbolo-azul.webp` | 354x382 alpha | 2.0 KB | Símbolo azul-marinho, sem fundo. Light. |
| `assets/viva/simbolo-cinza.webp` | 354x382 alpha | 2.1 KB | Símbolo cinza-claro, sem fundo. Dark. |
| `assets/viva/simbolo-vermelho.webp` | 354x382 alpha | 2.0 KB | Símbolo (V) vermelho, sem fundo. Light e dark. |
| `assets/viva/simbolo.svg` | viewBox 777 366 354 382 | 0.7 KB | Símbolo VIVA vetor, currentColor. Só como marca (nunca como bússola/norte narrativo). |

## Guia rápido por seção

- **s01 Hero (dark):** `viva/degrade.webp` (atmosfera, com máscara), `viva/logo-cinza.webp` ou `logo.svg`, `viva/simbolo-*.webp`, `pixel/logo-white.webp` / `icone-white.svg` (assinatura).
- **s02 O momento (light):** `viva/aplicacao-cartao-visita`, `papelaria`, `parede-pattern`, `site-celular`, `app-celular`, `dashboard`, `pattern.webp`, `paleta.webp`.
- **s03 Visão e funil (light):** SVG fino inline; `viva/simbolo-azul/vermelho` como marca.
- **s04 Experiência (dark):** `viva/degrade.webp`, `aplicacao-placa-sala-totem`, `caneca-credencial`, `kit-brinde`, `ecobag`, `sala-reuniao`; imagens conceituais levam o rótulo "Referência conceitual, não é projeto aprovado". Falta imagem do túnel: usar `.ph`.
- **s05–s07 (light):** quase sem imagem; `pixel/icone-black.svg` discreto.
- **s08 Encerramento (dark):** `viva/logo-cinza`/`logo.svg`, `degrade.webp`, `pixel/logo-white.webp`.

Degradê e imagens de fundo: só em seções dark. Nada de gradiente em light.

## s04: imagens finais do túnel (entregues pelo Nil, 2026-12-02)
Cada imagem em 2 larguras (-800 mobile, -1400 desktop), via srcset. Geradas com sharp q78 a partir de D:\Downloads (fora do prepare-assets.mjs).

| Arquivo | Dimensão | Peso | Uso |
|---|---|---|---|
| `viva/s04-tunel-800.webp` / `-1400.webp` | 800x450 / 1400x788 | 35.4 / 75.1 KB | s04 momento 1, figura wide (túnel iluminado com totens) |
| `viva/s04-retrato-brinde-800.webp` / `-1400.webp` | 800x1000 / 1122x1402 | 43.3 / 67.1 KB | s04 momento 1, figura tall 4:5 (ecobag, crachá). Mostra nome "Adriana Gomes" |
| `viva/s04-decisao-dashboard-800.webp` / `-1400.webp` | 800x470 / 1400x822 | 23.7 / 49.5 KB | s04 momento 2 (executivo com tablet). Mostra números inventados (R$ 487.320 etc.) |
| `viva/s04-paineis-fachada-800.webp` / `-1400.webp` | 800x470 / 1400x823 | 23.3 / 45.7 KB | s04 momento 3 (três painéis). Mostra logo CRED MHS (terceiro) |
