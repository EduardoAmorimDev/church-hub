# Etapa 3 — Molecules: molecules do `@church/ui` alinhadas ao Figma Lamb

Profile: `light` (o `AGENTS.md` não declara perfil). Handoff `off`, por ordem do orquestrador: cada
lote roda num único agente, sem subagentes, e o Verifier é despachado pelo orquestrador depois do
último lote. Cada lote acrescenta a sua seção a este arquivo.

Commits: nenhum. O orquestrador faz um commit único por etapa.

Sources:

- `.tasks/figma-audit-molecules.md`: critérios 1 a 210 com os valores literais; `Decided` com as
  portas do plano e as 6 respostas do usuário (01/12/2026); `Out of scope` com o destino de cada
  item; `Unresolved`: `None`.
- Figma `7I9GnO3cTPpaJPOUfFsI9t` é **binding for the interface**: as 27 páginas de molecules (32
  a 58) e os component sets listados em `Sources` da task. Valores transcritos na task.
- Usuário, 01/12/2026, via orquestrador: as 6 perguntas `open` respondidas (Tabs nos dois modos,
  `Progress` 6px e `Avatar` 64px nos atoms, Toast `info` sem ícone, `◇ Event` fora, Breadcrumb
  com primeiro, "…" e os dois últimos, título da TopBar em `<h1>`).

Convenção das provas: cada teste leva no nome a tag `Mnnn` do critério (três dígitos, `M001` a
`M210`), única como substring. Comando: `npm test -w @church/ui -- <arquivo> -t "<tag>"`, ou
`npm test -w web -- <arquivo> -t "<tag>"` no backoffice (`apps/backoffice`, workspace `web`).
Toda prova de classe tem um teste gêmeo em `packages/ui/src/styles.spec.ts` com a mesma tag, que
compila a classe contra o `styles.css` real (padrão `declOf`/A89), e a varredura `MSWEEP` compila
toda classe literal dos arquivos tocados.

## Lote 1 (critérios 1–31)

Tier e família de campos. Estimativa de leitura: ~95k tokens, abaixo do orçamento de 150k, numa
única passada.

- **Base da feature:** `334d204`.
- **Diff a verificar:** `git diff HEAD` mais os arquivos não rastreados (`git status --short`).
- **Rastreados mas fora deste lote:** nenhum; a árvore estava limpa em `334d204`, exceto o
  próprio `.tasks/figma-audit-molecules.md`.

### Out of scope (lote 1)

- Critérios 32 a 210: lotes 2 a 4. Em especial o `loading` dos campos (69, 70), o `Label` com
  `state` como critério próprio (91, aqui só o necessário para 8, 9, 10 e 19), o espaço do ícone
  de estado depois do adorno (92), os links do Figma das stories e de `figma-links.spec.ts`
  (206) e as linhas de `figma-components.md` (94 a 97, 207). Os caminhos de import dessas linhas
  mudam aqui, porque o critério 4 exige que nenhum arquivo cite os antigos.
- Conteúdo do `DatePicker` (etapa 4): só muda o tier. O `selectBox` de 32px dele fica como está.
- `Paginator` além da altura do critério 5: larguras, textos e setas são dos critérios 59 a 65.

### Landing (lote 1)

Toca `packages/ui/src/components/{atoms,molecules,organisms}` (Field, TextField, TextArea,
SearchField, Label, HelperText, Checkbox, RadioGroup, Paginator, DatePicker, Select, DateField),
`components/utils/fieldControl.ts`, as stories e specs que importam esses caminhos,
`figma-links.spec.ts`, `styles.spec.ts`, três telas do backoffice e as linhas de caminho de
`figma-components.md` e `docs/figma/links.md`. Reusa `fieldControl`, `fieldText`,
`getClonedResizedIcons` (`sizeStep="forward"`), `TYPOGRAPHY_VARIANTS`, o utilitário `scrollbar` e
os aliases `--color-danger-solid`/`--color-positive-solid` da etapa 2; nenhum token novo.

| One-way door                                    | Literal shape                                                                                                                                                              | Alternative rejected                                                                                                               |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Portas do plano (task, `Decided`)               | as linhas de `Decided` de `.tasks/figma-audit-molecules.md` que tocam os critérios 1 a 31 (tier dos campos, `Label`/`HelperText` atoms, tier do `DatePicker`), sem mudança | -                                                                                                                                  |
| `HelperText` sem `size` (descoberta no build)   | `HelperText({ state?: 'default' \| 'error' \| 'success' })`, sempre `<p>` em `p2`; o campo em sucesso passa `state="default"` (critério 19), só o `Checkbox` usa `success` | Manter `size` no atom: o critério 18 fixa `p2` nos três tamanhos, e um `size` sem efeito seria API morta                           |
| Estado do rótulo (descoberta no build)          | `Label.state: 'default' \| 'error' \| 'success' \| 'disabled'`, decidido pelo campo (`disabled` vence o estado), já com a forma do critério 91                             | Cor passada por `className`: cada campo repetiria a regra de cor, e o asterisco e o "Opcional" herdariam a cor errada              |
| Ícone de estado também no `Select` (descoberta) | o `Select` em `error`/`success` termina a caixa no mesmo ícone do `Field`, depois do chevron, e pinta o rótulo como o critério 19                                          | Só no `Field`: o critério 5 diz que a caixa vale para o `Select`, e o critério 8 define o ícone como parte da caixa                |
| Chevron do `DateField` (descoberta no build)    | o botão do calendário mostra `expand_more` (gira 180° aberto, como o `Select`), e a caixa começa com `event` decorativo                                                    | Manter `calendar_month` no fim: repetiria o ícone de calendário do começo; o critério 13 cita "o chevron do DateField"             |
| `Select` de `MemberFormDialog` (descoberta)     | o `size="medium"` do critério 27 vai no `Select` "Gênero", o único `Select` do formulário                                                                                  | Procurar um `Select` de status: não existe no `MemberFormDialog`; a intenção do critério é manter a altura dos `TextField` ao lado |
| Opções do `Select` nos dois modos (descoberta)  | popover e `BottomSheet` usam a mesma opção: `min-h-11`, `px-3 py-2`, `rounded-lg`, `p2l`; `OPTION_DENSITY` (40/44) sai                                                     | Só o popover: o critério 25 diz "nos dois tipos de plataforma", e no App a lista abre no `BottomSheet`                             |

- Nada mais neste lote é difícil de reverter.

### Checks (lote 1)

#### S1 - Tier e caminhos · ~40 arquivos (moves) · ~25k

**C1** - `TextField`, `TextArea`, `SearchField` e `Field` resolvem em `@church/ui/molecules/*`; as
pastas de `atoms` não existem
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "M001"`

**C2** - `Label` e `HelperText` são atoms; `atoms/TextField/components` não existe; um só
`HelperText` com `state` `default`/`error`/`success` em `text-secondary`/`text-danger`/
`text-positive`; o `Checkbox` importa `@church/ui/atoms/HelperText`
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "M002"`
Proof: `npm test -w @church/ui -- src/components/atoms/HelperText/HelperText.spec.tsx -t "M002"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M002"`

**C3** - `DatePicker` resolve em `@church/ui/organisms/DatePicker`; `molecules/DatePicker` não
existe; `DateField` e `styles.spec.ts` importam o caminho novo
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "M003"`

**C4** - nenhum arquivo de `packages/`, `apps/backoffice` ou `docs/` cita
`@church/ui/atoms/(TextField|TextArea|SearchField|Field)`, `TextField/components` ou
`molecules/DatePicker`; as stories têm os `title` novos; o backoffice compila
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "M004"`
Proof: `npx turbo run typecheck --force`

#### S2 - Caixa dos campos · ~12 arquivos · ~30k

**C5** - `small` 40px (`h-10 rounded-lg px-3 py-1.5`) no `Field`, no `Select` e no seletor de
linhas do `Paginator`; `medium` e `large` sem mudança
Proof: `npm test -w @church/ui -- src/components/molecules/Field/Field.spec.tsx -t "M005"`
Proof: `npm test -w @church/ui -- src/components/organisms/Select/Select.spec.tsx -t "M005"`
Proof: `npm test -w @church/ui -- src/components/molecules/Paginator/Paginator.spec.tsx -t "M005"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M005"`

**C6** - repouso: borda 1px `border-emphasis`
Proof: `npm test -w @church/ui -- src/components/molecules/Field/Field.spec.tsx -t "M006"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M006"`

**C7** - hover sem foco: `border-default`
Proof: `npm test -w @church/ui -- src/components/molecules/Field/Field.spec.tsx -t "M007"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M007"`

**C8** - erro: borda e anel 1px `danger-solid`, rótulo `text-danger`, ícone `error_outline`
`text-secondary` no fim da caixa
Proof: `npm test -w @church/ui -- src/components/molecules/TextField/TextField.spec.tsx -t "M008"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M008"`

**C9** - sucesso: borda e anel 1px `positive-solid`, rótulo `text-positive`, ícone `check_circle`
`text-secondary`
Proof: `npm test -w @church/ui -- src/components/molecules/TextField/TextField.spec.tsx -t "M009"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M009"`

**C10** - desabilitado: borda transparente, fundo `bg-subtle`; valor, placeholder, ícones, rótulo
e "Opcional" em `text-disabled`; asterisco `text-danger`
Proof: `npm test -w @church/ui -- src/components/molecules/TextField/TextField.spec.tsx -t "M010"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M010"`

**C11** - foco: borda e anel 1px `focus-ring`; valor `text-primary`
Proof: `npm test -w @church/ui -- src/components/molecules/Field/Field.spec.tsx -t "M011"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M011"`

**C12** - placeholder `text-placeholder` (Field e valor vazio do `Select`)
Proof: `npm test -w @church/ui -- src/components/molecules/Field/Field.spec.tsx -t "M012"`
Proof: `npm test -w @church/ui -- src/components/organisms/Select/Select.spec.tsx -t "M012"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M012"`

**C13** - ícones da caixa 20/24/28 (`small`/`medium`/`large`): adornos, olho da senha, limpar da
busca, chevron do `Select` e do `DateField`, ícones de estado
Proof: `npm test -w @church/ui -- src/components/molecules/Field/Field.spec.tsx -t "M013"`
Proof: `npm test -w @church/ui -- src/components/molecules/SearchField/SearchField.spec.tsx -t "M013"`
Proof: `npm test -w @church/ui -- src/components/organisms/Select/Select.spec.tsx -t "M013"`
Proof: `npm test -w @church/ui -- src/components/organisms/DateField/DateField.spec.tsx -t "M013"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M013"`

**C14** - `readOnly`: valor peso 500 `text-primary` em `f3`/`f2`/`f1`, sem borda nem padding
Proof: `npm test -w @church/ui -- src/components/molecules/Field/Field.spec.tsx -t "M014"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M014"`

#### S3 - Rótulo e ajuda · ~8 arquivos · ~12k

**C15** - rótulo `p3` (`small`) e `p1` (`medium`/`large`) em `text-primary`; asterisco
`text-danger` a 4px
Proof: `npm test -w @church/ui -- src/components/atoms/Label/Label.spec.tsx -t "M015"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M015"`

**C16** - "Opcional" sem parênteses, no estilo do rótulo, `text-secondary`, à direita; o ícone de
ajuda vem depois dele
Proof: `npm test -w @church/ui -- src/components/atoms/Label/Label.spec.tsx -t "M016"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M016"`

**C17** - ícone de ajuda `info` preenchido `text-secondary`: 16/20/18px
Proof: `npm test -w @church/ui -- src/components/atoms/Label/Label.spec.tsx -t "M017"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M017"`

**C18** - ajuda e erro em `p2` nos três tamanhos, sem ícone; `HelperText` do `Checkbox` em
semânticos
Proof: `npm test -w @church/ui -- src/components/molecules/TextField/TextField.spec.tsx -t "M018"`
Proof: `npm test -w @church/ui -- src/components/atoms/Checkbox/Checkbox.spec.tsx -t "M018"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M018"`

**C19** - erro: rótulo `text-danger` (não o asterisco nem o "Opcional"), ajuda `text-danger`;
sucesso: rótulo `text-positive`, ajuda `text-secondary`
Proof: `npm test -w @church/ui -- src/components/molecules/TextField/TextField.spec.tsx -t "M019"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M019"`

#### S4 - TextArea · 3 arquivos · ~6k

**C20** - repouso: borda 1px `border-default`, fundo `bg-surface`
Proof: `npm test -w @church/ui -- src/components/molecules/TextArea/TextArea.spec.tsx -t "M020"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M020"`

**C21** - hover: fundo `bg-hover`, borda `border-default`
Proof: `npm test -w @church/ui -- src/components/molecules/TextArea/TextArea.spec.tsx -t "M021"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M021"`

**C22** - foco `bg-subtle` + 2px `focus-ring`; erro `bg-subtle` + 2px `danger-solid`;
desabilitado `bg-subtle` + 1px `border-default`
Proof: `npm test -w @church/ui -- src/components/molecules/TextArea/TextArea.spec.tsx -t "M022"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M022"`

**C23** - rótulo `p1`, texto `p0`, placeholder `text-placeholder`, contador `p3` `text-secondary`
Proof: `npm test -w @church/ui -- src/components/molecules/TextArea/TextArea.spec.tsx -t "M023"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M023"`

#### S5 - Select · 4 arquivos · ~20k

**C24** - painel `rounded-xl`, `p-1`, borda 1px `border-default`, `bg-surface`
Proof: `npm test -w @church/ui -- src/components/organisms/Select/Select.spec.tsx -t "M024"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M024"`

**C25** - opção `min-h-11` nos dois modos, `px-3 py-2`, `rounded-lg`, `p2l` `text-primary`, sem
`font-medium`
Proof: `npm test -w @church/ui -- src/components/organisms/Select/Select.spec.tsx -t "M025"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M025"`

**C26** - o popover vem depois da ajuda, ancorado na raiz do campo (não cobre a ajuda)
Proof: `npm test -w @church/ui -- src/components/organisms/Select/Select.spec.tsx -t "M026"`

**C27** - `Select` sem `size` é `large`; o `MemberFormDialog` passa `size="medium"`
Proof: `npm test -w @church/ui -- src/components/organisms/Select/Select.spec.tsx -t "M027"`
Proof: `npm test -w web -- people/MemberFormDialog.spec.tsx -t "M027"`

**C28** - a lista do popover usa `scrollbar`
Proof: `npm test -w @church/ui -- src/components/organisms/Select/Select.spec.tsx -t "M028"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M028"`

#### S6 - SearchField e DateField · 4 arquivos · ~10k

**C29** - `SearchField` sem `size` é `medium`; ícone `search` 20/24/28; placeholder
`text-placeholder`
Proof: `npm test -w @church/ui -- src/components/molecules/SearchField/SearchField.spec.tsx -t "M029"`

**C30** - `DateField`: caixa da família (5 a 19), `event` no começo, máscara `dd/mm/aaaa`, ajuda
"Use dia, mês e ano."
Proof: `npm test -w @church/ui -- src/components/organisms/DateField/DateField.spec.tsx -t "M030"`

**C31** - `DateField` sem `size` é `medium` (48px)
Proof: `npm test -w @church/ui -- src/components/organisms/DateField/DateField.spec.tsx -t "M031"`

#### Varredura do lote

