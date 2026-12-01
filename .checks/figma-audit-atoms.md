# Etapa 2 — Atoms: atoms do `@church/ui` alinhados ao Figma Lamb

Profile: `light` (o `AGENTS.md` não declara perfil). Handoff `off`, por ordem do orquestrador: o
build inteiro roda neste agente, sem subagentes, e o Verifier é despachado pelo orquestrador
depois. Estimativa de leitura: ~110k tokens, abaixo do orçamento de 150k, numa única passada.

Commits: nenhum. O orquestrador faz um commit único por etapa.

- **Base da feature:** `e056e80`.
- **Diff a verificar:** `git diff HEAD` mais os arquivos não rastreados (`git status --short`).
- **Rastreados mas fora desta etapa:** nenhum; a árvore estava limpa em `e056e80`, exceto o
  próprio `.tasks/figma-audit-atoms.md`.

Sources:

- `.tasks/figma-audit-atoms.md`: critérios 1 a 90 com os valores literais; `Decided` com 6 portas
  do plano e 6 decisões do usuário (19/11/2026); `Out of scope` com o destino de cada item;
  `Unresolved`: `None`.
- Figma `7I9GnO3cTPpaJPOUfFsI9t` é **binding for the interface**: as 21 páginas de atoms (11 a 31) e os component sets listados em `Sources` da task. Valores transcritos na task; nenhuma
  leitura nova foi necessária para o build.
- Usuário, 19/11/2026, via orquestrador: padrões da tabela Properties (critério 88, nenhum
  consumidor de produção afetado); camada do Tooltip `z-52`; FAB sem `z-index`; selo do Avatar
  `text-attention` + `aria-hidden`; PageIndicator "Item {n} de {total}"; indeterminado com o
  glifo `remove`.

Convenção das provas: cada teste leva no nome a tag `Ann` do critério (zero à esquerda, `A01` a
`A90`), única como substring. Comando: `npm test -w @church/ui -- <arquivo> -t "<tag>"`, ou
`npm test -w web -- <arquivo> -t "<tag>"` no backoffice.

## Out of scope

- O `Out of scope` da task, com destino por etapa: TextField/TextArea/SearchField/Field (etapa 3),
  NavItem e Cell (etapa 4), `FilterBar` com o `Filter` e `scrollbar` nos organisms (etapas 3 e 4),
  FAB acima da NavigationBar (etapa 4), Progress no Upload e cartão do RadioGroup (etapa 3), telas
  do backoffice com os atoms novos, desfoque do Avatar, traço do indeterminado e "aparecer ao
  rolar".

## Landing

Toca `packages/ui/src/components/atoms/*` (Avatar, Badge, Button, IconButton, Checkbox, Chip,
CountBadge, Radio, Spinner, Tag, Toggle, Tooltip), move `molecules/FilterChip` para `atoms`, cria
sete atoms, acrescenta `surface-002` em `@church/tokens` e o utilitário `scrollbar` e o keyframe
do PulseDot em `styles.css`. Reusa `buttonBase`, `getClonedResizedIcons`, `LAYER`,
`TYPOGRAPHY_VARIANTS`, `animate-skeleton-pulse` e os semânticos da etapa 1.

| One-way door                      | Literal shape                                                           | Alternative rejected |
| --------------------------------- | ----------------------------------------------------------------------- | -------------------- |
| Portas do plano (task, `Decided`) | as 12 linhas de `Decided` de `.tasks/figma-audit-atoms.md`, sem mudança | -                    |

| Aliases de cor para contorno e anel (descoberta no build) | `--color-accent-solid`, `--color-positive-solid`, `--color-attention-solid`, `--color-danger-solid`, `--color-border-strong` e `--color-surface-002` em `styles.css` (claro e escuro), no padrão do `--color-action-primary` da etapa 1 | Classes de rampa crua (`inset-ring-blue-67`, `text-red-67` no lugar de `danger-solid`): mesmo valor hoje, mas contraria o C89 e quebra se o semântico mudar |
| Altura da linha do Checkbox só com texto (descoberta no build) | variante interna `withText`: `min-h-11`/`min-h-13` só quando há `label` ou `description` | Linha de 44px sempre: a caixa sozinha da seleção da Table (`Cell` de 32px) cresceria; o Figma diz "sem rótulo vira só a caixa" |

- Nada mais nesta mudança é difícil de reverter.

### Notas do build (não são portas)

- C31: a sombra do polegar desligado é o estilo `elevation/low/bottom` do Figma (nó Thumb,
  `14291:327`, lido em 19/11/2026: y1 blur2 `#1018280A` + y4 blur12 `#1018280F`), que no código
  é `shadow-elevation-low-bottom-24`.
- C78: o contador do `iconOnly` fica 6px para fora no canto superior direito (`-top-1.5
-right-1.5`), lido do Figma (Count em x 26, y −6 num botão de 40).
- C77/C78: o nome acessível dos botões de ícone repete o padrão do `FilterBar`
  ("Filtros, N ativos").
- C65: a descrição do Progress usa `p2` em `text-secondary`, confirmado no Figma em 19/11/2026
  (camada Description: Body/Small 14/16 Regular, `text/secondary`, 8px abaixo da trilha).
