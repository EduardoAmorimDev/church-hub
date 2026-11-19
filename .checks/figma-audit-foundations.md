# Etapa 1 — Foundations: tokens e fundações do `@church/ui` alinhados ao Figma Lamb

Profile: `light` (o `AGENTS.md` não declara perfil). Handoff `off`, por ordem do orquestrador: o
build inteiro roda neste agente, sem subagentes, e o Verifier é despachado pelo orquestrador
depois. Estimativa: ~70k tokens de leitura, numa única passada.

Commits: nenhum. O orquestrador faz um commit único por etapa.

- **Base da feature:** `48999fc`.
- **Diff a verificar:** `git diff HEAD` mais os arquivos não rastreados (`git status --short`).
- **Rastreados mas fora desta etapa:** nenhum; a árvore estava limpa em `48999fc`.

Sources:

- `.tasks/figma-audit-foundations.md`: critérios 1 a 40, com os valores literais. Também traz:
  - Decided, com 7 portas do plano e 3 decisões do usuário (raio, `layout` e rótulo do Logo);
  - Out of scope, com destino de cada item nas etapas 2, 4 e 5;
  - Unresolved: `None`.
- Figma `7I9GnO3cTPpaJPOUfFsI9t` é **binding for the interface**. Valores transcritos na task:
  - Cores e Temas `14194:718`;
  - Tipografia `14069:223`;
  - Logo `14079:205`, component set `12967:3338`, variantes `14078:1285`, `14078:1357` e
    `14078:1429`;
  - Espaçamento `14070:223`;
  - Radius `14071:223`;
  - Sizes `14072:206`;
  - Elevations `14073:389`;
  - Motion `14074:206`;
  - Icons `14288:34306`;
  - Templates `14037:1743`, sem código.
- Usuário, 18/11/2026, via orquestrador:
  - raio mantém a escala do Tailwind;
  - `layout` segue as variáveis, e a divergência vai ao designer;
  - rótulo do Logo: "Igreja Batista Filadélfia de Canoas";
  - breakpoints de tablet e mobile ficam para a etapa 5.

## Assets e escopo (atualizado em 18/11/2026)

O MCP do Figma bateu o limite do seat View (20 chamadas por mês) em 18/11/2026, e nenhuma chamada
nova foi feita depois disso. O usuário exportou os 10 SVGs do component set do Logo `12967:3338` à
mão. O orquestrador os conferiu como SVG puro (só `<path>`, sem script) e os deixou em
`/tmp/claude-1000/-home-joao-eduardo-Documents-personal-church-hub/a4537b56-b723-482f-9a7f-d54d1062e2e4/scratchpad/lamb_images/`
(`Type=<X>, Background=<Light|Dark>.svg`).

- C26a e C27 usam as variantes Light de Vertical (67×52), Horizontal stacked (79×41) e Acronym
  (122×41). A conferência visual foi feita por PNG rasterizado com `sharp`.
- Symbol e Horizontal Light batem com a arte de hoje: mesmos comandos e tons, diferença máxima de
  coordenada de 0,001 (arredondamento). Não há inconsistência.
- Os SVGs Dark exportados são todos brancos, inclusive o anel. Isso contraria a página Logo
  (`14079:205`: "O anel usa sempre as três cores da marca; só o texto muda de cor com o fundo").
  Vale a página, que é o critério 27 da task. A divergência vai para
  `.tasks/lamb-notas-para-o-designer.md`.
- C31 e C32 estão **fora de escopo por decisão do usuário** (18/11/2026): o glifo não é
  necessário. Não ficam pendentes.

## Out of scope

- Ficam com a task, que lista o destino de cada um:
  - template de feature do designer;
  - media queries de tablet e mobile da coleção `layout`;
  - saída animada dos painéis e entrada do MenuDrawer;
  - clamp e raio do drawer;
  - `shadow-xl` e `shadow-lg`;
  - Tooltip e Spinner;
  - entrada do BottomSheet;
  - regra J1;
  - nomes do code syntax do Figma;
  - páginas de foundations no Storybook;
  - `surface/002`.
- Commits e push, por ordem do orquestrador e do Princípio X.

## Landing

Toca:

- `packages/tokens`: `colors`, `semantic`, `typography`, `shadow`, `size`, `layout` (novo),
  `motion` (novo), `index` e o gerador de CSS;
