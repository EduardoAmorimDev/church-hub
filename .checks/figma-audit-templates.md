# Etapa 5 — Templates: template `Page` do `@church/ui` alinhado ao Figma Lamb

Profile: `light` (o `AGENTS.md` não declara perfil). Handoff `off`, por ordem do orquestrador: cada
lote roda num único agente, sem subagentes, e o Verifier é despachado pelo orquestrador depois do
último lote. Cada lote acrescenta a sua seção a este arquivo.

Commits: nenhum. O orquestrador faz um commit único por etapa.

Sources:

- `.tasks/figma-audit-templates.md`: critérios 1 a 34 com os valores literais; `Decided` com as
  portas do plano e as 8 respostas do usuário (08/12/2026); `Out of scope` com o destino de cada
  item; `Unresolved`: `None`.
- Figma `7I9GnO3cTPpaJPOUfFsI9t` é **binding for the interface**: página `#72` "❖ Painel · Page"
  (`13505:266`), set `template_painel_page` (`13685:3211`) e as instâncias listadas em `Sources` da
  task. Valores transcritos na task e no dump `~/.cache/church-hub/figma_dump_stage5.txt` (dados,
  lidos sem nova chamada ao Figma).

Convenção das provas: cada teste leva no nome a tag `Tnnn` do critério (três dígitos, `T001` a
`T034`), única como substring. Checks extras usam um prefixo próprio por lote (`L1A`…). Comando:
`npm test -w @church/ui -- <arquivo> -t "<tag>"`, ou `npm test -w web -- <arquivo> -t "<tag>"` no
backoffice (`apps/backoffice`, workspace `web`). Toda prova de classe tem um teste gêmeo em
`packages/ui/src/styles.spec.ts` com a mesma tag, que compila a classe contra o `styles.css` real
(padrão `declOf`); a troca por breakpoint é provada pela condição `@media` e pelos seletores
`[data-viewport]` da regra compilada (o jsdom não faz layout). A varredura `TSWEEP` compila toda
classe literal dos arquivos da etapa (`STAGE_5_SOURCES`).

## Lote 1 (critérios 1–2)

Breakpoints e tokens de `layout`. Estimativa de leitura: ~25k tokens (`@church/tokens`,
`styles.css`, `styles.spec.ts`, `resolveViewport`), numa única passada com os lotes 2 e 3.

- **Base da feature:** `677150c`.
- **Diff a verificar:** `git diff HEAD` mais os não rastreados (`git status --short`).
- **Rastreados mas fora deste lote:** nenhum; a árvore estava limpa em `677150c`, exceto o próprio
  `.tasks/figma-audit-templates.md`.

### Out of scope (lote 1)

- O uso de `desktop:`/`desktop-up:` nos organisms (Drawer 620, Table `priority`, Section Tablet):
  lote 4 (critérios 19 a 25, 28 e 29).
- Os componentes que já usam o par `panel:not-in-data-[viewport=mobile]:` +
  `in-data-[viewport=desktop]:` (NavItem, Tooltip, Stack, FormGroup, FilterBar, Dialog,
  BottomSheet, Modal, Drawer, MenuDrawer): só mudam de 960 para 768 (critério 1). Eles não leem
  `data-viewport="tablet"`; ver `Landing`.

### Landing (lote 1)

Toca `packages/tokens/src/{breakpoint,layout}.ts`, `packages/ui/src/styles.css`,
`styles.spec.ts` e `components/utils/resolveViewport.spec.ts`. Reusa as variáveis
`--layout-panel-{desktop,tablet,mobile}-*` e `--layout-app-*` que `@church/tokens` já gera.

| One-way door                                | Literal shape                                                                                                                                                                                                                                                                                                                                   | Alternative rejected                                                                                                                                                                                                             |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Portas do plano (task, `Decided`)           | `breakpoint = { panel: 768, desktop: 1024 }`; `--breakpoint-panel: 48rem`, `--breakpoint-desktop: 64rem`; modos de `layout` por `@media (width < 48rem)` e `[data-viewport]`, App vence                                                                                                                                                         | -                                                                                                                                                                                                                                |
| Variantes nomeadas da moldura (descoberta)  | `@custom-variant tablet-up` = `@media (width >= 48rem)` fora de `[data-viewport='mobile']`, ou dentro de `[data-viewport='tablet' \| 'desktop']`; `desktop-up` = `@media (width >= 64rem)` fora de `mobile`/`tablet`, ou dentro de `desktop`; `page-fab` = Mobile (mesma regra invertida) dentro de `[data-slot='page']:has([data-slot='fab'])` | O par `panel:not-in-data-[viewport=mobile]:` + `in-data-[viewport=desktop]:` dos componentes de hoje: não força `tablet`, e a regra do orquestrador proíbe breakpoint ou `:has` em `[...]` inline; `has-[[data-slot=fab]]:` idem |
| App vence `[data-viewport]` (descoberta)    | o bloco App vale para `[data-platform='app']`, `[data-platform='app'][data-viewport]` e `[data-platform='app'] [data-viewport]`                                                                                                                                                                                                                 | Só `[data-platform='app']`: um `[data-viewport='mobile']` descendente redeclara as variáveis e venceria a herança do App                                                                                                         |
| Componentes antigos e `tablet` (descoberta) | os usuários do par antigo ficam como estão; `data-viewport="tablet"` só é lido pelas variantes novas e pelos tokens de `layout`                                                                                                                                                                                                                 | Migrar os 10 componentes para `tablet-up:` agora: muda specs de quatro etapas sem pedido do plano (o `Impact` só pede o valor 768)                                                                                               |

- Nada mais neste lote é difícil de reverter.

### Checks (lote 1)

#### S1 - Breakpoints e `layout` · 5 arquivos · ~25k

**T001** - `breakpoint` = `{ panel: 768, desktop: 1024 }`; `--breakpoint-panel: 48rem` e
`--breakpoint-desktop: 64rem` no `styles.css`; `panel:` compila em `@media (width >= 48rem)` e
`desktop:` em `@media (width >= 64rem)`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T001"`

**T002** - Painel: `--layout-padding-large/default` e `--layout-gap-large/default` = 32/24/32/24
na raiz e 24/16/24/16 em `@media (width < 48rem)` e sob `[data-viewport='mobile']`;
`[data-viewport='tablet' | 'desktop']` voltam a 32/24/32/24; `padding-small`, `gap-small`,
`content-gap-*` e `text-gap-*` = 16/16/16·12·8/8·4·0 sem bloco próprio; App = 24/16/24/24 em
`[data-platform='app']`, também sobre um `[data-viewport]`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T002"`