- Efeitos fora dos atoms, já cobertos pelos critérios: Paginator, Dialog, Drawer, MenuDrawer,
  BottomSheet, Page, Select, FilterBar, Toast e Cell herdaram o ghost `bg-subtle` e os
  tamanhos small de 40px; as specs deles foram atualizadas para os valores novos, sem remover
  asserção. O `RadioGroup` mantém o `gap-y-3` do Painel entre linhas que agora têm 44px; o
  espaçamento do grupo fica para a etapa 3 (RadioGroup `#41`).
- Três leituras ao Figma no build (sombra do Toggle, posição do contador do Filter e
  descrição do Progress); total da etapa: 32 chamadas.

## Checks

### S1 - Button e IconButton · 4 arquivos · ~6k

**C1** - small com 40px (Button `h-10 px-3 py-2 rounded-lg`, IconButton `size-10`) e alvo ≥ 44px
Proof: `npm test -w @church/ui -- Button.spec -t "A01"`

**C2** - gap 8/6/4 por tamanho
Proof: `npm test -w @church/ui -- Button.spec -t "A02"`

**C3** - ícones 28/24/16 no Button e no IconButton
Proof: `npm test -w @church/ui -- Button.spec -t "A03"`
Proof: `npm test -w @church/ui -- IconButton.spec -t "A03"`

**C4** - filled accent/positive/destructive com `-hover` e `-pressed` semânticos, sem rampa crua
Proof: `npm test -w @church/ui -- Button.spec -t "A04"`

**C5** - ghost: `bg-subtle` em todas as cores, hover `bg-subtle-hover`, desabilitado mantém
`bg-subtle`, conteúdo por cor
Proof: `npm test -w @church/ui -- Button.spec -t "A05"`

**C6** - ghost em `:active` ganha `inset-ring` 1px `border-strong`
Proof: `npm test -w @church/ui -- Button.spec -t "A06"`

**C7** - transparent: sem fundo, hover `bg-accent-subtle`/`bg-action-subtle`/`bg-hover`
Proof: `npm test -w @church/ui -- Button.spec -t "A07"`

**C8** - transparent em `:active`: contorno 1px `accent-solid`/`action-primary`/`border-strong`
Proof: `npm test -w @church/ui -- Button.spec -t "A08"`

### S2 - Checkbox · 3 arquivos · ~5k

**C9** - caixa 16 r4 / 20 r6 / 36 r6, borda 2
Proof: `npm test -w @church/ui -- Checkbox.spec -t "A09"`

**C10** - glifo 14/16/28
Proof: `npm test -w @church/ui -- Checkbox.spec -t "A10 "`

**C11** - desmarcada em `:active`: `bg-selected` + `border-control`
Proof: `npm test -w @church/ui -- Checkbox.spec -t "A11"`

**C12** - marcada desabilitada: `bg-disabled` sem borda aparente, glifo `text-disabled`
Proof: `npm test -w @church/ui -- Checkbox.spec -t "A12"`

**C13** - erro marcado: glifo `text-on-danger`
Proof: `npm test -w @church/ui -- Checkbox.spec -t "A13"`

**C14** - linha com mínimo 44 (small/medium) e 52 (large), gap 8
Proof: `npm test -w @church/ui -- Checkbox.spec -t "A14"`

### S3 - Radio · 3 arquivos · ~5k

**C15** - large: círculo 36, caixa 40, ponto 18
Proof: `npm test -w @church/ui -- Radio.spec -t "A15"`

**C16** - card marcado: contorno 2px `action-primary`
Proof: `npm test -w @church/ui -- RadioGroup.spec -t "A16"`

**C17** - card inválido: `danger-solid` 2px marcado, 1px desmarcado
Proof: `npm test -w @church/ui -- RadioGroup.spec -t "A17"`

**C18** - linha default com 44/52 também no Painel
Proof: `npm test -w @church/ui -- Radio.spec -t "A18"`

### S4 - Chip · 2 arquivos · ~2k

**C19** - rótulo `text-secondary`; `text-primary` com `selected`/`active`
Proof: `npm test -w @church/ui -- Chip.spec -t "A19"`

**C20** - ícones de 20px
Proof: `npm test -w @church/ui -- Chip.spec -t "A20"`

**C21** - hover/`:active`: contorno `action-primary`, sem fundo novo
Proof: `npm test -w @church/ui -- Chip.spec -t "A21"`

**C22** - selecionado: `bg-selected` + `border-action-primary`
Proof: `npm test -w @church/ui -- Chip.spec -t "A22"`

**C23** - desabilitado: `opacity-50`, cores de repouso
Proof: `npm test -w @church/ui -- Chip.spec -t "A23"`

### S5 - CountBadge · 2 arquivos · ~1k

**C24** - `rounded-full`, 18px, min 24, `bg-danger-solid`, `f4` `text-on-danger`
Proof: `npm test -w @church/ui -- CountBadge.spec -t "A24"`

**C25** - `count` ≤ 0 não renderiza nada
Proof: `npm test -w @church/ui -- CountBadge.spec -t "A25"`

### S6 - Tag e Badge · 4 arquivos · ~3k