- `packages/ui/src/styles.css` e a spec de CSS (`styles.spec.ts`);
- os atoms `Icon`, `Logo` e `Typography`;
- as camadas de `MenuDropdown`, `NavItem`, `Select`, `DateField`, `Toast`, `Drawer`, `MenuDrawer`,
  `Dialog` e `BottomSheet`, por uma constante nova em `components/utils`;
- `PlatformEnum` e o Storybook (`preview` e `decorators`);
- `MemberDrawer` do backoffice;
- a documentação (`figma-components.md`, `color-system.md`, `docs/figma/links.md` e as notas do
  designer).

Reusa o pipeline `tokens` → `root.css` → `@theme` que já existe, e o padrão de spec que compila o
`styles.css` real.

| One-way door                                       | Literal shape                                                                                                                                                                                                                                       | Alternative rejected                                                                   |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Contrato dos quatro temas (task, Decided 1)        | `<html data-theme="dark"? data-platform="app"?>`; sem atributo = Painel Light; só `[data-platform='app']` existe como seletor de plataforma                                                                                                         | `data-theme` com quatro valores: quebra quem já usa `data-theme="dark"`                |
| `bg-page` = `surface/001` (task, Decided 2)        | `bg-page` branco; bloco cinza → `bg-subtle`                                                                                                                                                                                                         | manter `#F0F0F2`: contra a decisão de 13/11/2026                                       |
| Variantes novas de `Typography` (task, Decided 3)  | `f3l`, `p2l`, `n1`, `n2`                                                                                                                                                                                                                            | nomes do Figma: quebram a convenção letra+dígito                                       |
| Literais novos de `Logo.variant` (task, Decided 4) | `'vertical' \| 'horizontalStacked' \| 'acronym'`                                                                                                                                                                                                    | `'horizontal'` no lugar de `full`: renomeia prop por convenção                         |
| `Icon` sem `color` herda a cor (task, Decided 5)   | sem classe de cor; `disabled` sem cor → `text-disabled`                                                                                                                                                                                             | padrão `neutral`: contra a regra Icons                                                 |
| Remover `text-size-10` (task, Decided 6)           | chave `10` sai de `typography.size`                                                                                                                                                                                                                 | manter sem uso                                                                         |
| `PlatformEnum` (task, Decided 7)                   | `PlatformEnum { PANEL = 'panel', APP = 'app' }` em `@church/ui/models`                                                                                                                                                                              | `'painel'` (português)                                                                 |
| Camadas como constante única                       | `LAYER = { drawer: 'z-41', dialog: 'z-50', floating: 'z-52', sheet: 'z-55', toast: 'z-60' }` em `@church/ui/utils`, com classes literais para o scanner do Tailwind; o Toast usa `z-60!` porque o CSS do react-toastify é injetado fora de `@layer` | número solto em cada componente: o padrão de hoje, e foi assim que menus ficaram em 30 |
| Fonte única das classes de `Typography`            | `TYPOGRAPHY_VARIANTS` exportado de `atoms/Typography/data` (classes por variante), consumido pelo `tv` e pela spec de CSS                                                                                                                           | classes só dentro do `tv`: a spec de CSS não as alcança sem duplicar a tabela          |

- Nada mais nesta mudança é difícil de reverter.

## Checks

### S1 - Inconsistências: primitivos e alfas · 3 arquivos · ~8k

**C1** - `colors.pink33` vale `#FC97A9`, e `bg-pink-33` resolve `#FC97A9` em Painel Light.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "pink 33 is the Figma value F01"`

**C2** - `--color-<hue>-alpha` resolve a base do Figma, igual nos quatro modos, para as 11
matizes: neutral `#A3ACBD`, red `#E03116`, orange `#EE6F2F`, yellow `#F4BF01`, lime `#A8C02E`,
green `#30BA53`, cyan `#33C9B9`, blue `#4994FF`, indigo `#4441D8`, purple `#A54ED2` e pink
`#DA3655`.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "alpha base matches Figma F02"`

**C3** - `bg-hover`, `bg-selected`, `bg-accent-subtle`, `bg-positive-subtle`,
`bg-danger-subtle` e `bg-attention-subtle` resolvem as bases novas a 10% ou 20%, e `bg-scrim`
resolve `#27272F99`, nos quatro modos.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "themed utility .*: bg-(hover|selected|accent-subtle|positive-subtle|danger-subtle|attention-subtle|scrim)$"`

### S2 - Inconsistências: fundo de página · 3 arquivos · ~6k

