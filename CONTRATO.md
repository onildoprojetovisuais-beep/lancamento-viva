# CONTRATO — Proposta Pixel Rain × VIVA · Lançamento 2027 (página única)

Marca dona do conteúdo: **Pixel Rain Studio** (proposta para Sabrina Ferreira / VIVA). Nada é publicado sem aprovação. Idioma pt-BR. Copy: `COPY.md` (fonte de verdade, nada de palavra nova, valor novo ou entregável novo).

## 0. Resumo
Página de proposta comercial premium, **estática, vanilla (HTML + CSS + JS), sem bibliotecas e sem CDN**. 8 seções. Mobile-first. Montada por `build.mjs` a partir de fragmentos → `dist/index.html` autossuficiente (CSS/JS inline, imagens em `dist/assets/`). Funciona via file://.

## 1. Estrutura de pastas
```
Proposta-Lancamento-VIVA/
  COPY.md  CONTRATO.md
  src/
    index.src.html     molde: <head> (title, description, noindex), header, <main> com marcadores {{SECTIONS}}
    tokens.css         tokens (NÃO editar por seção)
    base.css           reset, tipografia, utilitários, componentes compartilhados (NÃO editar por seção)
    shared.js          reveal, header/tema, navegação suave, acordeão, progresso (NÃO editar por seção)
    config.js          WHATSAPP_NUMBER (placeholder), mensagem
    sections/sNN.html | sNN.css | sNN.js   ← ÚNICOS arquivos que o agente da seção NN edita (NN = 01..08)
  assets/
    fonts/  (Rizoma Light/Regular/Medium + Inter variável)
    pixel/  (logos Pixel Rain)
    viva/   (logos, símbolo, pattern, degradê, paleta, aplicações — cópias otimizadas)
    ph/     (nada; placeholders são CSS)
  build.mjs  qa/shoot.mjs
  dist/index.html + dist/assets/
```
`sNN.html` é o conteúdo INTERNO de `<section id="sNN" class="sec" data-theme="light|dark" aria-labelledby="sNN-title">` (o build cria o `<section>`; o tema vem de um comentário `<!--theme:dark-->` na 1ª linha do fragmento). `sNN.js` é envolvido numa IIFE e roda após `shared.js`.

## 2. Mapa de seções e tema
| # | id | Seção | Tema | Mergulho |
|---|----|-------|------|----------|
| 1 | s01 | Hero — VIVA Lançamento 2027 | dark | universo VIVA (azul-marinho, degradê oficial, símbolo) + assinatura Pixel Rain |
| 2 | s02 | O momento do VIVA — evolução do MVP | light | Pixel Rain, acentos VIVA |
| 3 | s03 | Visão estratégica + funil de 6 etapas | light | Pixel Rain |
| 4 | s04 | Experiência presencial / Túnel da Decisão | dark | iluminação azulada, atmosfera tecnológica (maior impacto visual da página) |
| 5 | s05 | Escopo em 4 etapas (acordeões) | light | Pixel Rain |
| 6 | s06 | Ciclo e cronograma (timeline) | light (bg-alt) | Pixel Rain |
| 7 | s07 | Investimento + considerações (FAQ) | light | Pixel Rain, preço em destaque |
| 8 | s08 | Encerramento + CTA WhatsApp + assinatura do Nil | dark | universo VIVA + assinatura Pixel Rain |

Alternância clara/escura dá ritmo editorial. Transições entre temas: corte limpo (sem gradiente de ligação).