**C26** - Tag neutral: `bg-surface` + contorno `border-default` + `text-secondary`
Proof: `npm test -w @church/ui -- Tag.spec -t "A26"`

**C27** - Tag: 10 matizes com fundo e rótulo da tabela
Proof: `npm test -w @church/ui -- Tag.spec -t "A27"`

**C28** - Badge low: cores da Tag; neutral `bg-subtle` sem contorno
Proof: `npm test -w @church/ui -- Badge.spec -t "A28"`

**C29** - Badge high: 11 cores com fundo e rótulo da tabela
Proof: `npm test -w @church/ui -- Badge.spec -t "A29"`

### S7 - Toggle · 3 arquivos · ~6k

**C30** - trilho sem borda, polegar a 2px: 32×18/14, 40×24/20, 52×32/28
Proof: `npm test -w @church/ui -- Toggle.spec -t "A30"`

**C31** - desligado: `neutral-alpha/20`, hover `bg-subtle-hover`, `:active` `bg-selected`, polegar
`bg-surface` com sombra `elevation/low/bottom` (`shadow-elevation-low-bottom-24`)
Proof: `npm test -w @church/ui -- Toggle.spec -t "A31"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "A31"`

**C32** - ligado: `action-primary` / `-hover` / `-pressed`, polegar `on/primary` sem sombra
Proof: `npm test -w @church/ui -- Toggle.spec -t "A32"`

**C33** - desabilitado: trilho `bg-disabled`, polegar `bg-surface` sem sombra, textos
`text-disabled`
Proof: `npm test -w @church/ui -- Toggle.spec -t "A33"`

**C34** - `:active` não alonga o polegar
Proof: `npm test -w @church/ui -- Toggle.spec -t "A34"`

**C35** - polegar sem glifo; Spinner só quando ocupado
Proof: `npm test -w @church/ui -- Toggle.spec -t "A35"`

**C36** - gap 8, rótulo `p2`/`p1`
Proof: `npm test -w @church/ui -- Toggle.spec -t "A36"`

**C37** - linha sem a altura mínima de 44 do App
Proof: `npm test -w @church/ui -- Toggle.spec -t "A37"`

### S8 - Tooltip · 2 arquivos · ~2k

**C38** - padrão `f1`, padding 4/8, raio 8, `bg-neutral-999`, `text-inverse`
Proof: `npm test -w @church/ui -- Tooltip.spec -t "A38"`

**C39** - camada `LAYER.floating` (`z-52`)
Proof: `npm test -w @church/ui -- Tooltip.spec -t "A39"`

### S9 - Spinner · 5 arquivos · ~4k

**C40** - 1s por volta; 2s com movimento reduzido
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "A40 spinner"`

**C41** - sem `label` e sem `aria-hidden`: `role="status"` + "Carregando"; com `aria-hidden`, sem
`role`
Proof: `npm test -w @church/ui -- Spinner.spec -t "A41"`

**C42** - Toggle, Dialog e MemberFormDialog mantêm o anúncio de hoje
Proof: `npm test -w @church/ui -- Toggle.spec -t "A42"`
Proof: `npm test -w @church/ui -- Dialog.spec -t "A42"`
Proof: `npm test -w web -- MemberFormDialog.spec -t "A42"`

### S10 - Avatar (correções) · 2 arquivos · ~3k

**C43** - sem foto: `bg-subtle`, `inset-ring-border-default`, iniciais `text-neutral-50`
Proof: `npm test -w @church/ui -- Avatar.spec -t "A43"`

**C44** - iniciais `f4`/`f4`/`f1`/`h3`/`h1`
Proof: `npm test -w @church/ui -- Avatar.spec -t "A44"`

### S11 - FilterChip · 6 arquivos · ~6k

**C45** - 40px, raio 8, remover com 40 de largura e `close` 16
Proof: `npm test -w @church/ui -- FilterChip.spec -t "A45"`

**C46** - campo `p2` `text-secondary`, valor `h5` `text-primary`
Proof: `npm test -w @church/ui -- FilterChip.spec -t "A46"`

**C47** - removable: `bg-hover` + `action-primary`; hover `bg-selected`; `:active`
`neutral-alpha/40`; desabilitado sem fundo
Proof: `npm test -w @church/ui -- FilterChip.spec -t "A47"`

**C48** - toggle de 40px sem `Chip` e sem glifo, cores por estado, `aria-pressed`
Proof: `npm test -w @church/ui -- FilterChip.spec -t "A48"`

**C49** - importado de `@church/ui/atoms/FilterChip`; `molecules/FilterChip` não existe
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "A49"`

### S12 - Checkbox (lacunas) · 2 arquivos · ~3k

**C50** - `variant="rounded"`: caixa `rounded-full`
Proof: `npm test -w @church/ui -- Checkbox.spec -t "A50"`

**C51** - `variant="card"`: cartão com estados e clique em qualquer ponto
Proof: `npm test -w @church/ui -- Checkbox.spec -t "A51"`

**C52** - `description` abaixo do rótulo, `aria-describedby`
Proof: `npm test -w @church/ui -- Checkbox.spec -t "A52"`

### S13 - Avatar (lacunas) · 2 arquivos · ~2k