**C4** - `bg-page` resolve `#FEFEFE` em Painel Light e App Light, e `#27272F` em Painel Dark e
App Dark.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "themed utility .*: bg-page$"`

**C5** - O `dl` de dados do `MemberDrawer` tem `bg-subtle` e não `bg-page`.
Proof: `npm test -w web -- "app/\(panel\)/people/PeoplePage.spec.tsx" -t "member drawer data block is bg-subtle F05"`

**C5b** - `bg-page` só aparece no fundo de tela: em `templates/Page/Page.tsx` (root) e no
decorator do Storybook.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "bg-page is only a screen background F05b"`

### S3 - Inconsistências: tipografia · 2 arquivos · ~2k

**C6** - `typography.size` não tem a chave `10`, e `text-size-10` não gera regra no CSS
compilado.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "no 11px text size F06"`

### S4 - Inconsistências: tamanho do drawer · 2 arquivos · ~2k

**C7** - `size.drawer` vale 1000, `w-drawer` resolve `1000px` e `max-w-drawer-modal` segue
`calc(100% - 48px)`.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "layout size tokens"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "overlay geometry resolves in CSS"`

### S5 - Inconsistências: elevação · 2 arquivos · ~2k

**C8** - Cada um dos 16 `shadow-elevation-*` resolve as duas camadas da tabela do critério 8,
em `#101828`.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "elevation shadows match Figma F08"`

### S6 - Inconsistências: movimento e camadas · 8 arquivos · ~20k

**C9** - `--default-transition-duration` resolve `200ms`.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "default transition is 200ms F09"`

**C10** - `animate-drawer-in` resolve `drawer-in 280ms cubic-bezier(0.32, 0.72, 0, 1)`.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "overlay motion resolves in CSS .*drawer"`

**C11a** - O painel aberto do `MenuDropdown` tem `z-52`.
Proof: `npm test -w @church/ui -- MenuDropdown.spec -t "floating layer F11"`

**C11b** - O pop-up do `NavItem` colapsado tem `z-52`.
Proof: `npm test -w @church/ui -- NavItem.spec -t "floating layer F11"`

**C11c** - O popover aberto do `Select`, em Painel, tem `z-52`.
Proof: `npm test -w @church/ui -- Select.spec -t "floating layer F11"`

**C11d** - O popover aberto do `DateField`, em Painel, tem `z-52`.
Proof: `npm test -w @church/ui -- DateField.spec -t "floating layer F11"`

**C12** - O contêiner do `ToastContainer` tem `z-60!`.
Proof: `npm test -w @church/ui -- Toast.spec -t "toast layer F12"`

### S7 - Inconsistências: cor do ícone · 2 arquivos · ~4k

**C13** - Um `Icon` sem `color` não tem classe `text-*` de cor, e um `Icon` com
`color="blue"` tem `text-blue-67`.
Proof: `npm test -w @church/ui -- Icon.spec -t "inherits the surrounding color F13"`

**C14** - Um `Icon` com `disabled` e sem `color` tem `text-disabled`, e o CSS resolve
`#A3ACBD` em Painel Light e `#868F9D` em Painel Dark.
Proof: `npm test -w @church/ui -- Icon.spec -t "disabled without color is text-disabled F14"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "themed utility .*: text-disabled$"`

### S8 - Lacunas: semânticos de cor · 3 arquivos · ~10k

**C15** - `text-placeholder`, `text-on-solid`, `border-emphasis` e `border-strong` resolvem os
valores do critério 15 nos quatro modos.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "themed utility .*: (text-placeholder|text-on-solid|border-emphasis|border-strong)$"`

**C16** - Os oito estados hover/pressed de accent, positive e danger resolvem os valores do
critério 16 nos quatro modos.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "themed utility .*: bg-(accent|positive|danger)-solid-(hover|pressed)$"`

**C17** - `bg-subtle`, `bg-subtle-hover`, `bg-highlight` e `bg-highlight-subtle` resolvem os
valores do critério 17, iguais nos quatro modos.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "themed utility .*: bg-(subtle|subtle-hover|highlight|highlight-subtle)$"`

**C18** - Os tokens de marca e vidro resolvem os valores do critério 18, iguais nos quatro modos:

- `text-on-brand` e `text-on-brand-secondary`;
- `bg-glass` e `bg-glass-pressed`;
- `border-glass` e `border-glass-divider`;
- `from-brand-gradient-start` e `to-brand-gradient-end`.
  Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "themed utility .*: (text-on-brand|text-on-brand-secondary|bg-glass|bg-glass-pressed|border-glass|border-glass-divider|bg-brand-gradient-start|bg-brand-gradient-end)$"`
  Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "gradient utility .* resolves the brand colour F18"`

**C19** - `chart-series-1` a `chart-series-6`, `chart-grid`, `chart-axis` e `chart-label`
resolvem os valores do critério 19 em Painel Light e Painel Dark.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "themed utility .*: (bg|text)-chart-"`

