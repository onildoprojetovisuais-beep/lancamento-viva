# Auditoria de copy, proibições, técnico e quebra de linha

Build auditado: `node build.mjs --out dist-audit` (HTML 131 KB, gz ~29 KB; CSS 62 KB; JS 13,3 KB gz). Render Playwright em 360 e 1440, reveals e acordeões forçados abertos. Somente leitura (só este arquivo e `dist-audit/` foram gravados).

## BLOQUEIA

1. **s08** (`src/sections/s08.html`, `#s08-ph`): a tag visível "PLACEHOLDER · número do WhatsApp a definir em src/config.js" aparece na tela e o botão "Vamos iniciar o projeto" fica `aria-disabled` sem link. Não publicar sem `whatsappNumber` em `src/config.js`.
2. **s04** (5 blocos `.ph`, rótulo "PLACEHOLDER · imagem conceitual: ..."): rótulos de placeholder visíveis ao cliente. Trocar por imagens reais com o rótulo "Referência conceitual, não é projeto aprovado" ou tirar a tag antes de enviar.
3. **s07** `<aside class="s07-excl">` (bloco "O que não faz parte do investimento"): conteúdo que NÃO existe na COPY, reescrito a partir das FAQs:
   - título "O que não faz parte do investimento"; subtítulos "Produção física", "Cobertura", "Mídia paga", "Serviços não previstos";
   - "Gestão e verba de mídia paga" (copy: "sua gestão e verba");
   - "Serviços não previstos nesta proposta" (item de lista inventado a partir do fim da última FAQ);
   - "Contratados separadamente pelo VIVA." / "Avaliadas separadamente." / "Avaliados separadamente." (paráfrases; a copy diz "serão contratados separadamente pelo VIVA" e "serão avaliadas separadamente").
   Além de violar "nada de texto novo", duplica as FAQs 2, 3, 4 e o parágrafo final. Correção: remover o aside (as FAQs já cobrem) ou aprovar o texto e incluí-lo na COPY.md.

## CORRIGIR

4. **s05** (meta do cabeçalho): "4 etapas" e "30 entregáveis". Texto de conteúdo ausente da copy (30 = 6+7+13+4 confere, mas é métrica nova). Remover ou aprovar.
5. **s07** parcelas (`.s07-inst .eyebrow`): "Contratação", "Após 30 dias", "Antes do evento" são rótulos derivados que repetem o corpo ("Após 30 dias, conforme..."). Remover ou aceitar como UI (decisão do Nil).
6. **s07** `#s07-title`: o `<h2>` contém "07. Investimento" + "Uma nova etapa do VIVA." e, acima dele, há o número "07" e o eyebrow "Investimento" (tripla repetição visível; nas outras seções só há número + eyebrow). Padronizar: h2 = "Uma nova etapa do VIVA.", eyebrow = "Investimento".
7. **s07 FAQ**: `aria-expanded="true"` por padrão nas FAQs 2, 3 e 4 (`src/sections/s07.html` ~linhas 95, 102, 108) e as demais fechadas; as 3 abertas são justamente as que o aside duplica. Definir padrão único.
8. **dist/build**: o build copia 22 arquivos de `assets/` que o HTML nunca referencia (~1 MB), incluindo `assets/viva/aplicacao-dashboard.webp`, `aplicacao-app-celular.webp`, `aplicacao-site-celular.webp`, `paleta.webp`, `pattern.*`, logos extras. Ficam públicos por URL direta e dashboard/app são mockup de interface do VIVA (proibição 2). Fazer o build copiar só o referenciado.
9. **Quebra de linha em títulos** (contrato 4: nunca preposição/artigo no fim da linha):
   - s01 h2: "Chegou o momento / de apresentar o / VIVA ao mercado." (360 e 1440), termina em "o".
   - s02 h2: "Uma nova etapa do que / já construímos juntos." (termina em "que").
   - s03 h2: "Uma experiência / direcionada a / quem toma decisões." (termina em "a").
   - s06 h2 (360): "Do planejamento à / realização do lançamento."
   - s04 `.s04-close__title` (360): "VIVA. A / escolha é sua." (termina em "A"). Fix: `A&nbsp;escolha` (ou nowrap na frase toda).
   - s05 h2 (1440): "O que vamos / desenvolver." (órfã em título curto; largura do título estreita demais).
   - s05 tabelas (360), preposição/conjunção no fim + órfã: "Direção visual e conceitual do / ambiente", "Artes para totens e pontos de / provocação", "Apresentação principal do / evento", "Chamada de lançamento no site do / VIVA", "Idealização da experiência / presencial", "Material de apoio ao / exercício de decisão", "Mensagens de / acompanhamento comercial", "Landing page de lançamento e / confirmação de presença", "Templates para cobertura e / divulgação digital". Fix: `&nbsp;` entre a palavra curta e a seguinte, ou largura da coluna do nome.
   - s06 (1440): "Campanha e / materialização" (h3) e "Desenvolvimento dos materiais do / evento;"; (360) "Preparação da apresentação e dos materiais / comerciais."
   - s07 (360): "Publicação operacional nas redes / sociais", FAQ "A cobertura do / evento está incluída?", "O investimento inclui a / produção física do evento?", "Como funcionará a / demonstração dos indicadores?", parágrafo do tráfego pago terminando em "... separadamente." órfã; (1440) "Novas funcionalidades do / sistema" e "Serviços não previstos nesta / proposta" (ambos do aside do item 3).
   - s08 (360): botão "Vamos iniciar o / projeto". Fix: `o&nbsp;projeto` ou largura do botão.
   - s02 (360): "Apresentação e / deck operacional.", "Toda a estrutura já / desenvolvida será / aproveitada." (órfã).
   - s04 (360): legendas "Referência conceitual, não é projeto / aprovado" (órfã).