## 3. Tokens (em `tokens.css`; cores só por `var()`, nunca hex fora dele)
Pixel Rain (claro): `--pr-bg #f8f6f2`, `--pr-bg-alt #f1eee6`, `--pr-ink #201f1b`, `--pr-ink-2 #6f6a61`, `--pr-ink-3 #a49e91`, `--pr-line #dedacf`.
VIVA (oficial): `--viva-campo #EDEDED`, `--viva-motriz #EE2629` (vermelho), `--viva-navy #000541`, `--viva-solo #1A1A1A`; degradê oficial (vermelho → roxo → azul, ver `assets/viva/viva-02-degrade.webp`; valores de referência `#EE2629 → #A63BD1 → #4A5FEA`); azul de luz atmosférica `--viva-glow` derivado do degradê.
Semânticos: `--c-bg`, `--c-ink`, `--c-ink-2`, `--c-line`, `--c-accent` trocam conforme `[data-theme]` da seção (light = Pixel Rain; dark = VIVA). Seções usam SÓ os semânticos, salvo o que for propositalmente VIVA.
Espaço/tipo fluidos com `clamp()`: `--fs-eyebrow, --fs-small, --fs-body, --fs-lede, --fs-h2, --fs-h1, --fs-display`; `--sp-1..--sp-8`; `--maxw: 1240px`; `--gutter: clamp(20px, 5vw, 72px)`; raios pequenos (`--r-1: 4px`, `--r-2: 10px`); `--ease-out`.

## 4. Tipografia (máximo 2 famílias)
- **Rizoma** (Light/Regular/Medium, assets Pixel Rain): títulos e números de destaque. Assinatura Pixel Rain.
- **Inter** (variável, oficial do VIVA): corpo, UI, rótulos, tabelas. Rótulos técnicos = Inter em caixa alta, `letter-spacing` largo, `font-variant-numeric: tabular-nums`. Proibido terceira família (inclusive `ui-monospace`).
- Quebra de linha: nunca palavra órfã nem preposição/artigo/conjunção no fim da linha (de, da, em, o, a, e, que, para, com…): use `&nbsp;`/`.nowrap`. `text-wrap: balance` em títulos, `pretty` em corpo. Conferir no render.

## 5. Direção de arte
Premium, tecnológica, minimalista, editorial. Profundidade por contraste, espaço negativo e hierarquia tipográfica, não por efeito. Sem emojis. Sem estética de agência genérica nem de infoproduto. Gradiente do VIVA: só nas seções dark, só onde for atmosfera de marca, com contenção (regra de Direção VIVA: autoridade pela contenção; cada elemento com função; nada de decoração preenchendo vazio). Seções light seguem a linguagem Pixel Rain: fundo gelo, linhas finas, SVG fino, zero sombra dramática. Bússola/norte NÃO é dispositivo narrativo (o símbolo do VIVA só como marca). Não inventar interface oficial do VIVA, dashboard, métrica, cliente, depoimento ou resultado. Imagens conceituais (seção 4): rotular como "Referência conceitual, não é projeto aprovado". Recurso ainda não fornecido = placeholder CSS identificado (`.ph` com rótulo "PLACEHOLDER · …").
Assinatura Pixel Rain: logo no header e no encerramento; marca d'água discreta nas dark; números de seção "01 — 08" em Rizoma.

## 6. Componentes compartilhados (em `base.css` + `shared.js`; seções os USAM, não reescrevem)
- **Reveal**: atributo `data-reveal` (`"up"` padrão, `"fade"`, `"left"`, `"mask"`), `data-reveal-delay="120"` (ms), `data-reveal-stagger` no pai (filhos diretos animam em cascata). IntersectionObserver adiciona `.is-in`. Sem JS ou com `prefers-reduced-motion`: tudo visível, sem transição.
- **Acordeão** (`[data-acc]`): 
  ```html
  <div class="acc" data-acc>
    <h3 class="acc__h"><button class="acc__btn" type="button" aria-expanded="false" aria-controls="ID-panel" id="ID-btn"> …conteúdo fechado… <span class="acc__icon" aria-hidden="true"></span></button></h3>
    <div class="acc__panel" id="ID-panel" role="region" aria-labelledby="ID-btn" hidden><div class="acc__inner"> …conteúdo… </div></div>
  </div>
  ```
  `shared.js` anima altura (grid-template-rows 0fr→1fr; sem altura fixa), alterna `aria-expanded`, itens independentes (abrir um não fecha outro), teclado nativo do `<button>`, ícone "+" vira "−" por CSS. Reduced motion: sem transição.
