# FUNDAÇÃO — manual para os agentes de seção

Complementa `CONTRATO.md` (que continua valendo). Aqui está o que foi **realmente** entregue.

## 1. Rodar
```
node build.mjs                 # gera dist/index.html (+ dist/assets, robots.txt, vercel.json). Mostra AVISOS de lint do seu CSS.
node build.mjs --watch         # rebuild automático ao salvar src/ ou assets/
node qa/shoot.mjs 4            # seção 4 em 360x800, 768x1024, 1440x900, 1920x1080
node qa/shoot.mjs 4,5 360x800  # várias seções / uma resolução
node qa/shoot.mjs all
```
Saída: `qa/shots/sNN-WxH.png` (seção inteira, reveals forçados ao estado final) e `sNN-WxH-fold.png` (primeira dobra com o header). O script imprime `scrollWidth` do documento vs viewport e os elementos que estouram na horizontal. Env úteis: `REDUCED=1` (emula reduced motion), `NOFORCE=1` (não força reveals), `WAIT=3` (segundos extras, para animações longas), `DIST=<pasta>`.
Console do shoot ignora o erro de CORS do `<link rel=preload as=font>` em `file://` (inofensivo; as fontes carregam; em HTTP não ocorre).
Seções ainda não escritas viram placeholder identificado ("PLACEHOLDER · seção sNN ainda não construída"). Com **vários agentes em paralelo**: o build é determinístico e leva ~20 ms, mas escreve sempre em `dist/`; para não colidir, use `node build.mjs --out <pasta-sua>` e `DIST=<pasta-sua> node qa/shoot.mjs NN` (ex.: `dist-s04`). Não versionar essas pastas.

Outros: `node qa/components.mjs` (teste dos componentes; ver §8), `node tools/prepare-assets.mjs` + `node tools/make-manifest.mjs` (regeram `assets/` e `assets/MANIFEST.md`; só se a origem mudar).

## 2. Seu fragmento
`src/sections/sNN.html` = conteúdo interno de `<section id="sNN" class="sec" data-theme="…" aria-labelledby="sNN-title">`. O build cria o `<section>`.
- Tema na **1ª linha**: `<!--theme:dark-->`, `<!--theme:light-->` ou `<!--theme:light alt-->` (alt = fundo `--c-bg-alt`, usado em s06). Sem comentário, vale o padrão do contrato (s01/s04/s08 dark; s06 light alt).
- Dentro, use `<div class="sec__inner">` (largura máx. 1240px + gutter) ou `.container`. A seção já tem `padding-block: var(--sec-py)` (>= altura do header, então o conteúdo nunca fica sob o header ao navegar por âncora).
- `<h2 id="sNN-title">` obrigatório (o build avisa se faltar). O hero (s01) pode usar `<h1 id="s01-title">`.
- `sNN.css`: seletores só sob `#sNN` ou `.sNN-*`. `sNN.js`: o build envolve em IIFE com try/catch e roda depois de `shared.js`; `window.PR` e `window.PROPOSTA` existem.
- Lint do build (AVISO, não bloqueia): hex fora de tokens, `100vh`, gradiente em seção light, `font-family` sem `var(--font-…)`, recurso externo, falta de `h2#sNN-title`.
- Caminhos de imagem: escreva `assets/viva/x.webp` (relativos à raiz do dist; `../assets/` e `/assets/` também são normalizados).
- O build NÃO lê subpastas de `src/sections/` (por isso `_demo/` fica fora). `_demo/` só serve de exemplo de markup.

## 3. Tokens finais (`src/tokens.css`)
| token | valor |
|---|---|
| `--pr-bg / --pr-bg-alt / --pr-ink / --pr-ink-2 / --pr-ink-3 / --pr-line` | `#f8f6f2 / #f1eee6 / #201f1b / #6f6a61 / #a49e91 / #dedacf` |
| `--viva-campo / --viva-motriz / --viva-navy / --viva-solo` | `#EDEDED / #EE2629 / #000541 / #1A1A1A` (confirmados na paleta oficial) |
| `--viva-grad-navy / -red / -orange / -light` | `#061763 / #F02429 / #FC5734 / #E9E8ED` (amostrados do degradê real) |
| `--viva-glow` | `#1D3A9E` (azul de luz; só dark) |
| `--viva-gradient`, `--viva-gradient-glow` | gradientes prontos (navy->vermelho; luzes radiais). **Só em dark.** |
| `--c-bg --c-bg-alt --c-ink --c-ink-2 --c-ink-3 --c-line --c-line-strong --c-accent --c-accent-text --c-btn-bg --c-btn-ink --c-btn-accent --c-focus --c-overlay` | trocam por `[data-theme]`. light: Pixel Rain; dark: bg `#000541`, bg-alt `#060a52`, ink `#EDEDED`, ink-2 `#B8BAD0`, ink-3 `#8A8FB8`, line `rgba(237,237,237,.18)` |
| tipo | `--font-display` (Rizoma), `--font-body` (Inter); `--fs-eyebrow --fs-small --fs-body --fs-lede --fs-h2 --fs-h1 --fs-display` (clamp) |
| espaço | `--sp-1..--sp-8`, `--maxw:1240px`, `--gutter`, `--sec-py`, `--header-h` (60px; 68px >=1024) |
| outros | `--r-1:4px --r-2:10px --ease-out --dur-1:.25s --dur-2:.6s --dur-3:.9s` |