### S9 - Lacunas: quatro temas · 6 arquivos · ~14k

**C20** - Os oito semânticos de plataforma resolvem a tabela do critério 20 nos quatro modos.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "themed utility .*: (bg-action-primary|bg-action-primary-hover|bg-action-primary-pressed|text-on-primary|outline-focus-ring|text-action|text-action-hover|bg-action-subtle)$"`

**C21** - Fora dos oito de plataforma, toda variável de cor do CSS compilado resolve igual em
App Light e Painel Light, e igual em App Dark e Painel Dark.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "platform changes only the platform tokens F21"`

**C22** - Só `[data-platform='app']` aparece como seletor de plataforma no CSS compilado, e o
`<html>` de `apps/backoffice/app/layout.tsx` não tem `data-platform` nem `data-theme`.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "unknown or absent platform is Painel F22"`

**C23a** - `PlatformEnum` tem `PANEL = 'panel'` e `APP = 'app'`, exportado por
`@church/ui/models`.
Proof: `npm test -w @church/ui -- src/storybook-theme.spec.ts -t "PlatformEnum F23"`

**C23b** - O Storybook declara o global `platform` com os itens de `PlatformEnum`. O
`ThemeDecorator`, renderizado com os globals de tema e plataforma, põe `data-platform="app"` no
`<html>` para `app`. Aplicar `panel` remove o atributo, e `data-theme`
segue o tema.
Proof: `npm test -w @church/ui -- src/storybook-theme.spec.ts -t "platform toolbar F23"`
Proof: `npm test -w @church/ui -- src/storybook-decorator.spec.tsx -t "theme decorator F23"`

### S10 - Lacunas: tipografia · 4 arquivos · ~6k

**C24** - As variantes `f3l`, `p2l`, `n1` e `n2` resolvem família, peso, tamanho e entrelinha
do critério 24, sem `text-transform`. As tags são `span`, `p`, `span` e `span`.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "typography variant matches Figma F24"`
Proof: `npm test -w @church/ui -- Typography.spec -t "renders the Figma tag F24"`

**C25** - As 16 variantes existentes resolvem os valores do critério 25 (a mesma tabela de 20
linhas).
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "typography variant matches Figma F24"`

### S11 - Lacunas: logo · 4 arquivos · ~40k (arte SVG)

**C26a** - `variant` `vertical`, `horizontalStacked` e `acronym` renderizam o `viewBox` dos SVGs
Light exportados do Figma: `0 0 67 52`, `0 0 79 41` e `0 0 122 41`, com 35, 35 e 9 paths. O anel fica em `fill-brand-*`, e o logotipo, em `fill-current`.
Proof: `npm test -w @church/ui -- Logo.spec -t "lockup F26"`

**C26b** - O nome acessível padrão é "Igreja Batista Filadélfia de Canoas" em todos os
lockups, e um `label` passado vence.
Proof: `npm test -w @church/ui -- Logo.spec -t "accessible name F26"`

**C27** - A story `Lockups` renderiza os cinco lockups em fundo claro e os cinco em fundo
escuro. O contêiner escuro tem `text-on-brand`.
Proof: `npm test -w @church/ui -- Logo.spec -t "lockups story F27"`

### S12 - Lacunas: layout · 3 arquivos · ~4k

**C28a** - As 12 variáveis de layout resolvem o valor de Painel Desktop no `:root` e o de App
sob `[data-platform='app']` (tabela do critério 28).
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "layout token .* F28"`

**C28b** - `layout` em `@church/tokens` tem os quatro modos com os valores de Tablet e Mobile do
critério 28.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "layout modes F28"`

**C28c** - Existe um utilitário de espaçamento por variável de layout, sem colchete, e ele
resolve a variável.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "layout utility .* F28"`

### S13 - Lacunas: movimento e camadas · 4 arquivos · ~6k