**C53** - selo `bg-attention-subtle`, 16/20/24, ícone 12/14/16 `text-attention`, `aria-hidden`
Proof: `npm test -w @church/ui -- Avatar.spec -t "A53"`

**C54** - `loading`: círculo `bg-hover` + `animate-skeleton-pulse`, sem conteúdo, `aria-busy`
Proof: `npm test -w @church/ui -- Avatar.spec -t "A54"`

### S14 - Spinner (lacunas) · 2 arquivos · ~1k

**C55** - `size` 16/20/24; sem `size`, `size-em`
Proof: `npm test -w @church/ui -- Spinner.spec -t "A55"`

**C56** - `color` neutral/accent/inverse; sem `color`, `border-current`
Proof: `npm test -w @church/ui -- Spinner.spec -t "A56"`

### S15 - PulseDot · 4 arquivos · ~2k

**C57** - ponto de 8px nas 15 cores, padrão neutral
Proof: `npm test -w @church/ui -- PulseDot.spec -t "A57"`

**C58** - anel de 21px com `animate-pulse-ring`; keyframes e movimento reduzido no CSS; sem anel
com `pulse={false}`
Proof: `npm test -w @church/ui -- PulseDot.spec -t "A58"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "A58"`

**C59** - `aria-hidden`
Proof: `npm test -w @church/ui -- PulseDot.spec -t "A59"`

### S16 - IconItem · 4 arquivos · ~1k

**C60** - ícone 16 + rótulo `p2`, `text-secondary`, gap 8, ícone `aria-hidden`
Proof: `npm test -w @church/ui -- IconItem.spec -t "A60"`

### S17 - PageIndicator · 4 arquivos · ~2k

**C61** - `count` pontos, ativo 24×8, inativos 8×8, gap 8
Proof: `npm test -w @church/ui -- PageIndicator.spec -t "A61"`

**C62** - cores accent/neutral/inverse
Proof: `npm test -w @church/ui -- PageIndicator.spec -t "A62"`

**C63** - `role="img"` + "Item {n} de {total}", sem botões
Proof: `npm test -w @church/ui -- PageIndicator.spec -t "A63"`

**C64** - `current` fora do intervalo vai ao primeiro ou último
Proof: `npm test -w @church/ui -- PageIndicator.spec -t "A64"`

### S18 - Progress · 4 arquivos · ~4k

**C65** - linear: cabeçalho `f3`, trilha 4/8/12, descrição `text-secondary`
Proof: `npm test -w @church/ui -- Progress.spec -t "A65"`

**C66** - preenchimento em passos de 10%, texto arredondado, valor limitado a 0–100
Proof: `npm test -w @church/ui -- Progress.spec -t "A66"`

**C67** - cores neutral/positive/attention/destructive
Proof: `npm test -w @church/ui -- Progress.spec -t "A67"`

**C68** - circular: anel 32/48/64, espessura 1/12, valor no centro (`f4`/`f3`, some no small)
Proof: `npm test -w @church/ui -- Progress.spec -t "A68"`

**C69** - `role="progressbar"` com valores, nome e descrição
Proof: `npm test -w @church/ui -- Progress.spec -t "A69"`

### S19 - CircularButton · 4 arquivos · ~2k

**C70** - `<button>` em coluna: círculo 56 + ícone 24 + rótulo `p2` como nome
Proof: `npm test -w @church/ui -- CircularButton.spec -t "A70"`

**C71** - cores filled/ghost × neutral/destructive e desabilitado
Proof: `npm test -w @church/ui -- CircularButton.spec -t "A71"`

**C72** - `hideLabel`: rótulo escondido vira `aria-label`
Proof: `npm test -w @church/ui -- CircularButton.spec -t "A72"`

### S20 - FloatingButton · 4 arquivos · ~2k

**C73** - 56px `rounded-full`, cores e sombra; desabilitado sem sombra
Proof: `npm test -w @church/ui -- FloatingButton.spec -t "A73"`

**C74** - padrão só ícone (56×56, p14, `aria-label`); `extended` com rótulo `f1`
Proof: `npm test -w @church/ui -- FloatingButton.spec -t "A74"`

**C75** - `fixed right-4 bottom-6`, sem `z-*`, `panel:hidden`
Proof: `npm test -w @church/ui -- FloatingButton.spec -t "A75"`

### S21 - Filter · 4 arquivos · ~3k

**C76** - `label`: 40px, `pr-2 pl-3`, gap 4, `bg-subtle`, rótulo `p2l`, valor `f3l`, chevron
Proof: `npm test -w @church/ui -- Filter.spec -t "A76"`

**C77** - `icon`: 40px, `px-3`, gap 8, `tune` 20, texto `f3l`, contador
Proof: `npm test -w @church/ui -- Filter.spec -t "A77"`

**C78** - `iconOnly`: 40×40, contador no canto, texto como `aria-label`
Proof: `npm test -w @church/ui -- Filter.spec -t "A78"`

**C79** - contador `action-primary` só com `count` > 0
Proof: `npm test -w @church/ui -- Filter.spec -t "A79"`

**C80** - `open`: `aria-expanded`, `bg-selected`, `expand_less`; hover `bg-selected`
Proof: `npm test -w @church/ui -- Filter.spec -t "A80"`

