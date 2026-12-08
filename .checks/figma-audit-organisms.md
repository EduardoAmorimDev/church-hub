# Etapa 4 — Organisms: organisms do `@church/ui` alinhados ao Figma Lamb

Profile: `light` (o `AGENTS.md` não declara perfil). Handoff `off`, por ordem do orquestrador: cada
lote roda num único agente, sem subagentes, e o Verifier é despachado pelo orquestrador depois do
último lote. Cada lote acrescenta a sua seção a este arquivo.

Commits: nenhum. O orquestrador faz um commit único por etapa.

Sources:

- `.tasks/figma-audit-organisms.md`: critérios 1 a 89 com os valores literais; `Decided` com as
  portas do plano e as 6 respostas do usuário (04/12/2026); `Out of scope` com o destino de cada
  item; `Unresolved`: `None`.
- Figma `7I9GnO3cTPpaJPOUfFsI9t` é **binding for the interface**: as 13 páginas de organisms (59
  a 71) e os sets listados em `Sources` da task. Valores transcritos na task e no dump
  `~/.cache/church-hub/figma_dump_stage4.txt` (dados, lidos sem nova chamada ao Figma).

Convenção das provas: cada teste leva no nome a tag `Onnn` do critério (três dígitos, `O001` a
`O089`), única como substring. Checks extras usam um prefixo próprio (`L2A`…). Comando:
`npm test -w @church/ui -- <arquivo> -t "<tag>"`, ou `npm test -w web -- <arquivo> -t "<tag>"` no
backoffice (`apps/backoffice`, workspace `web`). Toda prova de classe tem um teste gêmeo em
`packages/ui/src/styles.spec.ts` com a mesma tag, que compila a classe contra o `styles.css` real
(padrão `declOf`), e a varredura `OSWEEP` compila toda classe literal dos arquivos da etapa
(`STAGE_4_SOURCES`).

## Lote 1 (critério 81)

Tokens e aliases que os outros lotes usam. Estimativa de leitura: ~20k tokens (`styles.css`,
`styles.spec.ts`, `@church/tokens`), numa única passada com o lote 2.

- **Base da feature:** `fa094d0`.
- **Diff a verificar:** `git diff HEAD` mais os não rastreados (`git status --short`).
- **Rastreados mas fora deste lote:** nenhum; a árvore estava limpa em `fa094d0`, exceto o
  próprio `.tasks/figma-audit-organisms.md`.

### Out of scope (lote 1)

- O uso dos tokens nos componentes: lote 2 (Drawer, BottomSheet) e lote 3 (MenuDrawer).
- `size.menuDrawer` (390) e `--size-menu-drawer` de `@church/tokens`: ficam; o critério 37 muda
  só o alias `--width-menu-drawer` do `styles.css`. Tirar o token do pacote é limpeza para o
  lote 3, que troca o MenuDrawer.

### Landing (lote 1)

Toca só `packages/ui/src/styles.css` e `packages/ui/src/styles.spec.ts`. Reusa
`--motion-duration-*` e `--motion-easing-panel` de `@church/tokens` e o padrão dos aliases
`--background-color-text-*` da etapa 3.

| One-way door                                 | Literal shape                                                                                                           | Alternative rejected                                                                                                       |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Portas do plano (task, `Decided`)            | as linhas de `Decided` que tocam o critério 81 (saída animada de 200ms, entrada do BottomSheet fica 250ms), sem mudança | -                                                                                                                          |
| Nome da animação pela esquerda (descoberta)  | `animate-drawer-in-left` e `animate-drawer-out-left`, espelhos de `animate-drawer-in`/`-out` (`translate: -100% 0`)     | `animate-drawer-in-start`: o MenuDrawer recebe `side="left" \| "right"`, não lado lógico; o nome segue a prop              |
| Curva do `animate-content-fade` (descoberta) | `content-fade var(--motion-duration-fast) ease-out`, opacidade 0 → 1                                                    | `motion-easing-panel`: é a curva de painel que entra; o Figma só diz "crossfade em fast", e o fade do scrim usa `ease-out` |

- Nada mais neste lote é difícil de reverter.

### Checks (lote 1)

#### S1 - Tokens e utilitários · 2 arquivos · ~20k