**C29a** - `motion` exporta as durações 150, 200 e 280 e o easing
`cubic-bezier(0.32, 0.72, 0, 1)`. `layer` exporta 41, 50, 52, 55 e 60.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "motion and layer tokens F29"`

**C29b** - `ease-panel` resolve `cubic-bezier(0.32, 0.72, 0, 1)`, e as variáveis de duração
resolvem 150ms, 200ms e 280ms.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "ease-panel and motion durations F29"`

**C30** - Cada classe de `LAYER` é `z-<layer[nome]>`, e o CSS compilado dá esse `z-index`.
Drawer, MenuDrawer, Dialog e BottomSheet renderizam a classe da sua camada.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "layer classes match tokens F30"`
Proof: `npm test -w @church/ui -- Drawer.spec -t "drawer layer F30"`
Proof: `npm test -w @church/ui -- MenuDrawer.spec -t "drawer layer F30"`
Proof: `npm test -w @church/ui -- Dialog.spec -t "dialog layer F30"`
Proof: `npm test -w @church/ui -- BottomSheet.spec -t "sheet layer F30"`

**C30b** - Os literais de `LAYER` são `z-41`, `z-50`, `z-52`, `z-55` e `z-60`, e o token `layer` de
`packages/tokens` vale 41, 50, 52, 55 e 60, os dois fixados na spec. Uma troca combinada de
`LAYER` e do token não passa despercebida.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "layer literals are pinned F30"`

### S14 - Fora de escopo por decisão do usuário

**C31** - Fora de escopo por decisão do usuário (18/11/2026); sem prova.

**C32** - Fora de escopo por decisão do usuário (18/11/2026); sem prova.

### S15 - Lacunas: documentação e links · 6 arquivos · ~12k

**C33** - A tabela Foundations de `docs/figma/links.md` tem os dez nós do pedido.
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "foundations links F33"`

**C34** - `parameters.design` de Logo, Typography e Icon aponta `14079:205`, `14069:223` e
`14288:34306`.
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "Logo|Typography|Icon"`

**C35** - `figma-components.md` tem:

- os 20 estilos de texto com a variante de cada um;
- os semânticos em duas tabelas com quatro colunas de modo (Painel Light, Painel Dark, App Light e
  App Dark), todas preenchidas com cor; as linhas `action/*` diferem entre Painel e App;
- as linhas de `dimension` e `layout` dentro da tabela Variables, sem linha em branco que as
  separe do cabeçalho;
- `3xl` e `full` em Radius.
  Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "foundations mapping doc F35"`

**C36** - `color-system.md` cita `data-platform`, `data-theme` e
`@church/tokens/styles/root.css`, e não cita mais `colors.css`.
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "color system doc F36"`

**C36b** - `.tasks/lamb-notas-para-o-designer.md` registra a divergência da tabela "Layout por
modo" contra as variáveis da coleção `layout`.
Proof: `grep -n "Layout por modo" .tasks/lamb-notas-para-o-designer.md`

**C36c** - `.tasks/lamb-notas-para-o-designer.md` registra que os SVGs Dark do Logo têm o anel
branco, contra a regra da página Logo.
Proof: `grep -n "anel branco" .tasks/lamb-notas-para-o-designer.md`

### S16 - Invariantes · repo inteiro

**C37** - Os valores de cor são provados contra o `styles.css` compilado, nos quatro modos.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "themed utility"`

**C38** - Nenhum arquivo de `packages/ui/src` ou `apps/backoffice` usa `text-size-10`.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "no 11px text size F06"`

**C39** - Nenhum valor arbitrário de Tailwind nem cor inline nos arquivos tocados.
Proof: `npm run lint`

**C40** - Typecheck, lint e testes passam em todos os workspaces, com as specs dos componentes
alterados verdes.
Proof: `npm run verify`

## Swept

- validation: existing - uniões TS de `variant` e `IconName` (typecheck no C40).
- failure modes: C22.
- idempotency: not in scope - CSS e componentes puros.
- authorization: not in scope - sem dado protegido.
- concurrency: C21 e C22 (ordem da cascata entre `[data-theme]` e `[data-platform]`).
- data lifecycle: not in scope - nada persistido.
- dependency failure: existing - Oswald variável via `next/font` cobre os pesos 500 e 700.
- state transitions: C23b (troca de plataforma em tempo de execução).
- observability: not in scope - sem diagnóstico em runtime.

## Coverage