**L1A** - `tablet-up:`, `desktop-up:` e `page-fab:` compilam com as condições de `Landing`
(media, `:not(:where([data-viewport=…] *))`, `:where([data-viewport=…] *)`, `:has([data-slot='fab'])`)
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "L1A"`

**L1B** - `APP_MEDIA_QUERY` = `(max-width: 767px)`, um pixel abaixo do novo `panel`
Proof: `npm test -w @church/ui -- src/components/utils/resolveViewport.spec.ts -t "L1B"`

### Swept (lote 1)

- validation, failure modes, idempotency and retry, authorization, data lifecycle,
  external-dependency failure, observability: n/a - tokens e CSS, sem dado nem chamada
- concurrency and ordering: T002 (o bloco App vem depois e vence os de viewport)
- state transitions: n/a - a troca de modo é só CSS, sem estado

## Lote 2 (critérios 3–13, 17, 18, 26, 27)

Moldura, área de conteúdo, FAB e `PageBody` como organism. Estimativa de leitura: ~120k tokens
(`Page` ~30k, `SideMenu`/`NavItem`/`ProfileButton` ~45k, `StatCard`/`Section`/`FloatingButton`
~20k, backoffice ~15k, `styles.spec.ts` ~10k), abaixo do orçamento de 150k, numa única passada.

### Out of scope (lote 2)

- Critérios 19 a 25, 28 e 29 (organisms por breakpoint, Table): lote 4. Stories novas (`Desktop`,
  `Tablet`, `Mobile`, `ListPage`, `PageGrid`), `figma-links.spec.ts`, docs e notas: lote 5
  (critérios 30 a 34). O `PageBody` ganha só a story mínima que a convenção de pasta exige.
- Composição mobile da lista de pessoas (FAB "Adicionar membro" etc.): task futura (Out of scope da
  task).

### Landing (lote 2)

Toca `templates/Page`, o novo `organisms/PageBody` (com `PageGrid`), `organisms/{SideMenu,
PageHeader,Section}`, `molecules/{StatCard,Navigation}`, `atoms/{NavItem,FloatingButton}`, o
`figma-links.spec.ts` (teste do caminho antigo) e o backoffice (`people/page.tsx`,
`PeoplePage.tsx`). Reusa `SideMenu`, `MenuDrawer`, `Logo`, `IconButton`, `FloatingButton`,
`StatCard`, `Section` e as variantes do lote 1.

| One-way door                                     | Literal shape                                                                                                                                                                                                                                                                                         | Alternative rejected                                                                                                                                                                          |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Portas do plano (task, `Decided`)                | `@church/ui/organisms/PageBody` com `PageBody` e `PageGrid` (`{ children; className? }`); `StatCard` sem `size` segue o breakpoint só dentro de `PageBody.stats`; trilho só por CSS com a escolha do clique vencendo; FAB por `:has`, sem prop; fim 24 no Mobile sem FAB                              | -                                                                                                                                                                                             |
| Trilho numa marcação só (descoberta)             | `collapsed` de `SideMenu`, `Navigation` e `NavItem` aceita `'auto'`: uma marcação com o trilho na base e o aberto em `desktop-up:` (largura, logo símbolo/horizontal, rótulos `hidden desktop-up:block` com o nome no `aria-label`, "Expandir menu" e "Recolher menu" cada um visível na sua largura) | Dois `SideMenu` (recolhido e aberto) trocados por CSS: duplica `aside`, `nav` e links no DOM, e os specs do backoffice (`AppShell` C21 a C25) quebram com dois `complementary`, contra o T027 |
| Quem liga o `'auto'` (descoberta)                | o `Page` passa `collapsed={escolha ?? 'auto'}` só quando `nav` não traz `collapsed` nem `defaultCollapsed`; o clique grava a escolha (`useState` do `Page`) e repassa `onCollapsedChange`                                                                                                             | `'auto'` sempre: ignoraria um `defaultCollapsed` explícito do consumidor (C25 de hoje)                                                                                                        |
| `data-collapsed` no `'auto'` (descoberta)        | `data-collapsed="false"` até um clique (a escolha explícita), mais `data-rail="auto"` enquanto a largura decide                                                                                                                                                                                       | `data-collapsed="auto"`: o `AppShell.spec` C24 verifica `"false"` na abertura                                                                                                                 |
| Sub-itens no trilho `'auto'` (descoberta)        | o clique do pai alterna a lista em linha (visível a partir de 1024) e o pop-up (visível de 768 a 1023), com ids próprios; `aria-expanded`/`aria-controls` seguem a lista em linha                                                                                                                     | Um estado só para os dois: o pai do sub-item ativo abre expandido e abriria o pop-up na carga do Tablet                                                                                       |
| Tamanho do `StatCard` no `PageBody` (descoberta) | contexto `StatCardAutoSizeContext` (`StatCard.context.ts`), `true` dentro de `PageBody.stats`; sem `size`, o card usa `p-4 tablet-up:p-6`, valor `n2` com `tablet-up:text-number-large` (= `n1`); `PageBody.tsx` é `'use client'`                                                                     | Uma variante CSS de ancestral para o card: mais uma variante nomeada e a tabela de tamanhos duplicada em seletores                                                                            |
| `size-14` do FAB (descoberta)                    | o FAB só ícone passa de `w-14` a `size-14`; o estendido mantém `h-14` com largura do conteúdo                                                                                                                                                                                                         | Manter `h-14 w-14`: o critério 17 nomeia `size-14`                                                                                                                                            |

- Nada mais neste lote é difícil de reverter.

### Checks (lote 2)

#### S2 - Moldura por breakpoint · 9 arquivos · ~70k

**T003** - Mobile: a barra superior tem `flex h-16 shrink-0 items-center justify-between
border-b border-default bg-surface px-layout-padding-default` e `tablet-up:hidden` (sem `px-5`);
filhos = `Logo` `full` `h-8` e IconButton ghost neutral `medium` (`size-12`) com `menu`,
`aria-label="Abrir menu"` e `aria-expanded`; o clique abre o MenuDrawer
Proof: `npm test -w @church/ui -- src/components/templates/Page/Page.spec.tsx -t "T003"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T003"`

**T004** - Tablet: sem escolha, o `SideMenu` do `Page` é `'auto'`: `w-sidebar-collapsed
desktop-up:w-sidebar`, logo símbolo `desktop-up:hidden` e horizontal `hidden desktop-up:block`,
"Expandir menu" `desktop-up:hidden` e "Recolher menu" `hidden desktop-up:inline-flex`, rótulos dos
itens `hidden desktop-up:block` com `aria-label`; um clique fixa `collapsed` e some o `'auto'`; nenhum
`matchMedia` de largura é lido
Proof: `npm test -w @church/ui -- src/components/templates/Page/Page.spec.tsx -t "T004"`
Proof: `npm test -w @church/ui -- src/components/organisms/SideMenu/SideMenu.spec.tsx -t "T004"`
Proof: `npm test -w @church/ui -- src/components/atoms/NavItem/NavItem.spec.tsx -t "T004"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T004"`

**T005** - Desktop: a raiz é `flex-col tablet-up:flex-row`, o `SideMenu` `hidden tablet-up:flex`,
aberto (`w-sidebar`) a partir de 1024; a marcação do servidor é a mesma com `matchMedia` estreito
ou largo, e a hidratação não reclama
Proof: `npm test -w @church/ui -- src/components/templates/Page/Page.spec.tsx -t "T005"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T005"`

#### S3 - Área de conteúdo e FAB · 8 arquivos · ~30k

**T006** - `<main>` = `mx-auto flex w-full max-w-content-max flex-col gap-layout-gap-large
pt-layout-padding-large px-layout-padding-default pb-layout-padding-large` (32/24/32/24 e gap 32
no Painel, 24/16/24/16 e gap 24 no Mobile); a raiz mantém `bg-page`
Proof: `npm test -w @church/ui -- src/components/templates/Page/Page.spec.tsx -t "T006"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T006"`

**T007** - `PageHeader` sem `px-5`, `pt-4`, `pb-3` nem `px-8` (um `not.toHaveClass` cada)
Proof: `npm test -w @church/ui -- src/components/organisms/PageHeader/PageHeader.spec.tsx -t "T007"`

**T008** - `PageBody` sem `px-5`, `pt-4`, `pb-8`, `px-8` nem `gap-4`; `flex flex-col
gap-layout-gap-large`
Proof: `npm test -w @church/ui -- src/components/organisms/PageBody/PageBody.spec.tsx -t "T008"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T008"`

**T009** - os `children` do `PageBody` ficam num contêiner `flex flex-col gap-layout-gap-default`
(24 no Painel, 16 no Mobile)
Proof: `npm test -w @church/ui -- src/components/organisms/PageBody/PageBody.spec.tsx -t "T009"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T009"`

**T010** - totalizadores: `grid grid-cols-2 gap-3` (Mobile) e `tablet-up:grid-flow-col
tablet-up:auto-cols-fr tablet-up:grid-cols-none tablet-up:gap-4`; sem `grid-cols-fill-55` nem
`gap-4` na base
Proof: `npm test -w @church/ui -- src/components/organisms/PageBody/PageBody.spec.tsx -t "T010"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T010"`

**T011** - `StatCard` sem `size` em `PageBody.stats`: `p-4 tablet-up:p-6`, valor
`text-number-medium` com `tablet-up:text-number-large`; com `size` explícito vale o `size`; fora
do `PageBody`, `p-6` (`medium`)
Proof: `npm test -w @church/ui -- src/components/molecules/StatCard/StatCard.spec.tsx -t "T011"`
Proof: `npm test -w @church/ui -- src/components/organisms/PageBody/PageBody.spec.tsx -t "T011"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T011"`

**T012** - `<main>` `flex-1`; `PageBody` e o contêiner de sections `flex-1`; `Section` com
`state` `empty`, `loading` ou `error` ganha `flex-1`, e `default` não
Proof: `npm test -w @church/ui -- src/components/templates/Page/Page.spec.tsx -t "T012"`
Proof: `npm test -w @church/ui -- src/components/organisms/PageBody/PageBody.spec.tsx -t "T012"`
Proof: `npm test -w @church/ui -- src/components/organisms/Section/Section.spec.tsx -t "T012"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T012"`

**T013** - `PageGrid` = `flex flex-col gap-4 desktop-up:grid desktop-up:grid-cols-2`, aceita
`className`
Proof: `npm test -w @church/ui -- src/components/organisms/PageBody/PageBody.spec.tsx -t "T013"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T013"`

**T017** - `FloatingButton` `fixed right-4 bottom-6 rounded-full bg-action-primary
shadow-elevation-high-bottom`, só ícone `size-14`, e `tablet-up:hidden` (sem `panel:hidden`)
Proof: `npm test -w @church/ui -- src/components/atoms/FloatingButton/FloatingButton.spec.tsx -t "T017"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T017"`

**T018** - o `FloatingButton` leva `data-slot="fab"`; a raiz do `Page` leva `data-slot="page"`; o
`<main>` tem `page-fab:pb-24` (96 só no Mobile com FAB) e as `actions` do `PageHeader`
`page-fab:hidden`, sem tocar `tabs` e chips
Proof: `npm test -w @church/ui -- src/components/templates/Page/Page.spec.tsx -t "T018"`
Proof: `npm test -w @church/ui -- src/components/atoms/FloatingButton/FloatingButton.spec.tsx -t "T018"`
Proof: `npm test -w @church/ui -- src/components/organisms/PageHeader/PageHeader.spec.tsx -t "T018"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T018"`

#### S4 - Tier do corpo e backoffice · 6 arquivos · ~20k

**T026** - `@church/ui/organisms/PageBody` exporta `PageBody` e `PageGrid`;
`@church/ui/templates/Page` exporta `Page` e não `PageBody`
Proof: `npm test -w @church/ui -- src/components/organisms/PageBody/PageBody.spec.tsx -t "T026"`

