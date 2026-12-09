# Etapa 5 — Templates: alinhar o template Page do `@church/ui` ao Figma Lamb

> Build this with **tlc-implement**.
> Every criterion below becomes a check with a proof, referenced by its number. Nothing under
> `Unresolved` gets settled while building.

## Intent

A página `#72` "❖ Painel · Page" do Figma Lamb (`7I9GnO3cTPpaJPOUfFsI9t`, página `13505:266`) foi
refeita em 14 e 15/11/2026: o set `template_painel_page` (`13685:3211`) ganhou `◆ Breakpoint`
Desktop/Tablet/Mobile e `◇ FAB`, e os espaços passaram a vir da coleção `layout`. O template `Page`
do código ainda segue o artefato Lamb anterior. Hoje:

- a moldura troca de forma em 960px (`--breakpoint-panel: 60rem`), e o Figma troca abaixo de 768
  ("Abaixo de 768 a sidebar vira a barra superior com hambúrguer", `14116:2603`). Entre 768 e o
  desktop, o Figma desenha o SideMenu em trilho de 64 (Tablet, `14444:3013`), e o código não tem
  esse estado;
- os tokens de `layout` só têm Painel Desktop e App no CSS. Painel Tablet e Painel Mobile esperam
  por esta etapa (`packages/ui/src/styles.css`, comentário "etapa 5");
- o padding da tela fica dentro do `PageHeader` (`px-5 pt-4 pb-3`, `px-8` no Painel) e do
  `PageBody` (`px-5 pt-4 pb-8`, `gap-4`). No Figma ele fica no "Content", que envolve os dois:
  32/24/32 no Desktop e no Tablet, 24/16/96 no Mobile. Os gaps são 32 e 24 (código: 28 entre header
  e corpo, 16 entre totalizadores e sections, 16 entre sections). O `px-5` (20px) da barra superior
  é um valor fora da coleção (Figma: 16);
- o título do `PageHeader` é 24/28 (`text-size-300`), e o Figma usa Headline/X Large 30/36. A
  descrição usa `text-primary`, e o Figma usa `text/secondary`;
- faltam o FAB do Mobile no lugar do CTA do header, a folga de 96 no fim, o corpo que estica até o
  fim da tela, o arranjo de sections lado a lado (PageGrid) e os totalizadores 2×2 no Mobile;
- as trocas por breakpoint que a etapa 4 adiou para esta etapa não existem: Drawer em página cheia
  no Mobile e a 620 no Tablet, Section sem moldura no Mobile, Modal em tela cheia no celular, Table
  sem as colunas de prioridade 2.

Quem paga é o backoffice. Todas as telas do painel passam pelo `AppShell`, que monta o `Page`.
Num celular ou num tablet em retrato, o backoffice mostra a densidade e a moldura erradas. A fonte
não traz números de impacto.

O usuário respondeu as oito perguntas do plano em 08/12/2026. As respostas estão em `Decided` e
nos critérios 1, 4, 5, 6, 18, 28, 29, 32 e 34.

Com a entrega, o `Page` reproduz as três variantes do set `13685:3211` nos quatro temas da etapa
1, nas larguras de cada breakpoint. Os organisms da etapa 4 trocam de forma nos mesmos
breakpoints. Stories, mapeamento, links e notas do designer apontam a página `#72`.

O trabalho pode ser dividido em pull requests nos cortes abaixo, nesta ordem. O corte 1 vem
primeiro porque traz os breakpoints e os tokens que os outros usam. Os cortes 2 a 4 são
independentes entre si. O corte 5 depende do 2.

1. breakpoints e tokens de `layout` (critérios 1 e 2);
2. moldura, área de conteúdo, FAB e tier do `PageBody` (critérios 3 a 13, 17, 18, 26 e 27);
3. `PageHeader` (critérios 14 a 16);
4. organisms por breakpoint, com a Table (critérios 19 a 25, 28 e 29);
5. stories, documentação, links e notas do designer (critérios 30 a 34).

34 critérios em 10 slices (5 de inconsistência e 5 de lacuna) · 11 one-way doors (8 respostas
do usuário de 08/12/2026 registradas em Decided) · 0 open, 0 block

## Criteria

Valores lidos em 08/12/2026 pela Plugin API, somente leitura, nas seções Documentation
(`14133:10561`), Components (`14133:10562`) e Use cases (`14301:10864`) da página `13505:266`. Os
valores de Drawer, Section e Modal vêm das leituras da etapa 4 (páginas `#62`, `#65` e `#68`) e de
uma leitura do set do Drawer (`14118:1237`) para os handoffs desta etapa (ver Sources).

Onde a documentação e o nó divergem, vale o nó desenhado (decisão do usuário de 04/12/2026). As
divergências vão para as notas do designer (critério 34).

Os breakpoints usam três nomes:

- **Mobile**: abaixo de 768px;
- **Tablet**: de 768px até o limite do Desktop;
- **Desktop**: a partir de 1024px (decidido pelo usuário em 08/12/2026).

Os frames do Figma medem 390 (Mobile), 834 (Tablet) e 1440 (Desktop). 834 é a largura do frame,
não um breakpoint.

"Os quatro modos" são os da etapa 1: Painel Light, Painel Dark (`data-theme="dark"`), App Light
(`data-platform="app"`) e App Dark. Botões do Figma: Low (Ghost) = `variant="ghost"`, Flat
(Transparent) = `variant="transparent"`, High (Filled) = `variant="filled"`; Medium =
`size="medium"` (48px). Estilos de texto: Headline/X Large = `h1` (30/36), Body/Small Long = `p2l`
(14/20).

Cada critério leva uma tag de prova `Tnnn` com três dígitos, igual ao seu número (critério 7 =
`T007`). Toda prova de classe confere também que a classe gera CSS, pelo padrão `declOf` de
`packages/ui/src/styles.spec.ts`. Uma asserção negativa usa uma classe por `not.toHaveClass`.

### Inconsistências (corrigir) — breakpoints e tokens de `layout` (set `13685:3211`, coleção `layout`)