| Set (size)                         | Member -> proof                                                                                              | Unproven |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------ | -------- |
| quatro modos (4)                   | Painel Light · Painel Dark · App Light · App Dark, tabela `THEMED` em C37 (as quatro colunas por utilitário) | -        |
| semânticos de plataforma (8)       | tabela de C20, uma linha por utilitário                                                                      | -        |
| bases de alfa (11)                 | C2, table-driven sobre as 11                                                                                 | -        |
| sombras (16)                       | C8, table-driven sobre as 16                                                                                 | -        |
| variantes de `Typography` (20)     | C24/C25, table-driven sobre as 20                                                                            | -        |
| lockups do `Logo` (5)              | `full` · `symbol` (já provados) · `vertical` · `horizontalStacked` · `acronym`, C26a                         | -        |
| lockups (SVG exportado → arte) (3) | `vertical` · `horizontalStacked` · `acronym`, C26a contra os SVGs Light                                      | -        |
| camadas (5)                        | floating C11a–d · toast C12 · drawer, dialog e sheet C30                                                     | -        |
| variáveis de layout (12)           | C28a, table-driven sobre as 12                                                                               | -        |
| montagens que leem o tema (2)      | `apps/backoffice` (C22, layout sem atributo) · Storybook (C23b)                                              | -        |

- Checks que citam forma de contrato (atributos do tema): C20, C21, C22 e C23b. Cada um prova
  pelo CSS compilado ou pelo DOM, não por leitura do arquivo TS.
- Nenhum outro check afirma mais do que o caso que a prova exercita.

## Build (autor, 18/11/2026)

Não é a verificação: o Verifier é despachado pelo orquestrador sobre `git diff HEAD` mais os não
rastreados. Base: `48999fc`.

- As 52 provas `npm test` nomeadas acima rodaram uma a uma e todas passaram, cada uma com pelo
  menos um teste executado (nenhum filtro vazio). As provas `grep` de C36b e C36c encontram as
  linhas.
- `npm run verify` (raiz) terminou verde: `Tasks: 11 successful, 11 total`.
  - `@church/ui`: 56 suítes, 1406 testes passando.
  - `web`: 26 suítes, 256 testes passando.
  - O typecheck e o lint de todos os workspaces passaram.
- Specs antigas atualizadas para os valores novos do Figma (a task troca esses valores):
  - a tabela semântica e as sombras de `styles.spec.ts`;
  - `w-drawer` 650 → 1000;
  - `drawer-in` 250ms → 280ms com a curva de painel;
  - `z-30` → `z-52` nas specs de `Select` e `DateField`;
  - o nome acessível do `Logo`.

  Nenhuma asserção foi removida.

- Nenhuma chamada ao MCP do Figma depois do aviso do orquestrador.

## Correções da rodada 1 do Verifier (18/11/2026)

Itens de `.checks/figma-audit-foundations.verified.md`, corrigidos pelo autor. A verificação da
correção cabe ao orquestrador.

- **F1:** as linhas de space, size, layout, motion e z voltaram para dentro da tabela Variables
  (sem a linha em branco). A prova do C35 agora lê a tabela como um renderizador de Markdown faz e
  falha com a linha em branco. Para conferir, reintroduzi o defeito de propósito: 5 testes F35
  falharam; sem o defeito, 30 passam.
- **G1:** "accessible name F26" cobre os cinco lockups (`it.each`).
- **G2:** as duas tabelas de semânticos têm quatro colunas (Painel Light, Painel Dark, App Light e
  App Dark). Prova nova: "semantic table %s fills the four modes" exige as quatro colunas com cor em
  cada linha. Outra prova nova: "the action/\* rows differ between Painel and App".
- **W1:** C30b, "layer literals are pinned F30", fixa os literais de `LAYER` e os valores do token
  `layer`.
- **P1:** C18 ganha "gradient utility .\* resolves the brand colour F18", que cobre
  `from-brand-gradient-start` e `to-brand-gradient-end` nos quatro modos.
- **P2:** o critério 26 e o C26a usam os `viewBox` dos SVGs exportados (67×52, 79×41 e 122×41).
  A origem dessas medidas está em uma linha nova de `Decided` na task.
- **L1:** o `ThemeDecorator` passou a ser tipado só pelo campo que lê (`Pick<StoryContext,
'globals'>`). A spec nova `src/storybook-decorator.spec.tsx`, "theme decorator F23", renderiza o
  decorator com os globals e confere `data-theme`, `data-platform` e as classes de fonte no
  `<html>`.
- `npm run verify` terminou verde: `Tasks: 11 successful, 11 total`.
  - `@church/ui`: 57 suítes, 1417 testes.
  - `web`: 26 suítes, 256 testes.