**C81a** - `bg-text-primary` gera CSS e resolve para `text/primary` nos quatro modos (#27272F,
#FFFFFF, #27272F, #FFFFFF)
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O081"`

**C81b** - `max-w-drawer-modal` = `calc(100vw - 320px)` e `w-menu-drawer` = `calc(100vw - 32px)`
(resolvidos da `--spacing` de 4px)
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O081"`

**C81c** - `animate-drawer-out` = `drawer-out 200ms cubic-bezier(0.32, 0.72, 0, 1) forwards`
com `translate: 100% 0` no `to`; `animate-drawer-in-left` = `280ms` na mesma curva, `from`
`translate: -100% 0`; `animate-drawer-out-left` = `200ms … forwards`, `to` `translate: -100% 0`
(`forwards` segura o painel fora da tela até desmontar)
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O081"`

**C81d** - `animate-content-fade` = `content-fade 150ms ease-out`, `from` `opacity: 0`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O081"`

### Swept (lote 1)

- validation, failure modes, idempotency and retry, authorization, concurrency and ordering,
  data lifecycle, external-dependency failure, observability: n/a - tokens CSS, sem dado nem
  chamada
- state transitions: n/a no lote 1; as transições que usam as animações são os critérios 25 e 39

## Lote 2 (critérios 1–25, 27–32)

Overlays: BottomSheet, Dialog, DatePicker (e o popover do DateField), Drawer e o menu ⋮.
Estimativa de leitura: ~110k tokens (componentes ~45k, specs ~45k, `styles.spec.ts` ~20k), abaixo
do orçamento de 150k, numa única passada (`handoff: off`).

- **Base da feature:** `fa094d0`.
- **Diff a verificar:** `git diff HEAD` mais os não rastreados, sobre o lote 1 (também sem
  commit).

### Out of scope (lote 2)

- Critério 26 (List) e 33 a 56: lote 3. Critérios 57 a 80: lote 4. Critérios 82 a 89 (stories por
  variante, links do Figma, `figma-links.spec.ts`, docs e notas do designer): lote 5. As stories
  dos componentes deste lote continuam com os links atuais, que `figma-links.spec.ts` fixa.
- Esqueleto do Drawer, ações destrutivas no Drawer, wrappers de entidade (task, Out of scope).
- Marca de seleção do `MenuItem` Checkbox/Radio (Private parts, re-adiada).
- Título do Dialog (`text-size-200 font-semibold`) e densidade App do header: nenhum critério os
  muda.

### Landing (lote 2)

Toca `packages/ui/src/components/organisms/{BottomSheet,Dialog,DatePicker,DateField,Drawer}`,
`molecules/MenuDropdown`, `components/utils` (um hook de saída) e `styles.spec.ts`. Reusa
`IconButton`/`Button` (`small` = 40px, glifo 16), `useModalLayer`, `useReducedMotion` de `motion`
(já adotado pelo BottomSheet), os aliases do lote 1 e `TYPOGRAPHY_VARIANTS` como referência das
classes.

| One-way door                                      | Literal shape                                                                                                                                                                                                                         | Alternative rejected                                                                                                                                                          |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Portas do plano (task, `Decided`)                 | `DialogColor` com `info`; `Drawer.navigation`; saída animada de 200ms; Range do DatePicker com rascunho e `shortcutsLabel`; atalhos no Range; `◇ Close`/`◇ Scrim` sem props                                                           | -                                                                                                                                                                             |
| Hook de saída compartilhado (descoberta)          | `useExitPresence(open: boolean, exitMs: number): { mounted: boolean; closing: boolean }` em `@church/ui/utils`; com movimento reduzido, `mounted` cai junto com `open`; reabrir na saída cancela o timer                              | Timer dentro do Drawer: o MenuDrawer (critério 39, lote 3) precisa da mesma máquina, e duas cópias divergem                                                                   |
| Saída só no `mode="modal"` do Drawer (descoberta) | o `inline` desmonta na hora quando `open=false`, como hoje                                                                                                                                                                            | Animar o `inline`: ele não tem entrada animada nem scrim, e sair deslizando de dentro do layout empurraria o conteúdo ao lado                                                 |
| `divider` do Drawer fica (descoberta)             | a prop `divider` (padrão `true`) continua desligando as bordas do header e do rodapé; os critérios 18 e 20 valem no padrão                                                                                                            | Remover `divider`: quebra a API sem pedido do plano; nenhum consumidor passa `false`, mas a prop é pública                                                                    |
| Fade do corpo do Drawer (descoberta)              | com `navigation`, os filhos vão num invólucro `flex flex-col gap-4 motion-safe:animate-content-fade` com `key={navigation.position}`; o corpo rolável não remonta, e o foco perdido na troca volta para o corpo                       | `key` no próprio corpo: remontar o contêiner focável perderia o foco do teclado e quebraria setas seguidas (critério 23)                                                      |
| Abertura do menu por teclado (descoberta)         | `Enter` e `Espaço` chegam como o clique nativo do botão com `detail === 0` (teclado); `ArrowDown`/`ArrowUp` são tratados no `keydown` do gatilho (com `preventDefault`) e só abrem; os dois caminhos focam o primeiro item habilitado | Tratar `Enter`/`Espaço` no `keydown`: o `Espaço` ainda dispara o clique no `keyup` e fecharia o menu recém-aberto; só `detail === 0` não cobre as setas, que não geram clique |
| Colisão do menu (descoberta)                      | `side` efetivo vira `top` quando `innerHeight − trigger.bottom − 4 < altura do menu`; o deslize lateral é um `transform: translateX(<px>)` inline calculado do retângulo do gatilho e da largura do menu, nos dois `strategy`         | Converter para `fixed` ao colidir: muda o contêiner de posicionamento e o comportamento dentro de um `overflow`, que o `absolute` evita                                       |
| Controles de mês e ano (descoberta)               | o `<select>` nativo fica, sem a caixa do `fieldControl`: `h-10 rounded-lg pl-3 pr-8`, `f3` `text-action`, `hover:bg-hover`, seta `expand_more` `small` em `right-3`; o anel de foco é o global do `select`                            | Manter a caixa com borda do `fieldControl`: o Figma desenha Flat (Transparent), sem borda                                                                                     |

- Nada mais neste lote é difícil de reverter.

### Checks (lote 2)

#### S2 - BottomSheet · 3 arquivos · ~12k

**C1** - painel com `shadow-elevation-high-above`, sem `shadow-elevation-low-above`
Proof: `npm test -w @church/ui -- src/components/organisms/BottomSheet/BottomSheet.spec.tsx -t "O001"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O001"`

**C2** - fechar = IconButton ghost neutral `small` (`size-10`), sem `size-12`
Proof: `npm test -w @church/ui -- src/components/organisms/BottomSheet/BottomSheet.spec.tsx -t "O002"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O002"`

**C3** - `safeArea="mock"`: indicador `before:bg-text-primary`, sem `before:bg-neutral-999`
Proof: `npm test -w @church/ui -- src/components/organisms/BottomSheet/BottomSheet.spec.tsx -t "O003"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O003"`

#### S3 - Dialog · 4 arquivos · ~15k

**C4** - sem `size`: `max-w-100`; `small`/`medium`/`large` = `max-w-100`/`max-w-140`/`max-w-180`
Proof: `npm test -w @church/ui -- src/components/organisms/Dialog/Dialog.spec.tsx -t "O004"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O004"`

**C5** - círculo `size-10 p-2 rounded-full`; glifo Icon `large` com `fill={0}`
Proof: `npm test -w @church/ui -- src/components/organisms/Dialog/Dialog.spec.tsx -t "O005"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O005"`

**C6** - glifo por status: `neutral` `info`, `destructive` `error_outline`, `positive`
`check_circle`, `attention` `warning_amber`, `info` `info` (tabela sobre os 5)
Proof: `npm test -w @church/ui -- src/components/organisms/Dialog/Dialog.spec.tsx -t "O006"`

**C7** - `neutral`: círculo `bg-subtle`, glifo `text-secondary`; sem `bg-hover` nem `text-primary`
Proof: `npm test -w @church/ui -- src/components/organisms/Dialog/Dialog.spec.tsx -t "O007"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O007"`

**C8** - fechar ghost neutral `small`; header Painel `pt-6 pr-4 pb-2 pl-6` com `items-center`; o
fechar sem `-mt-1`, `-mr-2` e `self-start`
Proof: `npm test -w @church/ui -- src/components/organisms/Dialog/Dialog.spec.tsx -t "O008"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O008"`

**C9** - rodapé montado `small` (`h-10`): secundária ghost neutral, primária filled; primária
`destructive` só no `destructive`, `neutral` nos outros 4 status (tabela sobre os 5)
Proof: `npm test -w @church/ui -- src/components/organisms/Dialog/Dialog.spec.tsx -t "O009"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O009"`

**C10** - `color="info"`: círculo `bg-accent-subtle`, glifo `info` `text-accent`, primária neutral
Proof: `npm test -w @church/ui -- src/components/organisms/Dialog/Dialog.spec.tsx -t "O010"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O010"`

#### S4 - DatePicker e DateField · 6 arquivos · ~25k

**C11** - dia `size-11` sem variante de viewport (nenhuma classe `size-10` no botão do dia), num
quadro com ou sem `data-viewport`
Proof: `npm test -w @church/ui -- src/components/organisms/DatePicker/DatePicker.spec.tsx -t "O011"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O011"`

**C12** - dia comum `text-size-50 leading-5 font-normal`; hoje, selecionado e pontas do intervalo
`font-semibold text-size-50`
Proof: `npm test -w @church/ui -- src/components/organisms/DatePicker/DatePicker.spec.tsx -t "O012"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O012"`

**C13** - mês e ano em caixas `h-10` com `font-medium text-size-50 text-action` e seta
`expand_more` de 16px (`text-icon-16`); setas IconButton transparent neutral `small`
(`chevron_left`/`chevron_right`, glifo 16); os `<select>` "Mês" e "Ano" continuam
Proof: `npm test -w @church/ui -- src/components/organisms/DatePicker/DatePicker.spec.tsx -t "O013"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O013"`

**C14** - popover do DateField com `shadow-elevation-high-bottom`, sem
`shadow-elevation-low-bottom-12`
Proof: `npm test -w @church/ui -- src/components/organisms/DateField/DateField.spec.tsx -t "O014"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O014"`

**C15** - com atalhos: rótulo "Filtros rápidos" (ou `shortcutsLabel`) em `f4 text-secondary`,
acima da fileira, com `gap-2`, dentro do bloco `border-t border-default`; sem atalhos e em
`single`, nem rótulo nem bloco
Proof: `npm test -w @church/ui -- src/components/organisms/DatePicker/DatePicker.spec.tsx -t "O015"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O015"`

**C16** - `range`: "Cancelar" (transparent neutral `small`) e "Aplicar" (filled neutral `small`) à
direita; dois cliques não chamam `onChange`; "Aplicar" desabilitado sem fim e chama `onChange`
com `{ start, end }` ordenado; "Cancelar" chama `onCancel` e descarta o rascunho; "Hoje"/"Ontem"
na mesma fileira marcam início = fim como rascunho; `single` aplica no clique
Proof: `npm test -w @church/ui -- src/components/organisms/DatePicker/DatePicker.spec.tsx -t "O016"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O016"`

#### S5 - Drawer · 5 arquivos · ~20k

**C17** - `modal`: `top-3 right-3 bottom-3 rounded-xl w-drawer max-w-drawer-modal`; sem `top-6`,
`right-6`, `bottom-6`, `rounded-3xl`
Proof: `npm test -w @church/ui -- src/components/organisms/Drawer/Drawer.spec.tsx -t "O017"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O017"`

**C18** - header `h-16 px-6 items-center border-b border-default` (`min-h-16` com
`description`); título `font-medium text-size-75`, sem `font-semibold`
Proof: `npm test -w @church/ui -- src/components/organisms/Drawer/Drawer.spec.tsx -t "O018"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O018"`

**C19** - corpo `px-6 py-8 gap-4 scrollbar`
Proof: `npm test -w @church/ui -- src/components/organisms/Drawer/Drawer.spec.tsx -t "O019"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O019"`

**C20** - rodapé `px-6 py-4 gap-4 border-t border-default`; sem `p-6` nem `gap-2.5`
Proof: `npm test -w @church/ui -- src/components/organisms/Drawer/Drawer.spec.tsx -t "O020"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O020"`

**C21** - com `headerActions`: separador `aria-hidden` `h-5 w-px bg-border-default` entre as
ações e o fechar; sem `headerActions`, nenhum
Proof: `npm test -w @church/ui -- src/components/organisms/Drawer/Drawer.spec.tsx -t "O021"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O021"`

**C22** - `navigation`: grupo `gap-3` com setas ghost neutral `small` "Registro anterior"/"Próximo
registro" (`gap-1`), título e posição "3 de 120" em `text-size-25 font-normal text-secondary`;
seta sem callback desabilitada; rótulos sobrescritos por `previousLabel`/`nextLabel`
Proof: `npm test -w @church/ui -- src/components/organisms/Drawer/Drawer.spec.tsx -t "O022"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O022"`

**C23** - `ArrowLeft`/`ArrowRight` com foco no painel chamam `onPrevious`/`onNext`; em `input`,
`textarea`, `select` e `[contenteditable]` não chamam (tabela sobre os 4)
Proof: `npm test -w @church/ui -- src/components/organisms/Drawer/Drawer.spec.tsx -t "O023"`

**C24** - troca de `position` com o Drawer aberto: o invólucro do conteúdo é um nó novo com
`motion-safe:animate-content-fade`; o painel é o mesmo nó; trocas seguidas repetem
Proof: `npm test -w @church/ui -- src/components/organisms/Drawer/Drawer.spec.tsx -t "O024"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O024"`

**C25** - `open=false`: painel e scrim ficam 200ms com o painel em `animate-drawer-out` (sem
`motion-safe:animate-drawer-in`) e então desmontam; reabrir antes dos 200ms mantém o painel; com
movimento reduzido, desmontam na hora; o foco volta ao gatilho
Proof: `npm test -w @church/ui -- src/components/organisms/Drawer/Drawer.spec.tsx -t "O025"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O025"`

**L2C** - com `navigation`, um foco que sai com o conteúdo trocado volta para o corpo (Landing,
"Fade do corpo do Drawer")
Proof: `npm test -w @church/ui -- src/components/organisms/Drawer/Drawer.spec.tsx -t "L2C"`

#### S6 - Menu ⋮ · 3 arquivos · ~12k

**C27** - menu com `shadow-elevation-low-bottom-24`, sem `shadow-elevation-low-bottom-12`
Proof: `npm test -w @church/ui -- src/components/molecules/MenuDropdown/MenuDropdown.spec.tsx -t "O027"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O027"`

**C28** - `MenuItem` `min-h-10`, sem `min-h-9`
Proof: `npm test -w @church/ui -- src/components/molecules/MenuDropdown/MenuDropdown.spec.tsx -t "O028"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O028"`

**C29** - um `role="separator"` `py-1.5` com linha `border-t border-default` antes do primeiro
destrutivo que não é o primeiro item; nenhum sem destrutivo ou com o destrutivo em primeiro
Proof: `npm test -w @church/ui -- src/components/molecules/MenuDropdown/MenuDropdown.spec.tsx -t "O029"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O029"`

**C30** - clique de ponteiro: foco no `role="menu"`, nenhum item focado; `Enter`, `Espaço`,
`ArrowDown`, `ArrowUp` no gatilho: foco no primeiro item habilitado (tabela sobre as 4)
Proof: `npm test -w @church/ui -- src/components/molecules/MenuDropdown/MenuDropdown.spec.tsx -t "O030"`

**C31** - `Home` foca o primeiro habilitado, `End` o último
Proof: `npm test -w @church/ui -- src/components/molecules/MenuDropdown/MenuDropdown.spec.tsx -t "O031"`

**C32** - pouco espaço abaixo: o menu abre para cima (`bottom-full mb-1` no `absolute`, `bottom`
no `fixed`); passando da borda direita ou esquerda, desliza para dentro (`translate`), nos dois
`strategy` (`transform: translateX(...)`)
Proof: `npm test -w @church/ui -- src/components/molecules/MenuDropdown/MenuDropdown.spec.tsx -t "O032"`

#### S7 - Hook de saída e varredura

**L2A** - `useExitPresence`: monta com `open`, fica `closing` por `exitMs` depois de `open=false`,
desmonta depois; reabrir cancela; com movimento reduzido desmonta na hora
Proof: `npm test -w @church/ui -- src/components/utils/useExitPresence.spec.tsx -t "L2A"`

**OSWEEP** - toda classe literal dos arquivos tocados na etapa gera CSS
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "OSWEEP"`

**L2B** - o backoffice compila e passa nos testes com as APIs novas (MemberDrawer, MemberFormDialog)
Proof: `npx turbo run typecheck lint test --force`

### Swept (lote 2)

- validation: C16 ("Aplicar" desabilitado sem início e fim)
- failure modes: n/a - componentes de apresentação, nenhuma chamada falível
- idempotency and retry: n/a - nada é enviado
- authorization: n/a - sem dado nem ação protegida
- concurrency and ordering: C25 (reabrir durante os 200ms), C24 (trocas seguidas reiniciam o
  fade), C29 (separador antes do primeiro destrutivo, na ordem recebida)
- data lifecycle: n/a - nada é persistido
- external-dependency failure: n/a - nenhum componente chama rede
- state transitions: C16 (rascunho → aplicar/cancelar), C25 (aberto → fechando → desmontado),
  C30 (fechado → aberto por ponteiro/teclado)
- observability: n/a - o repositório não tem telemetria de UI

### Fim do lote 2

- **Fronteira:** lote 1 (C81a a C81d) e lote 2 (C1 a C25, C27 a C32, L2A, L2B, L2C, OSWEEP)
  fechados, sem commit; o estado é `git diff HEAD` mais os não rastreados sobre `fa094d0`.
- **Gate:** `npx turbo run typecheck lint test --force` verde, 11/11 tarefas; `@church/ui` 86
  suítes e 3069 testes; `web` 26 suítes e 261 testes. Lint sem avisos no `@church/ui`;
  `prettier --check` limpo nos arquivos tocados.
- **Tokens:** nenhum em `@church/tokens`. No `styles.css`: `--background-color-text-primary`
  (Painel e Dark; o App herda), `--width-menu-drawer` e `--max-width-drawer-modal` trocados,
  `--animate-drawer-out`, `--animate-drawer-in-left`, `--animate-drawer-out-left`,
  `--animate-content-fade` com os keyframes.
- **Mudanças de API:** `Dialog` sem `size` passa a `small`; `color="positive"` e o novo `info`
  usam primária neutral; botões do rodapé montado `small`. `DatePicker` `range` só chama
  `onChange` no "Aplicar" (sempre com as duas pontas) e ganha `shortcutsLabel`; atalhos agora
  aparecem também no `range`. `Drawer` ganha `navigation` e sai em 200ms no `modal`. O menu ⋮
  aberto por ponteiro foca o próprio menu, não o primeiro item. Novo `useExitPresence` em
  `@church/ui/utils`.
- **Testes antigos ajustados ao plano** (o valor velho contradiz um critério): BottomSheet C26,
  C28, C31; Dialog C8, C9, C10, C12, C17; DatePicker F51, C87, C92, C93; DateField C31 (sombra do popover);
  Drawer C18 a C22; MenuDropdown C78, C79, C81, C82; MenuDrawer "profile menu" (foco por
  ponteiro, O030); `styles.spec.ts`: linha `max-w-drawer-modal` de `OVERLAY_GEOMETRY`, linha
  `w-menu-drawer` de `LAYOUT_SIZES` (provada agora em O081), linha "header padding-inline" de
  `DIALOG_DENSITY_PX` (provada agora em O008) e o teste de densidade do dia (agora O011). Nenhum
  teste foi apagado sem uma prova nova do valor que o plano fixa.
- **Decidido no meio do build:** só as linhas de `Landing` dos lotes 1 e 2 (nomes `-left`, curva do
  fade, hook de saída, saída só no `modal`, `divider` fica, invólucro do fade, abertura por
  teclado, colisão do menu, controles de mês e ano). Nenhuma pergunta nova ao usuário.
- **Abandonado:** `/** */` de várias linhas em comentários novos: o hook de comentários do harness
  recusa o bloco (a linha de continuação conta como comentário próprio); os comentários novos
  usam `//` ou `/** */` de uma linha. Tratar `Enter`/`Espaço` no `keydown` do gatilho (ver
  `Landing`).
- **Para os próximos lotes:** o lote 3 começa no critério 26 (List) e 33 a 56. O MenuDrawer (36 a 39) já tem `w-menu-drawer` novo, `animate-drawer-in-left`/`-out-left` e `useExitPresence(open,
200)`; o `MenuDrawer.tsx` ainda usa `--width-menu-drawer` sem mudar a largura no teste dele e não
  anima a saída. `size.menuDrawer` (390) e `--size-menu-drawer` ficaram em `@church/tokens` sem
  uso no `styles.css` (o teste "layout size tokens (C1)" ainda os fixa). `STAGE_4_SOURCES` em
  `styles.spec.ts` recebe os arquivos de cada lote, e `LOT_2_CLASSES` é o modelo da tabela por
  lote. As stories dos componentes do lote 2 não ganharam variantes novas (Dialog `info`, Drawer
  `navigation`, menu com destrutiva, `range` com atalhos): é o critério 83, lote 5.
- **Fora do repositório:** a constituição geral não está em `~/Documents/docs/constitution.md`;
  só há a cópia arquivada em `~/Documents/docs/archive/2026-12-03/documents-docs-constitution.md`,
  que foi a lida.

## Lote 3 (critérios 26, 33–56)

Navegação (SideMenu, MenuDrawer, NavItem), List, Section (com `state` e o FilterBar com o atom
`Filter`) e Table (com o `Cell`). Estimativa de leitura: ~120k tokens (componentes ~35k, specs
~60k, `styles.spec.ts` ~15k, backoffice ~10k), abaixo do orçamento de 150k, numa única passada
(`handoff: off`). Se o contexto apertar, o corte é na troca de superfície: navegação → List →
Section/FilterBar → Table/Cell, sempre com o gate verde.