**C81** - desabilitado: `bg-disabled` e `text-disabled`
Proof: `npm test -w @church/ui -- Filter.spec -t "A81"`

### S22 - Scrollbar · 4 arquivos · ~3k

**C82** - token `surface-002` `#F0F0F2` / `#101015` nos quatro modos
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "A82"`

**C83** - utilitário `scrollbar`: 12px, trilho `surface-002`, polegar `neutral-33` redondo,
transparente até hover/foco; Firefox `thin`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "A83"`

### S23 - Documentação, links e mapeamento · 4 arquivos · ~10k

**C84** - `parameters.design` das 20 stories aponta a página do Figma
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "A84"`

**C85** - `figma-components.md` e `links.md` listam os mesmos nós, mais Scrollbar
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "A85"`

**C86** - `figma-components.md` registra nome Figma e diferenças aceitas
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "A86"`

**C87** - notas do designer da etapa 2
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "A87"`

### S24 - Padrões · 5 arquivos · ~2k

**C88** - padrões: Checkbox, Radio/RadioGroup e Toggle `small`; Tag `neutral` + `small`; Badge
`small`
Proof: `npm test -w @church/ui -- Checkbox.spec -t "A88"`
Proof: `npm test -w @church/ui -- RadioGroup.spec -t "A88"`
Proof: `npm test -w @church/ui -- Toggle.spec -t "A88"`
Proof: `npm test -w @church/ui -- Tag.spec -t "A88"`
Proof: `npm test -w @church/ui -- Badge.spec -t "A88"`

### S25 - Invariantes de entrega · todo o diff

**C89** - cada atom novo ou alterado tem spec e story com o link; sem valor arbitrário
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "A89"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "A89"`
Proof: `npm run lint`

**C90** - consumidores compilam e testam; gate verde
Proof: `npm run verify`

## Swept

- validation: C25, C64, C66
- failure modes: existing - `Toggle` mantém o estado se a Promise rejeita; `Avatar` volta às
  iniciais no `onError`
- idempotency: not in scope - atoms de apresentação, sem escrita
- authorization: not in scope - sem dado nem ação protegida
- concurrency: existing - o `Toggle` ignora cliques enquanto `busy`
- data lifecycle: not in scope - nada é persistido
- dependency failure: existing - imagem do `Avatar` (`onError`)
- state transitions: C6, C8, C11, C21, C22, C31, C32, C80
- observability: not in scope - o repositório não tem telemetria de UI

## Correções da rodada 1 do Verifier

Relatório: `.checks/figma-audit-atoms.verified.md` (rodada 1, 89/90). Correções feitas em
19/11/2026; nenhum check foi rebaixado.

- **F1 (C31):** `shadow-elevation-low-bottom` não existia no tema e não gerava CSS. O polegar usa
  `shadow-elevation-low-bottom-24`, o token com o valor do Figma. Prova nova `styles.spec.ts`
  "A31 the toggle thumb shadow compiles to the Figma low elevation", que lê a classe de
  `Toggle.tsx`, compila e confere o `--tw-shadow` resolvido.
- **F1, varredura:** prova nova `styles.spec.ts` "A89 every class literal in %s generates CSS",
  que compila contra o `styles.css` real as classes de 21 arquivos dos atoms da etapa. Só o
  `shadow-elevation-low-bottom` faltava; nenhuma outra classe sem regra.
- **F2 (C16, C17):** as provas apontam para `RadioGroup.spec`, onde estão os testes `A16` e
  `A17`.
- **W1:** o teste do `Cell` de checagem confere a raiz renderizada (`container.firstElementChild`
  com `size-8`, contendo o checkbox), sem `closest`.
- **L1 (C43):** o contorno do Avatar usa `inset-ring-border-default`; entrou o alias
  `--color-border-default` (claro e escuro) ao lado dos da linha de `Landing`.
- **G1 (C28):** a prova do Badge `low` cobre as 10 matizes.
- **P1 (C51):** o cartão marcado do Checkbox não tem `hover:border-*` nem `hover:inset-ring*`,
  então mantém o contorno no hover.
- **P2 (C83):** a prova confere `border-radius: calc(infinity*1px)` no polegar.
- **P3 (C56):** o Spinner `accent` usa `text-accent-solid`.
- **N1:** a fixture e a story do Checkbox `rounded` usam "Pessoa Fictícia".
- **Leitura pendente:** descrição do Progress confirmada como Body/Small (`p2`); sem mudança.
- **R1 (comentários sem prefixo):** o usuário mandou seguir a constituição, só nos
  comentários novos ou alterados desta etapa (linha nova em `Decided` da task). Dos 19 blocos
  sem prefixo, 13 só narravam e saíram; 6 registram um contrato e passaram a `invariant:`
  (`Avatar.badge`, `CircularButton.label`, `Filter.count`, `FloatingButton.label`,
  `PageIndicator.current` e `Progress.value`). Varredura do diff inteiro
  (`git diff HEAD` + não rastreados, `.ts`, `.tsx`, `.css`): nenhum outro bloco novo sem
  prefixo. Os 36 arquivos antigos de `e056e80` ficam como estão.

## Correções da rodada 2 do Verifier

- **L1-text (C43):** o texto do check passou a `inset-ring-border-default`, como o critério 43, o
  código e a prova.
- **W-r2-1 (C89):** a prova "A89 every class literal in %s generates CSS" casa o seletor com a
  classe escapada inteira, terminando onde a classe termina (regex com limite `(?![\w\\-])`),
  e não por substring. Discriminação conferida: com `shadow-elevation-low-bottom` (prefixo de
  `shadow-elevation-low-bottom-24`) injetado em `Toggle.tsx`, o caso do Toggle reprovou com
  `["shadow-elevation-low-bottom"]`; o arquivo foi restaurado em seguida.

## Ciclo 2

Fonte: seção "Reauditoria (ciclo 2)" de `.tasks/figma-audit-atoms.md` (critérios 91 a 94) e a
linha "Sombra do Tooltip" de `Decided`. Profile `light`, handoff `off`, sem subagentes; o
Verifier é despachado pelo orquestrador. Sem commits. Estimativa de leitura: ~25k tokens, numa
passada. Base: a mesma (`e056e80`), com o ciclo 1 não commitado por baixo.

- **Out of scope:** o `Out of scope (ciclo 2)` da task (outros estados de Radio e Checkbox; token
  para a sombra solta do Tooltip).
- **Landing:** nenhuma porta nova. O `:active` do Radio padrão fica na variante `invalid: false`,
  para o Radio inválido manter o vermelho sem uma classe de rampa crua nova; é reversível.

### S26 - Radio padrão pressionado · 3 arquivos · ~6k

**C91** - desmarcado, habilitado e válido em `:active`: `border-control`, regra depois do hover
`neutral-83`; o inválido não ganha a classe
Proof: `npm test -w @church/ui -- Radio.spec -t "A91"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "A91"`

### S27 - Cartões pressionados · 4 arquivos · ~8k

**C92** - cartão desmarcado e habilitado em `:active`: `bg-selected` + `border-default`, regra
depois de `hover:border-neutral-33`; Radio válido e Checkbox `default`/`success`; marcado, erro e
desabilitado sem a classe
Proof: `npm test -w @church/ui -- RadioGroup.spec -t "A92"`
Proof: `npm test -w @church/ui -- Checkbox.spec -t "A92"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "A92"`

### S28 - Sombra do Tooltip · 3 arquivos · ~4k

**C93** - painel com `shadow-elevation-high-bottom`, que resolve para
`0px 2px 4px 0 #1018280A, 0px 10px 28px 0 #10182814`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "A93"`