## Ciclo 2

A reauditoria do passo 5 achou três inconsistências, e o usuário mandou corrigir as três na etapa 1
(critérios 41 a 51 da task). As portas novas estão em `Decided` da task:

- `--color-action-primary` genérico;
- active do High Neutral com `action/primary-pressed`;
- `IconButton` com `size="medium"` por padrão.

A sombra do `MenuDrawer` foi para Out of scope (etapa 4, `47:336`/`47:338`).

### Landing (ciclo 2)

| One-way door                                | Literal shape                                                                                             | Alternative rejected                                                                    |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `action/primary` como cor genérica          | `--color-action-primary` nos quatro blocos de tema, para `border-`, `text-` e `inset-ring-action-primary` | um namespace por utilitário: três mapeamentos por modo para o mesmo token               |
| Active do Button neutral cheio              | `not-disabled:active:bg-action-primary-pressed`, só no High Neutral                                       | active igual ao hover (nota 11 do designer): o Figma tem a variável de active           |
| `IconButton` com `size = 'medium'`          | o padrão vai para o ícone clonado                                                                         | sem padrão: com o `Icon` em 24px, um botão médio teria ícone grande                     |
| Paginator mantém `text-primary` nos números | `compoundVariants` neutral + transparent com `text-primary` no repouso, hover e active                    | herdar o `text-action` do Flat Neutral: muda o Paginator sem a auditoria dele (etapa 3) |

O login usava `bg-canvas`, um utilitário que não existe no tema. Passou a usar `bg-page`, o fundo
de tela do Figma; o C5b aceita o login como fundo de tela.

### S17 - Ciclo 2: componentes em tokens de plataforma · 12 arquivos · ~30k

**C41** - O Button High Neutral usa `bg-action-primary`, `text-on-primary`, hover
`bg-action-primary-hover` e active `bg-action-primary-pressed`, e o mesmo vale para o
`IconButton`.
Proof: `npm test -w @church/ui -- Button.spec -t "High Neutral uses the platform tokens F41"`

**C42** - Os Buttons Low e Flat Neutral usam `text-action` e, no hover e no active,
`text-action-hover`. O Flat tem hover `bg-action-subtle`, e o Low mantém `bg-neutral-alpha/20`.
Proof: `npm test -w @church/ui -- Button.spec -t "Low and Flat Neutral use text-action F42"`
Proof: `npm test -w @church/ui -- IconButton.spec -t "shares the button matrix: (ghost|transparent) \+ neutral"`

**C43** - O Checkbox `default` marcado ou indeterminado tem `border-` e `bg-action-primary`, e o
glifo `text-on-primary`. O `error` e o `success` não mudam: o `success` segue
`border-green-83 bg-positive-solid`, sem `text-on-primary`.
Proof: `npm test -w @church/ui -- Checkbox.spec -t "platform tokens F43"`

**C44** - O Radio marcado tem `checked:border-action-primary`, e o ponto `text-action-primary`.
Proof: `npm test -w @church/ui -- Radio.spec -t "platform tokens F44"`
Proof: `npm test -w @church/ui -- RadioGroup.spec -t "platform tokens F44"` (a borda do cartão
`card` marcado segue `border-neutral-999 inset-ring-neutral-999`)

**C45** - O FilterChip aplicado tem `border-action-primary`.
Proof: `npm test -w @church/ui -- FilterChip.spec -t "platform tokens F45"`

**C46** - No DatePicker, o anel de hoje é `inset-ring-action-primary`, e o dia selecionado é
`bg-action-primary text-on-primary hover:bg-action-primary-hover`.
Proof: `npm test -w @church/ui -- DatePicker.spec -t "today \(C86\)|single selection \(C88\)"`