1. **T001** Sempre, `breakpoint` de `@church/tokens` vale `{ panel: 768, desktop: 1024 }`. O
   `styles.css` declara `--breakpoint-panel: 48rem` e `--breakpoint-desktop: 64rem`, e o spec
   de igualdade entre tokens e CSS continua verde. Evidência: Doc `14116:2603` ("Abaixo de 768"),
   doc do MenuDrawer (`#67`, "Abaixo de 768, no lugar do side_menu") e caso de uso `14447:12889`
   ("Abaixo de 768 o drawer vira página cheia"). Hoje: `panel: 960` e `60rem`. A troca vale para
   todo componente que usa `panel:` (decidido pelo usuário, 08/12/2026; lista em `Impact`): de
   768 a 959, todos passam à densidade Painel.
2. **T002** No Painel (sem `data-platform="app"`), os tokens de `layout` seguem o modo do Figma
   pela largura:
   - no Mobile: `--layout-padding-large` 24px, `--layout-padding-default` 16px,
     `--layout-gap-large` 24px e `--layout-gap-default` 16px;
   - no Tablet e no Desktop: 32px, 24px, 32px e 24px;
   - nos dois casos: `--layout-padding-small` 16px, `--layout-gap-small` 16px, `--content-gap-*`
     16/12/8px e `--text-gap-*` 8/4/0px.

   Com `data-platform="app"`, valem os valores do App (24, 16, 24 e 24) em qualquer largura. Um
   ancestral `data-viewport="mobile"` força os valores do Mobile; `"tablet"` e `"desktop"` forçam
   os do Tablet e do Desktop. Evidência: coleção `layout` (modos Painel Desktop, Painel Tablet,
   Painel Mobile e App) e Doc S02 ("troque o modo no frame da tela e os espaços acompanham"). O
   set liga o modo por variante: Desktop `13631:18460` = Painel Desktop, Tablet `14444:3012` =
   Painel Tablet, Mobile `14114:1423` = Painel Mobile.

### Inconsistências (corrigir) — moldura por breakpoint (set `13685:3211`)

3. **T003** No Mobile, com `nav` e `responsive`, o `Page` esconde o SideMenu e mostra a barra
   superior (`14114:1586`):
   - a barra tem `h-16` (64), `px-layout-padding-default` (16 no Mobile; hoje `px-5`, 20),
     `bg-surface`, `border-b border-default`, `items-center` e `justify-between`;
   - à esquerda, o `Logo` `variant="full"` com `h-8` (`atom_core_logo` Horizontal 95×32,
     `14114:1587`);
   - à direita, o IconButton ghost neutral `medium` (48) com o Icon `menu`, `aria-label="Abrir menu"`
     e `aria-expanded` (`14114:1668`, Low (Ghost) Neutral Medium Icon only, `menu`).

   Do Tablet para cima, a barra fica escondida, e o hambúrguer abre o MenuDrawer só no Mobile.

4. **T004** No Tablet, o SideMenu aparece como trilho de 64px: `w-sidebar-collapsed`, o markup
   recolhido (Logo símbolo, itens só ícone) e o botão de expandir. A barra superior fica
   escondida. A troca é só CSS, por media query (`panel:` e `desktop:`): nenhum JS lê a largura, e
   a primeira pintura no Tablet já é o trilho, sem piscar aberto na hidratação (decidido pelo
   usuário, 08/12/2026). Sem clique, a largura decide (trilho de 768 a 1023, aberto a partir de
   1024). Depois de um clique no botão de recolher ou expandir, a escolha vence em qualquer largura
   enquanto o `Page` estiver montado. Evidência: `org_painel_side_menu` `◆ Collapse=True` de 64
   (`14444:3013`) e descrição do set ("Tablet 834 (menu em trilho, modo Painel Tablet)").
5. **T005** No Desktop, o SideMenu aparece aberto, com 240px (`w-sidebar`), como em `13631:18461`
   (`◆ Collapse=false`). Um ancestral `data-viewport="mobile" | "tablet" | "desktop"` força a
   moldura de cada breakpoint em qualquer largura (stories). A marcação do servidor é a mesma em
   todas as larguras (critério C29 do template, hoje em `Page.spec.tsx`).

### Inconsistências (corrigir) — área de conteúdo (`Content` `13631:18462`, `14444:3014`, `14114:1425`)

6.  **T006** Sempre, o `<main>` do `Page` é `flex flex-col` e tem `gap-layout-gap-large`,
    `pt-layout-padding-large`, `px-layout-padding-default` e `pb-layout-padding-large`. Fica
    32/24/32/24 com gap 32 no Desktop e no Tablet, e 24/16/24/16 com gap 24 no Mobile. Sem FAB, o
    fim do Mobile é o mesmo `pb-layout-padding-large` (24), e não um valor próprio (decidido pelo
    usuário, 08/12/2026); com FAB, vale o critério 18. Mantém `mx-auto w-full max-w-content-max` (1440,
    Doc S02 "Largura máxima do conteúdo") e o fundo `bg-page`. Evidência: os três `Content` ligam
    top e bottom a `layout/padding/large`, os lados a `layout/padding/default` e o gap a
    `layout/gap/large`.
7.  **T007** Sempre, o `PageHeader` não tem padding próprio: saem `px-5 pt-4 pb-3` e o `px-8` do
    Painel. O header começa onde o padding do `<main>` termina (`_org_painel_page_header`
    `13631:18463`, padding `space/0`).
8.  **T008** Sempre, o `PageBody` não tem padding próprio: saem `px-5 pt-4 pb-8` e o `px-8`. Ele
    empilha os totalizadores e as sections com `gap-layout-gap-large` (32 no Desktop e no Tablet,
    24 no Mobile; Container `13630:20913`), e não mais com `gap-4`.
9.  **T009** Sempre, o `PageBody` envolve os `children` num contêiner com as classes
    `flex flex-col gap-layout-gap-default` (24 no Desktop e no Tablet, 16 no Mobile;
    `⬚ Sections` `13630:21175`).
10. **T010** Os totalizadores do `PageBody` seguem o breakpoint:
    - do Tablet para cima, ficam numa linha de colunas iguais, com as classes
      `grid grid-flow-col auto-cols-fr gap-4` (16). Com 4 cards a 1152px, cada um mede 276
      (`⬚ Stat cards` `13630:20914`, H gap 16, cards FILL);
    - no Mobile, ficam em `grid grid-cols-2 gap-3` (12, 2×2; `13630:20914` no Mobile, H wrap
      12/12, cards de 173).

    Hoje: `grid-cols-fill-55 gap-4`.