**MSWEEP** - toda classe literal dos arquivos tocados no lote gera CSS
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "MSWEEP"`

### Swept (lote 1)

- validation: C30 (máscara e ajuda do `DateField`); existing - validação de data do `DateField`
- failure modes: n/a - componentes de apresentação, nenhuma chamada falível
- idempotency and retry: n/a - nada é enviado
- authorization: n/a - sem dado nem ação protegida
- concurrency and ordering: n/a
- data lifecycle: n/a - nada é persistido
- external-dependency failure: n/a
- state transitions: C8, C9, C10, C11 (repouso → hover → foco → erro/sucesso → desabilitado)
- observability: n/a - o repositório não tem telemetria de UI

### Fim do lote 1

- **Fronteira:** C1 a C31 e MSWEEP fechados, sem commit; o estado é `git diff HEAD` mais os não
  rastreados sobre `334d204`. As remoções e mudanças de pasta foram feitas com `git mv`/`git rm`,
  então aparecem preparadas no índice.
- **Decidido pelo usuário no meio do build:** só as 6 respostas que fecharam o plano (task,
  `Decided`).
- **Abandonado:** `OPTION_DENSITY` (40/44 por plataforma) saiu do `Select/data`; nada mais foi
  tentado e descartado.
- **Para os próximos lotes:** os links do Figma das stories da família de campos, do `Select` e do
  `DateField` continuam nos nós antigos ou ausentes, porque `figma-links.spec.ts` (A84 e C57 do
  lote 4 da etapa Lamb) os fixa; o critério 206 os troca. A lista `STAGE_3_SOURCES` de
  `styles.spec.ts` recebe os arquivos de cada lote. `docs/constitution.md` (linha 166) ainda cita
  `components/atoms/Field/Field.tsx`; mudar a constituição pede emenda com versão, decisão do dono.

## Lote 2 (critérios 32–98)

As molecules que já existem (Alert, Toast, EmptyState, ListItem, RadioGroup, Tabs, StatCard,
Paginator, Breadcrumb), o pulso do esqueleto, o `loading` dos campos e os critérios restantes da
família de campos. Estimativa de leitura: ~120k tokens (componentes ~55k, specs ~45k,
`styles.spec.ts` ~20k), abaixo do orçamento de 150k, numa única passada (`handoff: off`).

- **Base da feature:** `334d204`.
- **Diff a verificar:** `git diff HEAD` mais os não rastreados, sobre o lote 1 (também sem
  commit). Os arquivos que só o lote 1 tocou ficam fora deste lote.

### Out of scope (lote 2)

- Critério 96 (trocar os nós antigos das linhas de `figma-components.md` pelas páginas): conflita
  com A84/A85 de `figma-links.spec.ts`, que exigem na linha do doc o mesmo nó do link da story
  (`13805:425` no Toast, `13607:2572` no Paginator…). As stories só trocam de nó no critério 206;
  o 96 vai junto, no lote 4. Os critérios 94, 95 e 97 só acrescentam texto e linhas, não
  conflitam e ficam neste lote.
- Links do Figma nas stories (206): continuam como estão, inclusive o da `Tabs` (Backoffice
  `141-4446`), que o `Tabs.spec.tsx` fixa até o lote 4.
- Molecules novas (99 a 205) e o `◇ Event` do DayPicker.
- `Avatar` com `motion-safe:`: o critério 68 muda a duração do utilitário que o `Avatar` usa, e o
  `Avatar` passa a 1,5 s sem mudar de classe; prefixar `motion-safe:` nele é mudança do atom
  (etapa 2), fica registrada como pendência.

### Landing (lote 2)

Toca as nove molecules existentes, `Field`/`TextField`/`TextArea`/`SearchField`, `Select`,
`DateField`, `List` (pulso), `components/utils` (`fieldControl.ts`, novo `skeleton.ts`, novo
`feedbackButton.ts`), `styles.css` (pulso), `styles.spec.ts`, `figma-components.md` e, no
backoffice, `lib/http.ts`, `LoginPage.tsx` e `PeoplePage.tsx` com as specs que os mocks tocam.
Reusa `CountBadge`, `IconButton`, `buttonBase`, `TYPOGRAPHY_VARIANTS`, `fieldControl`,
`FIELD_ICON_SIZE` e os semânticos da etapa 1; nenhum token novo.

| One-way door                                  | Literal shape                                                                                                                                                                                                                  | Alternative rejected                                                                                                                                     |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Portas do plano (task, `Decided`)             | as linhas de `Decided` que tocam 32 a 98 (ações do Alert e do Toast, `loading`, pulso 1,5 s, sombra do Toast, raio do item do Breadcrumb, `SubInfo`, Tabs nos dois modos, Toast `info`, reticências), sem mudança              | -                                                                                                                                                        |
| `SKELETON_PULSE` sobe para `@church/ui/utils` | `components/utils/skeleton.ts` exporta `SKELETON_PULSE = 'motion-safe:animate-skeleton-pulse'`; `organisms/List/data` reexporta                                                                                                | Importar de `organisms/List/data` nas molecules e campos: uma molecule importaria um organism                                                            |
| Botão das ações do Alert e do Toast           | `feedbackButton` (`tv`) em `@church/ui/utils`, `variant: 'primary' \| 'secondary'`: `h-8 px-3 rounded-lg` + `f3`; o `Alert` e o `Toast` desenham `<button>` com ele                                                            | Reusar o `Button` `small`: mede 40px (o Figma trocou por 32 em 15/11/2026); criar um atom `FeedbackButton`: API pública nova para um nó privado do Figma |
| Sombra do Toast                               | a classe é `shadow-elevation-low-bottom-24` (Figma `elevation/low/bottom`, nome da etapa 1); o plano escreve `shadow-elevation-low-bottom`                                                                                     | Criar o alias `shadow-elevation-low-bottom`: duplicaria o token da etapa 1                                                                               |
| Fechamento automático do Toast                | `autoClose` por toast em `toast.*`: 5000 sem `action`, 8000 com; o contêiner fica em 5000 e `limit={2}`                                                                                                                        | Só o `autoClose` do contêiner: não distingue toast com ação                                                                                              |
| API das `Tabs`                                | `TabsProps = { label; items: LinkTab[] } \| { label; items: PanelTab[]; value: string; onChange(value) }`; `LinkTab = { label; href; current?; count?; disabled? }`, `PanelTab = { label; value; panelId; count?; disabled? }` | Um item só com `href?`/`value?`: aceitaria itens misturados e `aria-controls` sem painel                                                                 |
| `StatCard` clicável                           | raiz `<a>` com `href`, `<button>` com `onClick` (`aria-pressed` = `pressed`), senão `<article>`; nome por `aria-labelledby` no rótulo, ou o `aria-label` do consumidor; clicável não desenha o botão de `help`                 | Manter o `help` no card clicável: botão dentro de link ou botão é HTML inválido                                                                          |
| Esqueleto dos campos                          | `loading?: boolean` em `TextField`, `TextArea`, `Select` e `DateField`; o bloco vem de `fieldSkeleton({ size })` em `fieldControl.ts` (`h-25 rounded-2xl` no `TextArea`), `<div aria-busy="true">`                             | `loading` no `Field`: o rótulo e a ajuda ficam fora dele, e o `Field` puro não tem caso de uso de esqueleto                                              |
| Ícone de estado depois do adorno              | com `endAdornment` e ícone de estado, os dois ficam num `<span>` `gap-2`/`gap-3`/`gap-3.5` (`small`/`medium`/`large`)                                                                                                          | Mudar o `gap` da raiz do `Field`: afastaria também o adorno inicial do texto                                                                             |
| Contagem do `Paginator` compacto              | `variant: 'full' \| 'compact'`; o compacto usa "1–10 de 108" (sem "itens") e `IconButton` ghost neutral `medium`                                                                                                               | Esconder partes do `full` por CSS: o leitor de tela leria o que não aparece                                                                              |

Portas descobertas durante o build (registradas aqui ao serem decididas):

| One-way door                              | Literal shape                                                                                                                                                | Alternative rejected                                                                                                             |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| Vazio da `List` segue o `inline` do Figma | a `List` continua pedindo `EmptyState variant="inline" size="small"`, que agora é a linha tracejada (C44); o teste C50 da `List` passa a conferir a linha    | Trocar a `List` para `page`: 360px de altura dentro de uma lista; manter a coluna antiga como variante oculta: o Figma não a tem |
| `bg-page` fora do fundo de tela (F05b)    | a lista de F05b em `styles.spec.ts` ganha `EmptyState.tsx`: o `inline` usa `bg/page` do nó `47:350`, que é branco, não bloco cinza                           | Usar `bg-surface`: contraria o nó; mudar F05b para aceitar qualquer molecule: perde a guarda da etapa 1                          |
| Exports de `@church/ui/molecules/Toast`   | sai `TOAST_TYPE_CLASSES` (a cor era por status); entram `ToastVariant`, `TOAST_ICON`, `TOAST_AUTO_CLOSE` e `TOAST_LIMIT`; nenhum consumidor usava o que saiu | Manter `TOAST_TYPE_CLASSES` com o mesmo valor nos quatro status: export morto                                                    |
| Nomes dos tipos das `Tabs`                | `TabItem` continua sendo o item com `href` (o backoffice o importa em `lib/navigation.ts`); o item de painel é `PanelTabItem`                                | Renomear para `LinkTab`/`PanelTab`: quebraria o import do backoffice sem ganho                                                   |
| Exceção da varredura MSWEEP               | `NOT_CLASSES = new Set(['bottom-right'])`: o `position` do `ToastContainer` parece utilitário e nunca vira classe                                            | Tirar `Toast.tsx` da varredura: deixaria as classes do botão de fechar sem prova                                                 |

- Nada mais neste lote é difícil de reverter.

### Checks (lote 2)

Tag do teste = `M0nn` do critério; `Cnn` = critério `nn`. Toda prova de classe tem o gêmeo
`M0nn` em `src/styles.spec.ts` (`LOT_2_CLASSES`), que compila a classe e confere o valor.

#### S7 - Alert · 3 arquivos + utils · ~10k

**C32** - título `f2` na cor do status (`text-positive`/`text-attention`/`text-danger`/`text-primary`)
Proof: `npm test -w @church/ui -- src/components/molecules/Alert/Alert.spec.tsx -t "M032"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M032"`

**C33** - descrição `p2l` `text-secondary`
Proof: `npm test -w @church/ui -- src/components/molecules/Alert/Alert.spec.tsx -t "M033"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M033"`

**C34** - borda 1px `green-17`/`yellow-17`/`red-17`/`border-default`; fundo do `info` `bg-surface`
Proof: `npm test -w @church/ui -- src/components/molecules/Alert/Alert.spec.tsx -t "M034"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M034"`

**C35** - ícone vazado 20px: `check_circle` `green-83`, `warning_amber` `yellow-83`, `report` `red-67`, `circle` `text-primary`
Proof: `npm test -w @church/ui -- src/components/molecules/Alert/Alert.spec.tsx -t "M035"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M035"`

**C36** - fechar 34×34 com padding 8; `close` 18px `text-secondary`
Proof: `npm test -w @church/ui -- src/components/molecules/Alert/Alert.spec.tsx -t "M036"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M036"`

**C71** - `layout="inline"`: texto `flex-1`, ações à direita com 16px, `max-w-180` (720); padrão `stacked`
Proof: `npm test -w @church/ui -- src/components/molecules/Alert/Alert.spec.tsx -t "M071"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M071"`

**C72** - ações: botões de 32px, padding 0/12, raio 8, `f3`, 8px entre eles; 1ª Primary, 2ª Secondary (borda `border-control`); recuo de 32px
Proof: `npm test -w @church/ui -- src/components/molecules/Alert/Alert.spec.tsx -t "M072"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M072"`

#### S8 - Toast · 4 arquivos + 2 do backoffice · ~15k

**C37** - 272px, padding 12, raio 10, `bg-surface`, borda 1px `border-default`, `shadow-elevation-low-bottom-24`
Proof: `npm test -w @church/ui -- src/components/molecules/Toast/Toast.spec.tsx -t "M037"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M037"`

**C38** - título `h5` `text-primary`, descrição `p3` `text-secondary`
Proof: `npm test -w @church/ui -- src/components/molecules/Toast/Toast.spec.tsx -t "M038"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M038"`

**C39** - ícone vazado 20px a 12px do título (`check_circle` `text-positive`, `warning_amber` `text-yellow-33`, `report` `text-danger`); recuo de 32px; `info` sem ícone
Proof: `npm test -w @church/ui -- src/components/molecules/Toast/Toast.spec.tsx -t "M039"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M039"`

**C40** - fechar 34×34 com padding 8; `close` 18px `text-secondary`
Proof: `npm test -w @church/ui -- src/components/molecules/Toast/Toast.spec.tsx -t "M040"`

**C41** - fecha em 5000ms sem ação e 8000ms com ação
Proof: `npm test -w @church/ui -- src/components/molecules/Toast/Toast.spec.tsx -t "M041"`

**C42** - `http.ts` e `LoginPage` chamam o `toast` do DS (`{ id, title }`), não o de `react-toastify`
Proof: `npm test -w web -- lib/http.spec.ts -t "M042"`
Proof: `npm test -w web -- app/login/LoginPage.spec.tsx -t "M042"`

**C73** - o toast com ação mostra um único botão Secondary do C72
Proof: `npm test -w @church/ui -- src/components/molecules/Toast/Toast.spec.tsx -t "M073"`

**C89** - o contêiner mostra no máximo 2 toasts (`limit={2}`)
Proof: `npm test -w @church/ui -- src/components/molecules/Toast/Toast.spec.tsx -t "M089"`

#### S9 - EmptyState · 3 arquivos + PeoplePage · ~8k

**C43** - sem `variant` é `page` (`min-h-90`); o `PeoplePage` ganha 360px
Proof: `npm test -w @church/ui -- src/components/molecules/EmptyState/EmptyState.spec.tsx -t "M043"`
Proof: `npm test -w web -- people/PeoplePage.spec.tsx -t "M043"`

**C44** - `inline` em linha: círculo à esquerda, texto à esquerda, 16px; borda tracejada 1px `border-default`, raio 12, `bg-page`; `medium` p-6, 48/24; `small` p-4, 40/20
Proof: `npm test -w @church/ui -- src/components/molecules/EmptyState/EmptyState.spec.tsx -t "M044"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M044"`

**C45** - `compact`: círculo 40, ícone 20
Proof: `npm test -w @church/ui -- src/components/molecules/EmptyState/EmptyState.spec.tsx -t "M045"`

**C46** - ícone vazado no peso padrão; `success` usa `check_circle`
Proof: `npm test -w @church/ui -- src/components/molecules/EmptyState/EmptyState.spec.tsx -t "M046"`

**C90** - `success` não mostra ações
Proof: `npm test -w @church/ui -- src/components/molecules/EmptyState/EmptyState.spec.tsx -t "M090"`

#### S10 - ListItem · 3 arquivos · ~8k

**C47** - área principal sem raio (`rounded-none`, sem `rounded-lg`)
Proof: `npm test -w @church/ui -- src/components/molecules/ListItem/ListItem.spec.tsx -t "M047"`

**C48** - fora de `List` e sem `density` é `compact` (`min-h-12`); dentro da `List`, segue a `List`
Proof: `npm test -w @church/ui -- src/components/molecules/ListItem/ListItem.spec.tsx -t "M048"`

**C49** - desabilitado: `leading` e chevron `text-disabled`
Proof: `npm test -w @church/ui -- src/components/molecules/ListItem/ListItem.spec.tsx -t "M049"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M049"`

**C74** - `loading`: círculo 24, barra 156×12 (`compact`) ou ×14, barra 104×10, raio 8, `bg-hover`, pulso; sem chevron e ação; altura mantida
Proof: `npm test -w @church/ui -- src/components/molecules/ListItem/ListItem.spec.tsx -t "M074"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M074"`

#### S11 - RadioGroup · 3 arquivos · ~6k

**C50** - `OPTIONS_GAP.default` = `gap-y-3` nos quatro modos; horizontal 24, cartão 8
Proof: `npm test -w @church/ui -- src/components/molecules/RadioGroup/RadioGroup.spec.tsx -t "M050"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M050"`

**C51** - desabilitado: legenda `text-disabled`
Proof: `npm test -w @church/ui -- src/components/molecules/RadioGroup/RadioGroup.spec.tsx -t "M051"`

**C87** - erro: mensagem `p2` `text-danger` abaixo das opções, opções `invalid`; legenda `f2`
Proof: `npm test -w @church/ui -- src/components/molecules/RadioGroup/RadioGroup.spec.tsx -t "M087"`

#### S12 - Tabs · 4 arquivos + página do backoffice · ~8k

**C52** - linha de base 1px `border-default` na largura toda, 4px entre abas
Proof: `npm test -w @church/ui -- src/components/molecules/Tabs/Tabs.spec.tsx -t "M052"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M052"`

**C53** - aba de 42px: forma 36 (padding 0/12, raio 8), 4px, indicador 2px raio 4
Proof: `npm test -w @church/ui -- src/components/molecules/Tabs/Tabs.spec.tsx -t "M053"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M053"`

**C54** - atual: `h5` `text-primary` e indicador `bg-action-primary`; outras: `f3l` `text-secondary`, sem indicador
Proof: `npm test -w @church/ui -- src/components/molecules/Tabs/Tabs.spec.tsx -t "M054"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M054"`

**C55** - hover fora da atual: forma `bg-hover`, rótulo `text-primary`; desabilitada `text-disabled` e não reage
Proof: `npm test -w @church/ui -- src/components/molecules/Tabs/Tabs.spec.tsx -t "M055"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M055"`

**C83** - `count` > 0 mostra o `CountBadge` a 6px do rótulo; 0 não mostra
Proof: `npm test -w @church/ui -- src/components/molecules/Tabs/Tabs.spec.tsx -t "M083"`

**C84** - sem `href`, com `value`/`onChange`: `tablist`/`tab`, `aria-selected`, `aria-controls`, ← → Home End; com `href`, links com `aria-current="page"`
Proof: `npm test -w @church/ui -- src/components/molecules/Tabs/Tabs.spec.tsx -t "M084"`

**C85** - rolam na horizontal sem quebrar (`overflow-x-auto`, sem `flex-wrap`)
Proof: `npm test -w @church/ui -- src/components/molecules/Tabs/Tabs.spec.tsx -t "M085"`