- **Tabela de entregáveis** `.deliv`: `<table class="deliv">` com `<thead>` (Entregável | Quantidade) e linhas; no mobile (<640px) vira lista empilhada SEM rolagem horizontal (CSS `display:grid` por linha; nome à esquerda, quantidade em pílula à direita/embaixo). `data-label` nos `<td>`.
- **Placeholder** `.ph` (+ `.ph__tag`): bloco com proporção `aspect-ratio`, borda tracejada fina, rótulo "PLACEHOLDER · …".
- **Botões** `.btn`, `.btn--primary`, `.btn--ghost`, `.btn--onDark`; foco visível; alvo mínimo 44px.
- **Utilitários**: `.eyebrow`, `.title`, `.lede`, `.body`, `.hairline`, `.container`, `.nowrap`, `.sr-only`, `.sec__num` (número da seção em Rizoma).
- **Header**: fixo, logo Pixel Rain à esquerda (versão black/white conforme tema da seção sob ele), navegação por âncoras (8 seções; em mobile vira menu compacto acessível), barra de progresso fina. Âncoras com rolagem suave (`scroll-behavior` condicionado a reduced motion; `scroll-margin-top`).
- **Config**: `src/config.js` define `window.PROPOSTA = { whatsappNumber: "" /* PLACEHOLDER: número do WhatsApp da Pixel Rain */, whatsappMessage: "Oi, Nil! Analisei a proposta do lançamento do VIVA e quero alinhar os próximos passos." }`. A seção 8 monta `https://wa.me/<número>?text=<mensagem codificada>`; sem número, o botão mostra estado placeholder identificado (não quebra).

## 7. Regras para o agente da seção NN
- Edite SOMENTE `src/sections/sNN.html|css|js`. Se faltar algo nos compartilhados, **não edite**: reporte no relatório final.
- CSS: seletores sempre sob `#sNN` ou classes `.sNN-*`. Só tokens `var(--…)`. Mobile-first com `min-width` (breakpoints 640 / 1024). Sem `100vh` rígido (use `min-height` + `svh`), sem overflow horizontal em 360px.
- Texto = só o da COPY.md, palavra por palavra (inclusive pontuação ";" das listas). Rótulos de UI mínimos ("Ver entregáveis", "Referência conceitual") são permitidos. Nada de texto novo de conteúdo.
- Semântica: um `<h2>` por seção (`id="sNN-title"`); `<ul>/<ol>/<dl>/<table>` quando for lista/tabela; `<figure>`/`alt` descritivo ou `alt=""` se decorativa; ícones SVG inline com `aria-hidden`.
- Imagens: `loading="lazy"` (exceto hero), `width`/`height` ou `aspect-ratio`, `decoding="async"`, `.webp` quando possível. Caminho relativo à raiz do `dist`: `assets/viva/…`, `assets/pixel/…`.
- Animação: só `transform`/`opacity`; respeitar `prefers-reduced-motion` (a seção precisa estar 100% legível sem animar). `sNN.js` pode registrar efeitos extras da seção; sem libs.
- Contraste AA mínimo (texto corrido ≥ 4.5:1) em light e dark.
- Verificação obrigatória antes de entregar: `node build.mjs` e `node qa/shoot.mjs NN` em 360×800, 768×1024, 1440×900 e 1920×1080; abrir os PNGs; conferir estouro horizontal, órfãs, contraste, animação terminando legível. Corrigir antes de reportar.
- Relatório final curto: arquivos tocados, decisões, pendências, qualquer conflito com o contrato.

## 8. Requisitos globais
- `<title>`: "Proposta · Lançamento VIVA 2027 | Pixel Rain Studio"; `<meta name="description">` curta; `<meta name="robots" content="noindex, nofollow, noarchive">` e `X-Robots-Tag` via `vercel.json` (`headers`) e `robots.txt` com `Disallow: /`. (A não indexação não substitui proteção de acesso.)
- `lang="pt-BR"`, skip link, landmarks (`header`, `main`, `footer`), foco visível, teclado completo, `prefers-reduced-motion`, `prefers-color-scheme` ignorado (a página define seus temas).
- Performance: fontes `font-display: swap` com `preload` das 2 principais; imagens otimizadas (WebP, ≤ ~200 KB cada quando possível); JS total < 15 KB gz; CSS inline no dist.
- Sem emojis, sem CDN, sem analytics.