10. **Quebra de linha em corpo de texto**: muitos parágrafos terminam linha em de/da/do/a/o/e/que/em/uma/os/as (s01 lead, s02, s03 lede e cards, s04, s05 intros e Flexibilidade, s07 FAQ, s08), ~95 linhas em 360 e ~55 em 1440. Só os fins de título receberam `&nbsp;`. Opção: `text-wrap: pretty` ou nbsp programático no build (colar palavra curta final ao próximo token).

## OBSERVAR

11. **Fidelidade**: comparação automática COPY x tela. Nenhuma palavra, valor ou frase da copy ausente, alterada ou truncada. Os únicos "faltantes" são títulos que a tela divide em partes ("01. O momento do VIVA" = número "01" + eyebrow; "ETAPA 01 — ..." = "Etapa 01" + título; linha "80 a 100 convidados | Janeiro de 2027 | Rio de Janeiro" = 3 itens; caixa alta via CSS). Conferido literalmente: R$ 12.000,00; "3 parcelas de R$ 4.000,00"; as 3 parcelas "R$ 4.000" com os textos; tabelas 6/7/13/4 linhas com todas as quantidades ("Até 8", "Até 3", "Até 5", "Até 6", "Até 3", "Até 30 slides", "Até 2", "1 modelo" x5, "1"); 7 perguntas FAQ + respostas completas (inclui "Hospedagem, licenças..." ao fim da FAQ de aprovações); listas com ";"; "Dezembro de 2026", "Janeiro de 2027", "Janeiro de 2027 — Data a definir", "Após o evento", "8 a 10 semanas", "80 a 100", "entre 80 e 100". "R$ 4.000 ×3" não existe na tela (não é necessário, a copy não o tem).
12. **Rótulos de UI e texto fora da copy** (lista completa para decisão):
    - Header: "Início", "O momento", "Visão e funil", "Experiência", "Escopo", "Cronograma", "Investimento", "Próximo passo"; "Abrir menu"; "Ir para o conteúdo" (skip); aria "Seções da proposta"; "Pixel Rain Studio, ir ao início".
    - s01: "Lançamento presencial B2B" (vem da nota da copy, não do texto da copy).
    - s03: conectores "leva a 02 — Apresentação e confirmação" ... "leva a 06 — Continuidade comercial" (permitido pela nota da copy); "01 — " sr-only dentro dos h4.
    - s04: numerais "1, 2, 3" dos momentos e "01-04" nas perguntas; "Referência conceitual, não é projeto aprovado" (x5); descrições dos placeholders (cenas descritivas como "empresário analisando indicadores em um tablet").
    - s05: "Ver entregáveis" (x4); "4 etapas · 30 entregáveis" (item 4).
    - s07: "Contratação", "Após 30 dias", "Antes do evento" (item 5); aside (item 3).
    - s08: "PLACEHOLDER · ..." (item 1).
13. **Proibições**: OK. Sem emoji (regex Unicode no HTML: 0 ocorrências), sem preço riscado/desconto/comparação/valor de projeto anterior/composição por etapa, sem data definitiva (só "Dezembro de 2026", "Janeiro de 2027", "Data a definir"), sem depoimento/resultado/métrica (exceto item 4), sem interface/dashboard do VIVA usada na página (só assets não referenciados, item 8), sem assinatura contratual/aceite, bússola não usada (símbolo só como marca), imagens conceituais rotuladas.
14. **Técnico OK**: `<title>` = "Proposta · Lançamento VIVA 2027 | Pixel Rain Studio"; description presente; `meta robots` "noindex, nofollow, noarchive"; robots.txt `Disallow: /`; vercel.json `X-Robots-Tag: noindex, nofollow, noarchive`; `lang="pt-BR"`; 1 `<h1>`; hierarquia sem salto (h1>h2>h3>h4>h5); `main`, `nav`, `footer`, skip link `#main`; seções com `aria-labelledby`; IDs únicos; zero requisições externas (só `wa.me` montado por JS); 2 famílias computadas: Inter e Rizoma (nenhuma em pseudo-elementos); todas as `<img>` com width/height; lazy exceto hero; sem overflow horizontal em 360 e 1440; acordeões com `aria-expanded`/`aria-controls`/id corretos, painéis fechados com `visibility:hidden`.
15. **Técnico, observações**: (a) h3 dos acordeões da s05 engloba título + descrição + "Ver entregáveis" (nome acessível longo); considerar `aria-label` curto ou tirar a descrição do botão. (b) CTA s08 no fonte: `href="#s08" target="_blank"`; o JS remove o href sem número, mas sem JS abriria a própria página em nova aba; deixar sem href até haver número. (c) Logo "Pixel Rain Studio" com alt aparece 3x (s01 e duas vezes no s08/header); manter alt só no principal. (d) Peso: HTML 131 KB (gz 29 KB); referenciados são leves; dist inteiro 1,1 MB por causa dos assets não usados (item 8). (e) Preload só de rizoma-light e inter (ok).
16. **Contraste** (calculado no render a 1440, texto real x fundo efetivo): LIGHT todos os pares passam AA. `--pr-ink-2` #6f6a61 sobre #f8f6f2 = 4,98:1 e sobre #f1eee6 (s06) = 4,63:1; vermelho de acento (#c81e21) sobre #f1eee6 = 4,94:1; mínimo encontrado 4,63. DARK: nenhum par abaixo do limite detectado (fundos com gradiente/imagem aproximados por cor sólida; conferir visualmente s01 e s04). `--pr-ink-3` (2,47:1) não é usado em texto.