#### S13 - StatCard · 3 arquivos + PeoplePage · ~10k

**C56** - `bg-subtle`, raio 16, 8px rótulo-número, `min-h-28`; padding 24 (`medium`) e 16 (`small`)
Proof: `npm test -w @church/ui -- src/components/molecules/StatCard/StatCard.spec.tsx -t "M056"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M056"`

**C57** - número `n1` (`medium`) e `n2` (`small`) em `text-primary`
Proof: `npm test -w @church/ui -- src/components/molecules/StatCard/StatCard.spec.tsx -t "M057"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M057"`

**C58** - rótulo `p2l` `text-secondary`, ícone 16 na mesma cor a 8px; linha com `pr-6`
Proof: `npm test -w @church/ui -- src/components/molecules/StatCard/StatCard.spec.tsx -t "M058"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M058"`

**C75** - `loading`: rótulo fica, número vira bloco `bg-hover` raio 8 (134×24 `medium`, 144×19 `small`), `aria-busy`, sem "0" nem "—"
Proof: `npm test -w @church/ui -- src/components/molecules/StatCard/StatCard.spec.tsx -t "M075"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M075"`

**C76** - o `PeoplePage` passa `loading` enquanto as contagens não chegam
Proof: `npm test -w web -- people/PeoplePage.spec.tsx -t "M076"`

**C77** - `href` vira link, `onClick` vira botão com `aria-pressed`; nome = rótulo ou `aria-label`
Proof: `npm test -w @church/ui -- src/components/molecules/StatCard/StatCard.spec.tsx -t "M077"`

**C78** - clicável: hover `bg-subtle-hover`, foco visível 2px `focus-ring`
Proof: `npm test -w @church/ui -- src/components/molecules/StatCard/StatCard.spec.tsx -t "M078"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M078"`

**C79** - `pressed`: `bg-surface`, borda 1px `border-strong`, `check` 20 `text-primary` a 16px (12 no `small`)
Proof: `npm test -w @church/ui -- src/components/molecules/StatCard/StatCard.spec.tsx -t "M079"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M079"`

**C80** - `muted`: número `text-secondary`, nem link nem botão
Proof: `npm test -w @church/ui -- src/components/molecules/StatCard/StatCard.spec.tsx -t "M080"`

#### S14 - Paginator · 6 arquivos · ~14k

**C59** - textos `p2l` `text-secondary`
Proof: `npm test -w @church/ui -- src/components/molecules/Paginator/Paginator.spec.tsx -t "M059"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M059"`

**C60** - traço médio: "1–10 de 300 itens", "0–0 de 0 itens"
Proof: `npm test -w @church/ui -- src/components/molecules/Paginator/Paginator.spec.tsx -t "M060"`

**C61** - botões de página `min-h-10 min-w-10` raio 8; atual `inset-ring-action-primary`
Proof: `npm test -w @church/ui -- src/components/molecules/Paginator/Paginator.spec.tsx -t "M061"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M061"`

**C62** - seletor e "Ir para página" com 40px; seletor `w-17`, campo `w-16`
Proof: `npm test -w @church/ui -- src/components/molecules/Paginator/Paginator.spec.tsx -t "M062"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M062"`

**C63** - pares de setas com 8px; números com 4px
Proof: `npm test -w @church/ui -- src/components/molecules/Paginator/Paginator.spec.tsx -t "M063"`

**C64** - seta desabilitada mantém `bg-subtle` e ícone de 16px
Proof: `npm test -w @church/ui -- src/components/molecules/Paginator/Paginator.spec.tsx -t "M064"`

**C65** - raiz sem padding
Proof: `npm test -w @church/ui -- src/components/molecules/Paginator/Paginator.spec.tsx -t "M065"`

**C81** - `variant="compact"`: contagem curta `p2l` e setas ghost neutral `medium` 48×48 com ícone 24, a 8px; sem seletor, números nem "Ir para página"; padrão `full`
Proof: `npm test -w @church/ui -- src/components/molecules/Paginator/Paginator.spec.tsx -t "M081"`

**C82** - compacto: anterior desabilitada na primeira página, próxima na última; nunca escondidas
Proof: `npm test -w @church/ui -- src/components/molecules/Paginator/Paginator.spec.tsx -t "M082"`

#### S15 - Breadcrumb · 3 arquivos · ~5k

**C66** - item com padding 4/8 e `rounded-10`; texto e "/" `f3` `text-secondary`, também no atual; 8px
Proof: `npm test -w @church/ui -- src/components/molecules/Breadcrumb/Breadcrumb.spec.tsx -t "M066"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M066"`

**C67** - hover no link: `bg-hover`, sem sublinhado nem troca de cor
Proof: `npm test -w @church/ui -- src/components/molecules/Breadcrumb/Breadcrumb.spec.tsx -t "M067"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M067"`

**C86** - mais de 4 itens: primeiro, "…" (botão "Mostrar caminho completo") e os dois últimos; o botão mostra todos
Proof: `npm test -w @church/ui -- src/components/molecules/Breadcrumb/Breadcrumb.spec.tsx -t "M086"`

#### S16 - Esqueleto · ~10 arquivos · ~20k

**C68** - `animate-skeleton-pulse` = `skeleton-pulse 1.5s ease-in-out infinite`, só sob `motion-safe`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M068"`

**C69** - `loading` em `TextField`, `TextArea`, `Select` e `DateField`: rótulo e ajuda ficam, a caixa vira bloco `bg-hover` com altura e raio do tamanho (40/8, 48/12, 56/16; 100/16), pulso, `aria-busy="true"`, nada focável
Proof: `npm test -w @church/ui -- src/components/molecules/TextField/TextField.spec.tsx -t "M069"`
Proof: `npm test -w @church/ui -- src/components/molecules/TextArea/TextArea.spec.tsx -t "M069"`
Proof: `npm test -w @church/ui -- src/components/organisms/Select/Select.spec.tsx -t "M069"`
Proof: `npm test -w @church/ui -- src/components/organisms/DateField/DateField.spec.tsx -t "M069"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M069"`

**C70** - `loading` → `false`: o campo volta com o valor e a mesma altura
Proof: `npm test -w @church/ui -- src/components/molecules/TextField/TextField.spec.tsx -t "M070"`

#### S17 - Família de campos, restantes · ~5 arquivos · ~10k

**C88** - `Select` aberto: `check` 20 `text-primary` e `bg-selected` na escolhida; busca `px-3 py-2`, ícone 20 `text-secondary`, placeholder `p1` `text-secondary` (sem mudança)
Proof: `npm test -w @church/ui -- src/components/organisms/Select/Select.spec.tsx -t "M088"`

**C91** - `Label` aceita `optional`, `tooltip`, `size` e `state`; `state` só muda a cor do texto; não importa molecule
Proof: `npm test -w @church/ui -- src/components/atoms/Label/Label.spec.tsx -t "M091"`

**C92** - erro/sucesso com `endAdornment`: ícone de estado depois do adorno, 12px (`medium`), 14 (`large`), 8 (`small`)
Proof: `npm test -w @church/ui -- src/components/molecules/Field/Field.spec.tsx -t "M092"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M092"`

**C93** - `SearchField` desabilitado: `search` `text-disabled`, sem limpar
Proof: `npm test -w @church/ui -- src/components/molecules/SearchField/SearchField.spec.tsx -t "M093"`

#### S18 - Documentação e invariante · 1 arquivo · ~6k

**C94** - `figma-components.md` registra nomes e diferenças aceitas das molecules existentes
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "M094"`

**C95** - `figma-components.md` registra Select/DateField/ComboBox/MultiSelect como organisms, DateField como caso de uso "Data", PageHeader sem página e DatePicker `#61`
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "M095"`

**C96** - adiado para o lote 4 (ver Out of scope do lote 2)

**C97** - linhas de `Label` e `HelperText` (`47:339`) na tabela de componentes
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "M097"`

**C98** - `AvatarContent`, `MenuDropdown` e `Navigation` sem mudança neste lote
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "M098"`

#### Varredura do lote 2

**MSWEEP** - toda classe literal dos arquivos tocados nos lotes 1 e 2 gera CSS
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "MSWEEP"`

### Swept (lote 2)

- validation: C60 (contagem vazia "0–0 de 0 itens"), C82 (setas nas pontas), C83 (`count` 0)
- failure modes: C76 (falha das contagens: o card sai do `loading` e mostra "—"); existing - o
  `http.ts` continua avisando a falha, agora pelo `toast` do DS (C42)
- idempotency and retry: C42 - o `id` do toast continua deduplicando falhas iguais
- authorization: n/a - sem dado nem ação protegida
- concurrency and ordering: C89 (fila de toasts acima de 2)
- data lifecycle: n/a - nada é persistido
- external-dependency failure: n/a - nenhuma chamada nova
- state transitions: C70 (`loading` → valor), C84 (aba escolhida pelo teclado), C86 (reticências →
  caminho completo)
- observability: n/a - o repositório não tem telemetria de UI

### Fim do lote 2

- **Fronteira:** C32 a C95, C97, C98 e MSWEEP fechados, sem commit; C96 adiado para o lote 4
  (critério 206). Estado: `git diff HEAD` mais os não rastreados, sobre o lote 1.
- **Decidido pelo usuário no meio do build:** nada além das respostas da task.
- **Testes antigos reescritos porque o critério mudou o comportamento** (nenhum foi apagado sem
  substituto): Alert C20/C21/C23/C24/C25, Toast (cor por status, layout 320px, fechar 32px,
  6000ms, ação `Button`), EmptyState C45/C48/C49/C53, ListItem C66 (densidade explícita),
  C68/C69 (`rounded-lg`), List C50 (vazio), RadioGroup A18 e `radio density resolves in CSS
(C42)` (0/12 → 12 em todo modo, M050), Tabs (chip), StatCard C55/C56/C61, Paginator
  C4/C8/C15/C16/C17 e "Lamb alignment" (hífen, 32px, `neutral-999`, `p3`, 18px), Breadcrumb C9,
  `skeleton pulse (C49)` (1,4 → 1,5 s), F05b (lista de `bg-page`), DateField M030 (ícone de
  estado agrupado pelo C92) e, no backoffice, os mocks de `react-toastify` de `http.spec`,
  `LoginPage.spec`, `login/page.spec`, `AppShell.spec` e `PeoplePage.spec` (passam ao `toast` do
  DS) e o primeiro teste de StatCards do `PeoplePage.spec` (M076).
- **Abandonado:** filtrar as ações do `Alert` com predicado de tipo (`filter`): o TypeScript não
  estreita a união da tupla; ficou `flatMap`.
- **Para os próximos lotes:** C96 e os links das stories (206) seguem juntos; o `Avatar` ainda
  usa `animate-skeleton-pulse` sem `motion-safe:` (mudança de atom). Os avisos de `act(...)` do
  `http.toast.spec.tsx` no backoffice aparecem no log do gate; não foi verificado se já
  existiam antes deste lote.

## Lote 3 (critérios 99–205)

As molecules, organisms e atoms novos, em grupos independentes, na ordem da task: ActionCard,
ComboBox, DayPicker, FormGroup, KeyValue, MultiSelect, SegmentedControl, Step/Stepper,
TimelineItem/Timeline, Upload (com os tamanhos novos do `Progress` e do `Avatar`), ValueAction,
BulkAction/BulkActionBar, PasswordStrength, PhotoZoom, WeekNavigator e TopBar. Os critérios
transversais (183 tokens, 184 RHF, 185 exports, 186 stories, 187 dados sintéticos) fecham dentro
do grupo de cada componente. Estimativa: ~16 grupos de 6k a 20k cada; com `handoff: off`, o lote
para ao fim de um grupo completo, com gate verde, quando o contexto pesar, e o próximo agente
continua do grupo seguinte.

- **Base da feature:** `334d204`.
- **Diff a verificar:** `git diff HEAD` mais os não rastreados, sobre os lotes 1 e 2 (também sem
  commit). Os arquivos do lote 3 são pastas novas, mais `Progress`, `Avatar`, `styles.css` e
  `styles.spec.ts`.

### Out of scope (lote 3)

- Critérios 206 a 210 (lote 4): `figma-links.spec.ts` não ganha as stories novas, e
  `figma-components.md` e `docs/figma/links.md` não ganham as linhas novas. As stories novas já
  levam o link da página do Figma (critério 206 só acrescenta a cobertura).
- O que a task põe em `Out of scope`: `◇ Event` do DayPicker, erro por arquivo do Upload, cálculo
  da força da senha, envio real do Upload, posição da `BulkActionBar` sobre a tabela.

### Landing (lote 3)

Pastas novas em `packages/ui/src/components/{atoms,molecules,organisms}`; `Progress` e `Avatar`
ganham um tamanho; `styles.css` ganha os aliases pedidos pelos critérios 140 e 172;
`styles.spec.ts` ganha `LOT_3_CLASSES` e as fontes novas em `STAGE_3_SOURCES`. Os exports
`./atoms/*`, `./molecules/*` e `./organisms/*` do `package.json` já são curingas: nenhuma linha
nova no manifesto.

| One-way door                                 | Literal shape                                                                                                                                                                                                                | Alternative rejected                                                                                                                              |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Portas do plano (task, `Decided`)            | as linhas de `Decided` que tocam 99 a 205 (nomes e caminhos das novas, `loading`, literais das props novas, API do Upload, tamanhos do Upload, `◇ Event`, título da TopBar), sem mudança                                     | -                                                                                                                                                 |
| Nomes dos tamanhos novos (Decided: tamanhos) | `Progress.size` ganha `'smallPlus'` (trilha `h-1.5`, 6px, entre `small` 4 e `medium` 8); `Avatar.size` ganha `'largePlus'` (`size-16`, 64px, entre `large` 56 e `xLarge` 80)                                                 | Renomear a escala (`medium` = 6, `large` = 8…): muda o tamanho de todo consumidor; `xSmall`/`xLarge`: nomeiam pontas, e 6 e 64 ficam no meio      |
| Cartão do `ActionCard` é o rótulo            | `checkbox` e `toggle`: o cartão é um `<label>` que envolve o atom sem rótulo próprio; `radio`: o cartão é a própria linha `<label>` do `Radio` (`className` do cartão, `label` = corpo do cartão)                            | `<label>` do cartão envolvendo o `Radio`, que já é `<label>`: rótulo dentro de rótulo é HTML inválido; `div` com `onClick`: perde o clique nativo |
| Borda de 1,5px (critério 140)                | `--border-width-1\.5: 1.5px` no `@theme` do `styles.css`, classe `border-1.5` (o tailwind-merge já a lê como largura)                                                                                                        | Arredondar para 1 ou 2px: perde a fidelidade; criar o token em `packages/tokens`: 1,5px não é variável do Figma, só o traço do nó                 |
| `ActionCardList` escolhe o controle          | prop `cardControl?: 'checkbox' \| 'radio' \| 'toggle'` (padrão `checkbox`), que todo cartão da lista usa; `radio` guarda `string` e é `role="radiogroup"`, os outros guardam `string[]` em `role="group"`                    | `control` na lista: colide com o `control` do react-hook-form (critério 184); deixar cada cartão decidir: a lista não saberia o seu papel         |
| Datas em `@church/ui/utils` (descoberta)     | `components/utils/dates.ts` com `ISODate`, `MONTHS`, `WEEK`, `toISO`, `fromISO`, `formatBR`, `longLabel`, `addDays`, `sameDay`, `startOfToday`; `organisms/DatePicker/data` e `DatePicker.types` reexportam, sem mudar a API | `DayPicker` e `WeekNavigator` importarem `organisms/DatePicker/data`: molecule importando organism (mesmo motivo do `SKELETON_PULSE` no lote 2)   |
| Semana do `DayPicker` (descoberta)           | `week?: ISODate` (qualquer dia da semana; padrão: `value` ou hoje); `days={7}` vai de domingo a sábado, como o `WEEK` do DatePicker; `days={5}` vai de segunda a sexta; `onWeekChange(início da nova semana)`                | `days={5}` como os 5 primeiros dias a partir de domingo: inclui o domingo e corta a sexta                                                         |

### Checks (lote 3)

Tag do teste = `Mnnn` do critério; `Cnnn` = critério `nnn`. Toda prova de classe tem o gêmeo
`Mnnn` em `src/styles.spec.ts` (`LOT_3_CLASSES`). C185 (export), C186 (stories) e C187 (dados
sintéticos) têm uma prova por componente, no spec dele.

#### S19 - ActionCard · 5 arquivos · ~12k

**C99** - `ActionCard` e `ActionCardList` exportados; cartão `p-layout-padding-small gap-3 rounded-xl bg-surface border border-default`; controle, ícone de 24px opcional (sem ícone por padrão), coluna `gap-1` com título `f2` `text-primary` e descrição `p2` `text-secondary`
Proof: `npm test -w @church/ui -- src/components/molecules/ActionCard/ActionCard.spec.tsx -t "M099"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M099"`