**Contraste (medido):** texto pequeno vermelho use `--c-accent-text` (light `#C81E21` 5.31:1; dark `#FF5A5D` 6.26:1). `--c-accent` (`#EE2629`) é para preenchimento, linhas e texto grande (>=24px; 3.93:1 em light, 4.50:1 em navy). `--c-ink-3` em light (`#a49e91`) tem 2.47:1: só decorativo. `--c-ink-2` passa AA em ambos os temas e em bg-alt. Texto branco sobre botão vermelho: `--c-btn-accent` `#D01F22` (5.38:1).

## 4. Utilitários e componentes (markup copiável)
**Texto:** `.eyebrow` (Inter caixa alta, tracking largo), `.title` (Rizoma 300; `.title--h1`, `.title--display`; `<b>` dentro = peso 500), `.lede`, `.body`, `.num` (número grande Rizoma tabular), `.sec__num` (ex.: `<span class="sec__num">01</span>`, com filete), `.hairline`, `.nowrap`, `.sr-only`, `.tnum`, `.container`.
```html
<div class="sec__inner">
  <span class="sec__num" data-reveal>02</span>
  <p class="eyebrow" data-reveal>O momento do VIVA</p>
  <h2 id="s02-title" class="title" data-reveal="mask">Uma nova etapa do que já construímos&nbsp;juntos.</h2>
  <p class="body" data-reveal>…</p>
</div>
```
**Botões:** `.btn` + `.btn--primary` (tema-aware: ink no light, campo no dark; hover vermelho), `.btn--ghost`, `.btn--onDark` (força campo/navy fora de dark), `.btn--accent` (vermelho). Seta opcional: `<svg class="btn__arrow" …>`. Link/botão desabilitado (sem número de WhatsApp): `aria-disabled="true"` (opacidade .72, cursor not-allowed).
```html
<a class="btn btn--primary" href="#s02">Conheça o projeto <svg class="btn__arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></a>
```
**Reveal:** `data-reveal="up|fade|left|mask"` (vazio = up), `data-reveal-delay="120"` (ms), `data-reveal-stagger="90"` no pai (ms entre filhos; filhos diretos recebem `data-reveal="up"` e delay automático; `data-reveal-child="fade"` no pai muda o tipo dos filhos). Só `transform`/`opacity` (`mask` usa `clip-path`). Sem JS ou com reduced motion: tudo visível e sem transição. Para o conteúdo inserido por JS: `PR.initReveal(container)`.
**Acordeão:** exatamente o markup do contrato §6 (`hidden` no painel; o JS remove e anima). `aria-expanded="true"` no botão = abre aberto. Itens independentes. Sem JS: tudo aberto. Evento `acc:toggle` (bubbles, `detail.open`). `.acc__inner > * + *` já empilha com `--sp-4`. O conteúdo do botão é livre (título, número, resumo): `<button class="acc__btn" …>…<span class="acc__icon" aria-hidden="true"></span></button>`. Abrir por código: `PR.toggleAcc(itemEl, true)`.
**Tabela `.deliv`:** aceita `<th scope="row">` ou `<td>` na 1ª coluna; 2ª coluna `<td data-label="Quantidade">`. <640px vira lista empilhada (nome | pílula), sem rolagem horizontal (verificado a 360px). `thead` fica só para leitor de tela no mobile.
```html
<table class="deliv"><thead><tr><th scope="col">Entregável</th><th scope="col">Quantidade</th></tr></thead>
<tbody><tr><th scope="row" data-label="Entregável">…</th><td data-label="Quantidade">1</td></tr></tbody></table>
```
**Placeholder:** `<div class="ph" style="--ph-ratio:4/3"><span class="ph__tag">PLACEHOLDER · foto do túnel</span></div>` (`--ph-ratio:auto` para altura do conteúdo).
**Header:** fixo, `data-theme` trocado por JS conforme o bloco (`.sec` ou `.ftr`) sob ele; logo preto/branco automático; nav de 8 âncoras (`.hdr__link[data-nav="sNN"]`, `aria-current` na seção ativa); >=1180px nav em linha, abaixo menu hambúrguer (Esc fecha e devolve o foco; clique fora/âncora fecha); barra de progresso `--progress`. Âncoras `href="#sNN"` rolam suave (instantâneo em reduced motion) e movem o foco para a seção.