**C47** - `border-action-primary`, `text-action-primary` e `inset-ring-action-primary` resolvem
`action/primary` nos quatro modos (o anel também: `#27272F`, `#FFFFFF`, `#3175D4`, `#4994FF`), e o C21 trata `--color-action-primary` como token de
plataforma.
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "F47"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "platform changes only the platform tokens F21"`

### S18 - Ciclo 2: alturas do Logo · 4 arquivos · ~8k

**C48** - O Logo Horizontal do SideMenu expandido tem `h-8` (32px).
Proof: `npm test -w @church/ui -- SideMenu.spec -t "head with logo \(C8\)"`

**C49** - O login do backoffice mostra o Logo Horizontal (`viewBox 0 0 119 40`) com `h-10` (40px)
sobre `bg-page`.
Proof: `npm test -w web -- app/login/LoginPage.spec.tsx -t "F49"`

### S19 - Ciclo 2: tamanho padrão do Icon · 9 arquivos · ~20k

**C50** - O `Icon` sem `size` tem `text-icon-24!`.
Proof: `npm test -w @church/ui -- Icon.spec -t "defaults to 24px, the Figma Icons standard F50"`

**C51** - Os ícones que dependiam do padrão antigo ficam em 20px:

- o ícone do item de menu;
- a seta do select de tamanho de página;
- as setas dos selects de mês e ano;
- os ícones de contato do `MemberDrawer`;
- o ícone de um `IconButton` sem `size`.

Proof: `npm test -w @church/ui -- -t "F51"`
Proof: `npm test -w web -- "app/\(panel\)/people/PeoplePage.spec.tsx" -t "F51"`

| Set (size)                                       | Member -> proof                                                                                                                                                   | Unproven |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| componentes da tabela Components de Temas (7)    | Button High C41 · Button Low/Flat C42 · Checkbox C43 · Radio C44 · FilterChip C45 · dia do DatePicker C46 · `_mol_painel_menu_item` sem marca hoje (Out of scope) | -        |
| ícones sem `size` e sem pai que redimensiona (5) | MenuItem · PageSizeSelect · selects do DatePicker · MemberDrawer · IconButton, todos em C51                                                                       | -        |

### Build do ciclo 2 (autor, 19/11/2026)

- As 14 provas do ciclo 2 rodaram uma a uma e todas passaram, cada uma com testes executados.
- `npm run verify` terminou verde: `Tasks: 11 successful, 11 total`.
  - `@church/ui`: 57 suítes, 1436 testes.
  - `web`: 26 suítes, 258 testes.
- Specs antigas foram ajustadas aos valores do ciclo 2 (mudança aprovada pelo usuário). Nenhuma
  asserção foi removida.
  - `neutral-999` / `neutral-00` / `text-primary` dos Buttons neutros passaram a
    `action-primary` / `on-primary` / `text-action` nas specs de Button, IconButton, Cell, Dialog,
    Drawer, MenuDrawer, BottomSheet, FilterBar, Select, Page e Toast.
  - Checkbox, Radio, FilterChip e DatePicker usam os tokens de plataforma.
  - SideMenu `h-9` passou a `h-8`.
  - A linha neutral cheia saiu da matriz do Button e do IconButton e ganhou testes próprios (F41),
    porque o active agora difere do hover.

### Reforço das provas (Verifier do ciclo 2, 19/11/2026)

- **G-c2-1:** o anel `inset-ring-action-primary` do C47 agora é provado nos quatro modos.
- **P-c2-1:** o C43 prova que o `success` não muda. O C44 prova que a borda do cartão `card` não
  muda, em `RadioGroup.spec`, porque o `variant="card"` vem do grupo.
- **W2:** a prova do C35 confere o cabeçalho das quatro colunas (Painel Light, Painel Dark, App
  Light e App Dark) nas duas tabelas de semânticos.
- Não houve mudança em código de produção.
- `npm run verify` terminou verde: `Tasks: 11 successful, 11 total`.
  - `@church/ui`: 57 suítes, 1437 testes.
  - `web`: 26 suítes, 258 testes.

## Ciclo 3

A segunda reauditoria do passo 5 achou uma inconsistência, e o usuário mandou corrigir na etapa 1
(critério 52 da task; fonte: Temas `14194:719`, tabela Components, linha "Todos os controles ·
Anel de foco · `focus/ring`"). Nenhuma porta nova: troca de uma classe por um token que já
existe.

### S20 - Ciclo 3: anel de foco da alça da Table · 3 arquivos · ~6k

**C52** - A alça "Reordenar coluna …" da `Table` tem `focus-visible:ring-focus-ring`, sem
`focus-visible:ring-neutral-999`. O anel compilado resolve `#27272F`, `#FFFFFF`, `#3175D4` e
`#4994FF` nos quatro modos.
Proof: `npm test -w @church/ui -- Table.spec -t "drag handle focus ring is the platform focus/ring F52"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "table drag handle ring resolves focus/ring in the four modes F52"`

- `npm run verify` terminou verde: `Tasks: 11 successful, 11 total`.
  - `@church/ui`: 57 suítes, 1439 testes.
  - `web`: 26 suítes, 258 testes.