**T027** - `people/page.tsx` e `PeoplePage.tsx` importam `PageBody` de
`@church/ui/organisms/PageBody`; a rota mostra "Gestão de pessoas" com as abas; a lista mostra
"Total de membros", "Ativos", "Inativos" e a Section "Membros"; os specs do backoffice passam
Proof: `npm test -w web -- people/page.spec -t "T027"`
Proof: `npx turbo run typecheck lint test --force`

**TSWEEP** - toda classe literal dos arquivos tocados na etapa gera CSS
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "TSWEEP"`

### Swept (lote 2)

- validation: n/a - o template não recebe entrada
- failure modes: existing - `Section.state="error"` (etapa 4), esticado por T012
- idempotency and retry, data lifecycle, external-dependency failure: n/a - nada é enviado nem
  persistido
- authorization: existing - `verifySession` nas rotas do painel
- concurrency and ordering: existing - o MenuDrawer aberto continua aberto ao cruzar o breakpoint
  (C33 do `Page.spec`); T004 (a escolha do clique vence a largura)
- state transitions: T004 (`'auto'` → escolha explícita)
- observability: n/a - sem telemetria de UI

## Lote 3 (critérios 14–16)

`PageHeader`. Estimativa de leitura: ~10k tokens.

### Out of scope (lote 3)

- `PageHeader` `type="home"` (task, Out of scope); stories e docs do `PageHeader`: lote 5.

### Landing (lote 3)

Toca `organisms/PageHeader/PageHeader.{tsx,spec.tsx}`. Reusa `TYPOGRAPHY_VARIANTS.h1` e `.p2l`.
A decisão do usuário de 08/12/2026 (abaixo) toca também `atoms/NavItem/NavItem.{tsx,spec.tsx}` e
`components/utils/resolveViewport.{ts,spec.ts}`.

| One-way door                                                                  | Literal shape                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Alternative rejected                                                                                                                                                                                                                                                      |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `aria-expanded` do pai no trilho `'auto'` (decidido pelo usuário, 08/12/2026) | `isDesktopUp(element)` em `@church/ui/utils` (ao lado de `resolveViewport`): ancestral `[data-viewport='desktop']` → `true`; ancestral `mobile`/`tablet` → `false`; sem `window.matchMedia` (SSR, jsdom) → `true`; senão `matchMedia(DESKTOP_MEDIA_QUERY)`, com `DESKTOP_MEDIA_QUERY = (min-width: ${breakpoint.desktop}px)` (= `desktop-up:`). Só o clique do pai a chama: no trilho alterna só o pop-up e passa `aria-expanded`/`aria-controls` ao pop-up (`<id>-popup`); na largura aberta alterna só a lista em linha. Até o primeiro clique, `aria-expanded`/`aria-controls` seguem a lista em linha (render só por CSS) | (a) aceitar o desvio; (b) lista em linha fechada no `'auto'` (quebra o C25 do `AppShell.spec`); ler a largura no render ou num efeito (pisca na hidratação). O clique alternar as duas listas, como antes: a lista escondida pela largura mudaria de estado sem ser vista |

- Consequência aceita pela decisão (render só por CSS): no Tablet, antes de qualquer clique, o pai
  do sub-item ativo ainda anuncia `aria-expanded="true"` (a lista em linha, escondida pelo CSS);
  o primeiro clique abre o pop-up e anuncia `"true"`, e o segundo, `"false"`.
- O "nenhum `matchMedia` de largura é lido" do T004 passa a valer para o render e os efeitos (a
  prova do T004 no `Page.spec` renderiza sem clicar e continua verde); o clique do pai é a única
  leitura, por decisão do usuário.

### Checks (lote 3)

#### S5 - Header · 2 arquivos · ~10k

**T014** - título `<h1>` do `primary` com `font-sans font-semibold text-size-400` (30/36) e
`text-primary`; sem `text-size-300`
Proof: `npm test -w @church/ui -- src/components/organisms/PageHeader/PageHeader.spec.tsx -t "T014"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T014"`

**T015** - descrição `font-sans font-normal text-size-50 leading-5` em `text-secondary`; sem
`text-primary`
Proof: `npm test -w @church/ui -- src/components/organisms/PageHeader/PageHeader.spec.tsx -t "T015"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T015"`

**T016** - linha `items-center` (sem `items-end`) com `gap-4`; títulos `gap-1`; ações `flex
items-center gap-2`; raiz `gap-6`; chips `gap-2`
Proof: `npm test -w @church/ui -- src/components/organisms/PageHeader/PageHeader.spec.tsx -t "T016"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T016"`

**L3B** - trilho `'auto'`: o clique do pai lê a largura com `isDesktopUp` (`DESKTOP_MEDIA_QUERY`
= `(min-width: 1024px)`, do token `breakpoint.desktop`; `data-viewport` vence; sem `matchMedia` =
aberto); na largura do trilho o primeiro clique abre o pop-up com `aria-expanded="true"` e
`aria-controls` no `-popup`, e o segundo anuncia `"false"`; na largura aberta o clique fecha a
lista em linha com `"false"`; um ancestral `data-viewport="tablet"` é trilho em qualquer largura
Proof: `npm test -w @church/ui -- src/components/atoms/NavItem/NavItem.spec.tsx -t "L3B"`
Proof: `npm test -w @church/ui -- src/components/utils/resolveViewport.spec.ts -t "L3B"`
Proof: `npm test -w web -- AppShell -t "C25"`

### Swept (lote 3)

- todos n/a - classes de apresentação, sem dado, estado nem chamada

### Fim do lote 3

- **Fronteira:** lotes 1 (T001, T002, L1A, L1B), 2 (T003 a T013, T017, T018, T026, T027, TSWEEP)
  e 3 (T014 a T016) fechados, sem commit; o estado é `git diff HEAD` mais os não rastreados sobre
  `677150c`.
- **Gate:** `npx turbo run typecheck lint test --force` verde, 11/11 tarefas; `@church/ui` 92
  suítes e 3936 testes; `web` 26 suítes e 265 testes. `eslint . --max-warnings 0` do `@church/ui`
  limpo; `prettier --check` limpo nos arquivos tocados. Cada filtro `-t` rodado sozinho, nenhum
  casa zero testes (styles.spec: T001 1, T002 16, L1A 1, T003 12, T004 27, T005 7, T006 8, T008
  1, T009 1, T010 8, T011 6, T012 1, T013 5, T014 4, T015 4, T016 5, T017 10, T018 5, TSWEEP 9).
  Nenhuma falha injetada (perfil `light`).
- **Construído:** `breakpoint = { panel: 768, desktop: 1024 }`; modos de `layout` por largura e
  `[data-viewport]` no `styles.css`; variantes `tablet-up`, `desktop-up` e `page-fab`; moldura
  do `Page` nelas (barra `px-layout-padding-default`, `<main>` com o padding e o gap de `layout`,
  `flex-1`, `page-fab:pb-24`, `data-slot="page"`); trilho `'auto'` em `SideMenu`/`NavItem`/
  `ProfileButton` ligado pelo `Page`; `organisms/PageBody` com `PageBody` e `PageGrid` (story
  mínima com o link `13630:21130`); `StatCard` com tamanho automático por contexto; `Section`
  `flex-1` fora do `default`; `FloatingButton` `data-slot="fab"`, `size-14`, `tablet-up:hidden`;
  `PageHeader` sem padding, título `h1`, descrição `p2l` `text-secondary`, linha `items-center`,
  ações `page-fab:hidden`; backoffice no caminho novo. Textos de stories e comentários que diziam
  960 passam a 768.
- **Tokens e variantes:** `@church/tokens` ganha `breakpoint.desktop` (1024) e muda `panel` para 768. No `styles.css`: `--breakpoint-panel: 48rem`, `--breakpoint-desktop: 64rem`, os blocos
  `@media (width < 48rem) :root`, `[data-viewport='mobile' | 'tablet' | 'desktop']` e o bloco App
  estendido; `@custom-variant tablet-up`, `desktop-up` e `page-fab`.
- **Mudanças de API (quebram):** `@church/ui/templates/Page` não exporta mais `PageBody` nem
  `PageBodyProps` (agora em `@church/ui/organisms/PageBody`); `collapsed` de `SideMenu`,
  `Navigation` e `NavItem` aceita `'auto'`; o `Page` sem `collapsed`/`defaultCollapsed` em `nav`
  mostra o trilho de 768 a 1023; `PageHeader` e `PageBody` sem padding próprio; todo `panel:` troca
  em 768; `APP_MEDIA_QUERY` = `(max-width: 767px)`.
- **Testes antigos reescritos** (o valor velho contradiz um critério; nenhum apagado):
  `styles.spec` C48 (`960` → `768`), cinco `'(width >= 60rem)'` → `48rem` (helper
  `expectAutoDensity`, C52 e três provas de densidade), F22 (o bloco App também cobre
  `[data-viewport]` sob o App), `collectScopes` passa a ignorar regras dentro de `@media`;
  `resolveViewport.spec` C1 → L1B (`959px` → `767px`); `figma-links.spec` "lamb batch 5 exports
  (C35)" lê `PageBody` do caminho do organism; `FloatingButton.spec` A73 e A74 (`h-14`/`w-14` →
  `size-14`), A75 (`panel:hidden` → `tablet-up:hidden`); `PageHeader.spec` C21 (sem padding), C22
  (`items-end` → `items-center`), C23 (`text-size-300` → `400`, descrição `text-secondary`);
  `Page.spec` C2 (`PageBody` ausente), C25, C28 e C32 (`panel:` → `tablet-up:`, `px-5` →
  `px-layout-padding-default`), C29 renomeado para T005, C34 reescrito (as classes do corpo
  saíram para `PageBody.spec`).