**C94** - notas do designer, seção da etapa 2: Tooltip `12967:2756`, sombra preta solta em 2
camadas fora da escala (`#101828`), código mantém `shadow-elevation-high-bottom`
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "A94"`

### Gate do ciclo 2

**C95** - classes novas geram CSS; gate verde
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "A89"`
Proof: `npx turbo run typecheck lint test --force`

### Swept (ciclo 2)

- state transitions: C91, C92
- os outros oito: n/a, com as razões do `Swept (ciclo 2)` da task

### Notas do build (ciclo 2)

- Antes da mudança, 8 testes novos reprovaram (A91, A92 e A94); o A93 já passava, porque a
  decisão mantém a classe atual. Depois, todos passaram.
- Gate em 01/12/2026: `npx turbo run typecheck lint test --force` com 11/11 tarefas e 0 em cache;
  `@church/ui` 64 suítes e 1672 testes, `web` 26 suítes e 259 testes. `npx prettier --check` nos
  arquivos tocados passou.
- Figma: nenhuma chamada no ciclo 2.

## Correções da rodada 3 do Verifier (orquestrador, 01/12/2026)

- **C92, cartão desabilitado:** `RadioGroup.spec.tsx` e `Checkbox.spec.tsx` passam a ter um `not.toHaveClass` por classe (`active:border-default` e `active:bg-selected`), porque o `.not` com várias classes passa quando falta qualquer uma. Falha injetada (sem `disabled: false` no compound do cartão em `Radio.tsx` e `Checkbox.tsx`): os 2 testes A92 de cartão desabilitado reprovaram; arquivos restaurados, árvore idêntica.
- **A94:** a prova confere também "solta" e "fora da escala".

## Ciclo 3

Fonte: seção "Reauditoria (ciclo 3)" de `.tasks/figma-audit-atoms.md` (critérios 96 a 101) e as
linhas "Padrão do Avatar" e "Rótulo do Radio" de `Decided`. Profile `light`, handoff `off`, sem
subagentes; o Verifier é despachado pelo orquestrador. Sem commits. Estimativa de leitura: ~30k
tokens, numa passada. Base: a mesma (`e056e80`), com os ciclos 1 e 2 não commitados por baixo.

Numeração: os critérios começam em 96, porque `C95` já é o gate do ciclo 2. O gate deste ciclo
leva o id `G3`, fora da sequência dos critérios, para não repetir a colisão. As tags `A100` e
`A101` só existem em `src/figma-links.spec.ts`; a tag `A10` só existe em `Checkbox.spec.tsx`, e
toda prova nomeia o arquivo, então nenhum `-t` casa teste de outro critério.