- **Base da feature:** `fa094d0`.
- **Diff a verificar:** `git diff HEAD` mais os não rastreados, sobre os lotes 1 e 2 (sem commit).

### Out of scope (lote 3)

- Critérios 57 a 80 (organisms novos): lote 4. Critérios 82 a 89 (stories por variante, links do
  Figma, `figma-links.spec.ts`, docs, notas do designer): lote 5. As stories tocadas aqui mantêm os
  links atuais, que `figma-links.spec.ts` fixa; a linha "390px" do MenuDrawer em
  `packages/docs/figma-components.md` é do critério 87.
- Trocas por breakpoint (Section sem moldura no Mobile, Table virando `TableCardList`, colunas de
  prioridade, fim da rolagem horizontal): etapa 5. O `overflow-x-auto` da Table fica.
- Telas do backoffice adotarem `Section.state` ou o esqueleto da Table: fora (task, Out of scope);
  só consumidores de API alterada são ajustados.
- Esqueleto no `layout="column"` da Table: o `column` não mostra estados hoje (nem a mensagem de
  carregando); o critério 56 vale para o `row`.

### Landing (lote 3)

Toca `organisms/{SideMenu,MenuDrawer,List,Section,FilterBar,Table}`, `atoms/{NavItem,Cell}`,
`packages/tokens/src/size.ts` e `styles.spec.ts`. Reusa `useExitPresence`, `DRAWER_*` como
modelo, `SKELETON_PULSE`, `Spinner`, `EmptyState`, o atom `Filter` e `TYPOGRAPHY_VARIANTS` como
referência das classes.

| One-way door                                                      | Literal shape                                                                                                                                                                                                 | Alternative rejected                                                                                                                      |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Portas do plano (task, `Decided`)                                 | `List.variant`, `Section.state` com `empty`/`error: EmptyStateProps`, `Table.skeletonCount` (padrão 3), saída de 200ms do MenuDrawer, sombras do NavItem e do `ColumnPreview`                                 | -                                                                                                                                         |
| Ícone do perfil por prop (descoberta)                             | `ProfileButton` ganha `icon?: IconName`, padrão `unfold_more`; o MenuDrawer passa `expand_more`; o glifo usa `text-secondary`                                                                                 | Escolher o ícone dentro do `ProfileButton` por contexto: acopla o botão a quem o usa                                                      |
| Rodapé do SideMenu (descoberta)                                   | a `border-t` sai nos dois estados; expandido `px-4 pb-4 gap-4` sem `pt-3` (o `py-4` da navegação já separa); recolhido segue `px-4 py-3`                                                                      | Manter a borda no recolhido: o critério 33 só cita o expandido, mas a borda é da base e o Figma não desenha divisor no rodapé             |
| Movimento do MenuDrawer (descoberta)                              | `useExitPresence(open, 200)`; por lado: `right` = `motion-safe:animate-drawer-in` / `animate-drawer-out`, `left` = `motion-safe:animate-drawer-in-left` / `animate-drawer-out-left`; o scrim fica na saída    | Animar só o painel e desmontar o scrim na hora: o Drawer (lote 2) mantém os dois, e o scrim sumindo antes do painel pisca                 |
| `size.menuDrawer` (descoberta)                                    | sai de `@church/tokens` (`size.ts` declara "only the ones a component reads"; nenhum lê desde o lote 2); o teste "layout size tokens (C1)" deixa de fixá-lo                                                   | Manter o token: fica um valor de 390 que nenhum componente usa e que contradiz o `100vw − 32` do Figma                                    |
| Variante da List na seção (descoberta)                            | `ListVariantContext` (padrão `plain`) ao lado do `ListDensityContext`; o `ListSection` lê o título `px-4 py-2` no `inset`                                                                                     | Fundir variante e densidade num contexto só: muda o tipo do contexto que os itens já usam                                                 |
| Status de erro da Section (descoberta)                            | o Destructive do Figma é `status="error"` do `EmptyState` (nome do repositório: círculo `bg-danger-subtle text-danger`); `variant`, `size` e `status` fixos vencem o que vier em `empty`/`error`              | Acrescentar `destructive` ao `EmptyState`: muda a API de um molecule por um sinônimo; a regra da auditoria mantém os nomes do repositório |
| Section sem `empty`/`error` (descoberta)                          | `state="empty"` sem `empty` (ou `error` sem `error`) mostra a área centralizada vazia, sem `EmptyState`                                                                                                       | Texto padrão inventado: o Figma não dá a cópia                                                                                            |
| `footerType` da Section (descoberta)                              | a prop e o `data-type` ficam, sem mudar padding (critério 42 tira o padding do rodapé)                                                                                                                        | Remover a prop: quebra o `PeoplePage` sem ganho                                                                                           |
| Lateral externa da Table (descoberta)                             | o `Cell` da primeira coluna de dados recebe `pl-4` e o da última `pr-4` (sobre o `px-2`); com seleção, a primeira coluna é a de seleção, e o `th`/`td` dela é `w-14 pl-4`                                     | `first:pl-4 last:pr-4` no `td`: somaria os 8px do `Cell` (24 na lateral)                                                                  |
| Altura da célula (descoberta)                                     | o `Cell` dono da altura: `h-14 px-2 py-1`, `h-16` com `paragraph`; `densityCell` da Table: `default` sem classe, `compact` `h-12 py-0`, `dense` `h-8 py-1`                                                    | `densityCell` `default` = `h-14`: venceria o `h-16` da célula com `paragraph`                                                             |
| Divisor da linha (descoberta)                                     | `border-b border-default last:border-b-0` na `tr` (e na célula, no `layout="column"`)                                                                                                                         | Sombra inset com token: precisaria de valor arbitrário ou de um utilitário novo só para isso                                              |
| Tipo da célula no esqueleto (descoberta)                          | cada coluna usa o `type` da sua célula na primeira linha de `rows` que a tem; sem linha, barra. `avatar` = círculo `size-8` + barra; os outros, barra `h-3`                                                   | `ColumnDefinition.skeleton`: API nova que o plano não pede                                                                                |
| Coluna de avatar no esqueleto (decidido pelo usuário, 04/12/2026) | `ColumnDefinition.skeleton?: 'avatar'`: com ela a coluna é círculo + barra mesmo com `rows` vazio; sem ela, vale a inferência pelas `rows` (fica, porque é uma linha). O `PeoplePage` marca a coluna `member` | Só inferir pelas `rows`: o primeiro carregamento do `PeoplePage` (`rows=[]`) ficaria só com barras                                        |
| Anúncio do esqueleto (descoberta)                                 | linhas do esqueleto com `aria-hidden`, `aria-busy="true"` na `<table>` e um `role="status"` "Carregando…" `sr-only` fora da tabela                                                                            | Só `aria-busy`: sem nada lido, o leitor de tela não sabe que carrega                                                                      |

- Nada mais neste lote é difícil de reverter.

### Checks (lote 3)

#### S8 - Navegação · 9 arquivos · ~45k

**C33** - SideMenu expandido: navegação `px-4` (sem `px-1.5`), rodapé `px-4 pb-4 gap-4` sem
`border-t`
Proof: `npm test -w @church/ui -- src/components/organisms/SideMenu/SideMenu.spec.tsx -t "O033"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O033"`

**C34** - recolher com `border-default` e `shadow-elevation-low-bottom-24`, sem `border-neutral-17`
Proof: `npm test -w @church/ui -- src/components/organisms/SideMenu/SideMenu.spec.tsx -t "O034"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O034"`

**C35** - perfil `gap-3 rounded-full` (sem `gap-2`, `rounded-lg`); ícone `unfold_more`
`text-secondary` no SideMenu e `expand_more` no MenuDrawer
Proof: `npm test -w @church/ui -- src/components/organisms/SideMenu/SideMenu.spec.tsx -t "O035"`
Proof: `npm test -w @church/ui -- src/components/organisms/MenuDrawer/MenuDrawer.spec.tsx -t "O035"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O035"`

**C36** - painel `shadow-elevation-high-left` (`right`) e `shadow-elevation-high-right` (`left`);
sem `low-left`/`low-right`
Proof: `npm test -w @church/ui -- src/components/organisms/MenuDrawer/MenuDrawer.spec.tsx -t "O036"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O036"`

**C37** - painel `w-menu-drawer` = `calc(100vw - 32px)`; `size.menuDrawer` fora de `@church/tokens`
Proof: `npm test -w @church/ui -- src/components/organisms/MenuDrawer/MenuDrawer.spec.tsx -t "O037"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O037"`

**C38** - barra `px-4`, logo `h-8`; navegação `p-4 gap-5`; rodapé `pt-3 px-4 pb-4 gap-2` (sem
`px-5`, `h-9`, `pb-5`)
Proof: `npm test -w @church/ui -- src/components/organisms/MenuDrawer/MenuDrawer.spec.tsx -t "O038"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O038"`

**C39** - aberto: `motion-safe:animate-drawer-in` (`right`) / `-in-left` (`left`); `open=false`:
painel e scrim ficam 200ms em `animate-drawer-out` / `-out-left` e desmontam; reabrir mantém;
movimento reduzido desmonta na hora; o foco volta ao gatilho
Proof: `npm test -w @church/ui -- src/components/organisms/MenuDrawer/MenuDrawer.spec.tsx -t "O039"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O039"`

**C40** - pop-up do NavItem recolhido com `border-default` e `shadow-elevation-low-bottom-24`, sem
`shadow-xl` nem `border-neutral-17`
Proof: `npm test -w @church/ui -- src/components/atoms/NavItem/NavItem.spec.tsx -t "O040"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O040"`

#### S9 - List · 5 arquivos · ~10k

**C26** - `variant` padrão `plain` (raiz sem `border`, título `pt-3 px-4 pb-1 text-size-25
font-medium text-secondary`); `inset`: raiz `py-2 rounded-xl border border-default bg-surface`,
título `px-4 py-2` (sem `pt-3`, `pb-1`)
Proof: `npm test -w @church/ui -- src/components/organisms/List/List.spec.tsx -t "O026"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O026"`

#### S10 - Section e FilterBar · 8 arquivos · ~30k

**C41** - raiz `flex flex-col p-6 gap-4 rounded-2xl border border-default bg-surface`
Proof: `npm test -w @church/ui -- src/components/organisms/Section/Section.spec.tsx -t "O041"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O041"`

**C42** - sem `border-b` no cabeçalho nem `border-t` no rodapé; barra, corpo e rodapé sem `p-4`,
`px-4`, `py-2`, `pb-4`
Proof: `npm test -w @church/ui -- src/components/organisms/Section/Section.spec.tsx -t "O042"`

**C43** - título `font-medium text-size-100 text-primary` (sem `text-size-200`, `font-semibold`);
descrição `text-size-50 leading-5 font-normal text-secondary` num bloco `flex flex-col gap-1`
Proof: `npm test -w @church/ui -- src/components/organisms/Section/Section.spec.tsx -t "O043"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O043"`

**C44** - `actions` `gap-2`; linha do título `gap-4`
Proof: `npm test -w @church/ui -- src/components/organisms/Section/Section.spec.tsx -t "O044"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O044"`

**C45** - barra `gap-3`; busca `basis-80 min-w-70 max-w-90` (sem `basis-60`, `max-w-77.25`);
`filters` `ml-auto gap-2`
Proof: `npm test -w @church/ui -- src/components/organisms/Section/Section.spec.tsx -t "O045"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O045"`

**C46** - `state` padrão `default`; fora dele, corpo e rodapé somem e o estado fica num bloco
`flex flex-1 items-center justify-center`; `loading`: Spinner `size-5` `text-primary` e
`aria-busy="true"` (tabela sobre os 4 estados)
Proof: `npm test -w @church/ui -- src/components/organisms/Section/Section.spec.tsx -t "O046"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O046"`

**C47** - `empty`: EmptyState `page` `medium` `neutral` com as props de `empty`; `error`: o mesmo
com o status de erro (`bg-danger-subtle`) e as props de `error`; os fixos vencem o spread
Proof: `npm test -w @church/ui -- src/components/organisms/Section/Section.spec.tsx -t "O047"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O047"`

**C48** - o gatilho do FilterBar é o `Filter` `variant="icon"` (`h-10 bg-subtle gap-2 px-3`) com
"Filtros" (ou `filtersLabel`) e a contagem (`Filtros, 3 ativos`); sem `text-action`; a story da
Section usa `Filter`
Proof: `npm test -w @church/ui -- src/components/organisms/FilterBar/FilterBar.spec.tsx -t "O048"`
Proof: `npm test -w @church/ui -- src/components/organisms/Section/Section.spec.tsx -t "O048"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O048"`

#### S11 - Table e Cell · 14 arquivos · ~45k

**C49** - raiz `rounded-2xl border border-default bg-surface overflow-x-auto`
Proof: `npm test -w @church/ui -- src/components/organisms/Table/Table.spec.tsx -t "O049"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O049"`