- **Decidido no meio do build:** as linhas de `Landing` dos lotes 1 e 2. Antes do código, o texto
  do T004 trocou `sr-only desktop-up:not-sr-only` por `hidden desktop-up:block` com `aria-label`
  (o `not-sr-only` repõe `white-space: normal` e quebra o `truncate` do rótulo), e o comando do
  T027 passou a `people/page.spec` (o Jest lê o caminho como regex, e `(panel)` vira grupo).
  O hook de comentários recusou um `/** */` na prop `collapsed` de `NavItem.types.ts`; a prop
  ficou sem comentário.
- **Abandonado:** dois `SideMenu` trocados por CSS (ver `Landing`); `sr-only` nos rótulos do
  trilho.
- **Notas para os lotes 4 e 5:**
  - Use `tablet-up:`/`desktop-up:` para as trocas por breakpoint: só elas respeitam
    `data-viewport`. O `desktop:` cru existe (de `--breakpoint-desktop`), mas não lê
    `data-viewport`; o critério 28 cita `hidden desktop:table-cell`, e as stories da Table nas três
    larguras só funcionam com `desktop-up:` ou com o viewport do Storybook.
  - Os componentes com o par antigo (`panel:not-in-data-[viewport=mobile]:` +
    `in-data-[viewport=desktop]:`) não leem `data-viewport="tablet"`: numa story `Tablet` com
    canvas abaixo de 768 eles mostram a densidade App. Defina o viewport do Storybook nas stories
    `Tablet`, ou migre esses componentes.
  - `STAGE_5_SOURCES` e as tabelas `TEMPLATES_LOT_N_CLASSES` do `styles.spec.ts` são o modelo;
    os helpers `expectTabletUp`, `expectDesktopUp` e `expectPageFab` provam as condições.
  - Ficam para o lote 5: as stories do critério 30 (o `PageBody` tem só `Default`), a entrada
    `13630:21130` no `figma-links.spec.ts`, `docs/figma/links.md`,
    `packages/docs/figma-components.md` e as notas do designer. `size.drawerTablet` (620) é do
    lote 4.
- **Pergunta aberta (Unresolved), fechada pelo usuário em 08/12/2026 com a opção (c)** (ver
  `Landing` do lote 3 e o check L3B): no trilho `'auto'`, o `aria-expanded` do pai segue a lista em
  linha. No Tablet, o pai do sub-item ativo abre com `aria-expanded="true"` e o pop-up fechado, e
  o primeiro clique abre o pop-up com `"false"`. Opções: (a) aceitar, porque o desvio vale só para
  esse pai no Tablet, até o segundo clique; (b) começar a lista em linha fechada no `'auto'`, o que
  tira a trilha aberta do Desktop na carga e quebra o C25 do `AppShell.spec`; (c) ler a largura no
  clique, contra a decisão "nenhum JS lê a largura". Recomendação: (a).

## Lote 4 (critérios 19–25, 28, 29)

Organisms por breakpoint: Drawer, Modal, Section e Table. Estimativa de leitura: ~60k tokens
(Drawer ~15k, Modal ~10k, Section ~10k, Table e partes ~20k, `styles.spec.ts` ~5k), numa única
passada com a decisão do lote 3 (parte A) e o lote 5.

### Out of scope (lote 4)

- Lista de pessoas no Mobile (`TableCardList`, `Paginator` `compact`, `Filter` só ícone, FAB
  "Adicionar membro"): task futura (Out of scope da task). A `PeoplePage` não ganha `priority`.
- Wrappers de entidade do Drawer no Mobile ("⋮ guarda Editar"): composição do backoffice.
- Stories (`MobileDetail`, `Mobile` de Section e Modal, Table `Priorities`): lote 5 (critério 30).

### Landing (lote 4)

Toca `organisms/{Drawer,Modal,Section,Table}` (`Table.styles.ts`, `Table.types.ts` e
`components/{TableCell,TableHead,TableColumn,TableSkeletonBody}.tsx`), `packages/tokens/src/size.ts`,
`styles.css` e `styles.spec.ts`; reescreve asserções do `FilterBar.spec` (que monta o Drawer).
Reusa `tablet-up:`/`desktop-up:` do lote 1, `IconButton`, `--size-*` gerado por `@church/tokens`.

| One-way door                                                                               | Literal shape                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Alternative rejected                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Portas do plano (task, `Decided`)                                                          | `size.drawerTablet: 620` → `--width-drawer-tablet` → `w-drawer-tablet`; Drawer Mobile com ← no lugar do ✕ (`onBack ?? onClose`), sem scrim, raio nem sombra; Modal `fullScreen` abaixo de 768 em todo `size`, sem prop nova; `ColumnDefinition.priority?: 1 \| 2`, `priority: 2` escondida abaixo de 1024; sem `overflow-x-auto` abaixo de 768                                                                                                                                                                          | -                                                                                                                                                                                                                                                                                                                         |
| Variante `mobile-only` (descoberta)                                                        | `@custom-variant mobile-only` = `@media (width < 48rem)` fora de `[data-viewport='tablet' \| 'desktop']`, ou dentro de `[data-viewport='mobile']` (o complemento de `tablet-up`). Os organisms da etapa 4 mantêm as classes de Painel na base e só sobrescrevem o Mobile                                                                                                                                                                                                                                                | Base Mobile com `tablet-up:` repondo o Painel: os controles do header do Drawer e o Modal vêm de props (`size`, `variant`) do `IconButton`/`Button`, e repor o Painel exigiria sobrescrever tamanho, ícone e variante a partir de 768, reescrevendo as specs da etapa 4. `max-panel:` do Tailwind: não lê `data-viewport` |
| Largura do Drawer modal (descoberta)                                                       | modal: `fixed top-3 right-3 bottom-3 w-drawer-tablet desktop-up:w-drawer desktop-up:max-w-drawer-modal`; o `w-drawer` sai da base do painel e fica no `inline` (`w-drawer max-h-full max-w-full`)                                                                                                                                                                                                                                                                                                                       | Manter `max-w-drawer-modal` na base: em 834 corta os 620 para 514, o texto que o nó desmente (nota `#60`)                                                                                                                                                                                                                 |
| Header do Drawer no Mobile (descoberta)                                                    | um só conjunto de controles com sobrescritas `mobile-only:` (`MOBILE_CONTROL`: `size-12 rounded-xl p-3 bg-transparent`, hover e anel do transparent neutral; ícone `mobile-only:text-icon-24!`); "Voltar" existe quando há `onBack` ou `onClose`: com `onBack`, em toda largura; só com `onClose`, `hidden mobile-only:inline-flex`; ✕ e divisor `mobile-only:hidden`; stepper `mobile-only:gap-0`; header `mobile-only:h-14 mobile-only:px-1 mobile-only:gap-1` (`mobile-only:min-h-14` com descrição, `py-3` mantido) | Dois headers trocados por CSS: duplica o `h2` (id do `aria-labelledby`) e os botões no DOM                                                                                                                                                                                                                                |
| Alcance do Mobile no Drawer (descoberta)                                                   | T020 (página cheia, sem scrim) só no `mode="modal"`; T021 e T022 (header e corpo) nos dois modos                                                                                                                                                                                                                                                                                                                                                                                                                        | Header Mobile só no modal: o `inline` no celular ficaria com o ✕ de 40 que o Figma não desenha                                                                                                                                                                                                                            |
| Ordem do header Mobile (descoberta, Figma além do critério; substituída pela R206, lote 6) | fica a ordem de hoje (‹ › antes do título, posição "3 de 120" à mostra); o nó Mobile põe ‹ › depois do título e não mostra a posição, e o critério 21 não pede isso                                                                                                                                                                                                                                                                                                                                                     | `order-*` por CSS: a ordem visual divergiria da ordem de foco                                                                                                                                                                                                                                                             |
| Modal no Mobile (descoberta; rodapé substituído pela R205, lote 6)                         | sobrescritas `mobile-only:` no composto `medium/large/xLarge`: raiz `p-0`; painel `h-full max-w-none rounded-none shadow-none`; header `gap-2 px-4 py-2`; título `text-size-100 font-medium` (f1); abas `px-4`; corpo `p-4`; rodapé `flex-col px-4 pt-3 pb-6 *:w-full` e o espaçador `hidden`. Os botões continuam `small`, e a ordem do rodapé segue o DOM (terciário, secundário, primário)                                                                                                                           | `flex-col-reverse` para o primário no topo como no `fullScreen`: ordem visual ≠ ordem de foco; botões `medium` por sobrescrita: altura, padding, ícone e tipografia do `Button` por largura                                                                                                                               |
| Busca da Section no Tablet (descoberta; Mobile substituído pela R209, lote 6)              | `tablet-up:flex-1 tablet-up:max-w-none` e `desktop-up:basis-80 desktop-up:max-w-90`; o Mobile mantém a busca de hoje (o Figma não a mede no Mobile)                                                                                                                                                                                                                                                                                                                                                                     | Busca cheia também no Mobile: o critério não pede                                                                                                                                                                                                                                                                         |
| `priority` na Table (descoberta)                                                           | `priorityCell` (`Table.styles.ts`): `hidden desktop-up:table-cell` no `th`, no `td` e no `td` do esqueleto (layout `row`); `hidden desktop-up:flex` na coluna inteira (layout `column`); `colSpan` dos estados conta todas as colunas                                                                                                                                                                                                                                                                                   | `hidden desktop:table-cell` do texto do critério: o `desktop:` cru não lê `data-viewport` (nota do lote 3)                                                                                                                                                                                                                |
| Lateral de 16 com `priority: 2` nas pontas (descoberta)                                    | `edgeOf` (`Table.styles.ts`): a última (ou primeira) coluna visível abaixo de 1024, quando não é a última (ou primeira) declarada, ganha `pr-4 desktop-up:pr-2` (`pl-4 desktop-up:pl-2`)                                                                                                                                                                                                                                                                                                                                | Ignorar: a última coluna visível no Tablet ficaria com 8 na lateral externa, contra "16 na lateral externa" da Table                                                                                                                                                                                                      |
| Mobile sem rolagem (descoberta)                                                            | raiz `overflow-hidden tablet-up:overflow-x-auto`: abaixo de 768 o excesso é cortado e o raio de 16 continua recortando o cabeçalho                                                                                                                                                                                                                                                                                                                                                                                      | `overflow-visible`: a tabela larga vaza do cartão e rola a página na horizontal                                                                                                                                                                                                                                           |
| Tags extras do lote 4 (descoberta)                                                         | prefixo `W4` (`W4A`…)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `L4A`: já existe no `Modal.spec` (etapa 4), e o `-t` casaria as duas                                                                                                                                                                                                                                                      |

