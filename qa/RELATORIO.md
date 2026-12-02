# QA de integração e visual — Proposta Pixel Rain × VIVA (2026-12-02)

## Como reexecutar
`node build.mjs` · `node qa/scroll-real.mjs` · `node qa/tour.mjs [WxH,...]` (rolagem real, viewport a cada ~80%, folhas de contato em `qa/shots/tour/`) · `node qa/interact.mjs` (interações, REDUCED, sem JS, wa.me com número fictício em arquivo temporário; a fonte não é alterada) · `node qa/serve-check.mjs` (http + file://) · `node qa/el.mjs "<seletor>" 1440x900 360x800` · componentes: `node build.mjs --sections src/sections/_demo --out dist-qa && DIST=dist-qa node qa/components.mjs`.

## O que foi testado (todos passaram no estado final)
- Build sem avisos de lint (CSS 62 KB, gz 13,4 KB; JS gz 4,3 KB).
- `scroll-real`: 97 reveals, 0 invisíveis, todos visíveis em <= 1,5 s (390x844 e 1440x900).
- `components.mjs` (demo): 0 falhas.
- Tour de rolagem real, imagens abertas, em 360x800, 390x844, 768x1024, 1440x900, 1920x1080: scrollWidth = largura da viewport nas cinco (zero overflow horizontal). Evidência: `qa/shots/tour/sheet-<largura>-N.png` e `<largura>-NN.png`.
- Interações (360 e 1440): botão do hero aterrissa em #s02 (top 0); s05 (4) e s07 (7) acordeões abrem/fecham por mouse sem corte (altura do painel >= conteúdo) e por teclado (Enter abre, Espaço fecha); tabelas sem rolagem horizontal; nav âncora (menu mobile e nav desktop) para #s01..#s08 com título abaixo do header e item ativo correto (prints `anc-sNN-<largura>.png`); s08 em placeholder (sem href, aria-disabled, rótulo visível); com número fictício gera `https://wa.me/5521999990000?text=<mensagem codificada>` com target _blank.
- REDUCED=1: 97 reveals visíveis sem rolar. Sem JS: 317 nós de texto visíveis, painéis de acordeão abertos, sem overflow (`nojs-390.png`).
- http (servidor estático) sem erros/avisos de console e sem 4xx; file:// só o erro CORS/preload de fonte esperado.
- Peso: dist 402 KB no total; maior imagem 30 KB (logo); maior fonte Inter 93 KB; hero degradê 11 KB. Imagens sem lazy: só as do hero/header; demais `loading="lazy"`.

## O que foi corrigido
1. Footer global: logo removido; fica só "Pixel Rain Studio · Proposta comercial · Dezembro 2026" (pedaços `nowrap`, sem quebra com "·" sobrando no mobile). `src/index.src.html`.
2. Numeração coerente com a copy: o hero tinha um "01" extra (s02 já é "01 O momento do VIVA"); removido de s01 (html + css; grade do cabeçalho do hero ajustada). A nav tinha numerais 01..08 por seção (conflitavam com 01..08 da copy, que começa em s02 e tem 02 e 03 dentro da s03); numerais retirados da nav.
3. s07: h2 repetia visualmente "07. Investimento" (já existe o número e o eyebrow); o prefixo ficou `sr-only` (texto preservado para leitor de tela), visual mostra só "Uma nova etapa do VIVA.".
4. s02: itens "já construímos" deixaram de ser blocos pretos sólidos (peso excessivo): fundo `--c-bg-alt` com linha, marca em ink; barra-base mais fina (3 px). O contraste concluído (neutro) x novo (vermelho) se mantém.
5. Respiro vertical: `--sec-py` de clamp(88px, 6rem+7vw, 176px) para clamp(80px, 4.5rem+5vw, 136px) (em 1440 caiu de 176 para 136 px; entre duas seções claras o vazio era ~350 px). Quadro de exclusões da s07: borda `--c-line-strong`, padding vertical menor e menos margem inferior.
6. s08 a 360 px: botão quebrava em "VAMOS INICIAR O / PROJETO"; agora uma linha (<= 400 px com fonte/tracking menores).
7. Build: copia para `dist/assets` só os assets referenciados (11 arquivos, antes ~1,2 MB com todas as aplicações do VIVA não usadas); `--all-assets` restaura o comportamento antigo. Pasta vazia `assets/ph` não vai mais para o dist.
8. Avisos de lint (hex fora de token em s01/s08, `--viva-glow`) já não apareciam no início desta rodada; build segue em 0 avisos.
9. Limpeza: removidas `dist-s01..s08`, `dist-fix`, `dist-qa` (temporária). `dist/` e as capturas úteis foram mantidos.

## Rodada 2 (2026-12-02): copy literal, quebras de linha, CTA
1. s07 `.s07-excl`: quadro mantido com o título de UI "O que não faz parte do investimento" e 3 blocos só com frases literais da COPY (produção física, cobertura, hospedagem/licenças/serviços não previstos). Removidos rótulos e frases inventados. O parágrafo final duplicado (`.s07-final`) saiu, pois o bloco 3 é a mesma frase. FAQs 2, 3 e 4 seguem abertas por padrão.
2. s05: removido "4 etapas · 30 entregáveis"; cabeçalho reorganizado (título nowrap em >= 1024 com coluna própria; sem vazio).
3. Quebras: `build.mjs` insere `&nbsp;` após palavra curta (a o as os e de da do das dos em no na nos nas um uma que com por para ao à se ou não mais) só em nós de texto das seções (fora de tags, atributos, script, style, svg, comentários e placeholders). `qa/linhas.mjs [--list]` mede linhas terminadas em palavra curta e últimas linhas de 1 palavra. Antes/depois: 360 px 122 -> 1 e 10 -> 0; 1440 px 66 -> 1 e 4 -> 0 (sobra só o rótulo "leva a" da s03, que fica sozinho de propósito antes do destino). `qa/clip.mjs` confere texto cortado em 6 larguras.
4. s08: o CTA no fonte nasce sem href/target e com `aria-disabled`; o JS só põe href/target/rel quando há número.
5. `qa/fidelidade.mjs` (BASE=<html anterior>): nenhuma palavra da COPY alterada (ignorando nbsp); só as diferenças pedidas (contador da s05, quadro da s07, parágrafo final). Todas as linhas da COPY aparecem no texto da página.

## Rodada 3 (2026-12-02): hero refeito (s01 light, id visual Pixel Rain)
Feedback do Nil: "não gostei do topo, menos informações, mantém a minha id visual, fundo off, melhorar layout"; depois, remover a faixa do topo (rótulo + logo VIVA).
- s01 agora é `<!--theme:light-->` (fundo --pr-bg, tinta escura, zero gradiente, zero marca d'água). Composição: "VIVA" grande em Rizoma Light, "Lançamento 2027" abaixo em --c-ink-2 (o travessão fica `sr-only` entre as duas linhas, sem travessão solto no fim de linha); subtítulo + botão "Conheça o projeto" (rola para #s02); hairline com o símbolo VIVA vermelho no fim (único detalhe de cor/marca VIVA); faixa de 3 dados em grade (3 colunas em >= 640, lista com hairlines no mobile); anel hairline à direita só em >= 1024 (linguagem da capa do deck). Dado 2: "Janeiro de 2027 · Rio de Janeiro".
- Removidos do hero: rótulo do topo "Pixel Rain Studio × VIVA · Proposta comercial · Dezembro 2026" e logo VIVA (pedido do Nil), parágrafo "Construímos juntos…", linha "Estratégia de lançamento · Campanha · Experiência presencial", rodapé de logos. Continuam na COPY.md. Header (logo Pixel Rain) já mostra a marca; o molde passou a nascer com `data-theme="light"` (antes "dark" piscava logo branco sobre fundo claro até o JS rodar).
- s02: `<!--theme:light alt-->` (fundo --pr-bg-alt) para separar do hero claro; o "01" grande e o corte de fundo marcam a quebra.
- Dobra (qa/hero.mjs, novo): CTA e os 3 dados dentro da viewport sem rolar em 360x640, 390x844, 412x915, 768x1024, 1024x768, 1280x720, 1366x768, 1440x900, 1536x864 e 1920x1080; scrollWidth = largura em todas. Entrada animada só transform/opacity; sem JS/reduced motion tudo visível (REDUCED=1 conferido).
- `qa/linhas.mjs`: 0 órfãs de 1 palavra, 0 overflow (1 linha terminada em palavra curta é a da s03 já registrada). `qa/fidelidade.mjs`: únicas faltas são as remoções pedidas (rótulo "Pixel Rain Studio × VIVA", parágrafo "Construímos juntos…", linha "Estratégia de lançamento · …"). Build sem avisos de lint.
- Screenshots: `qa/shots/hero-360x640.png`, `hero-390x844.png`, `hero-768x1024.png`, `hero-1440x900.png`, `hero-1920x1080.png`, hero+s02 em 1440: `hero-s02-1440.png` e `hero-s02-1440-transicao.png`.
- s04 e s08 não foram tocadas.

## Avaliação de direção de arte (resumo)
Ritmo dark (hero) > light (s02, s03) > dark (s04, o pico visual) > light (s05, s06 alt, s07) > dark (s08): cortes limpos, sem gradiente de ligação; header troca de tema corretamente em cada bloco e o menu mobile abre/fecha/rola. Hero e fecho conversam pelo mesmo navy, pelo símbolo/logo VIVA x Pixel Rain e pela assinatura. O preço em Rizoma grande na s07 é o ponto de peso da zona clara. s04 é longa em desktop (cerca de 7 viewports), aceitável por ser a seção de impacto.

## Pendências reais
- Número de WhatsApp (`src/config.js`, `whatsappNumber`): vazio; o botão da s08 fica em placeholder identificado até ser preenchido.
- s04: imagens são placeholders CSS "Referência conceitual, não é projeto aprovado" até haver fotos/renders.
- s07: três FAQs (produção física, cobertura, tráfego pago) abrem por padrão (decisão do Nil).
- s03: em 1024 px o rótulo `.s03-rel` da 1ª etapa passa 24 px da caixa (nbsp antigo); não corta texto visível.
- Nav usa rótulos "Início/O momento/Visão e funil/Experiência/Escopo/Cronograma/Investimento/Próximo passo" (definidos no build/molde, não vêm da copy); confirmar.
- Não testado em Safari/iOS e leitor de tela real; Lighthouse não rodado (medido por peso e requests).

## Rodada 4 — enxugamento (2026-12-02)
- s02..s07 reduzidas por camadas (texto oficial segue no DOM dentro de expandires; visível só trecho literal da COPY). Palavras visíveis: s02 78, s03 79, s04 ~200 (303 na contagem do teste, que inclui legendas), s05 56, s06 78, s07 116.
- Queda do Chrome em `scroll-real` 1440x900 e `components.mjs`: `components.mjs` só funciona contra o build `_demo` (ids d1/d2/d3); rodado na página real dá timeout. Não é falha da página. Novo teste da página real: `qa/enxuto.mjs` (rolagem real, abre/fecha os 15 expandires, overflow, tabelas, palavras).
- `fidelidade.mjs`: faltam só os textos removidos a pedido do hero e o rótulo "Ver entregáveis" (removido na s05, expandires agora só número/título).
- Não testados: Safari/iOS, leitor de tela.