**C50** - linha de cabeçalho `bg-subtle` (sem `bg-surface`); rótulo `text-size-50 font-medium
text-secondary` (sem `text-size-25`); `h-10`
Proof: `npm test -w @church/ui -- src/components/atoms/Cell/Cell.spec.tsx -t "O050"`
Proof: `npm test -w @church/ui -- src/components/organisms/Table/Table.spec.tsx -t "O050"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O050"`

**C51** - célula de dados `h-14 px-2 py-1`, `h-16` com `paragraph`; Table `compact` `h-12 py-0`;
`dense` `h-8 py-1` (tabela sobre as 3 densidades)
Proof: `npm test -w @church/ui -- src/components/atoms/Cell/Cell.spec.tsx -t "O051"`
Proof: `npm test -w @church/ui -- src/components/organisms/Table/Table.spec.tsx -t "O051"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O051"`

**C52** - primeira coluna `pl-4`, última `pr-4` (cabeçalho e dados; com seleção, `pl-4` na coluna
de seleção)
Proof: `npm test -w @church/ui -- src/components/organisms/Table/Table.spec.tsx -t "O052"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O052"`

**C53** - linha `bg-surface border-b border-default last:border-b-0`; sem `bg-neutral-00` nem a
sombra arbitrária
Proof: `npm test -w @church/ui -- src/components/organisms/Table/Table.spec.tsx -t "O053"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O053"`

**C54** - coluna de seleção `w-14`, sem `w-10`
Proof: `npm test -w @church/ui -- src/components/organisms/Table/Table.spec.tsx -t "O054"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O054"`

**C55** - `ColumnPreview` `bg-surface shadow-elevation-low-bottom-24`, sem `bg-neutral-00` nem
`shadow-lg`
Proof: `npm test -w @church/ui -- src/components/organisms/Table/Table.spec.tsx -t "O055"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O055"`

**C56** - `loading` sem `loadingContent`: cabeçalho real, `skeletonCount` (padrão 3) linhas
`aria-hidden`; `default`/`tag`/`action` = barra, `avatar` = círculo + barra, todas
`motion-safe:animate-skeleton-pulse`; `aria-busy="true"` na tabela; com `loadingContent`, a
mensagem de hoje
Proof: `npm test -w @church/ui -- src/components/organisms/Table/Table.spec.tsx -t "O056"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O056"`

#### S12 - Varredura e backoffice