- Nada mais neste lote é difícil de reverter.

### Checks (lote 4)

#### S6 - Drawer por breakpoint · 3 arquivos · ~20k

**T019** - Tablet: o Drawer modal tem `w-drawer-tablet` (620), `top-3 right-3 bottom-3`
(12), `rounded-xl`, `shadow-elevation-high-left` e o scrim; sem `w-drawer` nem
`max-w-drawer-modal` na base; `desktop-up:w-drawer desktop-up:max-w-drawer-modal` (1000, `100vw −
320`) a partir de 1024; o `inline` mantém `w-drawer`; `size.drawerTablet` = 620
Proof: `npm test -w @church/ui -- src/components/organisms/Drawer/Drawer.spec.tsx -t "T019"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T019"`

**T020** - Mobile: o Drawer modal tem `mobile-only:inset-0 mobile-only:w-auto
mobile-only:rounded-none mobile-only:shadow-none`, o scrim `mobile-only:hidden`, o header
`mobile-only:h-14 mobile-only:px-1 mobile-only:gap-1` com `border-b border-default`
(`mobile-only:min-h-14` com descrição); o `inline` não ganha a página cheia
Proof: `npm test -w @church/ui -- src/components/organisms/Drawer/Drawer.spec.tsx -t "T020"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T020"`

**T021** - Mobile: "Voltar" (`arrow_back`) é o primeiro controle, transparent neutral com
`mobile-only:size-12` e ícone `mobile-only:text-icon-24!`; sem `onBack` chama `onClose` e é
`hidden mobile-only:inline-flex`; com `onBack` chama só ele; o ✕ e o divisor `mobile-only:hidden`, e
os `headerActions` ficam por último entre os visíveis; ‹ › `mobile-only:size-12`,
`mobile-only:bg-transparent` (hover e anel do transparent) com `mobile-only:gap-0`
Proof: `npm test -w @church/ui -- src/components/organisms/Drawer/Drawer.spec.tsx -t "T021"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T021"`

**T022** - Mobile: corpo `mobile-only:px-4 mobile-only:py-6 mobile-only:gap-12` e conteúdo com
navegação `mobile-only:gap-12`; o Painel mantém `px-6 py-8 gap-4`
Proof: `npm test -w @church/ui -- src/components/organisms/Drawer/Drawer.spec.tsx -t "T022"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T022"`

#### S7 - Modal, Section e Table · 9 arquivos · ~30k

**T023** - Mobile: `medium`, `large` e `xLarge` ganham `mobile-only:p-0` (raiz),
`mobile-only:h-full mobile-only:max-w-none mobile-only:rounded-none mobile-only:shadow-none`
(painel), `mobile-only:gap-2 mobile-only:px-4 mobile-only:py-2` (header),
`mobile-only:text-size-100 mobile-only:font-medium` (título f1), `mobile-only:p-4` (corpo),
`mobile-only:flex-col mobile-only:pt-3 mobile-only:px-4 mobile-only:pb-6 mobile-only:*:w-full`
(rodapé) e o espaçador `mobile-only:hidden`; `fullScreen` não precisa de sobrescrita
Proof: `npm test -w @church/ui -- src/components/organisms/Modal/Modal.spec.tsx -t "T023"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T023"`

**T024** - Mobile: a Section tem `mobile-only:p-0 mobile-only:border-0 mobile-only:rounded-none
mobile-only:bg-transparent` e mantém `gap-4`
Proof: `npm test -w @church/ui -- src/components/organisms/Section/Section.spec.tsx -t "T024"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T024"`

**T025** - Tablet: a busca tem `tablet-up:flex-1 tablet-up:max-w-none`, e o Desktop volta a
`desktop-up:basis-80 desktop-up:max-w-90`; os filtros seguem `ml-auto`
Proof: `npm test -w @church/ui -- src/components/organisms/Section/Section.spec.tsx -t "T025"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T025"`

**T028** - coluna `priority: 2`: `th` e `td` (e o `td` do esqueleto) com `hidden
desktop-up:table-cell`; no layout `column`, a coluna inteira `hidden desktop-up:flex`; sem
`priority`, nenhuma célula esconde
Proof: `npm test -w @church/ui -- src/components/organisms/Table/Table.spec.tsx -t "T028"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T028"`

**T029** - a raiz da Table tem `overflow-hidden tablet-up:overflow-x-auto` e não tem
`overflow-x-auto` na base
Proof: `npm test -w @church/ui -- src/components/organisms/Table/Table.spec.tsx -t "T029"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "T029"`

**W4A** - com `priority: 2` na ponta, a última coluna visível abaixo de 1024 ganha `pr-4
desktop-up:pr-2`, e a coluna escondida mantém o `pr-4` da ponta
Proof: `npm test -w @church/ui -- src/components/organisms/Table/Table.spec.tsx -t "W4A"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "W4A"`

**W4B** - `mobile-only:` compila em `@media (width < 48rem)` fora de `[data-viewport='tablet' |
'desktop']` e em `[data-viewport='mobile']`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "W4B"`

**W4C** - cada sobrescrita vem depois da classe que sobrescreve no CSS gerado (`desktop-up:w-drawer`
após `w-drawer-tablet`, `mobile-only:inset-0` após `top-3`, `mobile-only:text-icon-24!` após
`text-icon-16!`, hover e anel do transparent após os do ghost, `mobile-only:py-2` após `pt-6`,
`desktop-up:basis-80` após `tablet-up:flex-1`, `tablet-up:overflow-x-auto` após
`overflow-hidden`, `desktop-up:pr-2` após `pr-4` …)
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "W4C"`