**C100** - `control` `checkbox` (padrão) / `radio` / `toggle` reusa `Checkbox` `medium`, `Radio` `medium`, `Toggle` `small`; clicar no cartão marca o controle
Proof: `npm test -w @church/ui -- src/components/molecules/ActionCard/ActionCard.spec.tsx -t "M100"`

**C101** - selecionado: 2px `action-primary` (borda + anel interno de 1px); hover `bg-hover`; desabilitado `bg-disabled` com borda `border-default` mesmo selecionado, sem reagir; foco: anel 2px `focus-ring` com 2px de afastamento no cartão
Proof: `npm test -w @church/ui -- src/components/molecules/ActionCard/ActionCard.spec.tsx -t "M101"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M101"`

**C102** - `ActionCardList` vertical (padrão) `flex-col gap-3`; `horizontal` lado a lado, larguras iguais, `gap-3`
Proof: `npm test -w @church/ui -- src/components/molecules/ActionCard/ActionCard.spec.tsx -t "M102"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M102"`

**C103** - `radio`: `role="radiogroup"` nomeado pelo consumidor, `name` comum, setas movem a escolha
Proof: `npm test -w @church/ui -- src/components/molecules/ActionCard/ActionCard.spec.tsx -t "M103"`

**C184 (ActionCardList)** - `control`/`name`/`rules` do RHF (`string[]` no `checkbox`, `string` no `radio`); sem `name`, `value`/`onChange`
Proof: `npm test -w @church/ui -- src/components/molecules/ActionCard/ActionCard.spec.tsx -t "M184"`

**C200** - sem `description`, a coluna tem só o título
Proof: `npm test -w @church/ui -- src/components/molecules/ActionCard/ActionCard.spec.tsx -t "M200"`

**C185 / C186 / C187 (ActionCard)** - resolve em `@church/ui/molecules/ActionCard`; stories por controle, estado e direção com o link `14291-328`; sem documento, e-mail ou telefone que não seja falso
Proof: `npm test -w @church/ui -- src/components/molecules/ActionCard/ActionCard.spec.tsx -t "M185|M186|M187"`

#### S20 - ComboBox · 5 arquivos · ~18k

**C104** - rótulo `f3` `text-primary` a 4px; caixa `min-h-12 py-2 px-3 rounded-xl gap-1 flex-wrap bg-surface border border-control`; chips antes da busca; chevron `expand_more` 24px; aberta: `border-emphasis` e `expand_less`
Proof: `npm test -w @church/ui -- src/components/organisms/ComboBox/ComboBox.spec.tsx -t "M104"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M104"`

**C105** - chip `h-6 pl-2 pr-1 gap-1 rounded-md bg-selected` `p2` `text-primary`, sem reticências; remover `size-5 rounded-md`, `close` 16px, nome "Remover {rótulo}"; ordem da escolha
Proof: `npm test -w @church/ui -- src/components/organisms/ComboBox/ComboBox.spec.tsx -t "M105"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M105"`

**C106** - busca `p2`, placeholder "Buscar e adicionar" `text-placeholder`; filtro pelo começo das palavras, sem acento e sem caixa; sem resultado: "Nenhum item encontrado"
Proof: `npm test -w @church/ui -- src/components/organisms/ComboBox/ComboBox.spec.tsx -t "M106"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M106"`

**C107** - lista `p-1 rounded-xl border border-default bg-surface shadow-elevation-high-bottom z-52`; opção `h-10 px-3 gap-2 rounded-lg` `p2`; escolhida com `check` 20px; ativa `bg-hover`
Proof: `npm test -w @church/ui -- src/components/organisms/ComboBox/ComboBox.spec.tsx -t "M107"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M107"`

**C108** - `Enter` marca/desmarca a ativa; `Backspace` com busca vazia tira o último chip; `Esc` fecha; `role="combobox"` e `role="listbox"` com `aria-multiselectable="true"`
Proof: `npm test -w @church/ui -- src/components/organisms/ComboBox/ComboBox.spec.tsx -t "M108"`

**C109** - no App (`data-viewport="mobile"`), a lista abre num `BottomSheet`
Proof: `npm test -w @church/ui -- src/components/organisms/ComboBox/ComboBox.spec.tsx -t "M109"`

**C110** - `loading`: rótulo fica; bloco `h-12 rounded-xl bg-hover` com pulso, `aria-busy`, sem campo
Proof: `npm test -w @church/ui -- src/components/organisms/ComboBox/ComboBox.spec.tsx -t "M110"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M110"`

**C111** - `control`/`name`/`rules` do RHF com `string[]`
Proof: `npm test -w @church/ui -- src/components/organisms/ComboBox/ComboBox.spec.tsx -t "M111"`

**C188** - sem escolha: nenhum chip, só o placeholder
Proof: `npm test -w @church/ui -- src/components/organisms/ComboBox/ComboBox.spec.tsx -t "M188"`

**C185 / C186 / C187 (ComboBox)** - resolve em `@church/ui/organisms/ComboBox`; stories Empty, Filled, Open, Skeleton e App com o link `14253-205`; dados sintéticos
Proof: `npm test -w @church/ui -- src/components/organisms/ComboBox/ComboBox.spec.tsx -t "M185|M186|M187"`

#### S21 - DayPicker · 4 arquivos + `utils/dates.ts` · ~10k

**C112** - 7 dias (padrão) ou 5, sem espaço; dia `w-11`: letra `f4` `text-secondary`, `gap-1`, círculo `size-11` com o número `f2` `text-primary`
Proof: `npm test -w @church/ui -- src/components/molecules/DayPicker/DayPicker.spec.tsx -t "M112"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M112"`

**C113** - hoje: `border-2 border-control`; escolhido: `bg-action-primary` com `text-on-primary`; um dia por vez, `onChange(ISODate)`
Proof: `npm test -w @church/ui -- src/components/molecules/DayPicker/DayPicker.spec.tsx -t "M113"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M113"`

**C114** - `header` (padrão `false`): IconButton transparent neutral `small` `chevron_left`/`chevron_right`, mês `f3`, `gap-2`, a 12px dos dias; setas chamam `onWeekChange`
Proof: `npm test -w @church/ui -- src/components/molecules/DayPicker/DayPicker.spec.tsx -t "M114"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M114"`

**C115** - cada dia é botão com nome por extenso (`longLabel`); escolhido `aria-pressed="true"`; hoje `aria-current="date"`
Proof: `npm test -w @church/ui -- src/components/molecules/DayPicker/DayPicker.spec.tsx -t "M115"`

**C193** - `value` fora da semana mostrada: nenhum dia escolhido
Proof: `npm test -w @church/ui -- src/components/molecules/DayPicker/DayPicker.spec.tsx -t "M193"`

**C185 / C186 / C187 (DayPicker)** - resolve em `@church/ui/molecules/DayPicker`; stories de 7 e 5 dias, header e escolhido com o link `14243-741`; dados sintéticos
Proof: `npm test -w @church/ui -- src/components/molecules/DayPicker/DayPicker.spec.tsx -t "M185|M186|M187"`

#### S22 - FormGroup · 4 arquivos · ~4k

**C116** - título `f1` `text-primary`, `gap-4` até os campos; `grid-cols-1 gap-4`, e `grid-cols-2` só no Painel desktop (`panel:` ou `[data-viewport=desktop]`, fora de `[data-platform=app]` e de `[data-viewport=mobile]`)
Proof: `npm test -w @church/ui -- src/components/molecules/FormGroup/FormGroup.spec.tsx -t "M116"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M116"`

**C117** - `role="group"` com `aria-labelledby` no título
Proof: `npm test -w @church/ui -- src/components/molecules/FormGroup/FormGroup.spec.tsx -t "M117"`

**C203** - um único campo ocupa só a primeira coluna (sem `col-span`)
Proof: `npm test -w @church/ui -- src/components/molecules/FormGroup/FormGroup.spec.tsx -t "M203"`

**C185 / C186 / C187 (FormGroup)** - resolve em `@church/ui/molecules/FormGroup`; stories Desktop, Mobile, App e campo único com o link `14251-1243`; dados sintéticos
Proof: `npm test -w @church/ui -- src/components/molecules/FormGroup/FormGroup.spec.tsx -t "M185|M186|M187"`

#### S23 - KeyValue · 4 arquivos · ~6k

**C118** - `KeyValue` e `KeyValueList` exportados; a lista é `<dl>`, cada par `<dt>`/`<dd>` (sozinho, o par é o próprio `<dl>`)
Proof: `npm test -w @church/ui -- src/components/molecules/KeyValue/KeyValue.spec.tsx -t "M118"`

**C119** - `compact` (padrão): rótulo `p3` `text-secondary`, valor `p2l` `text-primary`, sem padding nem divisor; `horizontal` nas pontas com `gap-content-gap-large`; `vertical` com `gap-0.5`
Proof: `npm test -w @church/ui -- src/components/molecules/KeyValue/KeyValue.spec.tsx -t "M119"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M119"`

**C120** - `default`: `py-3`, `p1`; horizontal `gap-content-gap-large`, vertical `gap-1`; divisor `border-b border-default` (`divider` padrão `true`)
Proof: `npm test -w @church/ui -- src/components/molecules/KeyValue/KeyValue.spec.tsx -t "M120"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M120"`

**C121** - na lista, o último par sem divisor (`last:border-b-0`)
Proof: `npm test -w @church/ui -- src/components/molecules/KeyValue/KeyValue.spec.tsx -t "M121"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M121"`

**C122** - `iconName`: ícone de 20px `text-secondary` a 8px antes do rótulo
Proof: `npm test -w @church/ui -- src/components/molecules/KeyValue/KeyValue.spec.tsx -t "M122"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M122"`

**C123** - `loading`: rótulo fica; valor vira bloco `w-16` × `h-3.5` (`default`) ou `h-3` (`compact`), `rounded-lg bg-hover`, com pulso
Proof: `npm test -w @church/ui -- src/components/molecules/KeyValue/KeyValue.spec.tsx -t "M123"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M123"`

**C191** - o valor aceita `ReactNode`
Proof: `npm test -w @church/ui -- src/components/molecules/KeyValue/KeyValue.spec.tsx -t "M191"`

**C185 / C186 / C187 (KeyValue)** - resolve em `@church/ui/molecules/KeyValue`; stories das duas densidades e layouts, ícone, esqueleto e lista com o link `14285-1166`; dados sintéticos
Proof: `npm test -w @church/ui -- src/components/molecules/KeyValue/KeyValue.spec.tsx -t "M185|M186|M187"`

#### S24 - MultiSelect · 4 arquivos · ~12k

**C124** - gatilho Button ghost neutral `small` com `expand_more` 16px no fim; com escolhas, "Status (2)"; aberto, `expand_less`; `aria-expanded` e `aria-haspopup="true"`
Proof: `npm test -w @church/ui -- src/components/organisms/MultiSelect/MultiSelect.spec.tsx -t "M124"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M124"`

**C125** - com escolha ou aberto: `bg-subtle inset-ring inset-ring-border-strong text-action-hover`
Proof: `npm test -w @church/ui -- src/components/organisms/MultiSelect/MultiSelect.spec.tsx -t "M125"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M125"`

**C126** - popover `p-3 gap-2 rounded-xl border border-default bg-surface shadow-elevation-high-bottom z-52`; `Checkbox` `small` em linhas de 44px; "Limpar" (Button transparent neutral `small`) só com escolha
Proof: `npm test -w @church/ui -- src/components/organisms/MultiSelect/MultiSelect.spec.tsx -t "M126"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M126"`

**C127** - `variant="list"`: opções e "Limpar" embutidos, `gap-2`, sem gatilho
Proof: `npm test -w @church/ui -- src/components/organisms/MultiSelect/MultiSelect.spec.tsx -t "M127"`

**C128** - ao reabrir, marcadas primeiro; com mais de 10 opções, `SearchField` `small` no topo, filtro pelo começo das palavras (o do ComboBox)
Proof: `npm test -w @church/ui -- src/components/organisms/MultiSelect/MultiSelect.spec.tsx -t "M128"`

**C129** - no App, `BottomSheet` com "Ver resultados"; a escolha só se aplica nele; no Painel, cada clique aplica
Proof: `npm test -w @church/ui -- src/components/organisms/MultiSelect/MultiSelect.spec.tsx -t "M129"`

**C184 (MultiSelect)** - `control`/`name`/`rules` do RHF com `string[]`
Proof: `npm test -w @church/ui -- src/components/organisms/MultiSelect/MultiSelect.spec.tsx -t "M184"`

**C189** - sem escolha: rótulo sem contagem e sem "Limpar"
Proof: `npm test -w @church/ui -- src/components/organisms/MultiSelect/MultiSelect.spec.tsx -t "M189"`

**C185 / C186 / C187 (MultiSelect)** - resolve em `@church/ui/organisms/MultiSelect`; stories Empty, Active, List, WithSearch e App com o link `14248-1255`; dados sintéticos
Proof: `npm test -w @church/ui -- src/components/organisms/MultiSelect/MultiSelect.spec.tsx -t "M185|M186|M187"`

#### S25 - SegmentedControl · 4 arquivos · ~6k

**C130** - trilho `w-full bg-subtle p-1 gap-1 rounded-xl`; opções `flex-1 basis-0`
Proof: `npm test -w @church/ui -- src/components/molecules/SegmentedControl/SegmentedControl.spec.tsx -t "M130"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M130"`

**C131** - opção `h-9` (`medium`, padrão) ou `h-11` (`large`), `px-3 gap-2 rounded-10`, `f3`, `whitespace-nowrap`
Proof: `npm test -w @church/ui -- src/components/molecules/SegmentedControl/SegmentedControl.spec.tsx -t "M131"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M131"`

**C132** - escolhida `bg-surface shadow-elevation-low-bottom-24 text-primary`; as outras `text-secondary` sem fundo
Proof: `npm test -w @church/ui -- src/components/molecules/SegmentedControl/SegmentedControl.spec.tsx -t "M132"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M132"`

**C133** - `role="radiogroup"`; opções `role="radio"` com `aria-checked`; setas movem o foco e escolhem; tabindex itinerante
Proof: `npm test -w @church/ui -- src/components/molecules/SegmentedControl/SegmentedControl.spec.tsx -t "M133"`

**C134** - `count` > 0 mostra o `CountBadge` depois do rótulo
Proof: `npm test -w @church/ui -- src/components/molecules/SegmentedControl/SegmentedControl.spec.tsx -t "M134"`

**C184 (SegmentedControl)** - `control`/`name`/`rules` do RHF; sem `name`, `value`/`onChange`
Proof: `npm test -w @church/ui -- src/components/molecules/SegmentedControl/SegmentedControl.spec.tsx -t "M184"`

**C194** - com 1 ou 5 opções, renderiza as recebidas; a story documenta o limite de 2 a 4
Proof: `npm test -w @church/ui -- src/components/molecules/SegmentedControl/SegmentedControl.spec.tsx -t "M194"`

**C185 / C186 / C187 (SegmentedControl)** - resolve em `@church/ui/molecules/SegmentedControl`; stories Medium, Large, 2 e 4 opções e contagem com o link `14239-205`; dados sintéticos
Proof: `npm test -w @church/ui -- src/components/molecules/SegmentedControl/SegmentedControl.spec.tsx -t "M185|M186|M187"`

#### S26 - Step e Stepper · 8 arquivos + `styles.css` · ~10k

**C135** - `Step`: marcador entre linhas de 2px (`border-t-2`), rótulo a 6px (`gap-1.5`); `medium` (padrão) `size-10` e `f3`; `small` `size-8` e `f4`
Proof: `npm test -w @church/ui -- src/components/atoms/Step/Step.spec.tsx -t "M135"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M135"`

**C136** - `done`: `bg-action-primary`, `border-1.5 border-action-primary`, `check` `text-on-primary` 18px (`medium`) / 14px (`small`); as duas linhas `border-action-primary`; rótulo `text-secondary`
Proof: `npm test -w @church/ui -- src/components/atoms/Step/Step.spec.tsx -t "M136"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M136"`

**C137** - `current`: `bg-surface`, `border-2 border-action-primary`, número `f3` e rótulo `text-primary`; linha de depois `border-control`
Proof: `npm test -w @church/ui -- src/components/atoms/Step/Step.spec.tsx -t "M137"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M137"`

**C138** - `upcoming`: `bg-surface`, `border-1.5 border-control`; número e rótulo `text-secondary`; linhas `border-control`
Proof: `npm test -w @church/ui -- src/components/atoms/Step/Step.spec.tsx -t "M138"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M138"`

**C139** - `error`: `bg-danger-subtle`, `border-1.5 border-danger-solid`; número e rótulo `text-danger`
Proof: `npm test -w @church/ui -- src/components/atoms/Step/Step.spec.tsx -t "M139"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M139"`