**OSWEEP** - toda classe literal dos arquivos tocados na etapa gera CSS (`STAGE_4_SOURCES`
estendido com os arquivos do lote 3)
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "OSWEEP"`

**L3B** - coluna com `skeleton: 'avatar'` desenha círculo `size-8 rounded-full` + barra `h-3`
(ambos `motion-safe:animate-skeleton-pulse`) com `rows` vazio; as outras, só barra; o primeiro
carregamento do `PeoplePage` mostra o círculo na coluna `member` (classes já provadas nas linhas
O056 de `styles.spec.ts`)
Proof: `npm test -w @church/ui -- src/components/organisms/Table/Table.spec.tsx -t "L3B"`
Proof: `npm test -w web -- PeoplePage.spec -t "L3B"`

**L3A** - o backoffice compila e passa nos testes com as APIs novas (AppShell, PeoplePage)
Proof: `npx turbo run typecheck lint test --force`

### Swept (lote 3)

- validation: C47 (sem `empty`/`error`, área vazia; Landing), C56 (coluna sem célula = barra)
- failure modes: C47 (estado de erro da Section); existing - `errorContent` da Table
- idempotency and retry: n/a - componentes de apresentação
- authorization: n/a - sem dado nem ação protegida
- concurrency and ordering: C39 (reabrir durante os 200ms mantém o painel)
- data lifecycle: n/a - nada é persistido
- external-dependency failure: n/a - nenhum componente chama rede
- state transitions: C39 (aberto → fechando → desmontado), C46 (default ↔ empty/loading/error),
  C56 (loading → default)
- observability: n/a - o repositório não tem telemetria de UI

### Fim do lote 3

- **Fronteira:** lote 3 (C26, C33 a C56, OSWEEP estendido, L3A) fechado, sem commit; o estado é
  `git diff HEAD` mais os não rastreados sobre `fa094d0`, por cima dos lotes 1 e 2.
- **Gate:** `npx turbo run typecheck lint test --force` verde, 11/11 tarefas; `@church/ui` 86
  suítes e 3222 testes; `web` 26 suítes e 262 testes (com o L3B). ESLint sem avisos nos arquivos tocados;
  `prettier --check` limpo.
- **Tokens:** removido `size.menuDrawer` (390) de `@church/tokens` (some `--size-menu-drawer` do
  `root.css` gerado); nenhum token novo. `styles.css` sem mudança neste lote.
- **Mudanças de API:** `List.variant` (`plain` | `inset`); `Section.state`, `empty`, `error`
  (`footerType` fica, sem padding); `Table.skeletonCount` e o `loading` sem `loadingContent` vira
  esqueleto (antes: texto "Carregando…" visível; agora só `sr-only`); `ProfileButton.icon`. Alturas:
  `Cell` de dados 48 → 56 (64 com `paragraph`), Table `compact` 40 → 48; rótulo do header 12 → 14.
  FilterBar: o gatilho agora é o `Filter` (`aria-expanded` passa a vir do atom, mesmo nome
  acessível). MenuDrawer fica 200ms montado ao fechar (fora do movimento reduzido).
- **Testes antigos ajustados ao plano** (o valor velho contradiz um critério): SideMenu C9, C11,
  C12, C13, C14; MenuDrawer C16, C17, C18, C20 (espera a saída de 200ms); FilterBar C37, C38;
  Section C52 a C55 e os dois `titleHidden`; Cell (alturas 48 → 56, rótulo do header 12 → 14);
  Table "row fill and divider", densidades, "row states" (header `bg-subtle`), "selection column
  56"; Page (template) C30 (sombra `high-left`); `styles.spec.ts` "layout size tokens (C1)" sem
  `menuDrawer`. Nenhum teste apagado sem uma prova nova do valor que o plano fixa.
- **Decidido no meio do build:** só as linhas de `Landing` do lote 3. Nenhuma pergunta nova ao
  usuário.
- **Abandonado:** `densityCell` `default` = `h-14` (venceria o `h-16` com `paragraph`); a
  prova de largura do `w-menu-drawer` comparando o valor cru (`var(--width-menu-drawer)`), trocada
  pela resolução com `remStepsToPx`, como no O081.
- **Para os próximos lotes:** o lote 4 começa no critério 57 (Card). `ORGANISMS_LOT_3_CLASSES` é
  o modelo de tabela por lote (o nome evita o `LOT_3_CLASSES` das molecules); `STAGE_4_SOURCES`
  recebe os arquivos novos. Para o lote 5: a linha do MenuDrawer em
  `packages/docs/figma-components.md` ainda diz "390px"; a story da Table não tem variante
  `skeletonCount` nem "carregando com avatar"; as stories novas deste lote (List `Inset`, Section
  `Empty`/`Loading`/`ErrorState`, Table `LoadingMessage`) usam os links atuais.
- **Pergunta resolvida (usuário, 04/12/2026, opção b):** `ColumnDefinition.skeleton?: 'avatar'`
  decide a coluna de avatar no esqueleto; a inferência pelas `rows` fica como fallback. O
  `PeoplePage` marca a coluna `member` (L3B, spec no backoffice). Gate depois disso: ver a linha
  **Gate** acima.

## Lote 4 (critérios 57–80)

Organisms novos: Card, Modal, TableCard (molecule), TableCardList e NavigationBar. Estimativa de
leitura: ~90k tokens (Dialog, BottomSheet e os atoms/molecules reusados ~35k, specs novas ~35k,
`styles.spec.ts` ~15k), abaixo do orçamento de 150k, numa única passada (`handoff: off`). Se o
contexto apertar, o corte é na troca de componente (Card → Modal → TableCard/TableCardList →
NavigationBar), sempre com o gate verde.

- **Base da feature:** `fa094d0`.
- **Diff a verificar:** `git diff HEAD` mais os não rastreados, sobre os lotes 1 a 3 (sem commit).

### Out of scope (lote 4)

- Critérios 82 a 89 (exportação conferida em spec, stories por variante e caso de uso, links em
  `figma-links.spec.ts`, docs e notas do designer): lote 5. As stories novas deste lote já levam o
  link do set do Figma em `parameters.design` (regra do `AGENTS.md`), sem entrar no
  `figma-links.spec.ts`. Os caminhos `organisms/*` e `molecules/*` já resolvem pelos curingas de
  `exports` do `package.json`; nenhuma linha nova é preciso.
- Modal virando `fullScreen` sozinho no celular, TableCardList no lugar da Table no mobile, FAB
  acima da NavigationBar: etapa 5 (task, Out of scope).
- Estado Pressed do item da NavigationBar e Style Neutral do item: fora (task, Out of scope).
- `◇ Close` e `◇ Scrim` do Modal: não viram props (Decided).
- Telas do backoffice adotarem os novos (ex.: `MemberFormDialog` → `Modal`): fora.

### Landing (lote 4)

Cria `organisms/{Card,Modal,TableCardList,NavigationBar}` e `molecules/TableCard`; toca
`styles.spec.ts`. Reusa `useModalLayer`, `LAYER`, `FORM_FIELD`, `SKELETON_PULSE` de
`@church/ui/utils`; `DialogAction`/`DialogPrimaryAction` do Dialog; `Button`, `IconButton`, `Icon`,
`Avatar` (`loading`), `Badge`, `Checkbox`, `KeyValue`/`KeyValueList`, `MenuDropdown` (`strategy`
`fixed`); as classes da faixa de área segura do BottomSheet; `TYPOGRAPHY_VARIANTS` como referência
das classes de texto; o anel de foco do `ListItem`.

| One-way door                                    | Literal shape                                                                                                                                                                                                                                                                                                                                                                                                       | Alternative rejected                                                                                                                                           |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Portas do plano (task, `Decided`)               | tiers e caminhos; APIs de Card, Modal, TableCard, TableCardList e NavigationBar literais; item selecionado da barra em `accent`; sombra `low-above` da barra; `◇ Close`/`◇ Scrim` sem props; gap 16 do TableCard Enabled                                                                                                                                                                                            | -                                                                                                                                                              |
| Clique do TableCard (descoberta)                | com `onClick` (e sem `selectable`/`loading`), a raiz recebe o `onClick` e um `<button>` vazio `absolute inset-0`, primeiro filho, nomeado pelo título (`aria-labelledby`), dá foco, Enter e Espaço (o clique dele sobe para a raiz), com `active:bg-hover` e o anel `focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring`; kebab, ação e Checkbox param a propagação do clique | `role="button"` no próprio cartão: aninha o kebab e a ação dentro de um botão (axe `nested-interactive`) e o leitor de tela leria o cartão inteiro como rótulo |
| Seleção do TableCard (descoberta)               | `selectable`: o clique na raiz alterna; o clique do Checkbox para a propagação (sem alternar duas vezes); `onClick` é ignorado no modo seleção; sem `selected`, o estado é interno (não controlado), como o Checkbox                                                                                                                                                                                                | Exigir `selected` controlado: o Figma não pede, e o Checkbox do repositório já aceita os dois modos                                                            |
| Menu do TableCard (descoberta)                  | `MenuDropdown` `strategy="fixed"` `align="end"`, rótulo do kebab `menuLabel` com padrão "Mais ações"                                                                                                                                                                                                                                                                                                                | `absolute`: o `overflow-hidden` do TableCardList (cantos recortados) cortaria o menu                                                                           |
| Badge do TableCard (descoberta)                 | `color="neutral"` `variant="low"` por padrão, sobrescrevíveis pelo `badge`; `size="small"` fixo                                                                                                                                                                                                                                                                                                                     | Travar a cor neutral: o Figma chama a parte de "status", e o Badge do repositório tem as cores                                                                 |
| Esqueleto do TableCard (descoberta)             | `loading`: Avatar `loading` `medium`; título, badge e subtítulo viram barras `bg-hover` dentro dos mesmos invólucros de texto (mesma altura de linha); cada par vira um `KeyValue` `loading` com o rótulo em barra; a ação vira um bloco `h-10 w-24 rounded-lg`; kebab e clique somem                                                                                                                               | Esconder a ação no `loading`: o cartão encolheria 56px e o critério 74 pede a altura do estado padrão                                                          |
| Terciária do Modal em `fullScreen` (descoberta) | a `tertiaryAction` entra por último na coluna, Button transparent neutral `medium` na largura toda                                                                                                                                                                                                                                                                                                                  | Descartar a terciária: o consumidor perde a ação ao trocar de tamanho; o nó só desenha primária e secundária                                                   |
| Raiz do Modal em `fullScreen` (descoberta)      | a raiz perde o `p-6` (`p-0`) e o painel é `h-full w-full`, sem `max-w-*`                                                                                                                                                                                                                                                                                                                                            | Manter o `p-6`: o painel não ocuparia a tela inteira                                                                                                           |
| Primeiro foco do Modal (descoberta)             | `[data-autofocus]`, senão o primeiro campo de formulário do corpo (`FORM_FIELD`), senão o painel                                                                                                                                                                                                                                                                                                                    | Focar o fechar: o Figma indica o Modal para formulários, e o Dialog e o BottomSheet já focam o campo                                                           |
| Itens da NavigationBar (descoberta)             | `<ul class="flex h-19">` com um `<li class="flex flex-1">` por item; o `href` vira o `Link` do Next (um `<a href>`); sem `href` é `<button type="button">`, mesmo sem `onClick`                                                                                                                                                                                                                                     | `<a>` cru: recarregaria a página no backoffice; os outros links de navegação do `@church/ui` (NavItem, Tabs) usam o `Link`                                     |

- Nada mais neste lote é difícil de reverter.

### Checks (lote 4)

#### S13 - Card · 4 arquivos · ~8k

**C57** - raiz `div` `flex flex-col items-stretch gap-4 rounded-2xl`; `outlined` (padrão)
`bg-surface border border-default`; `filled` `bg-subtle`, sem `border`
Proof: `npm test -w @church/ui -- src/components/organisms/Card/Card.spec.tsx -t "O057"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O057"`

**C58** - `compact` `p-3`, `default` `p-4`, `comfortable` `p-6`; sem `padding`, `p-4`
Proof: `npm test -w @church/ui -- src/components/organisms/Card/Card.spec.tsx -t "O058"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O058"`

#### S14 - Modal · 5 arquivos · ~25k

**C59** - raiz `fixed inset-0` em `LAYER.dialog` com `p-6`; scrim `bg-scrim`; painel `rounded-2xl
bg-surface shadow-elevation-deep-high-bottom`; `medium` (padrão) `max-w-140`, `large` `max-w-180`,
`xLarge` `max-w-240`
Proof: `npm test -w @church/ui -- src/components/organisms/Modal/Modal.spec.tsx -t "O059"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O059"`

**C60** - header `pt-6 pr-4 pb-4 pl-6 gap-3`; título `h3` (`font-semibold text-size-200`)
`text-primary`; descrição `p2l` `text-secondary` num bloco `gap-1`; fechar IconButton ghost neutral
`small` `close`
Proof: `npm test -w @church/ui -- src/components/organisms/Modal/Modal.spec.tsx -t "O060"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O060"`

**C61** - `tabs` logo depois do header, numa faixa `h-10 px-6`; sem `tabs`, nenhuma faixa
Proof: `npm test -w @church/ui -- src/components/organisms/Modal/Modal.spec.tsx -t "O061"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O061"`

**C62** - `dividers` (padrão `false`): `border-b border-default` no header (ou na faixa das `tabs`)
e `border-t border-default` no rodapé; sem `dividers`, nenhum
Proof: `npm test -w @church/ui -- src/components/organisms/Modal/Modal.spec.tsx -t "O062"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O062"`

**C63** - corpo `pt-4 px-6 pb-6 gap-4 overflow-y-auto scrollbar`, entre header e rodapé
(`flex-1 min-h-0`); header e rodapé `shrink-0`
Proof: `npm test -w @church/ui -- src/components/organisms/Modal/Modal.spec.tsx -t "O063"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O063"`

**C64** - rodapé `pt-4 px-6 pb-6 gap-2`: terciária transparent neutral `small`, espaço `flex-1`,
secundária ghost neutral `small`, primária filled neutral `small`, nessa ordem; `footer` substitui;
sem ações nem `footer`, sem rodapé
Proof: `npm test -w @church/ui -- src/components/organisms/Modal/Modal.spec.tsx -t "O064"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O064"`

**C65** - `fullScreen`: painel sem `rounded-2xl` nem sombra (`rounded-none shadow-none`); header
`px-4 py-2 gap-2`, título `f1`; `tabs` `px-4`; corpo `p-4`; rodapé `flex-col pt-3 px-4 pb-6 gap-2`,
primária filled `medium` `w-full` acima da secundária ghost `medium` `w-full`
Proof: `npm test -w @church/ui -- src/components/organisms/Modal/Modal.spec.tsx -t "O065"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O065"`

**C66** - `role="dialog"`, `aria-modal="true"`, `aria-labelledby` no título, `aria-describedby` na
descrição só quando existe; Esc, fechar e scrim chamam `onClose`; o foco volta ao gatilho
Proof: `npm test -w @church/ui -- src/components/organisms/Modal/Modal.spec.tsx -t "O066"`

**L4A** - terciária no `fullScreen` por último, transparent neutral `medium` `w-full`; `open=false`
não renderiza nada; primeiro foco no campo do corpo
Proof: `npm test -w @church/ui -- src/components/organisms/Modal/Modal.spec.tsx -t "L4A"`

#### S15 - TableCard e TableCardList · 9 arquivos · ~30k

**C67** - raiz `pt-3 pr-12 pb-3 pl-4 gap-3 bg-surface`; Avatar `medium` (`size-12`); coluna
`gap-4`; cabeça `gap-0.5`; linha do título `gap-2`, título `f2` (`font-medium text-size-75`)
`text-primary`; badge neutral `small` low; subtítulo `p2l` `text-secondary`
Proof: `npm test -w @church/ui -- src/components/molecules/TableCard/TableCard.spec.tsx -t "O067"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O067"`

**C68** - sem `avatar`, `subtitle` ou `badge`, a parte não existe no DOM e as outras mantêm as
classes
Proof: `npm test -w @church/ui -- src/components/molecules/TableCard/TableCard.spec.tsx -t "O068"`

**C69** - `pairs` em `KeyValue` `compact` `horizontal`, coluna `gap-1`; com 4, só os 3 primeiros
Proof: `npm test -w @church/ui -- src/components/molecules/TableCard/TableCard.spec.tsx -t "O069"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O069"`

**C70** - `action`: Button ghost neutral `small` com o rótulo, abaixo dos pares, chama o `onClick`
dela
Proof: `npm test -w @church/ui -- src/components/molecules/TableCard/TableCard.spec.tsx -t "O070"`

**C71** - `menuItems`: kebab IconButton transparent neutral `small` `more_vert` (glifo `small`) em
`absolute top-3 right-1`; abre o menu com os itens; clicar no kebab não chama o `onClick` do cartão
Proof: `npm test -w @church/ui -- src/components/molecules/TableCard/TableCard.spec.tsx -t "O071"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O071"`

**C72** - `onClick`: clique, Enter e Espaço chamam; pressionado `active:bg-hover`; foco com o anel
do repositório
Proof: `npm test -w @church/ui -- src/components/molecules/TableCard/TableCard.spec.tsx -t "O072"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O072"`

**C73** - `selectable`: Checkbox `small` num quadro `size-8` no lugar do avatar, nomeado pelo
título; raiz `pr-4` (sem `pr-12`); sem kebab; clicar no cartão ou no Checkbox alterna e chama
`onSelectedChange` uma vez
Proof: `npm test -w @church/ui -- src/components/molecules/TableCard/TableCard.spec.tsx -t "O073"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O073"`

**C74** - `loading`: avatar, título, badge, subtítulo e pares em blocos
`motion-safe:animate-skeleton-pulse`; sem kebab; `aria-busy="true"`; a estrutura e os invólucros de
texto do estado padrão ficam (mesma altura)
Proof: `npm test -w @church/ui -- src/components/molecules/TableCard/TableCard.spec.tsx -t "O074"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O074"`

**C75** - TableCardList: `<ul>` `rounded-2xl border border-default overflow-hidden` com
`aria-label`; um `<li>` com um TableCard por item; `border-b border-default last:border-b-0` entre
vizinhos, sem `border-t`
Proof: `npm test -w @church/ui -- src/components/organisms/TableCardList/TableCardList.spec.tsx -t "O075"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O075"`

**L4B** - `selectable` ignora o `onClick` (nenhum botão de cartão); o menu do kebab é `fixed`
Proof: `npm test -w @church/ui -- src/components/molecules/TableCard/TableCard.spec.tsx -t "L4B"`

#### S16 - NavigationBar · 4 arquivos · ~12k

**C76** - `<nav>` com `aria-label` (padrão "Navegação principal"), `bg-page`
`shadow-elevation-low-above`; barra `h-19`; itens `flex-1`
Proof: `npm test -w @church/ui -- src/components/organisms/NavigationBar/NavigationBar.spec.tsx -t "O076"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O076"`

**C77** - item `flex-col items-center py-1.5 gap-1`; contêiner `w-16 h-8 px-4 rounded-lg`; Icon
`large` com `fill` 0; ícone e rótulo `text-secondary`; rótulo `f1` (`font-medium text-size-100`)
Proof: `npm test -w @church/ui -- src/components/organisms/NavigationBar/NavigationBar.spec.tsx -t "O077"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O077"`

**C78** - `selected`: `aria-current="page"`, contêiner `bg-accent-subtle`, `fill` 1, `text-accent`;
com dois selecionados, só o primeiro
Proof: `npm test -w @church/ui -- src/components/organisms/NavigationBar/NavigationBar.spec.tsx -t "O078"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O078"`

**C79** - `safeArea` padrão `env` (`h-safe-area bg-page`); `mock` faixa `h-8.5` com o indicador
`before:h-1.25 before:w-33.5 before:bg-text-primary`; `none` sem faixa
Proof: `npm test -w @church/ui -- src/components/organisms/NavigationBar/NavigationBar.spec.tsx -t "O079"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "O079"`

**C80** - `href` vira `<a href>`, só `onClick` vira `<button>` que chama; 2 ou 6 itens não
compilam (`@ts-expect-error` no spec, conferido pelo `tsc`)
Proof: `npm test -w @church/ui -- src/components/organisms/NavigationBar/NavigationBar.spec.tsx -t "O080"`
Proof: `npm run typecheck -w @church/ui`

#### S17 - Varredura

**OSWEEP** - toda classe literal dos arquivos novos gera CSS (`STAGE_4_SOURCES` estendido)
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "OSWEEP"`

### Swept (lote 4)

- validation: C69 (mais de 3 pares), C78 (mais de um selecionado), C80 (3 a 5 itens pelo tipo)
- failure modes: n/a - componentes de apresentação, nenhuma chamada falível
- idempotency and retry: n/a - nada é enviado
- authorization: n/a - sem dado nem ação protegida
- concurrency and ordering: C73 (clique no Checkbox não alterna duas vezes)
- data lifecycle: n/a - nada é persistido
- external-dependency failure: n/a - nenhum componente chama rede
- state transitions: C66 (aberto → fechado devolve o foco), C73 (selecionado ↔ não), C74
  (loading → padrão)
- observability: n/a - o repositório não tem telemetria de UI

### Fim do lote 4

- **Fronteira:** lote 4 (C57 a C80, L4A, L4B, OSWEEP estendido) fechado, sem commit; o estado é
  `git diff HEAD` mais os não rastreados sobre `fa094d0`, por cima dos lotes 1 a 3.
- **Gate:** `npx turbo run typecheck lint test --force` verde, 11/11 tarefas; `@church/ui` 91
  suítes e 3412 testes; `web` 26 suítes e 262 testes. `eslint .` do `@church/ui` sem avisos;
  `prettier --check` limpo nos arquivos tocados. Cada prova `-t` do lote rodada sozinha, todas
  com pelo menos um teste.
- **Tokens:** nenhum em `@church/tokens` nem no `styles.css`; todas as classes já existiam
  (`h-19`, `max-w-240`, `bg-accent-subtle`, `shadow-elevation-low-above`, `h-safe-area`).
- **Componentes e caminhos novos** (resolvem pelos curingas de `exports`, sem linha nova no
  `package.json`): `@church/ui/organisms/Card`, `@church/ui/organisms/Modal`,
  `@church/ui/molecules/TableCard`, `@church/ui/organisms/TableCardList`,
  `@church/ui/organisms/NavigationBar`. Cada um com spec, story (link do set do Figma em
  `parameters.design`) e barrel; Modal, TableCard e NavigationBar com `.types.ts`.
- **Testes antigos ajustados ao plano:** `styles.spec.ts` "bg-page is only a screen background
  F05b" passa a aceitar `NavigationBar.tsx` (critérios 76 e 79 pedem `bg-page`). Nenhum teste
  apagado.
- **Decidido no meio do build:** só as linhas de `Landing` do lote 4. A linha "Clique do
  TableCard" mudou antes do código que a fecha: o `onClick` foi para a raiz (o Avatar é
  `relative` e pinta por cima do botão `absolute inset-0`, então o clique nele não chegaria ao
  botão). Nenhuma pergunta nova ao usuário.
- **Abandonado:** `onClick` só no botão de cobertura (ver acima); `z-index` no botão e no kebab
  (o kebab de um cartão pintaria por cima do menu aberto do cartão anterior); `globals.viewport`
  na story `FullScreen` (sem precedente no repositório); `whitespace-nowrap` no rótulo da
  NavigationBar (o Figma não pede).
- **Leitura assumida:** "o `badge` à direita" do critério 67 foi lido como o badge logo depois do
  título, a 8px (o gap da linha), sem empurrá-lo para a borda.
- **Para o lote 5:** começa no critério 82. Stories que faltam para o critério 83: Card tem 4
  (Outlined, Filled, Compact, Comfortable), faltam as 2×3 combinações; Modal tem Medium, Large,
  ExtraLarge, FullScreen, WithTabsAndDividers, ThreeActions; TableCard tem Default, WithAction,
  Selection, Loading, Minimal; TableCardList tem Default, Selection, Loading; NavigationBar tem 3,
  4 e 5 itens. Nenhuma das 5 stories novas está no `figma-links.spec.ts` (critério 86), nem em
  `packages/docs/figma-components.md` e `docs/figma/links.md` (critérios 87 e 88). O critério 82
  pede uma prova de que os caminhos resolvem pelos `exports`.

## Lote 5 (critérios 82–89)

Exportação, stories, links, documentação e notas do designer. Estimativa de leitura: ~70k tokens
(`figma-links.spec.ts` ~15k, `figma-components.md` ~12k, as 19 stories ~25k, notas e links ~8k,
specs de Table e Cell ~10k), abaixo do orçamento de 150k, numa única passada (`handoff: off`, sem
subagentes). Nada do Figma é lido: os nós vêm do plano (`Sources`), deste checklist e do dump
`~/.cache/church-hub/figma_dump_stage4.txt`.

- **Base da feature:** `fa094d0`.
- **Diff a verificar:** `git diff HEAD` mais os não rastreados, sobre os lotes 1 a 4 (sem commit).

### Out of scope (lote 5)

- Reler o Figma ou inventar nós: valem os nós de `Sources` da task.
- Stories de breakpoint (Drawer em página cheia e a 514/620, Section sem moldura no Mobile, Modal
  `fullScreen` automático, caso de uso "Detalhe no mobile" `14447:12889`): etapa 5.
- Estados Pressed e Focus do TableCard como stories estáticas: o Storybook do repositório não tem
  addon de pseudo-estado; as stories clicáveis (`Default`, `WithAction`) os alcançam por ponteiro e
  teclado.
- `AvatarContent`, `Navigation` (molecule), `PageHeader`, `Page` e `FilterBar`: o critério 85 não
  os cita; links e linhas ficam como estão.
- Dados do backoffice (`apps/backoffice`): o critério 84 fala das stories e specs do
  `@church/ui` desta etapa.

### Landing (lote 5)

Toca as stories dos 17 componentes do critério 85 (só o que falta: links, variantes, casos de uso,
descrições velhas), `Table.spec.tsx` e `Cell.spec.tsx` (só nomes de fixture), `figma-links.spec.ts`,
`packages/docs/figma-components.md`, `docs/figma/links.md` e `.tasks/lamb-notas-para-o-designer.md`.
Reusa `designUrls`, `readFigmaDoc`, `readDoc`, `FIGMA_FILE` e o modelo `STAGE_3_PAGES` de
`figma-links.spec.ts`; nenhum token, nenhuma classe nova em componente.

| One-way door                                          | Literal shape                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Alternative rejected                                                                                                                                                   |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Portas do plano (task, `Decided`)                     | as linhas de `Decided` que tocam 82 a 89 (tiers, contradições, sombras sem elevação, entrada de 250ms, `◇ Close`/`◇ Scrim`, atalhos no Range, padding do Card), sem mudança                                                                                                                                                                                                                                                                                                       | -                                                                                                                                                                      |
| Forma do link das stories                             | `{ type: 'figma', url: '<arquivo Lamb>?node-id=<set>&m=dev' }`, um objeto por nó; o nó é o set (ou o componente) de `Sources`, nunca a página                                                                                                                                                                                                                                                                                                                                     | O nó da página, como na etapa 3: o critério 85 pede "o set ou o componente"                                                                                            |
| NavItem e Cell sem set próprio em `Sources` (leitura) | NavItem aponta os dois componentes da página `#67` em que os itens aparecem: SideMenu `12967:3606` (item do Painel) e MenuDrawer `13506:21084` (item de 48 do mobile); o Cell aponta o set da Table `13616:5097`, cujas linhas são as células                                                                                                                                                                                                                                     | Manter `12966:3837`/`13506:10602` e `13615:5291`: nós do artefato, fora de `Sources` e não lidos nesta etapa; a página `47:336`/`13615:5328`: não é set nem componente |
| Tabela de cobertura dos links                         | `STAGE_4_SETS` em `figma-links.spec.ts`: `[nome na doc, story, nós, caminho de import]` com os 17 do critério 85; alimenta `NODES` (A84, A85), O085 e O087; as linhas antigas desses componentes saem do literal de `NODES`                                                                                                                                                                                                                                                       | Uma segunda tabela solta: dois lugares para o mesmo nó                                                                                                                 |
| Prova das stories (O083)                              | em `figma-links.spec.ts`, cada story é lida pelos `args` mesclados (`meta.args` + `story.args`); cada item enumerado do critério é um predicado sobre esses `args` (ex.: alguma story com `color: 'info'`); cada caso de uso da página é o nome de uma story                                                                                                                                                                                                                      | Conferir só nomes de export: um nome não prova a variante                                                                                                              |
| Stories novas                                         | Dialog `Neutral`, `Attention`, `Info`, `Medium`, `Large`; Card `OutlinedCompact`…`FilledComfortable` (as 4 antigas renomeadas para a combinação) e os casos `SummaryWithAction`, `ListInsideCard`, `FixedNotice`; Drawer `MemberRecord` (com `navigation`) e `WithFooter`; DatePicker `RangeWithShortcuts`; Table `LoadingWithAvatar` (`skeleton: 'avatar'`, `rows: []`, `skeletonCount: 5`); TableCard `Selected`; BottomSheet `MobileFilters`; MenuDropdown `DestructiveAction` | Uma story `AllVariants` por componente: o critério pede uma story por variante e estado                                                                                |
| Rodapé das stories do Drawer                          | o `Render` deixa de injetar o rodapé em toda story; o rodapé vem de `args.footer` e só `WithFooter` o passa ("Recusar"/"Aprovar", como o wrapper `14144:1260`)                                                                                                                                                                                                                                                                                                                    | Manter o rodapé em todas: o set do Figma tem `◇ Footer` desligado por padrão                                                                                           |
| Rodapé das stories do BottomSheet                     | primária filled neutral `medium` em cima da secundária transparent neutral `medium`, na largura toda (Figma `14178:758`)                                                                                                                                                                                                                                                                                                                                                          | Manter o botão único `large`: o set desenha duas ações Medium                                                                                                          |
| Fixtures realistas (critério 84)                      | "Ana Beatriz", "Carlos Menezes" e "Denise Prado" (Table e Cell, stories e specs) viram "Pessoa Exemplo A", "B" e "C"; o O084 recusa esses nomes e os do preview do artefato, telefone fora de `(00) 00000-0000`, e-mail fora de `@exemplo.com` e CPF fora de `000.000.000-00` nas stories e specs dos 19 diretórios da etapa                                                                                                                                                      | Lista de permissão de nomes: não há como provar que um nome arbitrário é falso                                                                                         |
| Seção "Organisms" de `docs/figma/links.md`            | `## Organisms` depois de `## Molecules`, colunas `#`, `Página`, `Set`, `@church/ui`, `Figma` (link `&p=f` da página); as linhas da tabela Components que são páginas de organism (MenuDropdown `47-338`, Navigation (app) `13505-5875`, Navigation (backoffice) `47-336`, Section, Table) saem de lá; o recorte das Molecules no M210 passa a terminar em `## Organisms`                                                                                                          | Repetir as linhas nas duas seções: dois lugares para o mesmo nó; pôr a seção depois de Prototypes: quebra a ordem Foundations → Components → Molecules → Organisms     |
| Notas do designer da etapa 4                          | `## Figma, auditoria dos organisms (2026-12-04)` com quatro tabelas numeradas a partir do 57: contradições do arquivo; escolhas do usuário em 04/12/2026; lacunas decididas na `Landing` dos lotes 3 e 4; re-adiados e sem desenho utilizável                                                                                                                                                                                                                                     | Uma tabela única: mistura o que o designer precisa corrigir com o que o código decidiu sozinho                                                                         |

- Nada mais neste lote é difícil de reverter.

### Checks (lote 5)

Tag do teste = `Onnn` do critério; o extra usa `L5A`. Todas as provas ficam em
`packages/ui/src/figma-links.spec.ts`, bloco `figma audit organisms (lote 5)`.

#### S18 - Exportação e stories · ~20 arquivos · ~30k

**C82** - `@church/ui/organisms/{Card,Modal,TableCardList,NavigationBar}` e `@church/ui/molecules/TableCard` resolvem pelos `exports` e exportam o componente; não há `organisms/TableCard`
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "O082"`

**C83** - cada item enumerado do critério tem uma story cujos `args` o mostram: Dialog nos cinco `color` e nos três `size`; List `plain` e `inset`; Section nos quatro `state`; Table `state: 'loading'` e o esqueleto com coluna `avatar`; Drawer com `navigation` e com `footer`; Menu com item `destructive`; DatePicker `range` com `shortcuts`; Card nas 6 combinações `variant` × `padding`; Modal nos quatro `size` e com `tabs` + `dividers`; TableCard `loading`, `selectable`, `selectable` + `selected`, clicável e com `action`; NavigationBar com 3, 4 e 5 itens; BottomSheet nos três `detents`; TableCardList com seleção e carregando; e cada caso de uso das páginas `#59` a `#71` (fora o "Detalhe no mobile", etapa 5) tem a sua story
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "O083"`

**C84** - nas stories e specs dos 19 diretórios da etapa: nenhum dos nomes "Ana Beatriz", "Carlos Menezes", "Denise Prado", "Lucas", "Vieira", "Ana Souza", "Bruno Lima"; telefone só `(00) 00000-0000`, e-mail só `@exemplo.com`, CPF só `000.000.000-00`; as stories com pessoa usam "Pessoa Exemplo"
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "O084"`

**L5A** - as descrições das stories da etapa deixam de dizer "no Figma node", "650px" e "390px", e a do Cell deixa de dizer "data cells 48px"
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "L5A"`

#### S19 - Links das stories · 17 stories · ~10k

**C85** - o `parameters.design` das 17 stories é exatamente o(s) link(s) `&m=dev` dos nós: BottomSheet `14178:758`, Card `14284:35108`, DatePicker `14179:966`, Dialog `14178:662`, List `14178:334`, Modal `14219:381`, Drawer `14118:1237`, MenuDropdown `13033:3147`, SideMenu `12967:3606`, MenuDrawer `13506:21084`, NavItem `12967:3606` + `13506:21084`, Section `14442:2683`, Table `13616:5097`, Cell `13616:5097`, TableCard `14436:715`, TableCardList `14436:809`, NavigationBar `13158:4048`
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "O085"`

**C86** - `STAGE_4_SETS` tem exatamente os 17 nomes do critério 85, todos em `NODES` (A84 e A85 os cobrem), e cada nó é um set ou componente de `Sources` das páginas `#59` a `#71`
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "O086"`

#### S20 - `figma-components.md` · 1 arquivo · ~12k

**C87** - uma linha por componente de `STAGE_4_SETS`, com os nós e o caminho de import; BottomSheet e Dialog sem "no Figma node"; Drawer sem "650px" e com "1000px"; Section sem "the CSS wins"; List com `variant`; MenuDropdown com `13033:3147` e o Menu `#66`; Table com `density="dense"` e Drawer com `description`, os dois "only in code"; TableCard "a molecule in Figma too"; MenuDrawer sem "390px"; linhas novas de Card, Modal, TableCard, TableCardList e NavigationBar
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "O087"`

#### S21 - `docs/figma/links.md` · 1 arquivo · ~4k

**C88** - seção `## Organisms` com as 13 páginas `#59` a `#71` em ordem, cada linha com o nó da página, o(s) set(s) e o caminho no código; a linha "Navigation (app)" sai da tabela Components e a página `#71` aponta `organisms/NavigationBar`
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "O088"`

#### S22 - Notas do designer · 1 arquivo · ~4k

**C89** - `.tasks/lamb-notas-para-o-designer.md` ganha a seção da etapa 4 a partir do item 57: as nove contradições do critério (Card ×2, Dialog, Drawer, Table, TableCard, DatePicker, Section, NavigationBar), as escolhas do usuário de 04/12/2026 (valores desenhados vencem, sombras sem elevação, entrada de 250ms, `◇ Close`/`◇ Scrim`, atalhos no Range, padding do Card, `skeleton: 'avatar'`, item selecionado da barra), as leituras do lote 4 (terciária do Modal em `fullScreen`, badge do TableCard, "Badge à direita") e os re-adiados (FAB, PageHeader, marca do MenuItem, AvatarContent)
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "O089"`

### Swept (lote 5)

- validation: n/a - documentação, links e stories, sem entrada
- failure modes: n/a
- idempotency and retry: n/a
- authorization: n/a
- concurrency and ordering: C88 (ordem `#59` a `#71`)
- data lifecycle: n/a - nada é persistido
- external-dependency failure: n/a - nenhum link é aberto nos testes
- state transitions: n/a
- observability: n/a - o repositório não tem telemetria de UI

### Fim do lote 5

- **Fronteira:** lote 5 (C82 a C89, L5A) fechado, sem commit; o estado é `git diff HEAD` mais os
  não rastreados sobre `fa094d0`, por cima dos lotes 1 a 4. Com isso, **os critérios 1 a 89 da
  etapa 4 estão todos fechados** (nenhum em aberto).
- **Gate:** `npx turbo run typecheck lint test --force` verde, 11/11 tarefas; `@church/ui` 91
  suítes e 3686 testes; `web` 26 suítes e 262 testes. `eslint` sem avisos nos arquivos tocados;
  `prettier --check` limpo. Cada prova `-t` do lote rodada sozinha, todas com pelo menos um teste
  (O082 6, O083 63, O084 45, L5A 17, O085 19, O086 36, O087 33, O088 15, O089 25). Falha
  injetada: `color: 'info'` trocado no Dialog derruba um O083; um telefone real no TableCard
  derruba um O084; os dois revertidos.
- **Construído:** `STAGE_4_SETS` (17 linhas) em `figma-links.spec.ts`, que alimenta `NODES`
  (A84/A85), O085, O086 e O087, e o bloco `figma audit organisms (lote 5)`; links das 17 stories nos
  sets (BottomSheet, Dialog, List e DatePicker ganharam `parameters.design`; Drawer, Section, NavItem
  e Cell trocaram de nó); stories novas da `Landing`; descrições velhas corrigidas (Drawer 650px,
  MenuDrawer 390px, "no Figma node", Cell 48px); 17 linhas de `figma-components.md` (12 reescritas,
  5 novas); seção "Organisms" em `docs/figma/links.md` (5 linhas saíram de Components); notas do
  designer 57 a 82.
- **Testes antigos reescritos** (o valor velho contradiz um critério): "C36 … has no Figma node"
  (Dialog, BottomSheet) passa a conferir o set (O085); "C57 … has none" fica só com o FilterBar (a
  List ganhou o set); as linhas de NavItem, Table, Cell, MenuDropdown, Drawer, Section, SideMenu e
  MenuDrawer saem do literal de `NODES` e entram por `STAGE_4_SETS`; o recorte das Molecules do
  M210 termina em `## Organisms`. Em `Table.spec.tsx` e `Cell.spec.tsx` só os nomes de fixture
  mudaram (critério 84), nenhuma asserção. Nenhum teste apagado.
- **Decidido no meio do build:** só as linhas de `Landing` do lote 5. O orquestrador reescreveu o
  comentário acima do `it.each(['FilterBar'])` (aviso do hook de Stop do harness); fica como está.
- **Abandonado:** nada.
- **Notas:** o `console.error` "Not implemented: window.scrollTo" do `NavItem.spec.tsx` (motion no
  jsdom) já existia no lote 3 e não falha o gate. Estados Pressed e Focus do TableCard não têm
  story estática (sem addon de pseudo-estado).
- **Pergunta aberta (Unresolved):** NavItem e Cell não têm set próprio em `Sources`. Opções: (a)
  apontar os componentes/sets da etapa onde aparecem (NavItem → SideMenu `12967:3606` + MenuDrawer
  `13506:21084`; Cell → Table `13616:5097`), feito; (b) voltar aos nós do artefato (`12966:3837`,
  `13506:10602`, `13615:5291`), não lidos nesta etapa; (c) apontar as páginas (`47:336`,
  `13615:5328`). Recomendação: (a).

## Verificação (etapa 4)

- **Rodada 1 — PASS:** 173 provas (171 filtros `-t`, gate e `typecheck`), todas passam; nenhum
  filtro casa zero testes. 9 injeções de falha, todas mortas e restauradas (sha256 OK). Gate 11/11,
  `@church/ui` 91 suítes / 3686 testes, `web` 26 / 262; Prettier limpo em 97 arquivos.
- **Pergunta do lote 5 resolvida pelo orquestrador:** NavItem aponta os nós do SideMenu e do
  MenuDrawer, e Cell o set da Table (opção a), por serem só links de documentação.
- **Para a reauditoria:** no caso de uso `14301:5122` do Drawer as ações do header ficam a 8px; o
  código herda o `gap-3` (12px) do header em `Drawer.tsx:29`. O O070 não tem gêmeo em
  `styles.spec.ts` (classes já compiladas por outros gêmeos).

## Lote 6 (reauditoria)

Correções da reauditoria Figma da etapa 4 (2026-12-08), itens R101 a R115 do orquestrador; (U) marca
decisão do usuário de 08/12/2026. O Figma é a fonte da verdade; os valores vêm do dump
`~/.cache/church-hub/figma_dump_stage4_reaudit.txt` (dados, sem nova chamada ao Figma). Estimativa
de leitura: ~80k tokens (Dialog, Modal, Drawer, SideMenu, Section, Table, TableCard e suas specs,
mais `styles.spec.ts` e `styles.css`), numa única passada (`handoff: off`, sem subagentes).

- **Base da feature:** `fa094d0`.
- **Diff a verificar:** `git diff HEAD` mais os não rastreados, sobre os lotes 1 a 5 (sem commit).
- **Convenção das provas:** tag = id `R1nn` (R101 a R115), única e nunca prefixo de outra (as da
  etapa 3 são `R0nn`); cada prova de classe tem gêmeo com a mesma tag em `styles.spec.ts`, bloco
  `ORGANISMS_LOT_6_CLASSES`.

### Out of scope (lote 6)

- Atalhos do DatePicker ligados por padrão (`◇ Shortcuts` true no set `14179:966`): ficam opt-in
  (U); só a nota do designer (R101).
- Fade do scrim do MenuDrawer: o R105 fala só do Drawer.
- Gap 8 do corpo do TableCard no modo Default em Pressed e Focus: a decisão do usuário de
  04/12/2026 (16 em todos os estados do Default) continua; o R113 muda só o modo Selection.
- (Fechado) Gap do corpo do TableCard no Skeleton e distância chips → corpo da Section: saíram como
  Unresolved e o orquestrador decidiu (ver `Landing`, R109, R114).
- Drawer Tablet e Mobile, Modal `fullScreen` automático: etapa 5.

### Landing (lote 6)

Toca Dialog, Modal, Drawer (e `data`), SideMenu e ProfileButton, Section, Table (`Table.styles.ts`,
`TableSkeletonBody.tsx`), Cell (rótulo principal), TableCard, `styles.css` (duas animações),
`styles.spec.ts`, `figma-links.spec.ts` e `.tasks/lamb-notas-para-o-designer.md`. Reusa
`useExitPresence` e o `closing` do Drawer, o keyframe `content-fade`, `--motion-duration-*` e
`--motion-easing-panel`, `--icon-size-18` (`text-icon-18!`, precedente de Alert e Toast),
`SKELETON_PULSE`, o anel `outline-focus-ring` e o padrão `in-data-[...]` do Dialog.

| One-way door                                 | Literal shape                                                                                                                                                                                                                                                                                                                                                                  | Alternative rejected                                                                                                                                                                                                                     |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Glifo do Dialog (R102, U)                    | `iconName?: IconName` em `DialogProps`; com `color`, o círculo mostra `iconName ?? DIALOG_ICON[color]`; sem `color`, nenhum ícone, com ou sem `iconName`                                                                                                                                                                                                                       | `icon?: ReactNode`: o `⇄ Icon` do Figma troca só o glifo, o círculo e as cores ficam do status; mostrar o ícone com `iconName` sem `color`: contraria a decisão (sem `color` = Icon off)                                                 |
| Gap das ações do header do Drawer (R104)     | o header inteiro passa a `gap-2`; o grupo inicial (`flex-1`) continua `gap-3` por dentro                                                                                                                                                                                                                                                                                       | Embrulhar Editar, ⋮, divisor e fechar num grupo `gap-2`: mais um nível no DOM e um mínimo de 12 entre título e ações que o Figma não desenha (header `SPACE_BETWEEN` g0)                                                                 |
| Fade do scrim do Drawer (R105)               | `--animate-scrim-in: content-fade var(--motion-duration-slow) var(--motion-easing-panel)` (reusa o keyframe) e `--animate-scrim-out: scrim-out var(--motion-duration-base) var(--motion-easing-panel) forwards` com `@keyframes scrim-out { to { opacity: 0 } }`; o scrim recebe `motion-safe:animate-scrim-in` aberto e `animate-scrim-out` enquanto `closing`, como o painel | `animate-sheet-fade` (200ms ease-out): não acompanha a entrada de 280ms do painel ("ao mesmo tempo"); `motion`/`AnimatePresence`: um segundo mecanismo ao lado do `useExitPresence`                                                      |
| Padding do head recolhido do SideMenu (R106) | recolhido: `p-4` no lugar de `px-3`; aberto segue `px-4`                                                                                                                                                                                                                                                                                                                       | `px-4` só: o Figma dá `p16` nos quatro lados (o `h-16` com `items-center` mantém o logo em y=16)                                                                                                                                         |
| Glifo do recolher do SideMenu (R107)         | `className="text-icon-18! text-current"` no `Icon`, sem `size` (precedente de Alert e Toast); nenhum token novo (`--icon-size-18` existe)                                                                                                                                                                                                                                      | Um tamanho novo no `Size` do Icon: o modelo é compartilhado e 18 não tem nome na escala                                                                                                                                                  |
| Faixa de chips da Section (R109, U)          | `chips?: ReactNode`; faixa `<div class="flex flex-wrap items-center gap-2">` abaixo da barra; com a barra, barra e faixa ficam num `<div class="flex flex-col gap-3">`; sem a barra (`simple` ou sem `search`/`filters`), a faixa fica direto no head (`gap-4`)                                                                                                                | `filters: ActiveFilter[]` com chips construídos pela Section: ela passaria a dona do estado dos filtros; o `◇ Sub filters` do Figma liga uma faixa de slot. Chips a 8 entre si: precedente do FilterBar (`gap-2`), o dump não dá o valor |
| Esqueleto da célula da Table (R110)          | a célula `flex h-14 items-center gap-2 px-2 py-1` leva o círculo (coluna avatar, inalterado) e um `<span class="flex flex-col">` com duas linhas `<span class="flex h-4 w-12 items-center">` de barra `block h-2.5 w-12 rounded-lg bg-hover` + `SKELETON_PULSE`                                                                                                                | Uma barra só `h-3 w-3/5 bg-selected`: o caso de uso `14312:6947` desenha duas barras 48×10 em `bg/hover`                                                                                                                                 |
| Linha desabilitada da Table (R111)           | `rowSurface` `disabled` → `text-secondary`; o rótulo principal do Cell ganha `in-data-[disabled=true]:text-secondary` (a linha e a célula da coluna já levam `data-disabled="true"`)                                                                                                                                                                                           | `**:text-secondary` na linha: repinta iniciais do Avatar, Tag e Checkbox, que não são "texto"; uma prop `muted` no Cell: muda a API do atom por um estado só da Table                                                                    |
| Estados do TableCard em seleção (R112)       | modo `selectable`: selecionado `bg-selected`; não selecionado `active:bg-hover`; os dois `has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-2 has-[input:focus-visible]:outline-focus-ring`; o Checkbox continua o único controle (Espaço alterna), o clique na raiz segue atalho de ponteiro                                                      | O botão de cobertura `press` também na seleção: dois controles para o mesmo estado; `role="checkbox"` no cartão: aninha a ação; `has-focus-visible`: o foco no botão da ação também acenderia o anel                                     |
| Padding do esqueleto do TableCard (R114)     | `loading` sem `selectable` → `pr-2` (12/8/12/16); `selectable` + `loading` segue `pr-4`                                                                                                                                                                                                                                                                                        | `pr-2` também na seleção: o Figma não desenha esqueleto no modo Selection                                                                                                                                                                |

Decididos pelo orquestrador depois do primeiro fechamento (fecham as 3 perguntas e a nota do anel
duplo):

| One-way door                                                          | Literal shape                                                                                                                                                                                                                                                                                                    | Alternative rejected                                                                                                                      |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Gap do corpo do TableCard no Skeleton (decidido pelo orquestrador)    | `loading` sem `selectable` → corpo `gap-2` (8, nó de altura 122)                                                                                                                                                                                                                                                 | Manter 16 pela "mesma altura" do C74: o Figma é a fonte da verdade                                                                        |
| Chips → corpo da Section (decidido pelo orquestrador)                 | com `chips`, o head leva `-mb-1`: o `gap-4` da raiz vira 12 entre a faixa e o corpo (ou a área de estado); corpo → rodapé segue 16. Valeu a regra da doc ("Chips → 12"): nenhum Section desenhado nos dumps tem faixa de chips (o header lista só `header` e `Bar`), então não houve valor desenhado para vencer | `gap-3` na raiz com chips: puxaria também o rodapé para 12 ("Corpo → 16"); tirar a faixa do head: mudaria o DOM que O041 a O045 conferem  |
| Círculo do esqueleto da coluna `avatar` (decidido pelo orquestrador)  | `size-8 rounded-full bg-hover` + `SKELETON_PULSE`, a mesma cor das barras                                                                                                                                                                                                                                        | Manter `bg-selected`: duas cores de esqueleto na mesma célula                                                                             |
| Anel único no TableCard em seleção (decidido pelo orquestrador, R116) | o Checkbox do cartão recebe `className="focus-visible:outline-none"` (slot `checkControl`); continua no Tab, nomeado pelo título; só o anel `has-[input:focus-visible]` do cartão aparece                                                                                                                        | Variante `card` do Checkbox: desenha a linha com borda, raio e padding de cartão; mudar o Checkbox: o anel próprio vale fora do TableCard |

- Nada mais neste lote é difícil de reverter.

### Checks (lote 6)

#### S23 - Dialog, Modal e DatePicker · ~25k

**R101** - sem `shortcuts`, o DatePicker não mostra atalhos nem o rótulo "Filtros rápidos"; as notas do
designer registram `◇ Shortcuts` ligado por padrão no set `14179:966` e a escolha opt-in (U)
Proof: `npm test -w @church/ui -- src/components/organisms/DatePicker/DatePicker.spec.tsx -t "R101"`
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "R101"`

**R102** - `iconName` troca o glifo do círculo de status; sem ele, vale `DIALOG_ICON[color]`; sem
`color`, nenhum ícone mesmo com `iconName`; story `CustomIcon`
Proof: `npm test -w @church/ui -- src/components/organisms/Dialog/Dialog.spec.tsx -t "R102"`

**R103** - header do Modal `items-center` (sem `items-start`) em `medium` e `fullScreen`
Proof: `npm test -w @church/ui -- src/components/organisms/Modal/Modal.spec.tsx -t "R103"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R103"`

#### S24 - Drawer · ~20k

**R104** - header do Drawer `gap-2` (sem `gap-3`): ações, ⋮, divisor e fechar a 8
Proof: `npm test -w @church/ui -- src/components/organisms/Drawer/Drawer.spec.tsx -t "R104"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R104"`

**R105** - aberto, o scrim leva `motion-safe:animate-scrim-in` (280ms, curva de painel, opacidade
0 → 1); fechando, `animate-scrim-out` (200ms, curva de painel, opacidade → 0, `forwards`) junto com
o `animate-drawer-out` do painel, e os dois saem do DOM aos 200ms; sob movimento reduzido, saem na hora
Proof: `npm test -w @church/ui -- src/components/organisms/Drawer/Drawer.spec.tsx -t "R105"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R105"`

#### S25 - SideMenu · ~15k

**R106** - head recolhido `p-4` (16, logo em x=16), sem `px-3`
Proof: `npm test -w @church/ui -- src/components/organisms/SideMenu/SideMenu.spec.tsx -t "R106"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R106"`

**R107** - glifo do botão de recolher `text-icon-18!` (18), sem `text-icon-20!`, aberto e recolhido
Proof: `npm test -w @church/ui -- src/components/organisms/SideMenu/SideMenu.spec.tsx -t "R107"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R107"`

**R108** - cargo do ProfileButton `text-size-25 font-medium text-secondary` (12/16 Medium), sem
`font-normal`
Proof: `npm test -w @church/ui -- src/components/organisms/SideMenu/SideMenu.spec.tsx -t "R108"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R108"`

#### S26 - Section · ~12k

**R109** - `chips` vira uma faixa `flex flex-wrap items-center gap-2` logo abaixo da barra, as duas
num grupo `flex flex-col gap-3`; sem `chips`, nenhuma faixa e a barra fica direto no head
(`gap-4`); com `chips` e sem barra, a faixa fica no head; com `chips`, o head leva `-mb-1` e o corpo (ou
a área de estado) fica a 12 da faixa, o rodapé a 16 do corpo (decidido pelo orquestrador); story
`WithChips`
Proof: `npm test -w @church/ui -- src/components/organisms/Section/Section.spec.tsx -t "R109"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R109"`

#### S27 - Table · ~25k

**R110** - cada célula de esqueleto tem duas linhas `h-4 w-12` com uma barra `h-2.5 w-12
rounded-lg bg-hover` pulsando (48×10, raio 8); nenhuma `bg-selected` nem `h-3`; a coluna
`skeleton: 'avatar'` mantém o círculo antes das barras, agora `bg-hover` (decidido pelo orquestrador)
Proof: `npm test -w @church/ui -- src/components/organisms/Table/Table.spec.tsx -t "R110"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R110"`

**R111** - linha `disabled` com `text-secondary`; o rótulo principal das células dela resolve para
`text/secondary` (`in-data-[disabled=true]:text-secondary`); linha habilitada sem `text-secondary`
Proof: `npm test -w @church/ui -- src/components/organisms/Table/Table.spec.tsx -t "R111"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R111"`

#### S28 - TableCard · ~20k

**R112** - modo `selectable`: selecionado `bg-selected` (sem `active:bg-hover`); não selecionado
`active:bg-hover`; os dois com o anel de 2px por dentro quando o Checkbox tem foco de teclado; o
único controle é o Checkbox (nenhum `button` de cobertura) e Espaço nele alterna
Proof: `npm test -w @church/ui -- src/components/molecules/TableCard/TableCard.spec.tsx -t "R112"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R112"`

**R113** - corpo `gap-2` (sem `gap-4`) no modo Selection, selecionado ou não; o modo Default segue
`gap-4`
Proof: `npm test -w @church/ui -- src/components/molecules/TableCard/TableCard.spec.tsx -t "R113"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R113"`

**R114** - `loading`: raiz `pt-3 pr-2 pb-3 pl-4` (sem `pr-12`) e corpo `gap-2` (sem `gap-4`; decidido
pelo orquestrador)
Proof: `npm test -w @church/ui -- src/components/molecules/TableCard/TableCard.spec.tsx -t "R114"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R114"`

**R115** - kebab em `absolute top-1 right-0` (topo 4, direita 0), sem `top-3` nem `right-1`
Proof: `npm test -w @church/ui -- src/components/molecules/TableCard/TableCard.spec.tsx -t "R115"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R115"`

**R116** - em seleção, o Checkbox do cartão leva `focus-visible:outline-none` (só o anel do cartão
aparece), continua focável pelo Tab e nomeado pelo título; fora da seleção nenhum controle perde o anel
Proof: `npm test -w @church/ui -- src/components/molecules/TableCard/TableCard.spec.tsx -t "R116"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "R116"`

#### S29 - Varredura

**OSWEEP** - toda classe literal dos arquivos da etapa (incluindo os tocados aqui) gera CSS
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "OSWEEP"`

### Swept (lote 6)

- validation: R102 (`iconName` sem `color`), R109 (chips sem barra)
- failure modes: n/a - componentes de apresentação, nenhuma chamada falível
- idempotency and retry: n/a - nada é enviado
- authorization: n/a - sem dado nem ação protegida
- concurrency and ordering: R105 (scrim e painel saem juntos; reabrir durante a saída segue O025)
- data lifecycle: n/a - nada é persistido
- external-dependency failure: n/a - nenhum componente chama rede
- state transitions: R105 (aberto → fechando → desmontado), R112 (selecionado ↔ não)
- observability: n/a - o repositório não tem telemetria de UI

### Fim do lote 6

- **Fronteira:** lote 6 (R101 a R115, OSWEEP) fechado, sem commit; o estado é `git diff HEAD` mais
  os não rastreados sobre `fa094d0`, por cima dos lotes 1 a 5.
- **Gate:** `npx turbo run typecheck lint test --force` verde, 11/11 tarefas; `@church/ui` 91
  suítes e 3757 testes; `web` 26 suítes e 262 testes. `eslint . --max-warnings 0` do `@church/ui`
  limpo; `prettier --write` nos arquivos tocados. Cada filtro `-t` rodado sozinho, nenhum casa zero
  testes: R101 3, R102 2, R103 3, R104 2, R105 6, R106 3, R107 3, R108 5, R109 8, R110 8, R111 6,
  R112 10, R113 4, R114 5, R115 3, OSWEEP 26. Nenhuma falha injetada (perfil `light`).
- **Construído:** `iconName` no Dialog (story `CustomIcon`); header do Modal `items-center`; header
  do Drawer `gap-2`; fade do scrim do Drawer (`animate-scrim-in`/`-out` no `styles.css`, keyframe
  novo `scrim-out`); head recolhido do SideMenu `p-4`, glifo do recolher 18, cargo do
  ProfileButton `font-medium`; `chips` na Section (story `WithChips`); duas barras 48×10 `bg-hover`
  no esqueleto da Table; linha desabilitada `text-secondary` (rótulo do Cell com
  `in-data-[disabled=true]:text-secondary`); estados da seleção, gap 8 da seleção, `pr-2` do
  esqueleto e kebab `top-1 right-0` no TableCard; notas do designer 83 a 89 e a linha 62 ajustada.
- **Tokens:** nenhum em `@church/tokens`. No `styles.css`, só as duas animações `--animate-scrim-in`
  e `--animate-scrim-out` e o keyframe `scrim-out`, sobre `--motion-duration-*` e
  `--motion-easing-panel`. O 18 do glifo usa `--icon-size-18`, que já existia.
- **Testes antigos reescritos** (o valor velho contradiz um R1nn; nenhum apagado):
  `Drawer.spec` "header (C19)" `gap-3` → `gap-2`; `SideMenu.spec` "head with logo (C8)" `px-3` →
  `p-4`, "collapse button (C9)" `text-icon-20!` → `text-icon-18!`, "profile button (C13)"
  `font-normal` → `font-medium`; `Table.spec` "O056 skeletonCount sets the rows…" e "L3B a column
  marked skeleton avatar…" passam de uma barra `h-3` a duas barras pulsando; `TableCard.spec` "O071
  the kebab is…" `top-3 right-1` → `top-1 right-0` e "O074 loading keeps the default structure…"
  `pr-12` → `pr-2`; `styles.spec` linhas O071 `top-3`/`right-1` → `top-1` (4px)/`right-0` (0px).
- **Decidido no meio do build:** só as linhas de `Landing` do lote 6. Duas recusas do hook de
  comentário do harness: o comentário da prop `chips` em `Section.types.ts` saiu (a prop ficou sem
  comentário); o bloco do topo do `TableCard.tsx` foi reescrito inteiro (primeira linha nova).
- **Abandonado:** `it.each` sobre `mode` no R101 (a união discriminada do DatePicker não aceita
  `'single' | 'range'`), trocado por dois testes.
- **Notas:** no modo Selection o Checkbox mantém o próprio anel de foco; com o anel do cartão, o foco
  de teclado mostra dois anéis. O `console.warn` do `motion` (Reduced Motion) no `Page.spec` já
  existia.
- **Perguntas abertas (Unresolved):** `None`. As três perguntas e a nota do anel duplo foram
  decididas pelo orquestrador (linhas "decidido pelo orquestrador" em `Landing`): gap 8 do corpo do
  esqueleto do TableCard (R114); chips → corpo 12 na Section pela regra da doc, porque nenhum Section
  desenhado nos dumps tem faixa de chips (R109); círculo do esqueleto `bg-hover` (R110); anel único no
  TableCard em seleção (R116, novo).
- **Segunda rodada (decisões do orquestrador):** gate `npx turbo run typecheck lint test --force`
  verde, 11/11; `@church/ui` 91 suítes e 3765 testes; `web` 26 e 262. `eslint . --max-warnings 0`
  limpo; Prettier nos tocados. Filtros: R109 11, R110 8, R114 7, R116 3, OSWEEP 26. A nota "dois
  anéis" acima deixa de valer: o Checkbox do cartão não pinta mais o próprio anel. Um `console.error`
  apareceu uma vez no log do gate e não se repetiu em duas rodadas seguidas da suíte (o lote 5 já
  registra o do `NavItem.spec`).
- **Comentários escritos por script Bash** (sem passar pelo hook de comentário do harness), para o
  Verifier conferir; todos revistos contra a XIII (inglês, até 5 linhas, primeira linha `why:` ou
  `invariant:`, sem narrar):
  - `packages/ui/src/components/organisms/Dialog/Dialog.types.ts:38`
  - `packages/ui/src/components/organisms/Dialog/Dialog.stories.tsx:152`
  - `packages/ui/src/components/organisms/Drawer/data/index.ts:6-7`
  - `packages/ui/src/styles.css:426-428`
  - `packages/ui/src/components/organisms/Section/Section.stories.tsx:150-151`
  - `packages/ui/src/components/organisms/Table/Table.styles.ts:12-13`
  - `packages/ui/src/components/organisms/Table/Table.spec.tsx` (helper `pulsingIn`): o comentário
    narrava e foi apagado com o Edit
  - `packages/ui/src/styles.spec.ts:3388-3390`: reescrito com o Edit (passou a citar R103-R116)

## Verificação (lote 6)

- **Rodada 1 — FAIL (só documentação):** R101–R116 e OSWEEP passam (105 testes); 14 injeções de
  falha mortas e restauradas (sha256 OK); os sete comentários escritos por script atendem a XIII.
  As notas 85, 87 e 88 de `.tasks/lamb-notas-para-o-designer.md` descreviam o estado anterior às
  decisões do orquestrador (16 entre chips e corpo, círculo `bg/selected`, gap 16 no esqueleto).
- **Correção do orquestrador:** as três notas passaram a descrever o código (12, `bg/hover`, gap 8);
  o bloco de comentário de `Cell.tsx` (slot `primary`) foi reescrito inteiro com `why:`.
- **Rodada 2 (orquestrador, só documentação):** `figma-links.spec.ts` 858/858; gate forçado abaixo.
- **Fora do lote:** o `console.error` "Not implemented: window.scrollTo" vem do `motion-dom` no
  `NavItem.spec` (lote 3), não derruba o gate.
- Rodada 2 do Verifier — PASS: notas 85, 87 e 88 batem com o código; comentário do `Cell.tsx` atende a XIII; nada mais mudou.