**TSWEEP** (estendido) - `STAGE_5_SOURCES` ganha `Drawer.tsx`, `Modal.tsx` e `Table.styles.ts`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "TSWEEP"`

### Swept (lote 4)

- validation: n/a - `priority` é tipado `1 | 2`; outro valor não compila
- failure modes: existing - `state="error"` da Table e da Section, sem mudança
- idempotency and retry, data lifecycle, external-dependency failure, observability: n/a - classes
  e um callback já existente (`onClose`)
- authorization: n/a - componentes de apresentação
- concurrency and ordering: W4C (a ordem das regras no CSS decide as sobrescritas)
- state transitions: T021 (← fecha pelo `onClose` no Mobile sem `onBack`)

### Fim do lote 4

- **Fronteira:** parte A (decisão do usuário de 08/12/2026: L3B, ver lote 3) e lote 4 (T019 a T025,
  T028, T029, W4A a W4C, TSWEEP estendido) fechados, sem commit; o estado é `git diff HEAD` mais os
  não rastreados sobre `677150c`.
- **Gate:** o mesmo do fim do lote 5 (uma passada só, abaixo).
- **Construído:** `isDesktopUp` e `DESKTOP_MEDIA_QUERY` em `@church/ui/utils`, lidos só no clique do
  pai no trilho `'auto'` do `NavItem` (alterna e anuncia a lista mostrada); `size.drawerTablet`
  (620) e `--width-drawer-tablet`; variante `mobile-only`; Drawer modal a 620 no Tablet, 1000 com
  teto a partir de 1024 e página cheia no Mobile (sem scrim, ← com `onBack ?? onClose`, ✕ e divisor
  escondidos, controles de 48, corpo 24/16 com 48 entre seções); Modal em tela cheia no Mobile em
  todo `size`; Section sem moldura no Mobile e busca cheia no Tablet; Table com `priority` (célula,
  cabeçalho, esqueleto e coluna do layout `column`), lateral de 16 da ponta visível e sem rolagem
  abaixo de 768.
- **Decidido no meio do build:** as linhas de `Landing` do lote 4 e a linha do lote 3 (parte A).
  O prefixo dos extras passou de `L4` a `W4`, porque `L4A` já existe no `Modal.spec`.
- **Abandonado:** base Mobile com `tablet-up:` repondo o Painel nos organisms (ver `Landing`);
  alternar as duas listas no clique do trilho, como no lote 2.
- **Testes antigos reescritos** (o valor velho contradiz um critério ou a decisão do usuário; nenhum
  apagado): `NavItem.spec` "T004 auto: a parent toggles the pop-up (Tablet) and the inline list
  (Desktop)" (o clique agora alterna só a lista da largura; o teste muda a largura entre os dois
  cliques); `Drawer.spec` C18 e O017 (`w-drawer`/`max-w-drawer-modal` → `w-drawer-tablet`,
  `desktop-up:w-drawer`, `desktop-up:max-w-drawer-modal`); `FilterBar.spec` (oito asserções
  `w-drawer` → `desktop-up:w-drawer`, a marca de que o painel é o Drawer); `Table.spec` O049
  (`overflow-x-auto` → `overflow-hidden` + `tablet-up:overflow-x-auto`); `styles.spec` "layout size
  tokens (C1)" (+ `drawerTablet: 620`), `LAYOUT_SIZES` (+ `w-drawer-tablet`) e "overlay geometry"
  (busca a regra pela classe exata: `w-drawer` casava `w-drawer-tablet` por substring).
- **Unresolved (construído pela recomendação, confirmar):**
  1. Modal no Mobile (critério 23): os botões continuam `small` e o rodapé segue a ordem do DOM
     (terciária, secundária, primária), enquanto o `fullScreen` explícito põe o primário no topo com
     botões `medium`. Opções: (a) aceitar; (b) `flex-col-reverse` (ordem visual ≠ foco); (c)
     sobrescrever o tamanho do `Button` por largura. Recomendação: (a).
  2. Drawer no Mobile (critério 21): o nó põe ‹ › depois do título e esconde a posição; o código
     mantém a ordem de hoje. Opções: (a) aceitar; (b) `order-last` e posição escondida no Mobile
     (ordem visual ≠ foco); (c) reordenar o DOM em toda largura (muda o Desktop). Recomendação: (a).

## Lote 5 (critérios 30–34)

Stories, links, documentação e notas do designer. Estimativa de leitura: ~50k tokens
(`figma-links.spec.ts` ~20k, stories ~10k, `figma-components.md`, `links.md` e notas ~15k).
Nada do Figma é lido: os nós vêm da task e do dump `~/.cache/church-hub/figma_dump_stage5.txt`.

### Out of scope (lote 5)

- Reler o Figma ou inventar nós: valem os nós da task.
- Número das páginas "App · Screen templates" e "Core · Charts": a task não os dá; a coluna `#`
  leva "—".
- Itens 79 e 80 das notas ("fica para a etapa 5"): registro histórico da etapa 4, mantido.

### Landing (lote 5)

Toca as stories de `templates/Page`, `organisms/{PageBody,Drawer,Section,Modal,Table}`,
`figma-links.spec.ts`, `packages/docs/figma-components.md`, `docs/figma/links.md` e
`.tasks/lamb-notas-para-o-designer.md`. Reusa `designUrls`, `readDoc`, `readFigmaDoc`, `NODES` e
`FIGMA_FILE`.

| One-way door                | Literal shape                                                                                                                                                                                                                                                                  | Alternative rejected                                                                                                                         |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Moldura forçada nas stories | `decorators: [Story => <div data-viewport="…"><Story /></div>]` nas stories `Desktop`, `Tablet`, `Mobile` (Page), `MobileDetail` (Drawer) e `Mobile` (Section, Modal); a Table `Priorities` desenha as três molduras numa story só                                             | O viewport do Storybook: não força a moldura em `tablet-up:`/`desktop-up:`/`mobile-only:` por `data-viewport`, que é o que o critério 5 pede |
| Exemplo da Page             | `Example` (`PageProps & { fab?; list? }`): `Mobile` passa `fab` (`<FloatingButton icon={<Icon name="add" />} label="Adicionar" />` dentro do `Page`, que dá o fim de 96 por `page-fab`); `ListPage` passa `list` (totalizadores + Section "Membros")                           | Uma prop nova no `Page`: o FAB é da rota (critério 18)                                                                                       |
| Story `PageGrid`            | export `PageGridStory` com `name: 'PageGrid'` no `PageBody.stories`                                                                                                                                                                                                            | Export `PageGrid`: colide com o componente importado                                                                                         |
| Prova das stories (T030)    | `figma-links.spec.ts` lê o export (existe) e o bloco de texto da story (`export const X:` até o próximo export): `data-viewport`, FAB, `list`, `<PageGrid>`, `priority: 2`; dados sintéticos pelo padrão do O084                                                               | Renderizar as stories no Jest: exige montar o `StoryContext` sem `as`                                                                        |
| Links (T031)                | `PageBody` entra em `NODES` (A84 e A85 o cobrem); igualdade exata com o link `&m=dev` de `13685:3211`, `13505:4430`, `13630:21130` e, no `MobileDetail`, `14447:12889`                                                                                                         | -                                                                                                                                            |
| `docs/figma/links.md`       | `## Templates` entre `## Organisms` e `## Prototypes`, colunas `#`, `Page`, `Set`, `@church/ui`, `Figma`; as linhas `Page` e `PageHeader` saem de Components; "Core · Charts" é a última linha de Organisms, com `#` "—"; o O088 passa a recortar Organisms até `## Templates` | Templates depois de Prototypes: quebra a ordem Foundations → Components → Molecules → Organisms → Templates                                  |
| Notas do designer           | `## Figma, auditoria dos templates (2026-12-08)` com três tabelas numeradas a partir do 90: contradições (90–98), escolhas do usuário (99–104), lacunas da `Landing` (105–114)                                                                                                 | -                                                                                                                                            |

- Nada mais neste lote é difícil de reverter.

### Checks (lote 5)

Todas as provas ficam em `packages/ui/src/figma-links.spec.ts`, bloco `figma audit templates
(lote 5)`.

#### S8 - Stories e links · 7 stories · ~15k

**T030** - existem `templates/Page` `Desktop`, `Tablet` e `Mobile` (cada uma com
`<div data-viewport="…">`), `Mobile` com o FAB `add` "Adicionar" e `ListPage` (caso `14301:10865`,
totalizadores e Section); `PageBody` `PageGrid` com duas Sections num `<PageGrid>`; Drawer
`MobileDetail`, Section `Mobile` e Modal `Mobile` forçando `mobile`; Table `Priorities` com
`priority: 2` nas três molduras; nenhuma pessoa ou contato real nas stories da etapa
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "T030"`

**T031** - o `parameters.design` é exatamente o link `&m=dev` de `13685:3211` (Page), `13505:4430`
(PageHeader), `13630:21130` (PageBody) e `14447:12889` (Drawer `MobileDetail`); Page, PageHeader e
PageBody estão em `NODES`
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "T031"`

#### S9 - Documentação e notas · 3 arquivos · ~15k

**T032** - `docs/figma/links.md` tem `## Templates` depois de `## Organisms`, com a linha `72`
"Painel · Page" (`13505-266`, `13685:3211`, `templates/Page`, `organisms/PageHeader` (`13505:4430`),
`organisms/PageBody` (`13630:21130`)) e "App · Screen templates" (`14115-205`) "sem código", etapa
6, `apps/app`; Organisms tem "Core · Charts" (`14293-214`) igual; nenhum "_no dedicated DS page_"
e nenhuma linha `PageHeader` em Components
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "T032"`

**T033** - `figma-components.md`: a linha Page diz "barra superior abaixo de 768, trilho no Tablet,
SideMenu aberto a partir de 1024, FAB no Mobile"; PageHeader aponta `_org_painel_page_header`
(`13505:4430`), `#72`, `h1` 30/36; há a linha PageBody (`13630:21130`, `PageGrid`); Table registra
`priority: 2` e "never scrolls sideways"; Drawer e Section descrevem o Tablet e o Mobile e nenhuma
das três diz "stage 5"; o parágrafo de `layout` não diz mais "until the Page template"
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "T033"`

**T034** - as notas do designer têm a seção dos templates numerada de 90 em diante, sem salto, com
as contradições do critério (Doc S02 e as variáveis inexistentes, descrição do set, título 28/36 ×
30/36, `Mobile=True/False`, 96 e gap 12, limite Tablet → Desktop, `◇ Chips tabs`, stat card de
160, etapa 6), as escolhas do usuário (`panel` 768, Desktop 1024, trilho por CSS, FAB por `:has`,
fim de 24, Table) e as lacunas da `Landing` (sub-itens no trilho, Modal e Drawer no Mobile …)
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "T034"`

### Swept (lote 5)

- validation, failure modes, idempotency and retry, authorization, data lifecycle,
  external-dependency failure, state transitions, observability: n/a - documentação, links e
  stories, sem entrada nem chamada
- concurrency and ordering: T034 (numeração contínua a partir de 90); T032 (Templates depois de
  Organisms)

### Fim do lote 5