- **Out of scope:** o `Out of scope (ciclo 3)` da task (padrão do `AvatarGroup`, alias para
  `neutral-alpha/20` em outros atoms, cartão sem texto, Radio sem rótulo visível).
- **Landing:**

| One-way door                      | Literal shape                                                                                                                                                          | Alternative rejected                                                                                                      |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Alias `neutral/a40` (critério 97) | `--color-neutral-a40: color-mix(in srgb, var(--grey-alpha) 40%, transparent)` no `@theme` de `styles.css`, ao lado de `--color-neutral-alpha`; classe `bg-neutral-a40` | `bg-neutral-alpha/40` (rampa crua com modificador, hoje): mesmo valor, mas é a rampa onde o Figma nomeia a variável `a40` |

- A raiz do FilterChip leva a cor nas variantes `disabled` (`text-primary` no `false`,
  `text-disabled` no `true`), como o `molecules/FilterChip` de `e056e80`, sem depender do
  `twMerge` para resolver duas cores; é reversível.
- Nada mais neste ciclo é difícil de reverter.

### S29 - Cor do ícone do FilterChip · 3 arquivos · ~5k

**C96** - raiz habilitada `text-primary`, desabilitada `text-disabled` sem `text-primary`, nas
formas `removable` e `toggle`; o `close` e o `iconName` com `text-current`; as classes geram CSS
Proof: `npm test -w @church/ui -- FilterChip.spec -t "A96"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "A89"`

### S30 - Hover e pressionado do remover · 4 arquivos · ~6k

**C97** - remover sem `hover:bg-selected`, com `not-disabled:active:bg-neutral-a40`; corpo
editável mantém `not-disabled:hover:bg-selected`; toggle selecionado com `active:bg-neutral-a40`;
nenhuma classe `neutral-alpha/40` no FilterChip; `bg-neutral-a40` compila para
`var(--color-neutral-a40)`, que resolve para `color-mix(in srgb, #A3ACBD 40%, transparent)` nos
quatro modos
Proof: `npm test -w @church/ui -- FilterChip.spec -t "A97"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "A97"`

### S31 - Cartão do Checkbox só com descrição · 2 arquivos · ~6k

**C98** - com `description` e sem `label`, a linha é um `<label>` que contém o input; clicar na
descrição alterna; no `card`, clicar no cartão alterna; `aria-describedby` aponta a descrição
Proof: `npm test -w @church/ui -- Checkbox.spec -t "A98"`

### S32 - Padrão do Avatar · 3 arquivos · ~5k

**C99** - sem `size`: `size-6`, `text-size-25`, `font-medium`, sem `size-8`; selo `size-4` com
ícone `text-icon-12!`; story com `args.size` e `defaultValue` `xSmall`; consumidores de produção
passam `size`
Proof: `npm test -w @church/ui -- Avatar.spec -t "A99"`

### S33 - Documentação · 3 arquivos · ~4k

**C100** - linha Radio de `figma-components.md` registra "Show label: No" e `label` obrigatório
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "A100"`

**C101** - notas do designer, tabela da etapa 2: CountBadge `14166:225` ("radius/2xs" ×
"radius/full", código `full`) e Spinner `14166:223` ("Carregando…" × "Carregando")
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "A101"`

### Gate do ciclo 3

**G3** - classes dos arquivos tocados geram CSS (`FilterChip.tsx`, `Checkbox.tsx` e `Avatar.tsx`
já estão em `STAGE_2_SOURCES`); gate verde
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "A89"`
Proof: `npx turbo run typecheck lint test --force`

### Swept (ciclo 3)

- state transitions: C97, C98
- os outros oito: n/a, com as razões do `Swept (ciclo 3)` da task

### Notas do build (ciclo 3)

- Antes da mudança, 13 testes novos reprovaram (A96, A97, A98, as duas primeiras A99 e A97 de
  `styles.spec.ts`); A100 e A101 reprovaram antes da documentação. Os 5 casos A99 de
  consumidores já passavam: todos passam `size`. Depois, todos passaram.
- Asserções antigas que os critérios novos renegociaram, trocadas sem afrouxar: `Avatar.spec`
  "A43 sizes: defaults to xSmall…" e "forwards className…" (`size-8` → `size-6`, critério 99);
  `FilterChip.spec` "A47 hover and pressed" (o remover deixa de esperar
  `not-disabled:hover:bg-selected` e passa a `not-disabled:active:bg-neutral-a40`) e "A48 toggle
  chip" (`active:bg-neutral-alpha/40` → `active:bg-neutral-a40`), critério 97.
- O Tailwind declara o alias duas vezes em `:root, :host`: `var(--grey-alpha)` (fallback opaco,
  na camada `theme`) e, dentro de `@supports (color: color-mix(in lab, red, red))`, o
  `color-mix` que os navegadores aplicam. A prova A97 de `styles.spec.ts` lê o valor de dentro do
  `@supports`.
- Gate em 01/12/2026: `npx turbo run typecheck lint test --force` com 11/11 tarefas e 0 em cache;
  `@church/ui` 64 suítes e 1693 testes, `web` 26 suítes e 259 testes. `npx prettier --check` nos
  14 arquivos tocados passou.
- Figma: nenhuma chamada no ciclo 3.

## Ciclo 4

Fonte: seção "Reauditoria (ciclo 4)" de `.tasks/figma-audit-atoms.md` (critérios 102 a 105) e a
linha "Rótulo large" de `Decided`. Profile `light`, handoff `off`, sem subagentes; o Verifier é
despachado pelo orquestrador. Sem commits. Estimativa de leitura: ~25k tokens, numa passada.
Base: a mesma (`e056e80`), com os ciclos 1 a 3 não commitados por baixo. O gate leva o id `G4`,
fora da sequência dos critérios. A tag `A10` é prefixo de `A102`, `A104` e `A105`, que agora
moram também em `Checkbox.spec.tsx`; por isso a prova do C10 passou a `-t "A10 "` (com o
espaço que segue a tag no nome do teste), sem mudar o que ela prova.

- **Out of scope:** o `Out of scope (ciclo 4)` da task (área do `small`, descrição do
  `default`).
- **Landing:** nenhuma porta nova. O glifo do Checkbox passa de "colado à esquerda" a centrado
  (`left-1/2 -translate-1/2`), porque a caixa visível deixa de encostar na borda da área; é
  reversível.

### S34 - Rótulo large · 7 arquivos · ~10k

**C102** - Checkbox, Radio e Toggle `large`: rótulo com as classes de `TYPOGRAPHY_VARIANTS.f1`
(`font-sans`, `font-medium`, `text-size-100`) e sem `leading-8`; `text-size-100` resolve para
18px com linha de 28px; as classes geram CSS
Proof: `npm test -w @church/ui -- Checkbox.spec -t "A102"`
Proof: `npm test -w @church/ui -- Radio.spec -t "A102"`
Proof: `npm test -w @church/ui -- Toggle.spec -t "A102"`
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "A102"`