**C140** - 1,5px pelo alias `--border-width-1\.5` (`border-1.5`), sem valor arbitrário
Proof: `npm test -w @church/ui -- src/components/atoms/Step/Step.spec.tsx -t "M140"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M140"`

**C141** - `Stepper`: resumo "Etapa {n} de {total} · {rótulo}" em `f3` `text-primary` (`summary` padrão `true`), `gap-3` até as etapas (`Step`)
Proof: `npm test -w @church/ui -- src/components/molecules/Stepper/Stepper.spec.tsx -t "M141"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M141"`

**C142** - primeira sem linha antes, última sem linha depois; antes de `current` `done`, depois `upcoming`, `errorSteps` `error`
Proof: `npm test -w @church/ui -- src/components/molecules/Stepper/Stepper.spec.tsx -t "M142"`

**C143** - `<ol>`; a etapa atual tem `aria-current="step"`
Proof: `npm test -w @church/ui -- src/components/molecules/Stepper/Stepper.spec.tsx -t "M143"`

**C192** - `current` fora de 1..`steps.length` usa o valor mais próximo
Proof: `npm test -w @church/ui -- src/components/molecules/Stepper/Stepper.spec.tsx -t "M192"`

**C204** - `summary={false}`: sem resumo, e a atual mantém `aria-current="step"`
Proof: `npm test -w @church/ui -- src/components/molecules/Stepper/Stepper.spec.tsx -t "M204"`

**C185 / C186 / C187 (Step, Stepper)** - resolvem em `@church/ui/atoms/Step` e `@church/ui/molecules/Stepper`; stories por estado e tamanho, erro, sem resumo, 2 e 6 etapas, com o link `14357-205`; dados sintéticos
Proof: `npm test -w @church/ui -- src/components/atoms/Step/Step.spec.tsx -t "M185|M186"`
Proof: `npm test -w @church/ui -- src/components/molecules/Stepper/Stepper.spec.tsx -t "M185|M186|M187"`

#### Varredura do lote 3

**MSWEEP** - toda classe literal dos arquivos novos do lote 3 (em `STAGE_3_SOURCES`) gera CSS
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "MSWEEP"`

### Fim do lote 3 (parte 1)

- **Fronteira:** S19 a S26 fechados, sem commit, gate verde (`npx turbo run typecheck lint test
--force`: 11/11 tarefas; `@church/ui` 75 suítes, 2304 testes; `web` 26 suítes, 261 testes):
  C99 a C143, C184 (ActionCardList, MultiSelect, SegmentedControl), C188, C189, C191 a C194, C200,
  C203, C204 e C185 a C187 dos componentes desses grupos. Estado: `git diff HEAD` mais os não
  rastreados, sobre os lotes 1 e 2.
- **Faltam (próximo agente, na ordem da task):** TimelineItem e Timeline (C144 a C150, C190,
  C205), Upload com os tamanhos novos do `Progress` e do `Avatar` (C151 a C160, C195; nomes já
  decididos em Landing: `smallPlus` e `largePlus`), ValueAction (C161 a C164, C198), BulkAction e
  BulkActionBar (C165 a C170, C197), PasswordStrength (C171 a C173, C199), PhotoZoom (C174 a
  C176, C196), WeekNavigator (C177 a C179, C201), TopBar (C180 a C182, C202), C183 (aliases de
  preenchimento do C172 e prova dos utilitários listados) e C185 a C187 desses componentes.
- **Decidido pelo usuário no meio do build:** nada.
- **Abandonado:** testar a largura de 1,5px pela tabela `LOT_3_CLASSES`: o resolvedor de `var()`
  do `styles.spec.ts` não lê o nome escapado `--border-width-1\.5`; o M140 virou um teste próprio.
- **Para o próximo agente:** `WeekNavigator` já tem as datas em `@church/ui/utils` (`dates.ts`).
  O `matchesWordStart` do ComboBox está em `@church/ui/organisms/ComboBox`. As provas de C186/C187
  seguem o padrão dos specs deste lote (importar o módulo de stories e varrer o texto da story).

## Lote 3 (parte 2)

Continuação do lote 3, na ordem da task: TimelineItem e Timeline, Upload (com `Progress.size
'smallPlus'` e `Avatar.size 'largePlus'`), ValueAction, BulkAction e BulkActionBar,
PasswordStrength, PhotoZoom, WeekNavigator, TopBar e C183. Handoff `off`, sem subagentes; mesma
convenção de provas da parte 1 (`LOT_3_CLASSES`, `STAGE_3_SOURCES`).

### Landing (lote 3, parte 2)

Portas descobertas no build, registradas antes do código que as fecha.

| One-way door                                    | Literal shape                                                                                                                                                                                                                                                              | Alternative rejected                                                                                                                   |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Trilho do `TimelineItem`                        | `railBefore` / `railAfter` (padrão `true`), como `lineBefore` / `lineAfter` do `Step`; a área de conteúdo é `<a>` com `href`, `<button type="button">` com `onClick`, `<div>` sem nenhum dos dois                                                                          | Trilho desenhado pela `Timeline`: o item sozinho (atom) perderia o trilho do Figma                                                     |
| Itens da `Timeline`                             | `items: (TimelineItemProps & { id: string })[]`, `onShowAll?: () => void`; acima de 5 mostra os 5 primeiros, e o 5º não tem trilho abaixo                                                                                                                                  | `children`: a `Timeline` não saberia o total para "Ver todos ({total})" nem qual item é o último                                       |
| Tamanhos novos, partes não definidas no Figma   | `Progress` `smallPlus` circular usa o anel do `small` (`size-8`, sem valor); `Avatar` `largePlus` usa `text-size-200 font-semibold` (h3) e o selo do `large` (`size-5`, glifo 14)                                                                                          | Deixar a variante sem slot: o `tv` aplicaria o padrão em silêncio                                                                      |
| Iniciais do `Avatar` (Upload `avatar`)          | `Avatar` ganha `initials?: string`, que substitui as iniciais derivadas de `alt`; o `Upload` passa `initials` e usa `label` (padrão "Foto") como `alt`                                                                                                                     | Derivar de `alt`: "PE" vira "P"; desenhar o círculo no `Upload`: duplica o atom                                                        |
| Ícone `delete_outline`                          | alias `delete_outline: 'delete'` em `ICON_ALIASES` (o Material Symbols fundiu o nome do Material Icons no glifo `delete`)                                                                                                                                                  | Usar `delete` no `Upload`: o código diverge do nome do nó do Figma, que é o que os outros aliases preservam                            |
| Barra do arquivo em envio                       | `Progress` linear `smallPlus` com `w-50 *:first:hidden` (o cabeçalho do atom some) e `aria-label` "Enviando {nome}"; a porcentagem em `p3` `text-secondary` ao lado, `flex items-center gap-2`                                                                             | Prop nova no `Progress` para ocultar o cabeçalho: abre API no atom para um único consumidor                                            |
| `onRemove` do `Upload`                          | `onRemove?: (id?: string) => void`; arquivos chamam com o `id`, o "Remover" do `avatar` chama sem argumento                                                                                                                                                                | `onRemovePhoto` à parte: não está na API decidida                                                                                      |
| Área do `Upload`                                | `role="group"` nomeado pelo rótulo (`aria-labelledby`), com `aria-describedby` no `hint` e no erro; o `input type="file"` fica `hidden`, e "escolha no computador" / "Anexar arquivo" / "Trocar foto" chamam o seu `click()`                                               | `<label>` envolvendo a área: o clique em qualquer ponto abriria o seletor, e o Figma liga a ação só ao link                            |
| `ValueAction`                                   | `label: string`, `value: string`, `maskedValue?: string` (padrão `'••••••'`), `mask` e `copy` (padrão `true`), `onCopy?()`, `onCopyError?(error: unknown)`, `loading`; `aria-pressed` = `true` quando desmascarado                                                         | `maskedValue` obrigatório: obriga quem usa `mask={false}` a passar um valor que não aparece                                            |
| `BulkAction`                                    | `label?: string`, `iconName?: IconName`, `color` `'neutral' \| 'destructive'`, `chevron?: boolean`; sem `label`, o tipo exige `aria-label`                                                                                                                                 | `aria-label` opcional sempre: o "Limpar" só com ícone ficaria sem nome                                                                 |
| Ações da `BulkActionBar`                        | `actions: { label; iconName?; color?; disabled?; onClick }[]`; usa as 4 primeiras recebidas, leva as destrutivas para o fim (ordem estável), mostra 3 e põe o resto no `MenuDropdown` (`side="top"`, `align="end"`); raiz `role="group"` com `aria-labelledby` na contagem | Mostrar todas: contradiz "aceita até 4"; `role="toolbar"`: exige o teclado de setas do padrão toolbar, que o Figma não pede            |
| Preenchimento do `PasswordStrength` (C172/C183) | `--background-color-text-{danger,attention,positive}` no `@theme` (Light) e no `[data-theme='dark']` (Dark), classes `bg-text-danger`, `bg-text-attention`, `bg-text-positive`; o vazio usa `bg-border-default` (alias existente)                                          | `--color-text-*`: geraria também `text-text-*` e `border-text-*`; `bg-danger-solid`: outro valor que o do Figma                        |
| Gatilho do `PhotoZoom`                          | um único `<button>` "Ampliar foto de {name}" envolve o `Avatar` (`decorative`) e o círculo de 24px (`aria-hidden`); a falha da foto vem do `onError` da raiz do `Avatar` (o React propaga o `error` do `<img>`) e troca o botão pelo `Avatar` sem `src`                    | Avatar clicável e botão separados: dois controles para a mesma ação, e o foco não volta a um avatar não focável; prop nova no `Avatar` |
| Quadro do `PhotoZoom`                           | `next/image` com `width={640} height={480}`, `max-h-120 max-w-160 object-contain rounded-xl`; o título é o nome num `<h2>`                                                                                                                                                 | `<img>` cru: o `@next/next/no-img-element` do lint                                                                                     |
| `WeekNavigator`                                 | `label: string`, `current?: boolean` (padrão `true`), `onPrevious`, `onNext`, `onCurrentWeek`; o rótulo vem pronto do consumidor (as datas ficam em `@church/ui/utils`)                                                                                                    | O componente calcular a semana: o Figma só define a apresentação, e a regra "nunca avançar para o futuro" já fica no `current`         |
| Slots da `TopBar` (C202)                        | `leading` e `trailing` sempre renderizados com `min-w-24`; `align="center"`: os dois `flex-1 basis-0` e o título `shrink`; `align="left"`: os dois `flex-none` e o título `flex-1`                                                                                         | `w-24` fixo: 3 IconButton de 48px (144px) estouram o slot                                                                              |
| `bg-page` na `TopBar` (F05b)                    | a lista de F05b em `styles.spec.ts` ganha `TopBar.tsx`: o C180 pede `bg-page`, e a barra é o topo da tela, sobre o mesmo fundo                                                                                                                                             | Usar `bg-surface`: contraria o C180; mudar F05b para aceitar qualquer molecule: perde a guarda da etapa 1                              |
| `AvatarGroup` e o `largePlus`                   | o `size` do `AvatarGroup` passa a `Exclude<AvatarSize, 'largePlus'>`: o grupo continua nos cinco tamanhos que o Figma desenha, e o `OVERLAP` fica sem chave nova                                                                                                           | Dar ao `largePlus` uma sobreposição (`-ml-5`?): valor que o Figma não define, inventado para um tamanho que só o Upload usa            |

### Checks (lote 3, parte 2)

#### S27 - TimelineItem e Timeline · 8 arquivos · ~10k

**C144** - `TimelineItem` com recuo `pl-4` (trilho `w-4`); área `p-3 gap-4 rounded-xl min-h-11`; texto `gap-1`, título `f2` `text-primary` com `Badge` opcional a `gap-2`, detalhe `p2` `text-secondary`; meta `p2` `text-secondary` à direita
Proof: `npm test -w @church/ui -- src/components/atoms/TimelineItem/TimelineItem.spec.tsx -t "M144"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M144"`

**C145** - trilho `border-l-2 border-strong` passando pelo nó `size-3`; `current`: nó `bg-positive-solid`; os outros: `bg-surface border-2 border-strong`
Proof: `npm test -w @church/ui -- src/components/atoms/TimelineItem/TimelineItem.spec.tsx -t "M145"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M145"`

**C146** - com `href` (link) ou `onClick` (botão): `hover:bg-hover` e `focus-visible:outline-2 focus-visible:outline-focus-ring`
Proof: `npm test -w @church/ui -- src/components/atoms/TimelineItem/TimelineItem.spec.tsx -t "M146"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M146"`

**C147** - `loading`: título `w-31 h-6`, selo `w-11.75 h-6`, detalhe `w-30.25 h-2.5`, meta `w-16 h-2.5`, `rounded-lg bg-hover` com pulso; trilho e nó ficam
Proof: `npm test -w @church/ui -- src/components/atoms/TimelineItem/TimelineItem.spec.tsx -t "M147"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M147"`

**C205** - sem `href` nem `onClick`: não focável e sem `hover:bg-hover`
Proof: `npm test -w @church/ui -- src/components/atoms/TimelineItem/TimelineItem.spec.tsx -t "M205"`

**C148** - `Timeline` empilha sem espaço (`flex-col`, sem `gap`); o primeiro sem trilho acima, o último sem trilho abaixo
Proof: `npm test -w @church/ui -- src/components/molecules/Timeline/Timeline.spec.tsx -t "M148"`

**C149** - mais de 5: 5 itens e o Button transparent neutral `small` "Ver todos ({total})" com `ml-4 mt-1`, que chama `onShowAll`; com 5 ou menos, sem botão
Proof: `npm test -w @church/ui -- src/components/molecules/Timeline/Timeline.spec.tsx -t "M149"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M149"`

**C150** - `<ol>` com um `<li>` por item
Proof: `npm test -w @church/ui -- src/components/molecules/Timeline/Timeline.spec.tsx -t "M150"`

**C190** - itens na ordem recebida
Proof: `npm test -w @church/ui -- src/components/molecules/Timeline/Timeline.spec.tsx -t "M190"`

**C185 / C186 / C187 (TimelineItem, Timeline)** - resolvem em `@church/ui/atoms/TimelineItem` e `@church/ui/molecules/Timeline`; stories por estado (padrão, atual, link, esqueleto) e da lista (até 5, mais de 5) com o link `14254-205`; dados sintéticos
Proof: `npm test -w @church/ui -- src/components/atoms/TimelineItem/TimelineItem.spec.tsx -t "M185|M186"`
Proof: `npm test -w @church/ui -- src/components/molecules/Timeline/Timeline.spec.tsx -t "M185|M186|M187"`

#### S28 - Upload, `Progress` `smallPlus` e `Avatar` `largePlus` · 10 arquivos · ~20k

**C158a** - `Progress` `size="smallPlus"`: trilha `h-1.5` (6px)
Proof: `npm test -w @church/ui -- src/components/atoms/Progress/Progress.spec.tsx -t "M158"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M158"`

**C160a** - `Avatar` `size="largePlus"`: `size-16` (64px); `initials` substitui as iniciais de `alt`
Proof: `npm test -w @church/ui -- src/components/atoms/Avatar/Avatar.spec.tsx -t "M160"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M160"`

**C151** - dropzone (padrão): rótulo `p1` `text-primary` a `gap-2`; área `p-6 gap-2 rounded-xl bg-surface border border-dashed border-control`; `upload_file` 32px; instrução `p2l` com "escolha no computador" `text-link`; `hint` `p3` `text-secondary`
Proof: `npm test -w @church/ui -- src/components/molecules/Upload/Upload.spec.tsx -t "M151"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M151"`

**C152** - "escolha no computador" é botão que abre o `input type="file"` (com `accept` e `multiple`); escolher ou soltar chama `onFilesSelect(File[])`
Proof: `npm test -w @church/ui -- src/components/molecules/Upload/Upload.spec.tsx -t "M152"`

**C153** - `hover:bg-hover`; arrastando: `border-2 border-accent-solid bg-accent-subtle`, instrução "Solte para enviar" `p2l` `text-accent`
Proof: `npm test -w @church/ui -- src/components/molecules/Upload/Upload.spec.tsx -t "M153"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M153"`

**C154** - `error`: borda `border-danger-solid`, mensagem `p3` `text-danger` abaixo, ligada por `aria-describedby`
Proof: `npm test -w @church/ui -- src/components/molecules/Upload/Upload.spec.tsx -t "M154"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M154"`

**C155** - desabilitado: `bg-disabled border-default`; rótulo, instrução e formatos `text-disabled`; soltar não chama nada; sem lista
Proof: `npm test -w @church/ui -- src/components/molecules/Upload/Upload.spec.tsx -t "M155"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M155"`

**C156** - linha `p-3 gap-3 rounded-xl border border-default bg-surface`; miniatura `size-12 rounded-lg bg-hover` com `description` 24; nome `f3l` `text-primary`; meta `p3`; linhas a `gap-2`
Proof: `npm test -w @church/ui -- src/components/molecules/Upload/Upload.spec.tsx -t "M156"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M156"`