- **Fronteira:** lote 5 (T030 a T034) fechado, sem commit, por cima da parte A e dos lotes 1 a 4.
  Com isso, **os critérios 1 a 34 da etapa 5 estão todos fechados**, e a pergunta aberta do lote 3
  foi fechada pelo usuário; ficam as duas confirmações do fim do lote 4 (construídas pela
  recomendação).
- **Gate:** `npx turbo run typecheck lint test --force` verde, 11/11 tarefas; `@church/ui` 92
  suítes e 4149 testes; `web` 26 suítes e 265 testes. `eslint` limpo; `prettier --check` limpo nos
  arquivos tocados. Cada filtro `-t` rodado sozinho, nenhum casa zero testes (Drawer.spec: T019 2,
  T020 2, T021 3, T022 1; Modal.spec T023 4; Section.spec T024 1, T025 1; Table.spec T028 4,
  T029 1, W4A 1; styles.spec: T019 10, T020 22, T021 19, T022 9, T023 29, T024 7, T025 11, T028 5,
  T029 4, W4A 7, W4B 1, W4C 12, TSWEEP 12; figma-links.spec: T030 17, T031 7, T032 4, T033 10,
  T034 19; NavItem.spec L3B 3; resolveViewport.spec L3B 1). Nenhuma falha injetada (perfil
  `light`).
- **Construído:** stories `Desktop`, `Tablet`, `Mobile` e `ListPage` (Page), `PageGrid` (PageBody),
  `MobileDetail` (Drawer, link `14447:12889`), `Mobile` (Section, Modal) e `Priorities` (Table);
  descrições de Drawer, Section e Table atualizadas; bloco `figma audit templates (lote 5)` e
  `PageBody` em `NODES`; seção Templates e linha Charts em `docs/figma/links.md`; linhas Page,
  PageHeader, PageBody, Drawer, Section, Table e o parágrafo de `layout` em `figma-components.md`;
  notas 90 a 114.
- **Decidido no meio do build:** as linhas de `Landing` do lote 5.
- **Abandonado:** renderizar as stories no Jest (ver `Landing`).
- **Testes antigos reescritos:** `figma-links.spec` O088 (o recorte de Organisms termina em
  `## Templates`, não em `## Prototypes`).

## Verificação (etapa 5)

- **Rodada 1 — PASS:** T001–T034 e os extras (L1A, L1B, L3B, W4A–W4C, TSWEEP, C25) provados, nenhum
  filtro casa zero testes; 9 injeções de falha mortas e restauradas (sha256 OK); sem sobras de 960;
  gate 11/11, `@church/ui` 92 suítes / 4149 testes, `web` 26 / 265; Prettier limpo.
- **Contradições com o Figma, para a reauditoria:** rodapé do Modal no Mobile (Figma `14219:381`:
  primário Medium em largura total acima do secundário) e cabeçalho do Drawer no Mobile (Figma
  `14446:4553`: ←, título, ‹ ›, ⋮, sem a posição).
- **`console.error`:** 3 avisos "Not implemented: window.scrollTo" do `motion-dom` no
  `NavItem.spec.tsx:85`, anteriores a esta etapa; só aparecem sob o turbo.

## Lote 6 (reauditoria)