## 5. `shared.js` — API (`window.PR`)
`PR.reduced` (bool, reduced motion) · `PR.initReveal(root?)` · `PR.revealAll()` · `PR.initAcc(root?)` · `PR.toggleAcc(item, open?)` · `PR.refresh()` (recalcula tema/ativo após mudar layout). `PR.reduced` é lido na hora: **consulte-o nos seus efeitos extras** (ou use `@media (prefers-reduced-motion: reduce)` no CSS). `window.PROPOSTA` (`config.js`): `whatsappNumber` (vazio = placeholder), `whatsappMessage`, `whatsappUrl()` (devolve URL `wa.me` ou `null`). A s08 deve tratar `null` com o botão em estado placeholder identificado.

## 6. Assets
`assets/MANIFEST.md` lista tudo (dimensões, peso, uso por seção). Resumo: `fonts/` (woff2 já declaradas), `pixel/` (`logo-black|white.webp`, `icone-black|white.svg`), `viva/` (logos, símbolos, `logo.svg` e `simbolo.svg` tingíveis por `currentColor`, `pattern.svg|webp`, `degrade.webp`, `paleta.webp`, 12 aplicações). Aplicações 14/15/16 foram excluídas por levar a marca CRED MHS. Logos azul e vermelha+azul somem sobre navy: em dark use `logo-cinza`/`logo-vermelha` ou `logo.svg` com `color`.

## 7. Quirks e decisões
- **Degradê oficial real = azul-marinho -> vinho -> vermelho, com laranja e branco-gelo embaixo.** O contrato citava `#EE2629 -> #A63BD1 -> #4A5FEA` (roxo/azul-royal), que não existe no arquivo oficial; os tokens seguem o degradê amostrado.
- Rizoma é serifada de traço fino (peso 300 nos títulos); Inter só subset latino (acentos, pontuação, setas, `×`, `€`).
- `body` tem `overflow-x:hidden` e `.sec` tem `overflow-x:clip` como rede de segurança; o `qa/shoot.mjs` continua listando elementos que passam do viewport. Corrija a causa, não confie na rede.
- `.title` já usa `text-wrap: balance`; `.body` e `.lede` `pretty`. Órfãs/preposições: `&nbsp;`/`.nowrap` continuam sendo trabalho da seção.
- Reveals iniciais só existem com `html.js` (classe posta por script no `<head>`); sem JS nada fica oculto.
- Preload de fontes com `crossorigin` gera um erro de CORS no console em `file://` (sem efeito visual).
- `sec` focável (`tabindex=-1`) só por âncora; sem outline.
- Não há `100vh`; para hero use `min-height: 100svh`.
- `.hdr` sobrepõe o topo: `scroll-margin` não é necessário porque `--sec-py` >= header.

## 8. Evidência de verificação
`node qa/components.mjs` (com os fragmentos de `src/sections/_demo`) passou em 360x800 e 1440x900: acordeão independente e animado, teclado, tabela sem rolagem horizontal, tema do header trocando dark/light/dark, nav ativo, progresso, menu mobile (Esc, âncora), reveal, reduced motion, sem JS. Prints em `qa/shots/demo-*.png`. Para reexecutar: `node build.mjs --sections src/sections/_demo --out <tmp>` e `DIST=<tmp> node qa/components.mjs`.

**Correção do reveal `mask` (2026-12-02).** O `clip-path` do próprio alvo zerava a interseção do IntersectionObserver, então `data-reveal="mask"` nunca ganhava `.is-in` em rolagem real (o `revealAll` do `qa/shoot.mjs` escondia isso). Agora `shared.js` checa os alvos `mask` por geometria (`getBoundingClientRect` em scroll/resize/load, via rAF, mesmo limiar de ~12% / -6%), sem mudar API nem markup; os demais modos seguem no IO.
Teste de rolagem real sem `revealAll`: `DIST=<build> node qa/scroll-real.mjs` (390x844 e 1440x900; falha se algum `[data-reveal]` ficar sem `.is-in`/opaco ou levar >1,5 s). Rode-o nos QAs de seção.