**C157** - `done`: `check_circle` 16px e o tamanho em `text-secondary`; IconButton transparent neutral `small` `delete_outline` "Remover {nome}" chama `onRemove(id)`
Proof: `npm test -w @church/ui -- src/components/molecules/Upload/Upload.spec.tsx -t "M157"`

**C158** - `uploading`: `Progress` linear `smallPlus` `w-50` e a porcentagem `p3` `text-secondary`; `close` "Cancelar envio de {nome}" chama `onRemove(id)`
Proof: `npm test -w @church/ui -- src/components/molecules/Upload/Upload.spec.tsx -t "M158"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M158"`

**C159** - `variant="button"`: Button ghost neutral `small` "Anexar arquivo" com `upload_file`, `hint` `p3` `text-secondary` a `gap-3`; arquivos abaixo
Proof: `npm test -w @church/ui -- src/components/molecules/Upload/Upload.spec.tsx -t "M159"`

**C160** - `variant="avatar"`: `Avatar` `largePlus` com iniciais `h3` `text-secondary` sobre `bg-hover`, ou a foto; a `gap-4`, "Trocar foto" (ghost neutral `small`) e "Remover" (transparent neutral `small`, só com foto) a `gap-2`
Proof: `npm test -w @church/ui -- src/components/molecules/Upload/Upload.spec.tsx -t "M160"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M160"`

**C195** - `files` vazio: sem lista
Proof: `npm test -w @church/ui -- src/components/molecules/Upload/Upload.spec.tsx -t "M195"`

**C185 / C186 / C187 (Upload)** - resolve em `@church/ui/molecules/Upload`; stories Dropzone, Hover/Drag (documentados), Error, Disabled, WithFiles, Button e Avatar (com e sem foto) com o link `14171-208`; dados sintéticos
Proof: `npm test -w @church/ui -- src/components/molecules/Upload/Upload.spec.tsx -t "M185|M186|M187"`

#### S29 - ValueAction · 4 arquivos · ~6k

**C161** - valor `p2` `text-primary`, a `gap-1`, IconButton transparent neutral `small` (40px, ícone 16 em `text-action`); máscara com `mask`, copiar com `copy` (padrão `true`)
Proof: `npm test -w @church/ui -- src/components/molecules/ValueAction/ValueAction.spec.tsx -t "M161"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M161"`

**C162** - começa mascarado (`maskedValue`, `visibility`, "Mostrar {label}", `aria-pressed="false"`); desmascarado: `value`, `visibility_off`, "Ocultar {label}", `aria-pressed="true"`
Proof: `npm test -w @church/ui -- src/components/molecules/ValueAction/ValueAction.spec.tsx -t "M162"`

**C163** - "Copiar {label}" resolvido: `check` `text-positive` por 2000ms desde a última cópia e `onCopy`; rejeitado: continua `content_copy`, sem `onCopy`, `onCopyError(erro)`
Proof: `npm test -w @church/ui -- src/components/molecules/ValueAction/ValueAction.spec.tsx -t "M163"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M163"`

**C164** - `loading`: bloco `w-25.75 h-2.5 rounded-lg bg-hover` com pulso; sem botões; `h-10` mantido
Proof: `npm test -w @church/ui -- src/components/molecules/ValueAction/ValueAction.spec.tsx -t "M164"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M164"`

**C198** - `mask={false}` e `copy={false}`: só o valor
Proof: `npm test -w @church/ui -- src/components/molecules/ValueAction/ValueAction.spec.tsx -t "M198"`

**C185 / C186 / C187 (ValueAction)** - resolve em `@church/ui/molecules/ValueAction`; stories Masked, CopyOnly, MaskOnly, ValueOnly e Skeleton (o desmascarado é a interação do Masked) com o link `14250-205`; dados sintéticos ("000.000.000-00")
Proof: `npm test -w @church/ui -- src/components/molecules/ValueAction/ValueAction.spec.tsx -t "M185|M186|M187"`

#### S30 - BulkAction e BulkActionBar · 8 arquivos · ~10k

**C165** - `BulkAction`: botão `h-10 px-3 gap-2 rounded-xl`, ícone 20px opcional e rótulo `f3`, `text-inverse`; `not-disabled:hover:bg-neutral-100`
Proof: `npm test -w @church/ui -- src/components/atoms/BulkAction/BulkAction.spec.tsx -t "M165"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M165"`

**C166** - `destructive`: `text-red-33`; desabilitado: `text-neutral-67`, sem reação nem fundo
Proof: `npm test -w @church/ui -- src/components/atoms/BulkAction/BulkAction.spec.tsx -t "M166"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M166"`

**C167** - só ícone exige `aria-label` (tipo); `chevron` mostra `expand_more` 20px depois do rótulo
Proof: `npm test -w @church/ui -- src/components/atoms/BulkAction/BulkAction.spec.tsx -t "M167"`

**C168** - barra `h-14 py-2 pr-2 pl-4 gap-2 rounded-2xl bg-neutral-999 shadow-elevation-high-bottom`; contagem `h5` `text-inverse`; ações a `gap-1`; "Limpar seleção" no fim chama `onClear`
Proof: `npm test -w @church/ui -- src/components/molecules/BulkActionBar/BulkActionBar.spec.tsx -t "M168"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M168"`

**C169** - mais de 3 ações: 3 e o "Mais" (chevron) que abre o `MenuDropdown` com o resto; até 4
Proof: `npm test -w @church/ui -- src/components/molecules/BulkActionBar/BulkActionBar.spec.tsx -t "M169"`

**C170** - `size="small"`: `w-full`; padrão `medium` (`w-fit`); destrutivas por último, na ordem recebida
Proof: `npm test -w @church/ui -- src/components/molecules/BulkActionBar/BulkActionBar.spec.tsx -t "M170"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M170"`

**C197** - `count` 0: não renderiza
Proof: `npm test -w @church/ui -- src/components/molecules/BulkActionBar/BulkActionBar.spec.tsx -t "M197"`

**C185 / C186 / C187 (BulkAction, BulkActionBar)** - resolvem em `@church/ui/atoms/BulkAction` e `@church/ui/molecules/BulkActionBar`; stories por cor, estado, só ícone e chevron, e da barra Desktop, Mobile e com "Mais", com o link `14247-205`; dados sintéticos
Proof: `npm test -w @church/ui -- src/components/atoms/BulkAction/BulkAction.spec.tsx -t "M185|M186"`
Proof: `npm test -w @church/ui -- src/components/molecules/BulkActionBar/BulkActionBar.spec.tsx -t "M185|M186|M187"`

#### S31 - PasswordStrength · 4 arquivos + `styles.css` · ~5k

**C171** - três segmentos `h-1 flex-1 rounded-lg` a `gap-1`, ocupando a largura (`w-full`); texto `p3` `text-secondary` a `gap-1`
Proof: `npm test -w @church/ui -- src/components/molecules/PasswordStrength/PasswordStrength.spec.tsx -t "M171"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M171"`

**C172** - `empty` (padrão): três `bg-border-default`, "Use 8 caracteres ou mais, com letra e número."; `weak`: 1 `bg-text-danger`, "Senha fraca"; `medium`: 2 `bg-text-attention`, "Senha média"; `strong`: 3 `bg-text-positive`, "Senha forte"
Proof: `npm test -w @church/ui -- src/components/molecules/PasswordStrength/PasswordStrength.spec.tsx -t "M172"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M172"`

**C173** - texto com `aria-live="polite"`, atualizado quando `level` muda
Proof: `npm test -w @church/ui -- src/components/molecules/PasswordStrength/PasswordStrength.spec.tsx -t "M173"`

**C199** - cada nível tem texto próprio, não só cor
Proof: `npm test -w @church/ui -- src/components/molecules/PasswordStrength/PasswordStrength.spec.tsx -t "M199"`

**C185 / C186 / C187 (PasswordStrength)** - resolve em `@church/ui/molecules/PasswordStrength`; stories Empty, Weak, Medium e Strong com o link `14250-753`
Proof: `npm test -w @church/ui -- src/components/molecules/PasswordStrength/PasswordStrength.spec.tsx -t "M185|M186"`

#### S32 - PhotoZoom · 4 arquivos · ~8k

**C174** - com `src`: `Avatar` `xLarge` e o botão "Ampliar foto de {name}" com o círculo `size-6 rounded-full bg-action-primary ring-2 ring-surface`, `search` 16 `text-on-primary`; sem `src`: só o `Avatar`
Proof: `npm test -w @church/ui -- src/components/molecules/PhotoZoom/PhotoZoom.spec.tsx -t "M174"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M174"`

**C175** - aberto: scrim `bg-scrim`; quadro `p-4 gap-2 rounded-2xl bg-surface shadow-elevation-deep-high-bottom`; nome `f3` `text-primary`, IconButton transparent neutral `small` "Fechar", foto `object-contain max-w-160 max-h-120 rounded-xl`
Proof: `npm test -w @church/ui -- src/components/molecules/PhotoZoom/PhotoZoom.spec.tsx -t "M175"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M175"`

**C176** - `Esc`, "Fechar" e clique no scrim fecham, e o foco volta ao gatilho; `role="dialog"`, `aria-modal="true"`, camada `z-50`
Proof: `npm test -w @church/ui -- src/components/molecules/PhotoZoom/PhotoZoom.spec.tsx -t "M176"`

**C196** - foto que falha: `Avatar` com as iniciais e sem botão
Proof: `npm test -w @church/ui -- src/components/molecules/PhotoZoom/PhotoZoom.spec.tsx -t "M196"`

**C185 / C186 / C187 (PhotoZoom)** - resolve em `@church/ui/molecules/PhotoZoom`; stories WithPhoto, WithoutPhoto e BrokenPhoto com o link `14254-973` (o quadro aberto é a interação do WithPhoto); dados sintéticos
Proof: `npm test -w @church/ui -- src/components/molecules/PhotoZoom/PhotoZoom.spec.tsx -t "M185|M186|M187"`

#### S33 - WeekNavigator · 4 arquivos · ~4k

**C177** - IconButton ghost neutral `small` "Semana anterior", rótulo `f3` `text-primary` `text-center w-46`, "Próxima semana", `gap-2`
Proof: `npm test -w @church/ui -- src/components/molecules/WeekNavigator/WeekNavigator.spec.tsx -t "M177"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M177"`

**C178** - `current` (padrão `true`): "Próxima semana" desabilitada; `false`: Button transparent neutral `small` "Esta semana" chama `onCurrentWeek`
Proof: `npm test -w @church/ui -- src/components/molecules/WeekNavigator/WeekNavigator.spec.tsx -t "M178"`

**C179** - rótulo `aria-live="polite"`, anunciado quando muda
Proof: `npm test -w @church/ui -- src/components/molecules/WeekNavigator/WeekNavigator.spec.tsx -t "M179"`

**C201** - rótulo `w-46 shrink-0` também com texto curto
Proof: `npm test -w @church/ui -- src/components/molecules/WeekNavigator/WeekNavigator.spec.tsx -t "M201"`

**C185 / C186 / C187 (WeekNavigator)** - resolve em `@church/ui/molecules/WeekNavigator`; stories Current e Past com o link `14243-205`; dados sintéticos
Proof: `npm test -w @church/ui -- src/components/molecules/WeekNavigator/WeekNavigator.spec.tsx -t "M185|M186|M187"`

#### S34 - TopBar · 4 arquivos · ~5k

**C180** - `<header>` `h-14 px-0.5 gap-1 bg-page`; `leading` (0 ou 1 IconButton `medium`), título, `trailing` (até 3)
Proof: `npm test -w @church/ui -- src/components/molecules/TopBar/TopBar.spec.tsx -t "M180"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M180"`

**C181** - título `<h1>` `h4` `text-primary`, `subtitle` `p3` `text-secondary`; `center` (padrão) `items-center text-center`, `left` `items-start text-left`
Proof: `npm test -w @church/ui -- src/components/molecules/TopBar/TopBar.spec.tsx -t "M181"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M181"`

**C182** - `scrolled`: `border-b border-default`
Proof: `npm test -w @church/ui -- src/components/molecules/TopBar/TopBar.spec.tsx -t "M182"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M182"`

**C202** - slots sempre renderizados com `min-w-24`; `center`: `flex-1 basis-0` nos dois, também sem `leading`
Proof: `npm test -w @church/ui -- src/components/molecules/TopBar/TopBar.spec.tsx -t "M202"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M202"`

**C185 / C186 / C187 (TopBar)** - resolve em `@church/ui/molecules/TopBar`; stories Center, Left, WithSubtitle, Scrolled e WithoutLeading com o link `14248-618`; dados sintéticos
Proof: `npm test -w @church/ui -- src/components/molecules/TopBar/TopBar.spec.tsx -t "M185|M186|M187"`

#### S35 - Utilitários das novas · `styles.css` + `styles.spec.ts`

**C183** - `bg-accent-subtle`, `border-accent-solid`, `border-danger-solid`, `border-positive-solid`, `border-action-primary`, `bg-danger-subtle`, `bg-text-danger`, `bg-text-attention` e `bg-text-positive` resolvem para os semânticos do Figma nos quatro modos
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "M183"`

#### Varredura do lote 3 (parte 2)

**MSWEEP** - as fontes novas da parte 2 entram em `STAGE_3_SOURCES`, e toda classe literal delas gera CSS
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "MSWEEP"`

### Fim do lote 3 (parte 2)

- **Fronteira:** S27 a S35 e o MSWEEP fechados, sem commit, gate verde (`npx turbo run typecheck
lint test --force`: 11/11 tarefas; `@church/ui` 85 suítes, 2615 testes; `web` 26 suítes, 261
  testes): C144 a C183, C190, C195 a C199, C201, C202, C205 e C185 a C187 de TimelineItem,
  Timeline, Upload, ValueAction, BulkAction, BulkActionBar, PasswordStrength, PhotoZoom,
  WeekNavigator e TopBar, mais `Progress` `smallPlus`, `Avatar` `largePlus` / `initials` e o alias
  `delete_outline`. Estado: `git diff HEAD` mais os não rastreados, sobre os lotes 1, 2 e 3 (parte 1).
- **Construído:** os dez componentes já estavam escritos pelo agente anterior, com specs, stories
  e as linhas de `LOT_3_CLASSES`, `LOT_3_THEMED` (M183) e `STAGE_3_SOURCES`; os tokens
  `--background-color-text-{danger,attention,positive}` já estavam em `styles.css` (Light e Dark).
  Este agente fechou o que faltava para o gate: a lista do F05b ganhou `TopBar.tsx`; o
  `AvatarGroup` deixou o `largePlus` fora do seu `size`; as chamadas do `Avatar` sem foto
  (`PhotoZoom`, `Upload`, `Avatar.spec`) passam `src=""` / `src={src ?? ''}`, como o resto do
  repositório (o `src` do `next/image` é obrigatório no tipo); Prettier nos arquivos da parte 2;
  e gêmeos de classe por etiqueta em `LOT_3_CLASSES` para as classes que os specs afirmam e a
  tabela ainda não provava sob a mesma etiqueta (pesos, tipografia, cores, espaços e raios de
  M144 a M181).
- **Decidido no meio do build:** duas linhas novas em Landing (F05b com `TopBar`; `AvatarGroup`
  sem `largePlus`). Nada decidido pelo usuário.
- **Abandonado:** nada.
- **Para o próximo agente:** o lote 4 (critérios 206 a 210, C96, o pulso do esqueleto do `Avatar`
  sob `motion-safe` e os avisos de `act()`) segue intocado. O `Avatar` ainda usa
  `animate-skeleton-pulse` sem `motion-safe:`; o `web` continua com avisos de `act()` no console.
- **Unresolved:** nenhum.

## Lote 4 (critérios 96 e 206–210, pendências A e B)

Documentação, links e notas do designer, mais as duas pendências deixadas pelos lotes 2 e 3: o
pulso do esqueleto do `Avatar` fora do `motion-safe:` (A) e os avisos de `act(...)` do backoffice
(B). Estimativa de leitura: ~60k tokens (`figma-links.spec.ts` ~12k, `figma-components.md` ~10k,
stories ~10k, notas e links ~6k, Avatar ~4k), abaixo do orçamento de 150k, numa única passada
(`handoff: off`, sem subagentes). Nada do Figma é lido: os nós estão no plano, neste checklist e
nas stories.

- **Base da feature:** `334d204`.
- **Diff a verificar:** `git diff HEAD` mais os não rastreados, sobre os lotes 1 a 3 (também sem
  commit).

### Out of scope (lote 4)

- Reler o Figma: os nós do critério 206 e os nomes do critério 208 vêm do plano e das stories
  (`mol_core_*`, `atom_*` já citados nos componentes do lote 3). Nenhum nó novo é inventado.