### Lacunas (adicionar) — corpo e arranjo das sections

11. **T011** No Mobile, cada `StatCard` dentro de `stats` mostra as medidas do `size="small"`
    (padding 16 `p-4`, valor `n2`) quando o consumidor não passa `size`. Evidência: instâncias
    `mol_painel_stat_card` `↕ Size=Mobile` (`14140:3513` a `14140:3516`, 173×112, padding 16). Do
    Tablet para cima, vale o `medium` (`↕ Size=Desktop`).
12. **T012** Sempre, o corpo estica até o fim da tela: o `<main>` cresce até a altura disponível
    abaixo da barra (`flex-1`), o `PageBody` e o contêiner de sections têm `flex-1`, e uma
    `Section` com `state` diferente de `default` ganha `flex-1`. Uma section de lista vazia ocupa
    até o fim da página. Evidência: descrição do set ("O corpo estica até o fim da página: section
    de lista vazia usa altura Fill") e `_org_painel_page_body` FILL/FILL (`13631:18464`).
13. **T013** Sempre, `PageGrid` põe as sections lado a lado em colunas iguais:
    - no Desktop, `grid grid-cols-2 gap-4` (`Row` `13631:4380`, H gap 16, duas sections de 568);
    - no Tablet e no Mobile, empilhadas em `flex flex-col gap-4` (`Row` `14444:10913` e
      `14140:3533`, V gap 16).

    Doc S03: "sections empilhadas ou lado a lado (PageGrid)".

### Inconsistências (corrigir) — `PageHeader` (`_org_painel_page_header`, instâncias `13631:18463` e `14114:1426`)

14. **T014** Sempre, o título `<h1>` do `type="primary"` usa as classes da variante `h1` da
    `Typography` (`font-sans font-semibold text-size-400`, 30/36) em `text-primary`, em todas as
    larguras. Hoje usa `text-size-300` (24/28). Evidência: `13505:4446`, Headline/X Large 30/36
    Semi Bold no Desktop e no Mobile, onde quebra em duas linhas (358×72).
15. **T015** Sempre, a descrição usa `p2l` (`text-size-50 leading-5 font-normal`) em
    `text-secondary`, e não em `text-primary` (`13505:4447`, Body/Small Long, `text/secondary`).
16. **T016** Sempre, a linha de títulos e ações alinha ao centro (`items-center`), e não embaixo
    (`items-end`) (`Header Content` `13505:4444`, contra-eixo CENTER). O resto já segue o nó:
    - gap 16 entre títulos e ações;
    - gap 4 entre breadcrumb, título e descrição (`13505:4445`);
    - ações com gap 8 à direita (`⬚ Actions` `14459:3744`);
    - 24 entre a linha e as abas ou chips;
    - chips com gap 8 (`⬚ Chips` `13601:4023`).

### Lacunas (adicionar) — ação principal no Mobile (`FAB` `14444:3475`)

17. **T017** Sempre, o `FloatingButton` aparece só no Mobile: fica escondido a partir de 768, e não
    mais de 960. Mantém `fixed right-4 bottom-6` (16 da borda e 24 do fundo), `size-14` (56),
    `rounded-full`, `bg-action-primary` e `shadow-elevation-high-bottom`. Evidência:
    `atom_core_fab` Icon only, ABSOLUTE, constraints MAX/MAX, x 318 em 390, y 1340 em 1420,
    `elevation/high/bottom`; descrição do set ("Mobile 390 (top bar e FAB)").
18. **T018** No Mobile, quando a rota renderiza um `FloatingButton` (que leva `data-slot="fab"`)
    dentro do `Page`, o `Page` o detecta só por CSS (`:has`, ex.: `has-[[data-slot=fab]]:pb-24`),
    sem prop nova (decidido pelo usuário, 08/12/2026). Dois efeitos:
    - o `<main>` termina com 96px de folga (`pb-24`), e a última section rola por inteiro acima
      do FAB;
    - as `actions` do `PageHeader` ficam escondidas, e as abas (`tabs`) e os chips continuam à
      mostra.

    Do Tablet para cima, ou sem FAB, nada muda: o fim é `pb-layout-padding-large`, e as `actions`
    aparecem. Evidência: `Content` `14114:1425` com padding bottom 96, descrição do set ("o
    conteúdo tem folga de 96 no fim"; "o CTA principal da página vira FAB ... some do header") e
    header Mobile `14114:1426` (`◇ Actions` false).

### Lacunas (adicionar) — organisms por breakpoint (handoffs da etapa 4)

19. **T019** No Tablet, o painel do Drawer `mode="modal"` mede 620px. A medida vem de um token
    novo de `size` (`drawerTablet: 620`, utilitário `w-drawer-tablet`), como o `size.drawer` de 1000. Ficam a distância de 12 nos quatro lados, o raio `rounded-xl`, a sombra
    `shadow-elevation-high-left` e o scrim. Evidência: `◆ Breakpoint=Tablet` `14446:4511`, com o
    Drawer `14446:4513` FIXED 620×1170 a 12 das bordas. A descrição diz 514 ("100vw − 320"), e vale
    o nó (nota `#60`). No Desktop, continua `min(1000px, 100vw − 320px)`.
20. **T020** No Mobile, o Drawer `mode="modal"` ocupa a página inteira: `inset-0`, `rounded-none`,
    `shadow-none` e nenhum scrim visível. O header mede 56 (`h-14`), com `px-1`, `gap-1` e
    `border-b border-default`. Evidência: `◆ Breakpoint=Mobile` `14446:4550` (sem Scrim), Drawer
    `14446:4552` 390×844 sem raio nem efeitos, header `14446:4553` 390×56 com padding 0/4 e gap 4.
21. **T021** No Mobile, o header do Drawer segue `14446:4553`:
    - o primeiro controle é o IconButton transparent neutral `medium` (48) com `arrow_back` e
      `aria-label="Voltar"`, que chama `onBack` ou, sem ele, `onClose` (`14446:4378`);
    - o ✕ não aparece;
    - ‹ › são IconButtons transparent neutral `medium` (48) sem gap entre si (`14446:4368`, 96×48);
    - os `headerActions` ficam no fim.

    Caso de uso `14447:12889`: "← volta para a lista, ‹ › navega entre os registros".

22. **T022** No Mobile, o corpo do Drawer tem `px-4 py-6` (16/24), e o conteúdo separa as seções
    por 48 (`gap-12`). Evidência: Body `14446:4554` com padding 24/16/24/16 e `⬚ Content`
    `14447:4525` com gap 48 (`space/48`). A descrição diz 32, e vale o nó (nota `#60`). No Tablet e
    no Desktop, ficam o `py-8 px-6` e o gap 16 de hoje.
23. **T023** No Mobile, o Modal de qualquer `size` mostra a apresentação `fullScreen`:
    - painel `h-full rounded-none shadow-none`;
    - header `gap-2 px-4 py-2` com título `f1`;
    - corpo `p-4`;
    - rodapé em coluna, `pt-3 px-4 pb-6`, com botões na largura toda.

    Evidência: regra da página `#64` ("Full screen no celular") e set `14219:381` ("Full screen é o
    celular"); Full screen 390×844 lido na etapa 4.

24. **T024** No Mobile, a Section perde a moldura: `p-0`, `border-0`, `rounded-none` e
    `bg-transparent`. As faixas internas e o gap 16 ficam. Evidência: `org_painel_section`
    `◆ Breakpoint=Mobile` na instância `14140:3536` (padding `space/0`, sem fill nem stroke) e set
    `14442:2683` (etapa 4: "Mobile: no frame").
25. **T025** No Tablet, a busca da Section ocupa o espaço livre da barra (`flex-1`, sem o `max-w-90`
    nem o `basis-80`), e os filtros ficam à direita. Evidência: set `14442:2683`, Breakpoint=Tablet
    (etapa 4: "Tablet: search fill").

### Inconsistências (corrigir) — tier do corpo e telas do backoffice

26. **T026** Sempre, `@church/ui/organisms/PageBody` exporta `PageBody` e `PageGrid` (Figma
    `_org_painel_page_body`, `13630:21130`, tier organism), e `@church/ui/templates/Page` exporta
    só `Page` e seus tipos. Hoje o `PageBody` sai de `templates/Page`.
27. **T027** Sempre, `apps/backoffice/app/(panel)/people/page.tsx` e `PeoplePage.tsx` importam
    `PageBody` do caminho novo e renderizam a mesma cópia de hoje: título "Gestão de pessoas" com
    as abas, os três totalizadores ("Total de membros", "Ativos", "Inativos") e a Section "Membros".
    `npm run verify` termina verde. Os specs do backoffice (`AppShell.spec.tsx`,
    `PeoplePage.spec.tsx`, `page.spec.tsx`) passam sem mudar o que verificam.

### Lacunas (adicionar) — Table por breakpoint (página `#69`, `13615:5328`, set `13616:5097`)

28. **T028** Sempre, cada coluna da Table aceita `priority?: 1 | 2`, com padrão 1. Abaixo de 1024
    (Tablet e Mobile), a coluna com `priority: 2` some inteira: o cabeçalho e as células ficam
    escondidos por CSS (`hidden desktop:table-cell`, ou o equivalente do layout `column`). A partir
    de 1024 ela aparece. Evidência: Doc da página `#69`, "Largura": "No tablet saem as colunas de
    prioridade 2" (leitura da etapa 4). Decidido pelo usuário em 08/12/2026: só o design system
    agora.
29. **T029** No Mobile, a Table não rola na horizontal: o contêiner não tem `overflow-x-auto`
    abaixo de 768. A partir de 768, o `overflow-x-auto` de hoje fica. Evidência: Doc `#69`
    ("Largura definida por coluna, nunca rola na horizontal") e decisão do usuário de 08/12/2026
    ("sem rolagem horizontal no mobile"). A troca pela `TableCardList` no Mobile é da tela (Out of
    scope).

### Lacunas (adicionar) — stories, links, documentação e notas do designer

30. **T030** Sempre, o Storybook tem estas stories, com dados sintéticos:
    - `templates/Page`: `Desktop`, `Tablet` e `Mobile`, que forçam a moldura por `data-viewport`.
      `Mobile` tem um FAB `add` com rótulo "Adicionar" e o fim de 96;
    - `ListPage`, do caso de uso "Página de lista" (`14301:10865`: "Template com stat cards e
      seção");
    - `PageGrid` com duas sections;
    - Drawer `MobileDetail`, do caso de uso "Detalhe no mobile" (`14447:12889`, handoff da etapa
      4);
    - `Mobile` em Section e Modal;
    - Table `Priorities` com uma coluna `priority: 2`, nas três larguras.

    O `parameters.design` de cada story aponta o set ou o caso de uso: `13685:3211` (Page),
    `13505:4430` (PageHeader), `13630:21130` (PageBody), `14447:12889` (Drawer `MobileDetail`).

31. **T031** Sempre, `packages/ui/src/figma-links.spec.ts` cobre os nós do critério 30 e falha se
    uma story perder o link.
32. **T032** Sempre, `docs/figma/links.md` tem a seção "Templates":
    - `#72` Painel · Page, com a página `13505:266`, o set `13685:3211` e os caminhos
      `templates/Page`, `organisms/PageHeader` (`13505:4430`) e `organisms/PageBody`
      (`13630:21130`);
    - "App · Screen templates" (`14115:205`) como "sem código", com destino numa etapa 6 futura,
      quando o `apps/app` adotar o `@church/ui` (decidido pelo usuário, 08/12/2026).

    A seção "Organisms" ganha "Core · Charts" (`14293:214`) como "sem código", com o mesmo
    destino. A linha `PageHeader` deixa de dizer "_no dedicated DS page_".

33. **T033** Sempre, `packages/docs/figma-components.md` descreve o estado desta etapa:
    - a linha `Page` diz "barra superior abaixo de 768, trilho no Tablet, SideMenu aberto a partir
      de 1024, FAB no Mobile";
    - a linha `PageHeader` aponta `_org_painel_page_header` (`13505:4430`), parte privada do
      template `#72`, com título `h1` 30/36;
    - entra a linha `PageBody`/`PageGrid` (`13630:21130`);
    - o parágrafo de `layout` deixa de dizer que Tablet e Mobile esperam o template;
    - as linhas Drawer e Section deixam de dizer "stage 5";
    - a linha `Table` registra `priority` e o Mobile sem rolagem horizontal.
34. **T034** Sempre, `.tasks/lamb-notas-para-o-designer.md` ganha a seção da etapa 5, a partir do
    item 90, com as contradições do arquivo consigo mesmo:
    - Doc S02 de `#72` dá 40·40·48, 32·24·40 e 24·16·32 com as variáveis
      `layout/padding/page-top`, `page-x`, `page-bottom` e `layout/gap/header`, que não existem
      na coleção. Só existe `_deprecated/layout/padding/page-bottom`. Os nós ligam
      `layout/padding/large`/`default` (32/24/32 e 24/16/96);
    - a descrição do set repete 40/40/48, 32/24/40 e 24/16/32;
    - o título é 28/36 (22 no mobile) na Doc S03, e Headline/X Large 30/36 nos nós, inclusive no
      Mobile;
    - a Doc S01 "Breakpoints" e a tabela Properties ainda falam em `Mobile=True/False`, que virou
      `◆ Breakpoint` em 15/11;
    - a folga de 96 do Mobile e o gap 12 dos totalizadores 2×2 não são variáveis, e 96 fica fora
      da regra J1;
    - o limite Tablet → Desktop não está escrito; o código usa 1024 (decisão do usuário,
      08/12/2026);
    - a instância Mobile do header desliga `◇ Chips tabs`, e a documentação não diz por quê;
    - as instâncias do stat card no Desktop medem 160 fixos, e o set `14101:299` abraça o
      conteúdo. O código mantém o `StatCard` da etapa 3, sem altura fixa (decisão do usuário,
      08/12/2026);
    - "App · Screen templates" (`14115:205`) e "Core · Charts" (`14293:214`) não entraram em
      nenhuma das cinco etapas. Ficam sem código até uma etapa 6.

    Entram também as escolhas do usuário de 08/12/2026 onde o Figma silencia: `panel` em 768 em
    todos os componentes, Desktop a partir de 1024, trilho só por CSS, FAB detectado por `:has`
    com as abas à mostra, fim de 24 no Mobile sem FAB, Table com `priority` e sem rolagem no
    Mobile.

### Invariantes de entrega

- Cada componente criado ou alterado tem spec colocalizada e story com o link do critério 30,
  variantes via `tv`, cores de tokens e nenhum valor arbitrário de Tailwind.
- O nome de cada teste começa pela tag do critério (`T001`…`T034`). Toda prova de classe confere
  que a classe gera CSS pelo padrão `declOf`. Uma asserção negativa testa uma classe por
  `not.toHaveClass`.
- Toda troca por breakpoint tem prova nas três formas do Storybook (`data-viewport` mobile, tablet
  e desktop) e no CSS gerado (`@media (width >= 48rem)` e `@media (width >= 64rem)`).
- Comentários novos só com `why:`, `hazard:` ou `invariant:`, em no máximo 5 linhas, sem narrar o
  código.
- Os consumidores em `packages/ui` e `apps/backoffice` compilam e passam nos testes com as mudanças
  de padrão e de caminho, e `npm run verify` termina verde.

## Out of scope

- Item "◆ Templates" do arquivo (`14037:1743`): é o modelo de página de feature do designer, não
  é código (decidido na etapa 1).
- "❖ App · Screen templates" (`14115:205`, seis templates do App) e "❖ Core · Charts"
  (`14293:214`): ficam fora do recorte desta etapa (só a página `#72`). Nenhuma das cinco etapas
  os auditou. Entram em `docs/figma/links.md` como "sem código" (critério 32) e nas notas do
  designer (critério 34). O destino é uma etapa 6 futura, quando o `apps/app` adotar o
  `@church/ui` e houver gráficos (decidido pelo usuário, 08/12/2026). Hoje o `apps/app` (Expo) não
  consome o `@church/ui`.
- FAB a 16px acima da NavigationBar (handoff das etapas 2 e 4): a barra inferior é do App. A
  posição vive nos templates do App (`14116:3617`: "fim 32 (104 com FAB) · barra inferior"), fora
  da página `#72`. Re-adiado para a etapa 6, junto com os templates do App.
- Week navigator (`14243:205`, handoff da etapa 3): a página `#72` não o desenha em nenhum slot do
  header nem do corpo. O `WeekNavigator` continua molecule para as telas que o usarem.
- `PageHeader` `type="home"`: o Type Home só existe no set privado `13505:4430` (Private parts,
  fora das seções lidas). Fica como está.
- Partes que vivem só em "Private parts" (re-adiadas): esqueleto do Drawer, estados extras do
  NavItem, marca de seleção do `MenuItem`.
- Composição mobile da lista de pessoas: `TableCardList` no lugar da `Table`, `Paginator`
  `variant="compact"`, `Filter` só ícone na Section e "Adicionar membro" como FAB. São escolhas de
  produto da tela (quais campos vão no cartão, qual é o CTA da página). Ficam para uma task futura
  da lista de pessoas no celular (decidido pelo usuário, 08/12/2026). Nesta etapa, a Table só
  ganha `priority` e perde a rolagem no Mobile (critérios 28 e 29).
- Altura fixa de 160 dos stat cards do template: fica o `StatCard` da etapa 3, e a diferença vai
  para as notas do designer (critério 34; decidido pelo usuário, 08/12/2026).
- Wrappers de entidade do Drawer no Mobile ("⋮ guarda Editar e as demais ações",
  `14447:12889`): o `MemberDrawer` é composição do backoffice. Mover o Editar para o ⋮ é da tela.
- Título das telas "Em construção" (`/[section]`): não há cópia decidida para o `PageHeader`
  dessas telas. Com o padding no `<main>` (critério 6), o `EmptyState` já fica dentro da área de
  conteúdo.
- Limite de "até 4 stat cards" (Doc S01/S03): é regra de uso. A grade do critério 10 aceita
  qualquer quantidade, e a regra entra na descrição da story.
- Regra J1 de espaçamento: os valores seguem os nós. A folga de 96 (critério 18) é um valor
  desenhado fora da J1 e vai para as notas do designer.

## Observable

| Surface                 | Decision                                          | Landing                                                                            |
| ----------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `Page`                  | moldura Mobile, Tablet, Desktop                   | 3, 4, 5                                                                            |
| `Page`                  | densidade e espaços por breakpoint                | 2, 6, 8, 9, 10                                                                     |
| `Page`                  | tela vazia (section de lista vazia)               | 12                                                                                 |
| `Page`                  | carregando, erro                                  | existing - `Section.state` `loading`/`error` (etapa 4), esticados pelo critério 12 |
| `Page`                  | não autorizado                                    | n/a - o template não lê sessão; `verifySession` das rotas já redireciona           |
| `Page`                  | ação principal no Mobile                          | 17, 18                                                                             |
| `Page`                  | fim do conteúdo no Mobile sem FAB                 | 6                                                                                  |
| `Page`                  | pular para o conteúdo, landmark `main`            | existing - skip link "Pular para o conteúdo" e `<main tabIndex={-1}>` (C26, C27)   |
| `PageHeader`            | título, descrição, alinhamento                    | 14, 15, 16                                                                         |
| `PageHeader`            | ações e abas no Mobile                            | 18                                                                                 |
| `PageBody` / `PageGrid` | totalizadores, sections lado a lado ou empilhadas | 10, 11, 13                                                                         |
| `PageBody`              | altura dos stat cards                             | existing - `StatCard` da etapa 3, sem altura fixa (Out of scope)                   |
| `Drawer`                | Tablet e Mobile                                   | 19 a 22                                                                            |
| `Drawer`                | ação destrutiva                                   | n/a - o Figma a proíbe no corpo e no rodapé; quem confirma é a tela (etapa 4)      |
| `Modal`                 | tela cheia no celular                             | 23                                                                                 |
| `Section`               | Mobile e Tablet                                   | 24, 25                                                                             |
| `Table`                 | Tablet e Mobile                                   | 28, 29; lista em cartões no Mobile: Out of scope (task futura)                     |
| `SideMenu`              | trilho no Tablet                                  | 4                                                                                  |
| `MenuDrawer`            | abaixo de 768                                     | 3; existing - fechar por overlay, ✕, Esc ou navegação (C30, C31)                   |
| documentação            | links, mapeamento, notas                          | 30 a 34                                                                            |

## Swept

- validation: n/a - o template não recebe entrada do usuário. "Até 4 stat cards" é regra de uso
  (Out of scope)
- failure modes: existing - erro da lista pelo `Section.state="error"` (etapa 4) e falha do perfil
  silenciosa no `AppShell` (`.catch`, toast da camada HTTP)
- idempotency and retry: n/a - componentes de apresentação; nada é enviado pelo template
- authorization: existing - `verifySession` em cada rota do painel
  (`apps/backoffice/app/(panel)/people/page.tsx`, `[section]/page.tsx`)
- concurrency and ordering: existing - o MenuDrawer aberto continua aberto ao cruzar o breakpoint
  (C33 de `Page.spec.tsx`); a troca de modo do critério 2 é só CSS, sem estado
- data lifecycle: n/a - nada é persistido
- external-dependency failure: n/a - nenhum componente do template chama rede
- state transitions: 4 (trilho ↔ aberto: a largura decide até o primeiro clique, depois o
  clique vence), 20 e 21 (Drawer Mobile fecha pelo ←)
- observability: n/a - o repositório não tem telemetria de UI

## Impact

| Front       | What changes                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| domain      | termo existente: breakpoint `panel` era 960 (densidade Painel × App) e passa a 768 (critério 1, decidido pelo usuário). Quem usa `panel:` hoje: `Page`, `PageHeader`, `FloatingButton`, `NavItem`, `Tooltip`, `Stack` (`data`), `FormGroup`, `FilterBar` (`data`), `Dialog` (`data`), e por slot `BottomSheet`, `Modal`, `Drawer`, `MenuDrawer`. Entre 768 e 959 todos passam à densidade Painel |
| domain      | novo termo: breakpoint `desktop` (1024, `64rem`), em `@church/tokens` `breakpoint` e `--breakpoint-desktop`. Separa o trilho do SideMenu aberto, o Drawer de 620 do de 1000 e o `PageGrid` empilhado do lado a lado                                                                                                                                                                              |
| domain      | novo valor: `data-viewport="tablet"`, ao lado de `mobile` e `desktop`. Quem usa `data-viewport` hoje: stories de `RadioGroup`, `FormGroup`, `Stack` e o `Page.spec.tsx`                                                                                                                                                                                                                          |
| domain      | termo existente: `--layout-*` passa a ter o valor de Painel Mobile abaixo de 768 (critério 2). Quem usa os utilitários hoje: `ActionCard` (`p-layout-padding-small`, 16 em todos os modos) e `KeyValue` (`gap-content-gap-large`, 16 em todos os modos), sem mudança visível                                                                                                                     |
| domain      | termo existente: `PageHeader` e `PageBody` perdem o padding próprio (critérios 7 e 8). Quem os usa fora do `<main>` do `Page`: ninguém em produção (`people/page.tsx` e `PeoplePage.tsx` renderizam dentro do `AppShell`)                                                                                                                                                                        |
| domain      | caminho trocado: `PageBody` sai de `@church/ui/templates/Page` e vai para `@church/ui/organisms/PageBody`, com o novo `PageGrid` (critério 26). Quem importa hoje: `people/page.tsx`, `PeoplePage.tsx`, `Page.stories.tsx`, `Page.spec.tsx`                                                                                                                                                      |
| domain      | termo existente: `StatCard` sem `size` deixa de ser sempre `medium` dentro de `PageBody.stats` (critério 11). Quem omite hoje: `PeoplePage.tsx`                                                                                                                                                                                                                                                  |
| domain      | novo termo: `priority?: 1 \| 2` na coluna da Table (critério 28). Quem usa a Table hoje: `PeoplePage.tsx` (sem `priority`, todas as colunas continuam visíveis)                                                                                                                                                                                                                                  |
| domain      | termo existente: `FloatingButton` passa a levar `data-slot="fab"`, que o `Page` lê por `:has` (critério 18). Quem usa hoje: só stories e specs                                                                                                                                                                                                                                                   |
| domain      | termo existente: `Modal` `size` deixa de valer no Mobile (critério 23). Quem usa: só stories e specs; o `MemberFormDialog` usa o `Dialog`                                                                                                                                                                                                                                                        |
| domain      | termo existente: `Section` com `state` diferente de `default` ganha `flex-1` (critério 12). Quem usa `state`: nenhum consumidor de produção (a `PeoplePage` passa o estado à `Table`)                                                                                                                                                                                                            |
| domain      | novo token: `size.drawerTablet` (620) e `--width-drawer-tablet` (critério 19)                                                                                                                                                                                                                                                                                                                    |
| stored data | nada a migrar                                                                                                                                                                                                                                                                                                                                                                                    |

## Decided

| Decision                                                            | Shape                                                                                                                                                                                                                                                                                                                                                                          | Alternative rejected                                                                                                                                                            |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Breakpoints (decidido pelo usuário, 08/12/2026)                     | `breakpoint = { panel: 768, desktop: 1024 }` em `@church/tokens`; `--breakpoint-panel: 48rem` e `--breakpoint-desktop: 64rem` no `@theme`; variantes `panel:` e `desktop:` do Tailwind; `data-viewport` aceita `mobile`, `tablet` e `desktop`                                                                                                                                  | Manter `panel` em 960 e criar `tablet` em 768: deixa 768–959 com moldura do Painel e densidade do App, que o Figma não desenha. Desktop em 1280 ou 960: o usuário escolheu 1024 |
| Modos de `layout` por largura                                       | `:root` com Painel Desktop; `@media (width < 48rem)` e `[data-viewport='mobile']` com Painel Mobile; `[data-platform='app']` vence os dois. Painel Tablet não tem bloco próprio, porque os valores são iguais aos do Desktop                                                                                                                                                   | Uma classe de modo no `<html>` posta por JS: diverge entre servidor e cliente                                                                                                   |
| Tier e caminho do corpo                                             | `@church/ui/organisms/PageBody` exporta `PageBody` e `PageGrid`; `@church/ui/templates/Page` exporta só `Page`                                                                                                                                                                                                                                                                 | Manter em `templates/Page`: contraria o tier do Figma (`_org_painel_page_body`), e a composição não força um tier acima                                                         |
| API do `PageGrid`                                                   | `PageGridProps = { children: ReactNode; className?: string }`; duas colunas iguais a partir de 1024, empilhado abaixo                                                                                                                                                                                                                                                          | `columns?: number`: o Figma só desenha duas                                                                                                                                     |
| Tamanho do `StatCard` pelo contêiner                                | `size?: 'small' \| 'medium'` fica. Sem `size`, dentro de `PageBody.stats`, o card segue o breakpoint (`small` no Mobile); fora dele, continua `medium`. Um `size` explícito sempre vence                                                                                                                                                                                       | Mudar o padrão do `size` em todo lugar: muda cards fora da página                                                                                                               |
| Largura do Drawer no Tablet                                         | Token `size.drawerTablet: 620` → `--width-drawer-tablet` → `w-drawer-tablet`, entre `panel` e `desktop`                                                                                                                                                                                                                                                                        | `min(1000px, 100vw − 320px)` também no Tablet (514 em 834): é o texto da descrição; o nó desenhado mede 620                                                                     |
| Drawer no Mobile                                                    | ← (`arrow_back`, "Voltar") no lugar do ✕: chama `onBack` ou, sem ele, `onClose`; sem scrim, sem raio, sem sombra                                                                                                                                                                                                                                                               | Manter o ✕ no Mobile: o header Mobile do Figma não tem ✕                                                                                                                        |
| Modal no Mobile                                                     | Abaixo de 768 a apresentação é sempre `fullScreen`, qualquer que seja o `size`; nenhuma prop nova                                                                                                                                                                                                                                                                              | Deixar o consumidor escolher `size="fullScreen"`: a regra do Figma é automática ("Full screen no celular")                                                                      |
| Trilho do SideMenu só por CSS (decidido pelo usuário, 08/12/2026)   | Markup aberto e recolhido escolhidos por `panel:`/`desktop:` (trilho de 768 a 1023, aberto a partir de 1024); o clique no botão grava uma escolha explícita que vence a largura enquanto o `Page` está montado; nenhum JS lê a largura. Critério 4                                                                                                                             | Media query em JS depois da hidratação (pisca aberto no Tablet); sem trilho                                                                                                     |
| FAB detectado por CSS (decidido pelo usuário, 08/12/2026)           | A rota renderiza `<FloatingButton>` (com `data-slot="fab"`) dentro do `Page`; no Mobile, `:has([data-slot=fab])` no `Page` dá `pb-24` ao `<main>` e esconde as `actions` do `PageHeader`; abas e chips ficam. Nenhuma prop nova. Critério 18                                                                                                                                   | `fab?: FloatingButtonProps` no `Page`: no Next o `Page` mora no layout (`AppShell`), e a rota precisaria de contexto                                                            |
| Fim do Mobile sem FAB (decidido pelo usuário, 08/12/2026)           | `pb-layout-padding-large` (24 no Mobile), a mesma variável dos outros breakpoints. Critério 6                                                                                                                                                                                                                                                                                  | 32 da variável `_deprecated/layout/padding/page-bottom`                                                                                                                         |
| Table por breakpoint (decidido pelo usuário, 08/12/2026)            | `ColumnDefinition.priority?: 1 \| 2`, padrão 1; `priority: 2` escondida abaixo de 1024; sem `overflow-x-auto` abaixo de 768. A lista de pessoas em cartões no Mobile é uma task futura. Critérios 28 e 29                                                                                                                                                                      | Fazer agora também a lista de pessoas no Mobile; adiar tudo                                                                                                                     |
| Altura do stat card (decidido pelo usuário, 08/12/2026)             | Fica o `StatCard` da etapa 3, sem altura fixa; os 160 do template viram nota do designer. Critério 34                                                                                                                                                                                                                                                                          | `min-h-40` dentro de `PageBody.stats`                                                                                                                                           |
| App · Screen templates e Charts (decidido pelo usuário, 08/12/2026) | "Sem código" em `docs/figma/links.md` e nas notas; etapa 6 futura quando o `apps/app` adotar o `@church/ui` e houver gráficos. Critérios 32 e 34                                                                                                                                                                                                                               | Abrir a etapa 6 agora                                                                                                                                                           |
| Decisões do usuário (registradas pelo coordenador)                  | Figma é a fonte de verdade; quatro temas; o nó desenhado vence o texto da documentação (04/12/2026); o tier segue o Figma salvo composição; nenhum componente é apagado por não ter página; convenções de props (`small/medium/large`); raio na escala do Tailwind; `layout` pelas variáveis; anel de foco com `outline-offset-2`; reuso dos componentes das etapas anteriores | —                                                                                                                                                                               |

## Sources

- Figma Lamb, **binding for the interface**: arquivo `7I9GnO3cTPpaJPOUfFsI9t`, lido em 08/12/2026
  pela Plugin API, somente leitura (`use_figma`), página `#72` "❖ Painel · Page" (`13505:266`):
  - Documentation `14133:10561`: spec `14116:1743` (intro `14116:2603`; S01 When to use, Use,
    Don't use e Breakpoints; S02 Espaços por breakpoint `14116:2658`–`14116:2721`; S03 Properties
    `14116:2732`–`14116:2764`; S04 Do and don't; S05 History `14116:2802` e `14444:3946`);
  - Components `14133:10562`: set `template_painel_page` `13685:3211` (`◇ FAB` true,
    `◆ Breakpoint` Desktop `13631:18460`, Tablet `14444:3012`, Mobile `14114:1423`). Dentro dele:
    Content `13631:18462`/`14444:3014`/`14114:1425`, barra `14114:1586`, FAB `14444:3475`, header
    `13631:18463`/`14114:1426`, corpo `13631:18464`/`14444:3016`/`14114:1427`, Row `13631:4380`;
  - Use cases `14301:10864`: "Página de lista" `14301:10865`;
  - coleção de variáveis `layout`: modos Painel Desktop, Painel Tablet, Painel Mobile e App, com
    os valores do critério 2.
- Handoffs lidos na página `#65` Drawer (`13798:1571`), na mesma sessão: set `14118:1237`, Tablet
  `14446:4511`, Mobile `14446:4550` e caso de uso "Detalhe no mobile" `14447:12889`.
- Leituras da etapa 4, sem nova chamada: `#62` Modal (`14219:381`, regra "Full screen no
  celular"), `#67` Navigation (MenuDrawer "Abaixo de 768"), `#68` Section (`14442:2683`, Tablet e
  Mobile) e `#69` Table (prioridade 2, lista no mobile). Ver
  `/home/joao-eduardo/.cache/church-hub/figma_dump_stage4.txt`.
- Lista de páginas do arquivo, lida para achar o limite do recorte: "❖ App · Screen templates"
  `14115:205` (contorno e textos `14116:3617`, `14116:4084`) e "❖ Core · Charts" `14293:214`.
- Handoffs das etapas anteriores:
  - `.tasks/figma-audit-foundations.md` (Out of scope: breakpoints 768/834, modos Tablet e Mobile
    de `layout`, `px-5` do Page);
  - `.tasks/figma-audit-atoms.md` (FAB acima da barra inferior);
  - `.tasks/figma-audit-molecules.md` (`PageHeader`, Week navigator `14243:205`);
  - `.tasks/figma-audit-organisms.md` e `.checks/figma-audit-organisms.md` (trocas por breakpoint,
    FAB acima da NavigationBar, `PageHeader`, story "Detalhe no mobile");
  - `.tasks/lamb-notas-para-o-designer.md` (itens 60, 79 e 80).

  Cobertos:
  - breakpoints 768 e 834: 1, 3 a 5 (834 é a largura do frame Tablet; o limite do Desktop é a
    decisão de 1024);
  - modos Tablet e Mobile de `layout`: 2;
  - `px-5` do Page (J1): 3, 6 a 8;
  - `PageHeader`: 7, 14 a 16 (a fonte é `_org_painel_page_header` `13505:4430`, desenhado nas
    instâncias do template);
  - Drawer Tablet e Mobile: 19 a 22;
  - story "Detalhe no mobile": 28;
  - Section Mobile e Tablet: 24 e 25;
  - Modal em tela cheia no celular: 23;
  - MenuDrawer no lugar do SideMenu abaixo de 768: 3;
  - colunas de prioridade e fim da rolagem da Table no Mobile: 28 e 29.

  Re-adiados:
  - FAB acima da NavigationBar: etapa 6, com os templates do App (decisão do usuário);
  - TableCardList no mobile, Paginator `compact` e Filter só ícone: task futura da lista de
    pessoas no celular (decisão do usuário);
  - Week navigator: sem slot no template (Out of scope);
  - partes privadas (esqueleto do Drawer, NavItem, `MenuItem`).

- Respostas do usuário às oito perguntas do plano, em 08/12/2026, repassadas pelo coordenador
  (Decided e critérios 1, 4, 5, 6, 18, 28, 29, 32 e 34).
- Código lido em 08/12/2026:
  - `packages/ui/src/components/templates/Page`,
    `organisms/{PageHeader,SideMenu,Drawer,Modal,Section}`, `atoms/{FloatingButton,Typography}`, `molecules/StatCard`;
  - `packages/ui/src/styles.css`, `packages/ui/.storybook/decorators.tsx`;
  - `packages/tokens/src/{breakpoint,layout,size,typography}.ts`;
  - `apps/backoffice/app/(panel)/{layout,AppShell,UnderConstruction}.tsx`, `people/page.tsx`,
    `people/PeoplePage.tsx`, `people/MemberDrawer.tsx`, `[section]/page.tsx`;
  - `docs/figma/links.md` e `packages/docs/figma-components.md`.
- Dump compacto do Figma desta leitura:
  `/home/joao-eduardo/.cache/church-hub/figma_dump_stage5.txt`.

This task is the record of decision. If a linked document diverges, ask before building.

## Unresolved

| #    | Kind | Question | Until answered |
| ---- | ---- | -------- | -------------- |
| None |      |          |                |

As oito perguntas foram respondidas pelo usuário em 08/12/2026 (Decided).