**C103** - item 13 das notas do designer: o Figma de novembro resolveu o rótulo large para 18/28
(`f1`)
Proof: `npm test -w @church/ui -- src/figma-links.spec.ts -t "A103"`

### S35 - Descrição do cartão do Checkbox · 2 arquivos · ~4k

**C104** - descrição do `card` com `text-size-50`, `font-normal` e `leading-5`; a do `default`
sem `leading-5`
Proof: `npm test -w @church/ui -- Checkbox.spec -t "A104"`

### S36 - Área da caixa do Checkbox · 3 arquivos · ~6k

**C105** - `box` com `size-6` no `medium` e no `card`, `size-10` no `large`, centrado
(`items-center`, `justify-center`); glifo centrado (`left-1/2`, `-translate-1/2`, sem `left-0`);
`small` sem `size-6` e sem `size-10`; a célula de seleção do `Cell` mantém a raiz `size-8`
Proof: `npm test -w @church/ui -- Checkbox.spec -t "A105"`
Proof: `npm test -w @church/ui -- Cell.spec -t "A105"`

### Gate do ciclo 4

**G4** - classes de `Checkbox.tsx`, `Radio.tsx` e `Toggle.tsx` (já em `STAGE_2_SOURCES`) geram
CSS; gate verde
Proof: `npm test -w @church/ui -- src/styles.spec.ts -t "A89"`
Proof: `npx turbo run typecheck lint test --force`

### Swept (ciclo 4)

- os nove: n/a, com as razões do `Swept (ciclo 4)` da task

### Notas do build (ciclo 4)

- Antes da mudança, 10 testes reprovaram (A102 nos quatro arquivos, A103, A104, três A105 do
  Checkbox e o caso `large` do "A30 A36" do Toggle); o A105 do `small` e o A105 do `Cell` já
  passavam, porque nada muda neles. Depois, todos passaram.
- Asserções antigas que o critério 102 renegociou, trocadas sem afrouxar: `Checkbox.spec` "A10
  states" (`leading-8` sai), `Radio.spec` "A15 … (C25)" (`leading-8` sai) e `Toggle.spec` "A30
  A36 … (C34)" (o `large` passa de `font-normal` a `font-medium`, que vem do `f1`). O teste da
  célula de 32px do `Cell` ganhou a tag `A105`, sem mudar o corpo.
- Prova do C10 trocada para `-t "A10 "`, como explica o topo deste ciclo; roda os mesmos 3 testes.
- Gate em 01/12/2026: `npx turbo run typecheck lint test --force` com 11/11 tarefas e 0 em cache;
  `@church/ui` 64 suítes e 1703 testes, `web` 26 suítes e 259 testes. `npx prettier --check` nos
  12 arquivos tocados passou.
- Figma: nenhuma chamada no ciclo 4.

## Correções da rodada "Ciclos 3–4" do Verifier (orquestrador, 01/12/2026)

- **C17 e asserções negativas:** todo `not.toHaveClass` com várias classes em `RadioGroup.spec.tsx`, `Avatar.spec.tsx` e `atoms/FilterChip/FilterChip.spec.tsx` virou uma asserção por classe (7 blocos). Falha injetada: sem `checked: true` no compound do cartão inválido marcado (`Radio.tsx:126`), a prova A17 reprovou (1 teste); arquivo restaurado, árvore idêntica.
- **C40:** a prova passa a `-t "A40 spinner"` (2 testes), para não casar o A97 ("neutral/a40"), já que o `-t` do Jest ignora caixa.