- `AvatarContent`, `MenuDropdown` e `Navigation` (critério 98): links e linhas continuam nos nós do
  artefato Lamb, com `&m=dev`.
- Organisms, templates e as linhas de atoms de `docs/figma/links.md` e `figma-components.md`:
  continuam como estão (etapas 2 e 4).
- Comentários que citam o Backoffice `141-4446` fora das stories (`Chip.tsx`, `PageHeader.types.ts`,
  `apps/backoffice/lib/navigation.ts`): falam do cabeçalho do protótipo Backoffice, não do link da
  story das `Tabs`.
- Pendência B, se os avisos já existiam em `334d204`: corrigir o `http.toast.spec.tsx` (envolver as
  chamadas em `act`) não é mudança da etapa 3; fica registrado como pré-existente.

### Landing (lote 4)

Toca as stories da tabela do C206 (só as que ainda não apontam a página: Alert, Breadcrumb,
EmptyState, ListItem, Paginator, RadioGroup, Select, StatCard, Tabs, Toast, TextField, TextArea,
SearchField, Field e DateField), `figma-links.spec.ts`, `Tabs.spec.tsx`, `Paginator.spec.tsx`,
`packages/docs/figma-components.md`, `docs/figma/links.md`, `.tasks/lamb-notas-para-o-designer.md`,
`Avatar.tsx`/`Avatar.spec.tsx` e `styles.spec.ts`. Reusa `SKELETON_PULSE` de `@church/ui/utils` e
os ajudantes `designUrls`/`readFigmaDoc` de `figma-links.spec.ts`; nenhum token novo.

| One-way door                               | Literal shape                                                                                                                                                                                                                                                                                                                                                 | Alternative rejected                                                                                                                       |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Portas do plano (task, `Decided`)          | as linhas de `Decided` que tocam 96 e 206 a 210, sem mudança                                                                                                                                                                                                                                                                                                  | -                                                                                                                                          |
| Forma do link das stories                  | `{ type: 'figma', url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=<página>&m=dev' }`, o mesmo formato das stories novas do lote 3                                                                                                                                                                                        | `&p=f` como em `links.md`: abre o modo de protótipo, e todas as stories já usam `&m=dev`                                                   |
| Linha da tabela de componentes por página  | `\| Nome (\`página\`) \| \`@church/ui/<tier>/<Nome>\` \| Figma \`<nome>\`; …` para as 36 entradas do C206; o nó antigo do artefato sai da linha (o A85 exige o nó da story na linha)                                                                                                                                                                          | Manter o nó antigo ao lado da página: duas fontes para o mesmo link, e o C96 diz "passam a apontar as páginas"                             |
| Numeração das páginas `#32` a `#58`        | a ordem da lista de `Sources` da task: ActionCard `#32` … ValueAction `#50`, Breadcrumb `#51` … WeekNavigator `#57`, TopBar `#58`; confere com as quatro âncoras citadas no repositório (RadioGroup `#41`, Select `#43`, TextField `#46`, Upload `#49`)                                                                                                       | Numerar por ordem alfabética: contradiz as quatro âncoras                                                                                  |
| Seção "Molecules" de `docs/figma/links.md` | `## Molecules` depois de `## Components`, colunas `#`, `Página`, `@church/ui`, `Figma` (link `&p=f`, como as outras seções); as linhas de molecule da tabela Components (Alert, Breadcrumb, Paginator, StatCard, TextField, Toast) saem de lá e ficam só na seção nova                                                                                        | Repetir as seis linhas nas duas seções: dois lugares para o mesmo nó; pôr a seção antes de Components: o F33 lê Foundations até Components |
| Diferenças aceitas do C208 por linha       | Danger/Destructive = `color="destructive"` nas linhas de `BulkAction` e `BulkActionBar` (os únicos `color` destrutivos das novas, critérios 166 e 170); Desktop/Mobile = `size` na `BulkActionBar` (critério 170); State Skeleton = `loading` nas novas com `loading` (KeyValue, ValueAction, TimelineItem, ComboBox); o resto na linha do componente nomeado | Um parágrafo único com todas as diferenças: o critério pede o registro "por molecule nova"                                                 |
| Pendência A: pulso do `Avatar`             | `loading: { true: { root: [SKELETON_PULSE, 'bg-hover'] } }`, com `SKELETON_PULSE` de `@church/ui/utils` (o atom `Checkbox` já importa de lá)                                                                                                                                                                                                                  | `'motion-safe:animate-skeleton-pulse bg-hover'` literal: duplica a constante que o lote 2 criou para todo esqueleto                        |

- Nada mais neste lote é difícil de reverter.

### Checks (lote 4)

Tag do teste = `Mnnn` do critério; as pendências usam `L4A` (Avatar) e `L4B` (avisos de `act`). A
prova de classe do L4A tem o gêmeo `L4A` em `src/styles.spec.ts`.

#### S36 - Links das stories e `figma-links.spec.ts` · ~18 arquivos · ~25k

**C206** - `parameters.design` de cada story da tabela do critério 206 (36 entradas: as 10 existentes, as 7 da família de campos e as 19 novas) é um único link do arquivo Lamb com o `node-id` da página; `figma-links.spec.ts` cobre todas (tabela `NODES`)
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "M206"`

**C206b** - `Tabs.spec.tsx` e `Paginator.spec.tsx` deixam de fixar os nós antigos (`141-4446`, `13607-2572`) e fixam as páginas `14225-205` e `13607-2556`
Proof: `npm test -w @church/ui -- src/components/molecules/Tabs/Tabs.spec.tsx -t "M206"`
Proof: `npm test -w @church/ui -- src/components/molecules/Paginator/Paginator.spec.tsx -t "M206"`

#### S37 - `figma-components.md` · 1 arquivo · ~10k

**C96** - as linhas antigas apontam as páginas: Field, TextField, TextArea e SearchField `47:339`; Paginator `13607:2556`; Toast `47:343`; Breadcrumb `13630:19722`; Alert `185:4475`; StatCard `13619:2134`; RadioGroup `14171:207`, EmptyState `47:350`, ListItem `14171:206` e Select `13616:7561` sem "Created in Lamb, no Figma node"; Tab `14225:205` sem `141-4446`
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "M096"`

**C207** - `figma-components.md` e `docs/figma/links.md` listam os 36 nós do C206, cada um com o caminho de import novo
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "M207"`

**C208** - cada molecule nova registra o nome do Figma e as diferenças aceitas da lista do critério
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "M208"`

#### S38 - `docs/figma/links.md` · 1 arquivo · ~3k

**C210** - seção "Molecules" com as 27 páginas `#32` a `#58`, em ordem, cada linha com o componente do código
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "M210"`

#### S39 - Notas do designer · 1 arquivo · ~3k

**C209** - `.tasks/lamb-notas-para-o-designer.md` ganha a seção da etapa 3 com as 11 contradições do critério, mais as lacunas do Figma decididas no código (Avatar `largePlus`, Progress `smallPlus` circular, AvatarGroup sem `largePlus`, traço de 1,5px do Step)
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "M209"`

#### S40 - Pendências · 4 arquivos · ~8k

**L4A** - o esqueleto do `Avatar` usa `motion-safe:animate-skeleton-pulse` (o `SKELETON_PULSE`), e não a classe sem prefixo; a classe só anima sob `prefers-reduced-motion: no-preference`
Proof: `npm test -w @church/ui -- src/components/atoms/Avatar/Avatar.spec.tsx -t "L4A"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "L4A"`

**L4B** - os avisos de `act(...)` do `web` (3, em `lib/http.toast.spec.tsx`) já existiam em `334d204` (o spec não mudou desde `48999fc`, e o `notify` já chamava `toast.error` do `react-toastify` fora de `act`); corrigidos pelo orquestrador envolvendo os `apiFetch` e a espera de 50ms do spec em `act`: a rodada do `web` não imprime nenhum aviso de `act`
Proof: `git show 334d204:apps/backoffice/lib/http.ts | grep -F "toast.error(message, { toastId: message })"`
Proof: `cd apps/backoffice && out=$(node ../../node_modules/.bin/jest --verbose 2>&1); [ "$(grep -c 'not wrapped in act' <<<"$out")" = 0 ] && grep -q 'Tests: .* passed' <<<"$out"` (o `--verbose` é necessário: sem ele, a rodada com várias suítes não imprime o console)

### Swept (lote 4)

- validation: n/a - documentação e links, sem entrada
- failure modes: n/a
- idempotency and retry: n/a
- authorization: n/a
- concurrency and ordering: C210 (ordem `#32` a `#58`)
- data lifecycle: n/a - nada é persistido
- external-dependency failure: n/a - nenhum link é aberto nos testes
- state transitions: n/a
- observability: L4B (avisos de console do gate)

### Coverage (lote 4)

| Set (size)                       | Member -> proof                                       | Unproven |
| -------------------------------- | ----------------------------------------------------- | -------- |
| stories do C206 (36)             | M206, tabela `NODES` com as 36 entradas               | -        |
| linhas antigas do C96 (14)       | M096, tabela com as 14 linhas                         | -        |
| nós do C207 nos dois docs (36×2) | M207, tabela com as 36 entradas, uma asserção por doc | -        |
| diferenças do C208 (14 itens)    | M208, tabela com os 14 itens                          | -        |
| páginas do C210 (27)             | M210, lista ordenada de 27 nós                        | -        |
| notas do C209 (11 + 4)           | M209, tabela com os 15 fragmentos                     | -        |

### Fim do lote 4

- **Fronteira:** S36 a S40 fechados, sem commit, gate verde (`npx turbo run typecheck lint test
--force`: 11/11 tarefas; `@church/ui` 85 suítes, 2862 testes; `web` 26 suítes, 261 testes):
  C96, C206, C206b, C207, C208, C209, C210, L4A e L4B. Com isso, os critérios 1 a 210 da etapa 3
  estão todos fechados. Estado: `git diff HEAD` mais os não rastreados, sobre os lotes 1 a 3.
- **Construído:** os links de 15 stories passaram às páginas (dez trocaram de nó, cinco ganharam
  `parameters.design`: EmptyState, ListItem, RadioGroup, Select e DateField, cuja descrição deixou
  de dizer "no Figma node"); `figma-links.spec.ts` ganhou `STAGE_3_PAGES` (36 entradas, que
  alimentam também `NODES`, A84 e A85) e o bloco `figma audit molecules (lote 4)`;
  `figma-components.md` reescreveu 15 linhas e ganhou 19; `docs/figma/links.md` ganhou a seção
  "Molecules"; as notas do designer ganharam as linhas 41 a 55; o `Avatar` usa `SKELETON_PULSE`.
- **Testes antigos reescritos porque o critério mudou o comportamento** (nenhum apagado sem
  substituto): `Tabs.spec.tsx` "story links its Figma node" (`141-4446`) virou M206 (`14225-205`);
  a asserção de nó do "C17 stories" do `Paginator.spec.tsx` (`13607-2572`) saiu para o teste M206
  (`13607-2556`), e o resto do C17 ficou igual; em `figma-links.spec.ts`, C57 deixou de exigir
  Select e DateField sem nó (ficam FilterBar e List), o localizador da linha `ListItem` do C58
  aceita o nó na linha, e as oito linhas de `NODES` com nós do artefato (TextField, TextArea,
  SearchField, Paginator, Toast, Breadcrumb, Alert, StatCard) passaram às páginas; no
  `Avatar.spec.tsx`, A54 confere `motion-safe:animate-skeleton-pulse` no lugar da classe sem
  prefixo.
- **Decidido no meio do build:** nada além das linhas de Landing (escritas antes do código).
  Nada decidido pelo usuário.
- **Abandonado:** a primeira forma da prova 3 do L4B (`grep -A40` sobre a saída sem `--verbose`):
  sem `--verbose`, a rodada completa do `web` não imprime o console, e a prova passava vazia; a
  prova passou a contar os avisos com `--verbose` (hoje 0, depois da correção).
- **Pendência B, evidência:** os 3 avisos vêm de `lib/http.toast.spec.tsx` (linhas 30 e 52: o
  `await Promise.allSettled([apiFetch(...)])` fora de `act`). O spec não mudou desde `48999fc`, e
  em `334d204` o `notify` de `lib/http.ts` já chamava `toast.error(message, { toastId: message })`
  do `react-toastify`: o mesmo `dispatchToast` → `pushToast` → `containerObserver.notify` que
  re-renderiza o `ToastContainer` fora de `act`. A etapa 3 só pôs o `toast` do DS no meio (um
  quadro a mais na pilha). Pré-existente; corrigido depois pelo orquestrador (os `apiFetch` e a
  espera de 50ms do spec dentro de `act`): a rodada do `web` passou a 0 avisos, como o L4B prova.
- **Notas:** `docs/figma/links.md` e `figma-components.md` continuam em inglês, como o resto dos
  dois arquivos. Os nós e nomes vieram do plano, do checklist e das stories; nenhum nó foi lido do
  Figma. O gate do `@church/ui` imprime um `console.error` "Not implemented: window.scrollTo" do
  jsdom (origem não localizada nesta passada, não é aviso de `act`).
- **Unresolved:** nenhum.

## Verificação (etapa 3)

- **Rodada 1 — FAIL:** 369 provas (366 jest, 3 shell), 368 passam. C59 sem o gêmeo `M059` em
  `styles.spec.ts`; `EmptyState.spec.tsx:189` (M045) com duas classes num `not.toHaveClass`.
  5 injeções de falha, todas mortas e restauradas. 37 etiquetas sem gêmeo de classe que o checklist
  também não pede (lacuna de precisão, não falha).
- **Correção do orquestrador:** 4 linhas `M059` em `LOT_2_CLASSES`; a asserção do M045 dividida em
  duas; notas do lote 4 atualizadas (avisos de `act` corrigidos).
- **Rodada 2 — PASS:** C59 e C45 passam; injeção no M059 (14px → 13px) morta e restaurada; gate
  11/11, `@church/ui` 85 suítes / 2866 testes, `web` 26 / 261; Prettier limpo.

## Lote 5 (reauditoria)

Correções da reauditoria Figma da etapa 3 (R001 a R013), decididas pelo orquestrador e pelo usuário
(02/12/2026). Estimativa de leitura: ~50k tokens (S41 a S47 somam ~45k de código e specs, mais
`styles.spec.ts` e o dump do Figma), abaixo do orçamento de 150k, numa única passada
(`handoff: off`, sem subagentes). O Figma não é lido de novo: os valores vêm do dump já extraído
(`figma_dump.txt` do scratchpad da sessão), tratado como dado.

- **Base da feature:** `334d204`.
- **Diff a verificar:** `git diff HEAD` mais os não rastreados, sobre os lotes 1 a 4 (também sem
  commit).

Sources (acréscimos):

- Orquestrador, 02/12/2026: itens R001 a R013 com os nós do Figma e as linhas do código.
- Usuário, 02/12/2026: R003 (`◇ Event` do DayPicker) é construído agora; R013 fica só como nota ao
  designer (o repositório mantém `outline-offset-2`).
- Figma `7I9GnO3cTPpaJPOUfFsI9t` é **binding for the interface**: `14291:541`/`14291:550`/
  `14291:542` (ActionCard Toggle), `14243:785` e `14288:432`-`14288:441` (`_atom_core_day`, Event
  4x4 em x,y 20,68), `14288:507` (mês), `14175:627` (Meta do ListItem desabilitado), `14175:210`
  (Radio Medium do grupo), `14173:269`/`14173:270` (lista e busca do Select), `14357:264` (linha
  antes do Step Error), `14254:243`/`14350:410`/`14254:244` (trilho e nó do TimelineItem),
  `14177:503` (área desabilitada do Upload), `14254:1002` (selo do PhotoZoom), `14101:299` (foco
  do StatCard).

### Out of scope (lote 5)

- Cabeçalho do `DatePicker` (organism, `DatePicker.tsx:293`, "novembro de 2026"): é da etapa 4; o
  R002 muda só o `DayPicker`. `MONTHS` e `longLabel` continuam em minúsculas, porque o nome
  acessível dos dias ("30 de setembro de 2026") e o `DatePicker` dependem deles.
- Estado `Disabled` do dia: o `DayPicker` não tem dia desabilitado no código; o ponto do R003 não
  tem variante de estado, então vale para todo estado que existir.
- `outline-offset-2` do StatCard e dos outros arquivos (R013): decisão do usuário, sem mudança de
  código.
- Espaço de 4px entre a busca e as opções do Select (`mb-1`): o R008 trata só da borda; ver
  Unresolved.

### Landing (lote 5)