Correções da reauditoria Figma da etapa 5 (09/12/2026). Fonte: o briefing do orquestrador
(R201 a R208; (U) = decisão do usuário em 09/12/2026, (O) = decisão do orquestrador aplicando "o
Figma é a fonte da verdade") e os dumps `~/.cache/church-hub/figma_dump_stage5_reaudit.txt`,
`figma_dump_stage5.txt` e `figma_dump_stage4.txt` (dados, lidos sem nova chamada ao Figma).
Estimativa de leitura: ~35k tokens (PageHeader, Section, Modal, Drawer, Paginator, `PeoplePage` e
specs, ~136 KB), numa única passada; handoff `off`.

### Out of scope (lote 6)

- Busca da Section no Mobile: saiu do Out of scope; virou a R209 (decidido pelo orquestrador).
- Gatilho compacto de filtros na `PeoplePage` no Tablet: fica para a task futura dos filtros
  (decidido pelo orquestrador; a tela decide o gatilho, e a lista de pessoas no Mobile é outra
  task). Nota 118 das notas do designer.
- Esconder os filtros `Label` da Section no Tablet: a Section não muda (R204, decisão do usuário);
  quem escolhe o gatilho compacto é a tela.
- `figma-components.md` e `docs/figma/links.md`: nenhum R2xx os pede.

### Landing (lote 6)

Toca `organisms/{PageHeader,Section,Modal,Drawer}`, `molecules/Paginator/Paginator.styles.ts`, a
`PeoplePage` do backoffice, `styles.spec.ts`, a nota 109 (e a 111) das notas do designer e as
linhas do lote 4 que este lote substitui. Reusa `mobile-only:` (lote 4), o `state="empty"` da
Section (T012 a estica), o `Filter` `variant="icon"` e o filtro de foco `focusableIn`.

| One-way door                                                  | Literal shape                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Alternative rejected                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rodapé do Modal no Mobile (R205, O)                           | fora do `fullScreen`, com ações e sem `footer`: dois rodapés montados. O do Painel (terciária, espaçador, secundária, primária, `small`) ganha `mobile-only:hidden`; o do Mobile é `hidden shrink-0 flex-col gap-2 pt-3 px-4 pb-6 *:w-full mobile-only:flex` (mais `border-t border-default` com `dividers`), com primária, secundária e terciária `medium`. O `display: none` tira o rodapé escondido da ordem de foco, da árvore de acessibilidade e do `focusableIn`. Um `footer` próprio continua único | `mobile-only:flex-col-reverse` com o tamanho do `Button` por CSS: a ordem de foco subiria de baixo para cima contra a visual, e o `small` → `medium` exigiria sobrescrever altura, padding, raio, gap, ícone (16 → 24) e a tipografia `f3` → `f2` de um `span` interno, de fora do `Button`           |
| Prova do rodapé duplo no jsdom (R205)                         | o `Modal.spec` injeta uma folha substituta no `document.head`: `.hidden { display: none }` (Painel) por padrão, e para o Mobile `.mobile-only\:hidden { display: none }` e `.mobile-only\:flex { display: flex }`; o `styles.spec` prova as condições compiladas reais                                                                                                                                                                                                                                      | Consultar os botões pelo rodapé (`within`) em cada teste antigo: muda dez asserções e não prova a ordem de foco                                                                                                                                                                                       |
| Header do Drawer no Mobile (R206, O)                          | a posição entra na coluna de títulos (depois do `h2`, antes da descrição); a coluna é `flex min-w-0 flex-wrap items-center gap-x-3` no Painel (título e posição na mesma linha, a descrição `w-full` embaixo) e `mobile-only:flex-1 mobile-only:flex-col mobile-only:items-start` no Mobile (posição empilhada sob o título); o stepper ganha `mobile-only:order-last` (depois dos títulos, antes do ⋮, que fica fora do `start`). A ordem de foco ← ‹ › ⋮ não muda: títulos e posição não são focáveis     | Posição duplicada (uma por largura): dois nós de texto iguais no DOM (o jsdom não carrega CSS) e o leitor de tela sem CSS ouviria duas vezes; grid no `start`: o molde de colunas exigiria valor arbitrário; reordenar o DOM em toda largura: muda o Tablet e o Desktop, onde ‹ › vêm antes do título |
| Consequência aceita (R206)                                    | no Painel, um título que não cabe na linha leva a posição para a linha de baixo (antes, o título quebrava e a posição ficava ao lado)                                                                                                                                                                                                                                                                                                                                                                       | `h2` `flex-1`: a posição iria para a ponta direita do `start`, longe do título                                                                                                                                                                                                                        |
| Lista de membros vazia (R202)                                 | a `PeoplePage` passa `state="empty"` e `empty={{ title: 'Nenhum membro encontrado' }}` à Section quando a resposta da lista chegou com `total === 0` e não está carregando; o `emptyContent` da Table fica para uma página além do fim (`total > 0`, sem linhas), que mantém o paginador                                                                                                                                                                                                                    | `data.length === 0`: uma página além do fim esconderia o paginador, sem caminho de volta                                                                                                                                                                                                              |
| Filtros da Section no Tablet (R204, U)                        | a Section não muda; a story `Tablet` (`<div data-viewport="tablet">`) passa só o gatilho compacto `<Filter count={2} key="filtros" variant="icon" />` (`atom_core_filter` Type=Icon), como a tela deve fazer de 768 a 1023                                                                                                                                                                                                                                                                                  | A Section esconder os filtros `Label` abaixo de 1024 por CSS (decisão do usuário: a Section não muda)                                                                                                                                                                                                 |
| Busca da Section no Mobile (R209, decidido pelo orquestrador) | a busca ganha `mobile-only:flex-1 mobile-only:min-w-0 mobile-only:max-w-none` (o dump mede 306 + 12 + gatilho de 40 em 358); a nota 112 é corrigida                                                                                                                                                                                                                                                                                                                                                         | Manter os 280–360 do Desktop no Mobile (lote 4, nota 112): com `basis-80` e `min-w-70`, busca e gatilho (320 + 12 + 40) não cabem em 358 e quebram em duas linhas, contra o nó                                                                                                                        |
| Linhas do lote 4 substituídas                                 | "Ordem do header Mobile" e "Modal no Mobile" ganham "(substituída pela R206/R205, lote 6)"; as duas confirmações do fim do lote 4 ficam fechadas por estas linhas                                                                                                                                                                                                                                                                                                                                           | Apagar as linhas: `Landing` só cresce                                                                                                                                                                                                                                                                 |

- R201, R203 e R207 são classes dentro das convenções que já existem (`mobile-only:` sobrescreve o
  Painel na base, lote 4): não são portas.
- Nada mais neste lote é difícil de reverter.

### Checks (lote 6)

#### S10 - Linhas que não quebram e espaços · 6 arquivos · ~12k

**R201** - a linha do `PageHeader` é `flex flex-nowrap items-center` (sem `flex-wrap`); os
títulos `flex-1 min-w-0`; as ações `shrink-0`
Proof: `npm test -w @church/ui -- src/components/organisms/PageHeader/PageHeader.spec.tsx -t "R201"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R201"`

**R203** - a raiz do `Paginator` tem `flex-wrap gap-x-6 gap-y-2` (24 entre itens, 8 entre linhas)
e não tem `gap-6`
Proof: `npm test -w @church/ui -- src/components/molecules/Paginator/Paginator.spec.tsx -t "R203"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R203"`

**R207** - Mobile: o topo do header da Section tem `mobile-only:flex-col mobile-only:gap-3` (as
ações 12 abaixo dos títulos); o Painel mantém `flex-wrap items-start justify-between gap-4`
Proof: `npm test -w @church/ui -- src/components/organisms/Section/Section.spec.tsx -t "R207"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R207"`

#### S11 - Modal e Drawer no Mobile · 4 arquivos · ~15k

**R205** - fora do `fullScreen`, com as três ações: o rodapé do Painel (`mobile-only:hidden`)
mantém terciária, espaçador, secundária e primária `small` (`h-10`); o do Mobile (`hidden
mobile-only:flex flex-col gap-2 pt-3 px-4 pb-6 *:w-full`) tem primária, secundária e terciária
`medium` (`h-12`); com a folha substituta, o Tab percorre ✕, terciária, secundária, primária no
Painel e ✕, primária, secundária, terciária no Mobile; um `footer` próprio continua único;
`dividers` põe `border-t border-default` nos dois rodapés
Proof: `npm test -w @church/ui -- src/components/organisms/Modal/Modal.spec.tsx -t "R205"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R205"`

**R206** - a posição "3 de 120" fica na coluna de títulos, logo depois do `h2`; a coluna tem
`flex-wrap items-center gap-x-3` e `mobile-only:flex-1 mobile-only:flex-col mobile-only:items-start`;
o stepper tem `mobile-only:order-last`; a descrição `w-full`; o Tab percorre ←, ‹, ›, ⋮ (a ordem
do DOM, sem `tabIndex`)
Proof: `npm test -w @church/ui -- src/components/organisms/Drawer/Drawer.spec.tsx -t "R206"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R206"`

#### S12 - Backoffice, story e notas · 4 arquivos · ~8k

**R202** - sem membros (`total: 0`), a Section "Membros" está em `state="empty"`: o
`EmptyState` "Nenhum membro encontrado" vem da Section, que ganha `flex-1`, e a tabela não é
montada; com `total > 0` e nenhuma linha, a tabela continua com o seu `emptyContent`
Proof: `npm test -w web -- PeoplePage.spec -t "R202"`

**R204** - a story `Tablet` da Section força `data-viewport="tablet"` e passa como `filters` só um
`Filter` `variant="icon"`
Proof: `npm test -w @church/ui -- src/components/organisms/Section/Section.spec.tsx -t "R204"`
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "R204"`

**R208** - a nota 109 diz que o header Mobile do Drawer mostra a posição sob o título, com ‹ ›
depois dos títulos; a 111 diz que o rodapé Mobile empilha o primário Medium no topo; há notas
novas para R204 e R202
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "R208"`

**R209** - Mobile: a busca da Section tem `mobile-only:flex-1 mobile-only:min-w-0
mobile-only:max-w-none` e mantém `basis-80 min-w-70 max-w-90` no Painel; a nota 112 diz que a busca
enche a barra no Mobile
Proof: `npm test -w @church/ui -- src/components/organisms/Section/Section.spec.tsx -t "R209"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R209"`
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "R209"`

**TSWEEP** (estendido) - `STAGE_5_SOURCES` ganha `Paginator.styles.ts`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "TSWEEP"`

### Swept (lote 6)

- validation: n/a - nenhuma entrada nova
- failure modes: existing - falha da lista: a resposta não chega (`members` nulo) e a Section fica
  em `default` com a tabela, como antes (R202 só olha `total === 0`)
- idempotency and retry, authorization, data lifecycle, external-dependency failure,
  observability: n/a - classes, uma story e um estado de apresentação
- concurrency and ordering: R205 e R206 (ordem de foco = ordem visual); W4C-like ordem das regras
  no CSS em R205 e R207
- state transitions: R202 (carregando → vazio; página além do fim → tabela vazia)

### Fim do lote 6

- **Fronteira:** lote 6 (R201 a R208, TSWEEP estendido) fechado, sem commit, por cima dos lotes 1
  a 5; o estado é `git diff HEAD` mais os não rastreados sobre `677150c`. As duas confirmações do
  fim do lote 4 ficam fechadas pela R205 e pela R206.
- **Gate:** `npx turbo run typecheck lint test --force` verde, 11/11 tarefas; `@church/ui` 92
  suítes e 4216 testes (4205 antes da R209); `web` 26 suítes e 267 testes. `prettier --write` nos arquivos tocados.
  Cada filtro `-t` rodado sozinho, nenhum casa zero testes (styles.spec: R201 4, R203 3, R205 14,
  R206 12, R207 5, TSWEEP 13; PageHeader.spec R201 1; Paginator.spec R203 1; Section.spec R207 1,
  R204 1; Modal.spec R205 5; Drawer.spec R206 2; figma-links.spec R204 1, R208 5;
  PeoplePage.spec R202 2; R209: Section.spec 1, styles.spec 9, figma-links.spec 1). Nenhuma falha injetada (perfil `light`). Os 3 `console.error` "Not
  implemented: window.scrollTo" do `NavItem.spec` continuam, anteriores à etapa.
- **Construído:** `PageHeader` com a linha `flex-nowrap`, títulos `flex-1 min-w-0` e ações
  `shrink-0`; `Paginator` `gap-x-6 gap-y-2`; topo do header da Section `mobile-only:flex-col
mobile-only:gap-3`; story `Tablet` da Section com o gatilho `Filter` `icon`; Modal com dois
  rodapés montados fora do `fullScreen` (Painel `mobile-only:hidden`, Mobile `hidden
mobile-only:flex` com botões `medium`, primário no topo); header do Drawer com a posição na
  coluna de títulos e o stepper `mobile-only:order-last`; `PeoplePage` com `state="empty"` quando
  `total === 0`; notas 109 e 111 corrigidas e notas 115 a 117.
- **Decidido no meio do build:** as linhas de `Landing` do lote 6. A R204 ganhou uma segunda prova
  (`figma-links.spec`, o bloco de texto da story com o `data-viewport`), porque o decorator não se
  renderiza no Jest sem montar o `StoryContext`. O hook de comentários recusou a reescrita do
  comentário do `Paginator.styles.ts` (linha de continuação editada); o comentário antigo ficou
  como estava e a classe mudou sem comentário novo.
- **Abandonado:** `mobile-only:flex-col-reverse` no rodapé do Modal e posição duplicada no Drawer
  (ver `Landing`).
- **Testes antigos reescritos** (o valor velho contradiz um R2xx; nenhum apagado): `PageHeader.spec`
  C22 (sem `flex-wrap` na linha); `Paginator.spec` "range pt-BR" (sem `gap-6`; o gap passou à
  R203); `Drawer.spec` O022 (a posição sai do `start` e entra na coluna de títulos). O
  `Modal.spec` inteiro passou a rodar com a folha substituta do Painel (`beforeEach`), sem mudar
  nenhuma asserção antiga.
- **Unresolved fechados pelo orquestrador (09/12/2026):** (1) busca da Section no Mobile, opção
  (a): virou a R209; (2) gatilho compacto na `PeoplePage` no Tablet, opção (a): adiado para a task
  futura dos filtros (Out of scope do lote 6, nota 118). Nenhum Unresolved aberto.

## Verificação (lote 6)

- **Rodada 1 — PASS:** R201–R209 e TSWEEP provados, nenhum filtro casa zero testes; 9 injeções de
  falha mortas e restauradas (sha256 OK). O rodapé escondido do Modal sai do foco e da árvore de
  acessibilidade nas duas larguras; a ordem de foco do Drawer (← ‹ › ⋮) não mudou. Gate 11/11,
  `@church/ui` 92 suítes / 4216 testes, `web` 26 / 267; Prettier limpo em 69 arquivos.
- **Ajuste do orquestrador:** a descrição da story da Section passou a citar o cabeçalho empilhado
  abaixo de 768 e a busca cheia abaixo de 1024 (R209).
- **Divergências aceitas e registradas:** terciária no fim do rodapé do Modal no Mobile; posição do
  Drawer abaixo de título longo (nota 117); gatilho compacto da `PeoplePage` no Tablet adiado
  (nota 118).