Toca `ActionCard.tsx`, `DayPicker.tsx` e stories, `utils/dates.ts`, `ListItem.tsx`,
`RadioGroup.tsx`, `Select.tsx`, `Step.tsx`, `TimelineItem.tsx`, `Upload.tsx`, `PhotoZoom.tsx`, os
specs de cada um, `styles.css`, `styles.spec.ts`, `packages/docs/figma-components.md` e
`.tasks/lamb-notas-para-o-designer.md`. Reusa `ISODate`, `toISO` e `longLabel` de
`@church/ui/utils`, a escala de espaçamento de 4px (`h-4.5`, como o `h-4.5` do Toggle) e as
classes semânticas existentes; o único acréscimo ao tema é o alias `--border-color-surface`.

| One-way door                      | Literal shape                                                                                                                                                                                                                              | Alternative rejected                                                                                                                                                |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R003: API do ponto de compromisso | `events?: ISODate[]` no `DayPicker`; um dia mostra o ponto quando `events.includes(toISO(date))`; um ISO inválido nunca casa                                                                                                               | `events?: Date[]`: o `DayPicker` já fala `ISODate` em `value`, `week` e `onChange`; `hasEvent(date) => boolean`: obriga o chamador a comparar datas                 |
| R003: marcação do ponto           | `<span aria-hidden className="size-1 rounded-full bg-accent-solid" data-event />` depois do círculo, no mesmo botão (`flex-col items-center gap-1`); a fileira passa a `flex items-start`, para só o dia com ponto crescer de 64 para 72px | Fileira com `items-stretch` (padrão do flex): todos os dias cresceriam para 72px e o contorno de foco mudaria de forma nos dias sem ponto                           |
| R003: nome acessível              | `"<longLabel>, com compromisso"` (ex.: "segunda-feira, 28 de setembro de 2026, com compromisso")                                                                                                                                           | `aria-describedby` para um texto oculto: um nó a mais por dia para dizer a mesma coisa                                                                              |
| R002: rótulo do mês               | novo `monthLabel(date)` em `utils/dates.ts`: `"Novembro 2026"` (mês com inicial maiúscula, espaço, ano)                                                                                                                                    | Capitalizar `MONTHS`: muda `longLabel` ("30 de Setembro") e o `DatePicker`                                                                                          |
| R005: tamanho padrão do grupo     | `RadioGroup` `size = 'medium'`; o `Radio` sozinho continua `small` (decisão da etapa 2)                                                                                                                                                    | Mudar o padrão do atom: contradiz a decisão da etapa 2                                                                                                              |
| R006: "Opcional"                  | `<span className="ml-2 text-size-50 font-normal text-secondary">Opcional</span>` dentro da `legend`, sem parênteses                                                                                                                        | Reusar o slot `optional` do `Label` (`ml-auto` + p1): o `Label` não exporta o `tv`, e `ml-auto` não tem efeito num `legend` em linha                                |
| R009: linha antes do Step em erro | `filled: state === 'done' \|\| state === 'current' \|\| state === 'error'` na linha `before`; a linha `after` do erro continua `border-control`                                                                                            | Pintar só quando o erro vem antes do atual: o Figma desenha o estado Error com `action/primary` sem condição                                                        |
| R010: geometria do trilho         | trilho `w-3` (12px, centro em x=6); linha `before` `h-4.5 flex-none` (18px), nó `size-3` em y=18 (centro y=24, meio da linha do título com `p-3` + 24px), linha `after` `flex-1`; a linha 2px `border-l-2` centrada fica em x=5            | Nó absoluto (`absolute top-4.5`) sobre uma linha contínua: refaz o trilho e o `railBefore`/`railAfter` deixaria de esconder só o trecho certo                       |
| R012: traço interno do selo       | `border-2 border-surface` no `size-6`, com o alias novo `--border-color-surface` (claro e escuro) no `styles.css`, como o `--ring-color-surface`                                                                                           | `ring-2 ring-surface`: desenha fora, 28px visíveis; `inset-ring-2`: o `inset-ring-*` lê `--color-*`, e não há `--color-surface` (seria o mesmo alias com nome pior) |
| R013: foco do StatCard            | sem mudança de código: o repositório mantém `outline-offset-2` em todo anel de foco; a diferença vai às notas do designer (linha 56)                                                                                                       | Zerar o offset nos 8 arquivos: decisão do usuário de manter a convenção                                                                                             |

- Nada mais neste lote é difícil de reverter.

### Checks (lote 5)

Tag do teste = id do item (`R001` a `R013`), única e nunca prefixo de outra. Toda prova de classe
tem o gêmeo com a mesma tag em `src/styles.spec.ts` (tabela `LOT_5_CLASSES`), e os arquivos novos
no varrimento `MSWEEP` (`STAGE_3_SOURCES`) seguem compilando.

#### S41 - ActionCard · 2 arquivos · ~5k

**R001** - com `control="toggle"`, o `Toggle` vem depois do corpo de texto no DOM do cartão (Text `14291:550` antes de Control `14291:542`); o corpo continua `flex-1`, o cartão `items-start gap-3`; checkbox e radio continuam com o controle antes do texto
Proof: `npm test -w @church/ui -- src/components/molecules/ActionCard/ActionCard.spec.tsx -t "R001"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R001"`

#### S42 - DayPicker · 5 arquivos · ~4k

**R002** - com `header`, o mês lê "Setembro 2026" (inicial maiúscula, sem "de"); `monthLabel` devolve "Novembro 2026" para 2026-11; o nome dos dias continua "quarta-feira, 30 de setembro de 2026"
Proof: `npm test -w @church/ui -- src/components/molecules/DayPicker/DayPicker.spec.tsx -t "R002"`

**R003** - com `events`, cada dia listado ganha, depois do círculo, um ponto `aria-hidden` `size-1 rounded-full bg-accent-solid` (4x4, `gap-1` = 4px abaixo do círculo de 44px, centrado por `items-center`)
Proof: `npm test -w @church/ui -- src/components/molecules/DayPicker/DayPicker.spec.tsx -t "R003"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R003"`

**R003b** - o nome acessível do dia com compromisso termina em ", com compromisso"; os outros não mudam
Proof: `npm test -w @church/ui -- src/components/molecules/DayPicker/DayPicker.spec.tsx -t "R003"`

**R003c** - o ponto tem a mesma classe no dia padrão, em hoje, no escolhido e em hoje escolhido (sem variante de estado, sem `hover:`)
Proof: `npm test -w @church/ui -- src/components/molecules/DayPicker/DayPicker.spec.tsx -t "R003"`

**R003d** - sem `events` (ou com dias fora da semana mostrada) não há ponto nem sufixo
Proof: `npm test -w @church/ui -- src/components/molecules/DayPicker/DayPicker.spec.tsx -t "R003"`

**R003e** - a fileira é `items-start`: só o dia com ponto cresce (64 → 72px)
Proof: `npm test -w @church/ui -- src/components/molecules/DayPicker/DayPicker.spec.tsx -t "R003"`

**R003f** - a story `WithEvents` passa `events` dentro da semana fixa que mostra; a descrição deixa de dizer que o ponto espera reauditoria
Proof: `npm test -w @church/ui -- src/components/molecules/DayPicker/DayPicker.spec.tsx -t "R003"`

#### S43 - ListItem · 2 arquivos · ~5k

**R004** - `disabled` pinta o meta (`trailing`) com `text-disabled`, e não `text-secondary` (Figma `14175:627`)
Proof: `npm test -w @church/ui -- src/components/molecules/ListItem/ListItem.spec.tsx -t "R004"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R004"`

#### S44 - RadioGroup · 3 arquivos · ~5k

**R005** - sem `size`, as opções do grupo são `medium` (`size-5`, rótulo `text-size-75`); um `Radio` fora de grupo continua `small` (`size-4`)
Proof: `npm test -w @church/ui -- src/components/molecules/RadioGroup/RadioGroup.spec.tsx -t "R005"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R005"`

**R006** - `optional` escreve "Opcional" sem parênteses, `text-secondary`, como o atom `Label`
Proof: `npm test -w @church/ui -- src/components/molecules/RadioGroup/RadioGroup.spec.tsx -t "R006"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R006"`

#### S45 - Select · 2 arquivos · ~15k

**R007** - a lista do popover usa `shadow-elevation-high-bottom`, e não `shadow-elevation-low-bottom-12` (Figma `14173:269`)
Proof: `npm test -w @church/ui -- src/components/organisms/Select/Select.spec.tsx -t "R007"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R007"`

**R008** - a linha de busca do popover não tem borda em repouso (sem `border-b`, sem `border-default`); o sublinhado de foco (`after:h-0.5 after:bg-focus-ring`, `focus-within:after:opacity-100`) continua
Proof: `npm test -w @church/ui -- src/components/organisms/Select/Select.spec.tsx -t "R008"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R008"`

#### S46 - Step e TimelineItem · 4 arquivos · ~4k

**R009** - no estado `error`, a linha antes é `border-action-primary`; a linha depois continua `border-control`
Proof: `npm test -w @church/ui -- src/components/atoms/Step/Step.spec.tsx -t "R009"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R009"`

**R010** - o trilho tem 12px (`w-3`, centro x=6) e centra a linha de 2px (`border-l-2`, x=5); a linha antes tem 18px (`h-4.5 flex-none`), o nó `size-3` fica em y=18, e a linha depois é `flex-1`; o conteúdo continua `pl-4` + `p-3`
Proof: `npm test -w @church/ui -- src/components/atoms/TimelineItem/TimelineItem.spec.tsx -t "R010"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R010"`

**R010b** - a continuidade do trilho entre itens e o `railBefore`/`railAfter` (primeiro sem linha antes, último sem linha depois) continuam no `Timeline`
Proof: `npm test -w @church/ui -- src/components/atoms/TimelineItem/TimelineItem.spec.tsx -t "R010"`

#### S47 - Upload e PhotoZoom · 4 arquivos · ~7k

**R011** - a área desabilitada mantém `border-dashed` com `border-default` e não ganha `border-solid` (Figma `14177:503`)
Proof: `npm test -w @church/ui -- src/components/molecules/Upload/Upload.spec.tsx -t "R011"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R011"`

**R012** - o selo de 24px (`size-6`) tem o traço de 2px por dentro (`border-2 border-surface`), sem `ring-2` nem `ring-surface`; `border-surface` resolve a `bg/surface` nos quatro modos
Proof: `npm test -w @church/ui -- src/components/molecules/PhotoZoom/PhotoZoom.spec.tsx -t "R012"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R012"`

#### S48 - Nota do designer · 1 arquivo · ~3k

**R013** - `.tasks/lamb-notas-para-o-designer.md` registra, na seção da etapa 3, o foco sem offset do StatCard (`14101:299`) contra o `outline-offset-2` mantido pelo código
Proof: `grep -F '14101:299' .tasks/lamb-notas-para-o-designer.md | grep -F 'outline-offset-2'`

### Swept (lote 5)

- validation: R003d (ISO fora da semana ou inválido não marca dia)
- failure modes: n/a - nenhuma chamada que falhe
- idempotency and retry: n/a
- authorization: n/a
- concurrency and ordering: R001 (ordem no DOM), R010 (ordem antes, nó, depois)
- data lifecycle: n/a - nada é persistido
- external-dependency failure: n/a
- state transitions: R003c (ponto igual em todo estado), R004, R009, R011 (estado desabilitado e erro)
- observability: n/a

### Coverage (lote 5)

| Set (size)                             | Member -> proof                                                                      | Unproven                                                                                                              |
| -------------------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| estados do dia com ponto (5 no código) | padrão · hoje · escolhido · hoje escolhido · hover (sem `hover:` na classe) em R003c | `Disabled` e `Focus` do Figma: o código não tem dia desabilitado; o foco é o contorno global, fora da classe do ponto |
| controles do ActionCard (3)            | `toggle` depois do texto · `checkbox` e `radio` antes, em R001                       | -                                                                                                                     |
| modos do `border-surface` (4)          | Painel claro/escuro, App claro/escuro, tabela `Themed` em R012                       | -                                                                                                                     |

### Unresolved (lote 5)

- Select: a busca do popover tem `mb-1` (4px) antes das opções; o Figma (`14173:269`, `g0`) põe a
  primeira opção colada à busca. Fora do R008, que trata só da borda.

### Fim do lote 5

- **Fronteira:** S41 a S48 fechados, sem commit, gate verde (`npx turbo run typecheck lint test
--force`: 11/11 tarefas; `@church/ui` 85 suítes, 2917 testes; `web` 26 suítes, 261 testes):
  R001 a R013. Estado: `git diff HEAD` mais os não rastreados, sobre os lotes 1 a 4.
- **Construído:** ActionCard com o `Toggle` depois do corpo; `monthLabel` em `utils/dates.ts` e o
  cabeçalho do `DayPicker` em "Setembro 2026"; `events` no `DayPicker` (ponto `data-event`,
  sufixo ", com compromisso", fileira `items-start`, story `WithEvents`); meta do `ListItem`
  desabilitado em `text-disabled`; `RadioGroup` com `size` padrão `medium` e "Opcional" sem
  parênteses; lista do `Select` em `shadow-elevation-high-bottom` e busca sem `border-b`; linha
  antes do `Step` em erro `border-action-primary`; trilho do `TimelineItem` em `w-3` com a linha
  antes de 18px; área desabilitada do `Upload` tracejada; selo do `PhotoZoom` com `border-2
border-surface`; alias `--border-color-surface` (claro e escuro) no `styles.css`; tabela
  `LOT_5_CLASSES` e o teste `R012` dos quatro modos em `styles.spec.ts`; linhas DayPicker e
  RadioGroup de `figma-components.md`; nota 56 do designer.
- **Testes antigos reescritos porque o item mudou o comportamento** (nenhum apagado sem
  substituto): `DayPicker.spec.tsx` M114 procura "Setembro 2026" (era "setembro de 2026");
  `RadioGroup.spec.tsx` "required by default (C34)" procura "Opcional" (era "(Opcional)") e A88
  passa a exigir `size-5` (medium) no lugar de `size-4`, o que torna desatualizada a parte
  RadioGroup do C88 de `.checks/figma-audit-atoms.md` (etapa 2; o `Radio` sozinho segue `small`);
  `Select.spec.tsx` "popover markup (C10)" exige `shadow-elevation-high-bottom` (era
  `shadow-elevation-low-bottom-12`) e "search markup (C17)" deixa de exigir `border-b` e
  `border-default`; `TimelineItem.spec.tsx` M144 exige o trilho `w-3` (era `w-4`);
  `PhotoZoom.spec.tsx` M174 exige `border-2 border-surface` (era `ring-2 ring-surface`); em
  `styles.spec.ts` saíram as linhas `M144 w-4`, `M174 ring-2` e `M174 ring-surface`, substituídas
  pelas linhas R010 e R012.
- **Decidido no meio do build:** a linha R009 de Landing ficou com a forma literal escrita antes
  do código (`state === 'done' || state === 'current' || state === 'error'`), depois de uma
  primeira versão equivalente (`state !== 'upcoming'`) ser trocada para casar com a linha. O valor
  esperado de `rounded-full` no gêmeo R003 é `calc(infinity * 1px)` (o que o Tailwind 4 gera), não
  um número. Nada decidido pelo usuário além das fontes.
- **Abandonado:** nada.
- **Notas:** os avisos de console do gate do `@church/ui` são o `console.warn` de Reduced Motion
  do `motion` (pré-existente, fora deste lote). O teste R010b importa `Timeline` de
  `@church/ui/molecules/Timeline` dentro do spec do atom, só para provar a continuidade do trilho.
  Os estados `Disabled` e `Focus` do dia (Figma) não têm classe própria no código: o ponto não tem
  variante, por isso vale em qualquer estado (Coverage).
- **Unresolved:** o `mb-1` da busca do `Select` (ver Unresolved do lote 5).
- **Pergunta do lote 5 resolvida pelo orquestrador (Figma é a fonte):** a busca do `Select` perdeu
  o `mb-1` (a primeira opção vem colada na busca, `14173:269` gap 0). O R008 passou a provar também
  a ausência do `mb-1`; injeção (`mb-1` de volta) derrubou o R008, arquivo restaurado (sha256 OK).
- **Registro histórico:** a linha RadioGroup do C88 em `.checks/figma-audit-atoms.md` (etapa 2,
  `size-4`) ficou superada pelo R005 (o grupo usa Radio `medium`, `size-5`); o checklist da etapa 2
  não é reescrito.

## Verificação (lote 5)

- **Rodada 1 — PASS:** R001 a R013 provados (54 testes: 21 de componente, 33 gêmeos); 5 injeções
  de falha mortas e restauradas (sha256 OK); fidelidade conferida no dump do Figma nas 10 páginas,
  sem discrepância nova; gate 11/11, `@church/ui` 85 suítes / 2917 testes, `web` 26 / 261.
- **Observações não bloqueantes:** no `RadioGroup` desabilitado e `optional`, "Opcional" segue
  `text-secondary` (o `Label` usa `text-disabled`; o Figma não desenha a combinação) e usa
  `text-size-50` (o `Label` medium usa p1). Ficam para a etapa 4, se o designer confirmar.
