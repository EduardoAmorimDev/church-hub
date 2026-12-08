# Etapa 4 — Organisms: alinhar os organisms do `@church/ui` ao Figma Lamb

> Build this with **tlc-implement**.
> Every criterion below becomes a check with a proof, referenced by its number. Nothing under
> `Unresolved` gets settled while building.

## Intent

As 13 páginas de organisms do Figma Lamb (`7I9GnO3cTPpaJPOUfFsI9t`, itens 59 a 71) foram refeitas
entre 14 e 15/11/2026. Elas generalizaram o BottomSheet, o Dialog e a List, criaram o Card, o
Modal, o Table card e a barra inferior do App, e fixaram medidas, sombras e movimento do Drawer, do
menu ⋮, da navegação do Painel, da Section e da Table. O código do `@church/ui` ainda segue o
artefato Lamb anterior. Hoje:

- as sombras divergem: BottomSheet `low/above` (Figma `high/above`), MenuDrawer `low/left`
  (Figma `high/left`), menu ⋮ e popover do DateField um passo abaixo do Figma, e `shadow-xl` e
  `shadow-lg` no pop-up do NavItem e no `ColumnPreview`, que não são elevações do Figma;
- o Dialog abre em `medium` (Figma Small), usa ícone preenchido de 32px, fechar `transparent`,
  botões de 48px e primária verde no Positive. Falta o status Info;
- o Drawer flutua a 24px com `rounded-3xl`, título semibold, corpo de 24px e não tem ‹ ›, posição,
  saída animada nem troca de registro pelo teclado;
- a Section é um cartão sem borda, com divisores entre as faixas e padding em cada faixa (Figma:
  borda, padding 24 e nenhum divisor), título de 20px semibold e nenhum estado vazio, carregando
  ou erro;
- a Table não tem moldura, usa header branco, linhas de 48 e 40 (Figma 56 e 48), divisor com
  valor arbitrário e rampa crua, coluna de seleção de 40 (Figma 56) e carrega com uma mensagem
  em vez do esqueleto;
- o menu ⋮ não separa a ação destrutiva, tem itens de 36px e não distingue abertura por mouse e
  por teclado. O DatePicker mede o dia em 40 no Painel (Figma 44), não tem o rótulo "Filtros
  rápidos" nem o Cancelar/Aplicar do Range;
- faltam o Card, o Modal, o TableCard (com o TableCardList) e a NavigationBar.

Quem paga é o backoffice: a lista de pessoas usa Section e Table, o detalhe do membro usa o Drawer,
o formulário de membro usa o Dialog, e o AppShell usa SideMenu e MenuDrawer. A etapa 5 vai montar
os templates e as trocas por breakpoint sobre esses organisms. A fonte não traz números de impacto.

Com a entrega, cada organism reproduz a sua página do Figma nos quatro temas da etapa 1. Os
organisms novos ficam disponíveis no tier do Figma. Stories, mapeamento e links apontam as páginas
`#59` a `#71`, e o backoffice compila com as APIs novas.

O trabalho é grande e pode ser dividido em pull requests nos cortes abaixo, nesta ordem. O corte 1
vem primeiro porque traz os tokens que os outros usam. Os cortes 2 a 4 são independentes entre si.

1. tokens e aliases (critério 81);
2. overlays: BottomSheet, Dialog, DatePicker, Drawer e menu ⋮ (critérios 1 a 25 e 27 a 32);
3. navegação, List, Section e Table (critérios 26 e 33 a 56);
4. organisms novos: Card, Modal, TableCard, TableCardList e NavigationBar (critérios 57 a 80);
5. exportação, stories, documentação, links e notas do designer (critérios 82 a 89).

89 critérios em 24 slices (8 de inconsistência, 15 de lacuna e 1 de invariantes) · 13 one-way
doors (mais 6 decisões do usuário em Decided) · 0 open, 0 block

## Criteria

Valores lidos em 04/12/2026 pela Plugin API, somente leitura, nas seções Documentation, Components
e Use cases de cada página (ver Sources). "Os quatro modos" são os da etapa 1: Painel Light, Painel
Dark (`data-theme="dark"`), App Light (`data-platform="app"`) e App Dark.

Os estilos de texto do Figma correspondem às variantes da `Typography`:

- Functional: Large `f1`, Medium `f2`, Small `f3`, Small Long `f3l`, X Small `f4`;
- Body: Large `p0`, Medium `p1`, Small `p2`, Small Long `p2l`, X Small `p3`;
- Headline: Medium `h3`, Small `h4`, X Small `h5`;
- Number: Large `n1`, Medium `n2`.

Os tamanhos de ícone são 16 (`small`), 20 (`medium`), 24 (`large`) e 28 (`xLarge`). Botões do
Figma: Low (Ghost) = `variant="ghost"`, Flat (Transparent) = `variant="transparent"`, High (Filled)
= `variant="filled"`; Small = `size="small"` (40px), Medium = `size="medium"` (48px). Elevações:
`elevation/low/bottom` = `shadow-elevation-low-bottom-24`, `elevation/high/*` =
`shadow-elevation-high-*`, `elevation/deep/high/bottom` = `shadow-elevation-deep-high-bottom`
(tabela da etapa 1). Raios: `radius/sm` 8 = `rounded-lg`, `radius/lg` 12 = `rounded-xl`,
`radius/xl` 16 = `rounded-2xl`.

Onde a documentação e o nó do Figma divergem, o critério segue o nó e a divergência vai para as
notas do designer (critério 89). A única exceção é o padding padrão do Card, que segue a tabela de
propriedades (Decided: contradições do Figma, decidido pelo usuário em 04/12/2026).

Cada critério leva uma tag de prova `Onnn` com três dígitos, igual ao seu número (critério 7 =
`O007`), para que nenhuma tag seja prefixo de outra. Toda prova de classe confere também que a
classe gera CSS, pelo padrão `declOf` de `packages/ui/src/styles.spec.ts`. Uma asserção negativa
usa uma classe por `not.toHaveClass`.

### Inconsistências (corrigir) — BottomSheet (página `14171:209`, set `14178:758`)

1. **O001** Sempre, o painel de `@church/ui/organisms/BottomSheet` usa
   `shadow-elevation-high-above` (Figma `elevation/high/above`), e não `shadow-elevation-low-above`.
2. **O002** Sempre, o fechar do BottomSheet é o IconButton ghost neutral `small` (40px, Figma Low
   (Ghost) Neutral Small), e não `medium`.
3. **O003** Quando `safeArea="mock"`, o indicador de 134×5px usa o preenchimento `text-primary`
   (Figma "Indicador" `text/primary`) pela classe `before:bg-text-primary`, e não
   `before:bg-neutral-999`. O alias `--background-color-text-primary` entra no `styles.css` nos
   quatro modos, como os `bg-text-*` que já existem.

### Inconsistências (corrigir) — Dialog (página `14171:211`, set `14178:662`)

4. **O004** Sempre, sem `size`, o Dialog tem `max-w-100` (400px, Figma ↕ Size default Small), e não
   `max-w-140`. Os três tamanhos seguem os nós: `small` 400, `medium` 560 e `large` 720
   (`max-w-100`, `max-w-140`, `max-w-180`, já no código).
5. **O005** Sempre, o círculo de status mede 40px com 8px de padding (`size-10 p-2 rounded-full`),
   e o glifo é o Icon `large` (24px) com `fill={0}` (Figma "ícone outline"), e não `size-8` com
   glifo preenchido.
6. **O006** Sempre, o glifo segue o status: `neutral` `info`, `destructive` `error_outline`,
   `positive` `check_circle`, `attention` `warning_amber` e `info` `info` (Figma, variantes Small).
   Hoje `destructive` usa `report` e `attention` usa `warning`.
7. **O007** Sempre, no `color="neutral"`, o círculo usa `bg-subtle` e o glifo `text-secondary`
   (Figma Neutral `bg/subtle` e `text/secondary`), e não `bg-hover` com `text-primary`.
8. **O008** Sempre, o fechar é o IconButton ghost neutral `small` (Figma Low (Ghost) Small), e não
   `transparent`. Na densidade Painel, o header tem padding 24/16/8/24 (`pt-6 pr-4 pb-2 pl-6`) e
   alinha ícone, título e fechar ao centro, sem a margem negativa `-mt-1 -mr-2`.
9. **O009** Sempre, os botões do rodapé montado são `size="small"` (40px): a secundária é ghost
   neutral e a primária é filled. A primária é `color="destructive"` no `destructive` e
   `color="neutral"` em todos os outros status, inclusive `positive` (Figma Primary Status Neutral).

### Lacunas (adicionar) — Dialog

10. **O010** Sempre, o Dialog aceita `color="info"`: círculo `bg-accent-subtle`, glifo `info` em
    `text-accent` e primária neutral (Figma Status Info).

### Inconsistências (corrigir) — DatePicker (página `14171:210`, set `14179:966`)

11. **O011** Sempre, o dia do `@church/ui/organisms/DatePicker` mede 44px (`size-11`) em todos os
    viewports, dentro da célula de 48px (336px / 7 colunas). Hoje o Painel reduz o dia a 40px
    (`DAY_SIZE`); o Figma desenha 44 ("célula 48, dia 44").
12. **O012** Sempre, o número do dia comum usa `p2l` (`text-size-50 leading-5`, Body/Small Long),
    e o de hoje, do selecionado e das pontas do intervalo usa `h5` (`font-semibold text-size-50`).
13. **O013** Sempre, os controles de mês e de ano do cabeçalho medem 40px de altura (`h-10`, Figma
    Flat Small), com texto `f3` em `text-action` e a seta de abrir em Icon `small` (16px). As setas
    de mês anterior e seguinte são IconButton transparent neutral `small` com glifo `small`
    (`chevron_left`, `chevron_right`). Os `<select>` nativos continuam por baixo.
14. **O014** Sempre, o popover do `@church/ui/organisms/DateField` usa
    `shadow-elevation-high-bottom` (Figma Popover `elevation/high/bottom`), e não
    `shadow-elevation-low-bottom-12`. Padding 16, raio 16 e borda já seguem o Figma.

### Lacunas (adicionar) — DatePicker

15. **O015** Quando há atalhos, acima da fileira aparece o rótulo `shortcutsLabel` (padrão "Filtros
    rápidos") em `f4` `text-secondary`, com 8px até os botões, dentro do bloco com borda superior.
16. **O016** Quando `mode="range"`, a fileira de baixo mostra, à direita, "Cancelar" (Button
    transparent neutral `small`) e "Aplicar" (Button filled neutral `small`). O `onChange` do
    intervalo só é chamado no "Aplicar". "Cancelar" chama `onCancel` e descarta o rascunho.
    "Aplicar" fica desabilitado até haver início e fim. No `range`, os atalhos ("Hoje", "Ontem")
    ficam na mesma fileira, à esquerda, e marcam início e fim no mesmo dia como rascunho, à espera
    do "Aplicar" (Decided: atalhos no Range). No `single`, um clique continua aplicando (Figma
    "Single aplica ao clicar e Range Cancelar e Aplicar").

### Inconsistências (corrigir) — Drawer (página `13798:1571`, set `14118:1237`)

17. **O017** Quando `mode="modal"`, o painel de `@church/ui/organisms/Drawer` fica a 12px de cima,
    da direita e de baixo (`top-3 right-3 bottom-3`, Figma `space/12`), com `rounded-xl` (Figma
    `radius/lg` 12), largura `w-drawer` (1000px) e no máximo `100vw − 320px`. O token
    `--max-width-drawer-modal` passa a `calc(100vw - var(--spacing) * 80)`. Hoje: `top-6 right-6
bottom-6`, `rounded-3xl` e máximo `100% − 48px`.
18. **O018** Sempre, o header tem 64px de altura (`h-16`; `min-h-16` quando há `description`, que só
    o código tem), padding 0/24 (`px-6`), borda inferior `border-default` e itens ao centro. O
    título usa `f2` (`font-medium text-size-75`, Figma "Inter Medium 16/24"), e não `font-semibold`.
19. **O019** Sempre, o corpo tem padding 32/24 (`px-6 py-8`, nó `layout/padding/large`), 16px entre
    os filhos (`gap-4`) e o utilitário `scrollbar`.
20. **O020** Quando há `footer`, o rodapé tem padding 16/24 (`px-6 py-4`), borda superior
    `border-default` e 16px entre as ações (`gap-4`, `_drawer_footer` Type=Actions do
    `14144:1260`). Hoje: `p-6`, `gap-2.5` e sem borda.
21. **O021** Quando há `headerActions`, um separador de 1×20px em `border-default`, com
    `aria-hidden`, fica entre as ações e o fechar (Figma "divisor"). Sem `headerActions`, não há
    separador.

### Lacunas (adicionar) — Drawer

22. **O022** Quando recebe `navigation`, o header mostra à esquerda, com 12px entre os grupos: os
    IconButton ghost neutral `small` `chevron_left` ("Registro anterior") e `chevron_right`
    ("Próximo registro"), com 4px entre eles; o título; e a posição (`navigation.position`, ex.
    "3 de 120") em `p3` `text-secondary`. Cada seta fica desabilitada quando o seu callback falta.
23. **O023** Quando o foco está dentro do painel e fora de `input`, `textarea`, `select` e
    `[contenteditable]`, `ArrowLeft` chama `navigation.onPrevious` e `ArrowRight` chama
    `navigation.onNext`. Num campo de texto, as setas só movem o cursor (Figma "desligado em campo
    de texto").
24. **O024** Quando `navigation.position` muda com o Drawer aberto, o conteúdo do corpo entra com
    `motion-safe:animate-content-fade` (opacidade 0 → 1 em `motion-duration-fast`, 150ms), e o
    painel não repete a entrada (Figma "crossfade do conteúdo, sem reabrir").
25. **O025** Quando `open` passa a `false`, o painel e o scrim continuam no DOM por 200ms, com o
    painel saindo para a direita em `animate-drawer-out` (`motion-duration-base` e
    `motion-easing-panel`), e só então desmontam. Com `prefers-reduced-motion: reduce`, desmontam
    na hora. O foco volta ao elemento focado antes da abertura (existing - `useModalLayer`).

### Lacunas (adicionar) — List (página `121:21723`, set `14178:334`)

26. **O026** Sempre, `@church/ui/organisms/List` aceita `variant` `'plain' | 'inset'`, padrão
    `'plain'`. No `inset`, a raiz tem `py-2 rounded-xl border border-default bg-surface` e o título
    do `ListSection` tem padding 8/16 (`px-4 py-2`). O `plain` segue como hoje (`pt-3 px-4 pb-1`,
    `f4` `text-secondary`).

### Inconsistências (corrigir) — menu ⋮ (página `47:338`, componente `13033:3147`)

27. **O027** Sempre, o menu de `@church/ui/molecules/MenuDropdown` usa
    `shadow-elevation-low-bottom-24` (Figma `elevation/low/bottom`), e não
    `shadow-elevation-low-bottom-12`. Largura mínima 180, padding 8, raio 16 e borda já seguem.
28. **O028** Sempre, o `MenuItem` tem no mínimo 40px de altura (`min-h-10`, Figma "mínimo 40"), e não
    `min-h-9`.

### Lacunas (adicionar) — menu ⋮

29. **O029** Quando os itens incluem um `color="destructive"` que não é o primeiro, um separador
    `role="separator"` vem antes do primeiro item destrutivo: 6px acima e abaixo (`py-1.5`) e uma
    linha de 1px `border-default`. Sem item destrutivo, não há separador.
30. **O030** Quando o menu abre por clique de ponteiro, o foco vai para o contêiner do menu e nenhum
    item fica destacado. Quando abre pelo teclado (Enter, Espaço, `ArrowDown` ou `ArrowUp` no
    gatilho), o foco vai para o primeiro item habilitado.
31. **O031** Quando o menu está aberto, `Home` foca o primeiro item habilitado e `End`, o último.
32. **O032** Quando o espaço abaixo do gatilho é menor que a altura do menu, o menu abre para cima.
    Quando a borda do menu passaria da lateral da janela, ele desliza para dentro dela. Vale nos dois
    `strategy`.

### Inconsistências (corrigir) — navegação do Painel (página `47:336`)

33. **O033** Sempre, no `@church/ui/organisms/SideMenu` expandido (`12967:3606`), a navegação e o
    rodapé ficam dentro de 16px de padding lateral (`px-4`), os itens medem 208px, o rodapé não tem
    borda superior, tem 16px entre o item e o perfil (`gap-4`) e 16px embaixo (`pb-4`). Hoje: `px-1.5`
    e `border-t`.
34. **O034** Sempre, o botão de recolher usa `border-default` e `shadow-elevation-low-bottom-24`
    (Figma `_mol_painel_collapsible_button`), e não `border-neutral-17` sem sombra.
35. **O035** Sempre, o botão de perfil tem 12px entre avatar e textos (`gap-3`) e raio total
    (`rounded-full`). O ícone à direita é `unfold_more` `text-secondary` no SideMenu e `expand_more`
    no MenuDrawer.
36. **O036** Sempre, o painel de `@church/ui/organisms/MenuDrawer` (`13506:21084`) usa
    `shadow-elevation-high-left` com `side="right"` e `shadow-elevation-high-right` com
    `side="left"`, e não `low-left`/`low-right`.
37. **O037** Sempre, o painel do MenuDrawer mede `100vw − 32px` (358px numa janela de 390). O token
    `--width-menu-drawer` passa a `calc(100vw - var(--spacing) * 8)`.
38. **O038** Sempre, a barra do MenuDrawer tem padding 0/16 (`px-4`) e logo de 32px (`h-8`); a
    navegação tem padding 16 e 20px entre os grupos (`p-4 gap-5`); o rodapé tem padding 12/16/16/16
    (`pt-3 px-4 pb-4`) e `gap-2`. Hoje: `px-5`, `h-9`, `px-5 py-4` e `px-5 pt-3 pb-5`.
39. **O039** Quando abre, o painel do MenuDrawer entra pelo seu lado em `motion-duration-slow` com
    `motion-easing-panel` (`animate-drawer-in` à direita, o espelho à esquerda). Quando fecha, sai em
    200ms como no critério 25. Com `prefers-reduced-motion: reduce`, não anima.
40. **O040** Sempre, o pop-up do `@church/ui/atoms/NavItem` recolhido usa `border-default` e
    `shadow-elevation-low-bottom-24` (Decided: sombras sem elevação no Figma), e não `shadow-xl` com
    `border-neutral-17`.

### Inconsistências (corrigir) — Section (página `13596:6581`, set `14442:2683`)

41. **O041** Sempre, a raiz de `@church/ui/organisms/Section` é uma coluna com padding 24 (`p-6`),
    16px entre as faixas (`gap-4`), `rounded-2xl`, borda de 1px `border-default` e `bg-surface`.
42. **O042** Sempre, não há divisor entre as faixas: o cabeçalho perde o `border-b` e o rodapé, o
    `border-t`. Barra, corpo e rodapé não têm padding próprio (Figma "body e footer sem padding",
    "Sem divisor entre as faixas, só o espaço").
43. **O043** Sempre, o título usa `f1` (`font-medium text-size-100`, Figma Functional/Large) em
    `text-primary`, e não `text-size-200 font-semibold`. A descrição segue em `p2l`
    `text-secondary`, a 4px do título (`gap-1`).
44. **O044** Sempre, as `actions` ficam com 8px entre si (`gap-2`) e 16px do bloco de título.
45. **O045** Sempre, a barra tem 12px entre os itens (`gap-3`): a busca à esquerda com 320px de base,
    mínimo 280 e máximo 360 (`basis-80 min-w-70 max-w-90`), e os `filters` à direita, depois de um
    espaço flexível, com 8px entre si. Hoje: `basis-60 max-w-77.25`.

### Lacunas (adicionar) — Section

46. **O046** Sempre, a Section aceita `state` `'default' | 'empty' | 'loading' | 'error'`, padrão
    `'default'`. Fora do `default`, corpo e rodapé somem e o estado ocupa a altura que sobra
    (`flex-1`), centralizado. No `loading`, o estado é o Spinner `medium` neutral, e a section tem
    `aria-busy="true"`.
47. **O047** Quando `state="empty"`, o estado é o `EmptyState` `variant="page"` `size="medium"`
    `status="neutral"` com as props de `empty`. Quando `state="error"`, é o mesmo com
    `status="destructive"` e as props de `error`.
48. **O048** Sempre, o gatilho de `@church/ui/organisms/FilterBar` é o atom `Filter`
    `variant="icon"` com o rótulo "Filtros" e a contagem de filtros ativos, e não o Button com
    `tune` (Figma ⬚ Filters "só aceita atom_core_filter"). A story da Section com filtros usa atoms
    `Filter`.

### Inconsistências (corrigir) — Table (página `13615:5328`, set `13616:5097`)

49. **O049** Sempre, a raiz de `@church/ui/organisms/Table` é um bloco com `rounded-2xl`, borda de
    1px `border-default` e `bg-surface`, que recorta os cantos das linhas.
50. **O050** Sempre, a linha de cabeçalho usa `bg-subtle` (Figma `bg/subtle`), e não `bg-surface`. O
    rótulo do header no `Cell` com `heading` usa `text-size-50 font-medium text-secondary` (14px),
    e não `text-size-25`. A altura segue 40px (`h-10`, nó do caso de uso; Decided: contradições do Figma).
51. **O051** Sempre, a célula de dados do `Cell` e da Table mede 56px na densidade `default`
    (`h-14`, padding 4/8 `px-2 py-1`) e 64px quando a célula tem `paragraph` (`h-16`). Na `compact`,
    48px sem padding vertical (`h-12 px-2 py-0`). Hoje: 48 e 40. A `dense` (32px) fica como está,
    só no código.
52. **O052** Sempre, a primeira coluna tem 16px na lateral esquerda (`pl-4`) e a última, 16px na
    direita (`pr-4`) (Figma "16 na lateral externa").
53. **O053** Sempre, a linha usa `bg-surface` e um divisor inferior de 1px `border-default`, que não
    aparece na última linha. Saem `bg-neutral-00` e a sombra de valor arbitrário com
    `--color-neutral-17`.
54. **O054** Sempre, a coluna de seleção mede 56px (`w-14`, Figma "Check tem 56 de largura"), e não
    `w-10`.
55. **O055** Sempre, o `ColumnPreview` usa `bg-surface` e `shadow-elevation-low-bottom-24`
    (Decided: sombras sem elevação no Figma), e não `bg-neutral-00` com `shadow-lg`.

### Lacunas (adicionar) — Table

56. **O056** Quando `state="loading"` e não há `loadingContent`, a Table mostra o cabeçalho real e
    `skeletonCount` linhas (padrão 3, como a List). Células `default`, `tag` e `action` viram uma
    barra; células `avatar` viram um círculo e uma barra; todas com `animate-skeleton-pulse`. A
    tabela tem `aria-busy="true"`. Com `loadingContent`, segue o comportamento de hoje.

### Lacunas (adicionar) — Card (página `14284:34852`, set `14284:35108`)

57. **O057** Sempre, `@church/ui/organisms/Card` renderiza uma `div` com `rounded-2xl` e os filhos em
    coluna, esticados na largura, com 16px entre eles (`flex flex-col items-stretch gap-4`, Figma
    `content/gap/large`). `variant="outlined"` (padrão) usa `bg-surface` e borda de 1px
    `border-default`; `variant="filled"` usa `bg-subtle`, sem borda.
58. **O058** Sempre, `padding="compact"` aplica 12px (`p-3`), `"default"` 16px (`p-4`) e
    `"comfortable"` 24px (`p-6`). Sem `padding`, vale `"default"` (tabela de propriedades; Decided: contradições do Figma).

### Lacunas (adicionar) — Modal (página `14219:205`, set `14219:381`)

59. **O059** Sempre, `@church/ui/organisms/Modal` aberto cobre a tela em `LAYER.dialog`, com padding
    24 (`p-6`), o scrim `bg-scrim` e o painel centralizado: `rounded-2xl`, `bg-surface`,
    `shadow-elevation-deep-high-bottom`. `size="medium"` (padrão) mede no máximo 560px
    (`max-w-140`), `"large"` 720 (`max-w-180`) e `"xLarge"` 960 (`max-w-240`).
60. **O060** Sempre, o header tem padding 24/16/16/24 (`pt-6 pr-4 pb-4 pl-6`) e 12px de gap. O título
    usa `h3` `text-primary`; a `description` opcional usa `p2l` `text-secondary`, a 4px do título. O
    fechar é o IconButton ghost neutral `small` `close`.
61. **O061** Quando recebe `tabs`, elas ficam logo abaixo do header, numa faixa de 40px com padding
    lateral 24 (`h-10 px-6`).
62. **O062** Quando `dividers` é `true`, uma linha de 1px `border-default` separa o header (ou as
    `tabs`) do corpo e o corpo do rodapé. O padrão é `false`.
63. **O063** Sempre, o corpo tem padding 16/24/24/24 (`pt-4 px-6 pb-6`), 16px entre os filhos e
    rola sozinho (`overflow-y-auto` e `scrollbar`); header e rodapé ficam fixos.
64. **O064** Quando há ações, o rodapé tem padding 16/24/24/24 (`pt-4 px-6 pb-6`) e 8px de gap: a
    `tertiaryAction` (Button transparent neutral `small`) à esquerda, um espaço flexível, a
    `secondaryAction` (ghost neutral `small`) e a `primaryAction` (filled neutral `small`). O
    `footer` substitui o rodapé montado. Sem ações nem `footer`, não há rodapé.
65. **O065** Quando `size="fullScreen"`, o painel ocupa a tela inteira, sem raio nem sombra. O header
    tem padding 8/16 (`px-4 py-2`) e gap 8, com o título em `f1`; as `tabs` têm padding lateral 16;
    o corpo tem padding 16 (`p-4`); o rodapé é uma coluna com padding 12/16/24/16 (`pt-3 px-4 pb-6`)
    e gap 8, com a primária `medium` na largura toda acima da secundária ghost `medium`.
66. **O066** Sempre, o painel tem `role="dialog"`, `aria-modal="true"`, `aria-labelledby` no título e
    `aria-describedby` na descrição, quando ela existe, e usa `useModalLayer`. Esc, o fechar e o
    clique no scrim chamam `onClose`. O foco volta ao gatilho quando fecha.

### Lacunas (adicionar) — TableCard (página `14428:205`, set `14436:715`)

67. **O067** Sempre, `@church/ui/molecules/TableCard` tem padding 12/48/12/16 (`pt-3 pr-12 pb-3 pl-4`),
    12px de gap e `bg-surface`. À esquerda vai o Avatar `medium` (48px); à direita, uma coluna com
    16px de gap. A cabeça tem 2px de gap. A linha do título tem 8px de gap, com o `title` em `f2`
    `text-primary` e o `badge` à direita (Badge neutral `small` low). Embaixo vem o `subtitle` em
    `p2l` `text-secondary`.
68. **O068** Quando `avatar`, `subtitle` ou `badge` faltam, a parte não é renderizada e as outras
    mantêm as medidas.
69. **O069** Sempre, os `pairs` são até 3 `KeyValue` `density="compact"` `layout="horizontal"`, em
    coluna com 4px de gap. Com mais de 3, só os 3 primeiros aparecem.
70. **O070** Quando recebe `action`, aparece abaixo dos pares um Button ghost neutral `small` com o
    rótulo e o `onClick` dela (Figma ◇ Action, "Cobrar líder"). No máximo uma ação.
71. **O071** Quando recebe `menuItems`, o kebab é o IconButton transparent neutral `small`
    `more_vert` (glifo `small`), no canto superior direito (`absolute top-3 right-1`, dentro dos 48px
    reservados), e abre o `MenuDropdown` com esses itens. Clicar no kebab não chama o `onClick` do
    cartão.
72. **O072** Quando recebe `onClick`, o cartão inteiro responde a clique, Enter e Espaço, e o
    pressionado usa `bg-hover` (Figma Pressed). O foco visível segue o anel de foco do repositório.
73. **O073** Quando `selectable` é `true`, o Checkbox `small` (num quadro de 32×32px) toma o lugar
    do avatar, o padding direito passa a 16px (`pr-4`), o kebab some, e tocar no cartão alterna
    `selected` e chama `onSelectedChange`. O Checkbox é nomeado pelo `title`.
74. **O074** Quando `loading` é `true`, avatar, título, badge, subtítulo e pares viram blocos com
    `animate-skeleton-pulse`, o kebab some, o cartão tem `aria-busy="true"` e mantém a altura do
    estado padrão.

### Lacunas (adicionar) — TableCardList (mesma página, set `14436:809`)

75. **O075** Sempre, `@church/ui/organisms/TableCardList` é uma `<ul>` com `rounded-2xl`, borda de 1px
    `border-default` e cantos recortados. Cada item de `items` vira um `<li>` com um `TableCard`, e
    um divisor de 1px `border-default` separa itens vizinhos, sem divisor antes do primeiro nem depois
    do último. A lista recebe `aria-label`.

### Lacunas (adicionar) — NavigationBar (página `13505:5875`, set `13158:4048`)

76. **O076** Sempre, `@church/ui/organisms/NavigationBar` é um `<nav>` com `aria-label` (padrão
    "Navegação principal"), fundo `bg-page` e `shadow-elevation-low-above` (Decided:
    sombras sem elevação no Figma). A barra mede 76px (`h-19`), e os itens dividem a largura por igual
    (`flex-1`).
77. **O077** Sempre, cada item é uma coluna centralizada com padding 6/0 (`py-1.5`) e 4px de gap. O
    contêiner do ícone mede 64×32px, com `rounded-lg` e padding 0/16 (`w-16 h-8 px-4`), e leva o Icon
    `large` (24px). Sem `selected`, o ícone é de contorno (`fill={0}`) e ícone e rótulo usam
    `text-secondary`; o rótulo usa `f1` (Figma Functional/Large).
78. **O078** Quando um item tem `selected`, ele recebe `aria-current="page"`, o contêiner do ícone usa
    `bg-accent-subtle`, o ícone fica preenchido (`fill={1}`) e ícone e rótulo usam `text-accent`
    (`_mol_app_navigation_bar_item` `13158:2292`, Selected=True Style=Acent State=Active). No máximo um item
    fica selecionado; com mais de um, vale o primeiro.
79. **O079** Sempre, `safeArea` aceita `'env' | 'mock' | 'none'`, padrão `'env'`, como no
    BottomSheet. `env` reserva `env(safe-area-inset-bottom)` em `bg-page`. `mock` desenha a faixa de
    34px com o indicador de 134×5px em `bg-text-primary`. `none` não reserva nada.
80. **O080** Sempre, cada item renderiza um `<a href>` quando tem `href` e um `<button>` quando só
    tem `onClick`. O tipo de `items` só aceita de 3 a 5 itens (Figma "De 3 a 5 destinos"), e fora
    disso o `tsc` falha.

### Lacunas (adicionar) — tokens e utilitários que os critérios pedem

81. **O081** Sempre, nos quatro modos, geram CSS e resolvem para os valores do Figma:
    - `bg-text-primary` (alias `--background-color-text-primary`, critérios 3 e 79);
    - `max-w-drawer-modal` = `calc(100vw - var(--spacing) * 80)` (critério 17);
    - `w-menu-drawer` = `calc(100vw - var(--spacing) * 8)` (critério 37);
    - `animate-drawer-out` (`motion-duration-base`, `motion-easing-panel`, critérios 25 e 39);
    - a entrada e a saída do MenuDrawer pela esquerda (critério 39);
    - `animate-content-fade` (`motion-duration-fast`, critério 24).

### Lacunas (adicionar) — exportação e Storybook dos novos

82. **O082** Sempre, cada componente novo resolve pelos `exports` do pacote no caminho do seu tier:
    `organisms/{Card,Modal,TableCardList,NavigationBar}` e `molecules/TableCard`.
83. **O083** Sempre, cada organism novo ou alterado tem uma story por variante e estado do set do
    Figma lido, além dos casos de uso da página: Dialog com os cinco status, List `inset`, Section com
    os quatro `state`, Table carregando, Drawer com `navigation` e com `footer`, Menu com ação
    destrutiva, DatePicker `range` com atalhos, Card nas 2×3 combinações, Modal nos quatro tamanhos
    com `tabs` e `dividers`, TableCard nos estados e no modo seleção, NavigationBar com 3, 4 e 5
    itens.
84. **O084** Sempre, as stories e os specs usam dados sintéticos com valores evidentemente falsos
    ("Pessoa Exemplo", "(00) 00000-0000", "Grupo Exemplo"), nunca dados reais de membros.

### Lacunas (adicionar) — documentação, links e notas do designer

85. **O085** Sempre, o `parameters.design` das stories de BottomSheet, Card, DatePicker, Dialog,
    List, Modal, Drawer, MenuDropdown, SideMenu, MenuDrawer, NavItem, Section, Table, Cell, TableCard,
    TableCardList e NavigationBar aponta o set ou o componente do Figma desta etapa (ver Sources).
86. **O086** Sempre, `packages/ui/src/figma-links.spec.ts` cobre os nós das páginas `#59` a `#71`
    citados no critério 85 e falha se uma story perder o link.
87. **O087** Sempre, `packages/docs/figma-components.md` tem uma linha por organism desta etapa com o
    nó do Figma e as diferenças que ficam:
    - BottomSheet e Dialog deixam de dizer "no Figma node";
    - o Drawer perde o "650px" e passa a 1000px;
    - a Section perde o "where Figma and the CSS differ, the CSS wins";
    - a List ganha o `variant`;
    - o MenuDropdown aponta o Menu (`13033:3147`);
    - a `density="dense"` da Table e o `description` do Drawer ficam registrados como só do código;
    - o TableCard fica registrado como molecule, como no Figma;
    - entram linhas novas para Card, Modal, TableCard, TableCardList e NavigationBar.
88. **O088** Sempre, `docs/figma/links.md` tem a seção "Organisms" com as páginas `#59` a `#71`,
    cada uma com o nó da página, o set e o caminho no código. A linha "Navigation (app)" sai das
    Molecules e passa a apontar a NavigationBar.
89. **O089** Sempre, `.tasks/lamb-notas-para-o-designer.md` ganha a seção da etapa 4, a partir do
    item 57, com as contradições do arquivo consigo mesmo:
    - Card: o Padding default é Default na tabela e Compact no componente; a descrição, a tabela
      de cores e o caso de uso "Aviso fixo" ainda citam Elevated e as cores de status;
    - Dialog: a descrição diz 400/480/560, e os nós medem 400/560/720;
    - Drawer: o corpo é 8/24/48 na documentação e 32/24/32 no nó; o Tablet tem 514 no texto e 620
      no nó; o Mobile separa as seções por 32 no texto e 48 no nó;
    - Table: o header tem 44 na documentação e 40 no nó;
    - TableCard: o gap do corpo é 16 no Enabled e 8 no Pressed e no Focus;
    - DatePicker: a regra cita "Esta semana, Este mês", e os nós só têm Hoje e Ontem;
    - Section: o título é 18/24 na documentação e Functional/Large 18/28 no nó;
    - NavigationBar: o caso de uso não desenha o item selecionado, a sombra é crua (não é uma
      elevação) e o set não tem descrição.

    Entram também as escolhas do usuário em 04/12/2026 onde o Figma silencia ou se contradiz
    (Decided): sombras sem elevação, entrada de 250ms do BottomSheet, `◇ Close` e `◇ Scrim` não
    expostos, atalhos no Range e o padding padrão do Card.

### Invariantes de entrega

- Cada componente criado ou alterado tem spec colocalizada e story com o link do critério 85,
  variantes via `tv`, cores de tokens (nenhuma rampa crua onde o Figma usa um semântico) e nenhum
  valor arbitrário de Tailwind.
- O nome de cada teste começa pela tag do critério (`O001`…`O089`). Toda prova de classe confere
  que a classe gera CSS pelo padrão `declOf`. Uma asserção negativa testa uma classe por
  `not.toHaveClass`.
- Comentários novos só com `why:`, `hazard:` ou `invariant:`, em no máximo 5 linhas, sem narrar o
  código.
- Os consumidores em `packages/ui` e `apps/backoffice` compilam e passam nos testes com as mudanças
  de padrão e de API, e `npm run verify` termina verde.

## Out of scope

- Trocas por breakpoint ficam para a etapa 5, com os breakpoints 768/834 e o template Page:
  - Drawer em página cheia no Mobile e a 514/620 no Tablet;
  - Section sem moldura no Mobile, com filtro só ícone e paginação Compact;
  - Table sem as colunas de prioridade 2 no tablet e virando `TableCardList` no mobile;
  - Modal virando `fullScreen` sozinho no celular;
  - MenuDrawer no lugar do SideMenu abaixo de 768.
- Largura por coluna e fim da rolagem horizontal da Table (Figma "nunca rola na horizontal") vão
  para a etapa 5, junto com as colunas de prioridade. Até lá, o `overflow-x-auto` fica.
- Partes que vivem só em "Private parts", fora do recorte lido (re-adiadas):
  - marca de seleção do `MenuItem` Checkbox/Radio (handoff da etapa 1);
  - esqueleto do Drawer (`State=Skeleton`);
  - estados do NavItem além de Active e Enable;
  - tipos Avatar group, Tag e Action da célula além do que o `Cell` já faz;
  - estado Pressed do item da NavigationBar (variantes Pressed não expandidas na leitura).
- Wrappers de entidade (`org_painel_drawer_member`, `org_painel_drawer_request`, identidade e
  seções recolhíveis) são composições de produto: ficam no backoffice, não no `@church/ui`.
- Telas do backoffice adotarem os organisms novos (ex.: `MemberFormDialog` passar para o `Modal`,
  que o Figma indica para formulários; lista de pessoas usar o `state` da Section). Só os
  consumidores de API alterada são ajustados.
- FAB a 16px acima da NavigationBar (handoff da etapa 2): a página `#71` só diz "use o FAB". A
  posição é do template do App, na etapa 5.
- `PageHeader`: não tem página de organism. Fica para a etapa 5, com o Page template.
- `AvatarContent`: nenhuma página das etapas 1 a 4 o desenha. O perfil do menu é o botão do
  critério 35. Fica como está.
- Barra de ações em massa sobre a Table e confirmação da ação destrutiva (handoff da etapa 3): a
  página `#69` não as desenha, e o `#70` só diz que, no modo seleção, as ações vão para a barra.
  Ficam para a tela.
- Atalhos "Esta semana" e "Este mês" do DatePicker: o texto da regra os cita, os nós não. Vão para
  as notas do designer (critério 89).
- `◇ Close` e `◇ Scrim` desligáveis em BottomSheet, Dialog e Modal: decidido pelo usuário em
  04/12/2026 que não viram props (Decided).
- Style Neutral do item da NavigationBar (`13158:2292`): as instâncias da barra só usam Acent.
- Regra J1 de espaçamento: os valores seguem os nós (ex.: o gap 20 da navegação do MenuDrawer).

## Observable

| Surface                   | Decision                                     | Landing                                                                |
| ------------------------- | -------------------------------------------- | ---------------------------------------------------------------------- |
| `BottomSheet`             | detents, fechar, área segura                 | 2, 3; existing - detents Auto/Half/Full, arrastar, Esc e scrim         |
| `BottomSheet`             | entrada                                      | existing - 250ms (Decided)                                             |
| `Dialog`                  | cinco status, tamanhos, ação destrutiva      | 4 a 10; existing - `primaryAction` com `color` da cor do status        |
| `Dialog`                  | Positive e Info com uma ação                 | existing - a secundária só aparece quando o consumidor a passa         |
| `DatePicker`              | hoje, selecionado, intervalo, bloqueado      | 11, 12; existing - anel e ponto, `disabledDates` com Tooltip           |
| `DatePicker`              | atalhos, Range com Cancelar/Aplicar          | 15, 16                                                                 |
| `Drawer`                  | aberto, fechando, troca de registro          | 17 a 25                                                                |
| `Drawer`                  | carregando                                   | n/a - o esqueleto é das partes do wrapper (Out of scope)               |
| `Drawer`                  | ação destrutiva                              | n/a - o Figma proíbe no rodapé e no corpo; quem confirma é a tela      |
| `List`                    | Plain, Inset, vazio, carregando              | 26; existing - `empty` e `loading` só no código                        |
| menu ⋮                    | destrutiva, mouse × teclado, perto da borda  | 27 a 32; existing - Esc e Tab devolvem o foco                          |
| `SideMenu` / `MenuDrawer` | expandido, recolhido, aberto, fechando       | 33 a 40                                                                |
| `Section`                 | vazio, carregando, erro                      | 46, 47                                                                 |
| `Section`                 | densidade e ordem das faixas                 | 41 a 45                                                                |
| `Table`                   | cabeçalho, densidades, seleção, carregando   | 49 a 56; existing - ordenação, reordenação e erro                      |
| `Table`                   | vazio                                        | existing - `emptyContent`                                              |
| `Card`                    | estilos e paddings                           | 57, 58                                                                 |
| `Modal`                   | tamanhos, abas, divisores, ações, tela cheia | 59 a 66                                                                |
| `Modal`                   | rolagem                                      | 63                                                                     |
| `TableCard`               | pressionado, foco, seleção, carregando       | 72, 73, 74                                                             |
| `TableCard`               | sem avatar, sem subtítulo, mais de 3 pares   | 68, 69                                                                 |
| `TableCardList`           | vazio                                        | n/a - o Figma manda usar o estado Empty da Section (critérios 46 e 47) |
| `NavigationBar`           | selecionado, 3 a 5 itens, área segura        | 78, 79, 80                                                             |
| documentação              | links e mapeamento                           | 85 a 89                                                                |

## Swept

- validation: 69 (mais de 3 pares), 78 (mais de um selecionado), 80 (3 a 5 itens pelo tipo),
  16 ("Aplicar" desabilitado sem início e fim)
- failure modes: 47 (estado de erro da Section); existing - `errorContent` da Table
- idempotency and retry: n/a - componentes de apresentação; nenhum envio é repetido pelo componente
- authorization: n/a - sem dado nem ação protegida
- concurrency and ordering: 25 (reabrir durante os 200ms de saída cancela a desmontagem), 24
  (trocas seguidas de registro reiniciam o fade, sem reabrir); 29 (o separador vem antes do
  primeiro destrutivo, na ordem recebida)
- data lifecycle: n/a - nada é persistido
- external-dependency failure: n/a - nenhum componente chama rede
- state transitions: 16, 25, 30, 39, 46, 56, 73, 74
- observability: n/a - o repositório não tem telemetria de UI

Sobre o 25: reabrir durante a saída mantém o painel montado e repete a entrada. A prova abre,
fecha e reabre antes de 200ms e confere que o painel continua no DOM.

## Impact

| Front       | What changed                                                                                                                                                               |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| domain      | termo existente: `Dialog` sem `size` passa de `medium` a `small` (critério 4). Quem omite hoje: nenhum consumidor de produção (`MemberFormDialog` usa `size="large"`)      |
| domain      | termo existente: `Dialog` `positive` passa a primária neutral (critério 9). Quem usa hoje: nenhum consumidor de produção                                                   |
| domain      | novo termo: `color="info"` no Dialog (critério 10)                                                                                                                         |
| domain      | termo existente: `DatePicker` `mode="range"` passa a aplicar só no "Aplicar" (critério 16). Quem usa hoje: só stories e specs; o `DateField` usa `single`                  |
| domain      | termo existente: densidades da Table e do `Cell` mudam de altura (48→56, 40→48) sem mudar de nome. Quem usa: `PeoplePage` (Table) e `MemberDrawer`                         |
| domain      | termo existente: medidas e sombra do Drawer, do MenuDrawer e da Section. Quem usa: `MemberDrawer`, `AppShell`, `PeoplePage`                                                |
| domain      | novos termos: `Drawer.navigation`, `List.variant`, `Section.state` com `empty` e `error`, `DatePicker.shortcutsLabel`, `Table.skeletonCount`                               |
| domain      | novos termos: `Card`, `Modal`, `TableCardList`, `NavigationBar` em `organisms` e `TableCard` em `molecules` (critério 82)                                                  |
| domain      | tokens trocados sem trocar nome: `--max-width-drawer-modal` (100% − 48px → 100vw − 320px) e `--width-menu-drawer` (390px → 100vw − 32px). Quem usa: só Drawer e MenuDrawer |
| stored data | nada a migrar                                                                                                                                                              |

## Decided

| Decision                                                              | Shape                                                                                                                                                                                                                                                                                                                                                                                  | Alternative rejected                                                                                          |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Tiers dos novos                                                       | `organisms/{Card,Modal,TableCardList,NavigationBar}` e `molecules/TableCard`, como no Figma (`org_core_card`, `org_core_modal`, `org_painel_table_card_list`, `org_app_navigation_bar`, `mol_painel_table_card`). O TableCard importa só atoms e molecules (Avatar, Badge, Checkbox, IconButton, Button, KeyValue, MenuDropdown)                                                       | TableCard em `organisms` por abrir o menu ⋮: o `MenuDropdown` é molecule, então a composição não força o tier |
| API do Card                                                           | `CardProps = { variant?: 'outlined' \| 'filled'; padding?: 'compact' \| 'default' \| 'comfortable'; children: ReactNode; className?: string }`                                                                                                                                                                                                                                         | `elevated` e cores de status: saíram do Figma em 14/11                                                        |
| API do Modal                                                          | `ModalProps = { open: boolean; onClose?: () => void; title: ReactNode; description?: ReactNode; tabs?: ReactNode; children?: ReactNode; size?: 'medium' \| 'large' \| 'xLarge' \| 'fullScreen'; dividers?: boolean; primaryAction?: DialogPrimaryAction; secondaryAction?: DialogAction; tertiaryAction?: DialogAction; footer?: ReactNode; closeLabel?: string; className?: string }` | Estender o Dialog com `tabs` e tamanhos: o Figma separa mensagem (Dialog) de conteúdo livre (Modal)           |
| Cor `info` do Dialog                                                  | `DialogColor = 'neutral' \| 'destructive' \| 'positive' \| 'attention' \| 'info'`; os nomes do repositório ficam (`destructive` = Danger, `attention` = Warning)                                                                                                                                                                                                                       | Renomear para `danger`/`warning`, como o Figma: quebra consumidores sem ganho                                 |
| Navegação do Drawer                                                   | `navigation?: { position: string; onPrevious?: () => void; onNext?: () => void; previousLabel?: string; nextLabel?: string }`; rótulos padrão "Registro anterior" e "Próximo registro"                                                                                                                                                                                                 | Props soltas `onPrevious`/`onNext`/`position`: separadas, permitem setas sem posição                          |
| Saída animada dos painéis                                             | Drawer e MenuDrawer ficam montados por 200ms depois de `open=false`; sem animação com movimento reduzido                                                                                                                                                                                                                                                                               | Desmontar na hora, como hoje: contraria a Motion "Saída · 200 ms"                                             |
| Variante da List                                                      | `variant?: 'plain' \| 'inset'`, padrão `'plain'`; `loading`, `skeletonCount` e `empty` ficam, só no código                                                                                                                                                                                                                                                                             | Remover `loading` e `empty` porque o Figma os tirou: a regra da auditoria não apaga o que o código já tem     |
| Estados da Section                                                    | `state?: 'default' \| 'empty' \| 'loading' \| 'error'`; `empty?: EmptyStateProps`; `error?: EmptyStateProps`                                                                                                                                                                                                                                                                           | `emptyContent`/`errorContent` como `ReactNode`, como na Table: não garante o EmptyState Page Medium do Figma  |
| Range do DatePicker                                                   | `mode="range"` guarda um rascunho e só chama `onChange` no "Aplicar"; `shortcutsLabel?: string`, padrão "Filtros rápidos"                                                                                                                                                                                                                                                              | Aplicar no segundo clique, como hoje: o Figma pede Cancelar e Aplicar                                         |
| Esqueleto da Table                                                    | `skeletonCount?: number`, padrão 3, só quando `state="loading"` e sem `loadingContent`                                                                                                                                                                                                                                                                                                 | Trocar `loadingContent` pelo esqueleto: quebra quem passa uma mensagem                                        |
| API do TableCard                                                      | `TableCardProps = { title: string; subtitle?: string; avatar?: AvatarProps; badge?: BadgeProps; pairs?: KeyValueProps[]; action?: { label: string; onClick: () => void }; menuItems?: MenuItemProps[]; menuLabel?: string; onClick?: () => void; selectable?: boolean; selected?: boolean; onSelectedChange?: (selected: boolean) => void; loading?: boolean }`                        | `pairs` como `ReactNode`: o Figma trava o slot no key value Compact                                           |
| API do TableCardList                                                  | `TableCardListProps = { items: (TableCardProps & { id: string })[]; 'aria-label': string; className?: string }`                                                                                                                                                                                                                                                                        | `children` livres: o Figma trava o slot no table card ("Não ponha outro componente no slot")                  |
| API da NavigationBar                                                  | `NavigationBarItem = { label: string; iconName: IconName; href?: string; onClick?: () => void; selected?: boolean }`; `items: [NavigationBarItem, NavigationBarItem, NavigationBarItem, NavigationBarItem?, NavigationBarItem?]`; `safeArea?: 'env' \| 'mock' \| 'none'`; `'aria-label'?: string`                                                                                      | `items: NavigationBarItem[]` com aviso em runtime: a regra "3 a 5" pode ser garantida pelo tipo               |
| Contradições do Figma (decidido pelo usuário, 04/12/2026)             | Vale o nó desenhado em todas as medidas: header da Table 40, corpo do Drawer 32/24, título da Section 18/28 (`f1`), gap 16 do TableCard Enabled. Só o padding padrão do Card segue a tabela de propriedades (`default`). Critérios 19, 43, 50, 58, 67                                                                                                                                  | Seguir sempre a documentação; decidir uma a uma                                                               |
| Item selecionado da NavigationBar (decidido pelo usuário, 04/12/2026) | Uma leitura somente leitura do `_mol_app_navigation_bar_item` (`13158:2292`, Private parts `14331:39140`): Selected=True Style=Acent usa `accent/subtle` no contêiner, glifo preenchido e rótulo em `text/accent`. Legível, então o recurso ao visual do NavItem não foi usado. Critério 78                                                                                            | Visual do NavItem (`bg-selected`, `text-primary`); pedir o desenho ao designer                                |
| Sombras sem elevação no Figma (decidido pelo usuário, 04/12/2026)     | Pop-up do NavItem e `ColumnPreview`: `shadow-elevation-low-bottom-24`; NavigationBar: `shadow-elevation-low-above`. Critérios 40, 55, 76                                                                                                                                                                                                                                               | Token novo para a sombra crua da barra; manter `shadow-xl` e `shadow-lg`                                      |
| Entrada do BottomSheet (decidido pelo usuário, 04/12/2026)            | Fica `--animate-sheet-in: sheet-in 250ms ease-out`                                                                                                                                                                                                                                                                                                                                     | Entrada dos painéis (`motion-duration-slow` com `motion-easing-panel`)                                        |
| `◇ Close` e `◇ Scrim` (decidido pelo usuário, 04/12/2026)             | Não viram props em BottomSheet, Dialog e Modal: o fechar e o scrim estão sempre presentes                                                                                                                                                                                                                                                                                              | `showClose` e `showScrim`                                                                                     |
| Atalhos no Range (decidido pelo usuário, 04/12/2026)                  | No `mode="range"`, "Hoje" e "Ontem" marcam início e fim no mesmo dia como rascunho e esperam o "Aplicar". Critério 16                                                                                                                                                                                                                                                                  | Atalhos só no `single`, como hoje                                                                             |

## Sources

- Figma Lamb, **binding for the interface**: arquivo `7I9GnO3cTPpaJPOUfFsI9t`, lido em 04/12/2026
  pela Plugin API, somente leitura, nas seções Documentation, Components e Use cases:
  - `#59` BottomSheet: página `14171:209`, set `14178:758`, caso `14301:926`;
  - `#60` Card: página `14284:34852`, set `14284:35108`, casos `14284:35661`, `14284:35666` e
    `14284:35671`;
  - `#61` DatePicker: página `14171:210`, set `14179:966`, caso `14301:3674`;
  - `#62` Dialog: página `14171:211`, set `14178:662`, caso `14301:1757`;
  - `#63` List: página `121:21723`, set `14178:334`, caso `14301:2577`;
  - `#64` Modal: página `14219:205`, set `14219:381`, caso `14301:3414`;
  - `#65` Drawer: página `13798:1571`, set `14118:1237`, wrappers `14143:1949` e `14144:1260`,
    casos `14301:5122` e `14447:12889`;
  - `#66` Menu: página `47:338`, componente `13033:3147`, caso `14301:5540`;
  - `#67` Navigation: página `47:336`, SideMenu `12967:3606`, MenuDrawer `13506:21084`, caso
    `14301:6506`;
  - `#68` Section: página `13596:6581`, set `14442:2683`, caso `14301:7151`;
  - `#69` Table: página `13615:5328`, set `13616:5097`, casos `14301:7839` e `14312:6947`;
  - `#70` Table card: página `14428:205`, sets `14436:715` e `14436:809`, casos `14438:13856`,
    `14438:13861`, `14438:13866` e `14438:13871`;
  - `#71` Navigation bar: página `13505:5875`, set `13158:4048`, caso `14301:8633`.
- Respostas do usuário às seis perguntas do plano, em 04/12/2026, repassadas pelo coordenador
  (Decided). A pergunta 2 levou a uma leitura extra, somente leitura, do
  `_mol_app_navigation_bar_item` (`13158:2292`, seção Private parts `14331:39140`).
- Handoffs das etapas anteriores:
  - `.tasks/figma-audit-foundations.md` (Out of scope);
  - `.tasks/figma-audit-atoms.md` (Out of scope);
  - `.tasks/figma-audit-molecules.md` (Out of scope).

  Cobertos:
  - alça e indicador do BottomSheet: 3;
  - sombra do MenuDrawer: 36;
  - largura e raio do Drawer: 17;
  - saída de 200ms e entrada do MenuDrawer: 25 e 39;
  - `scrollbar` no Drawer e no Modal: 19 e 63;
  - `shadow-xl` e `shadow-lg`: 40 e 55;
  - NavItem: 33 a 35 e 40;
  - Cell: 50 e 51;
  - conteúdo do DatePicker: 11 a 16;
  - `FilterBar` com `Filter`: 48;
  - `MenuDropdown` e `Navigation`: 27 a 35;
  - NavigationBar no `@church/ui`: 76 a 80;
  - entrada do BottomSheet: fica 250ms (Decided).

  Re-adiados:
  - marca de seleção do `MenuItem` (Private parts);
  - FAB acima da barra (etapa 5);
  - `PageHeader` (etapa 5);
  - `AvatarContent` (sem página);
  - barra de ações em massa sobre a Table (tela);
  - `scrollbar` no corpo do Dialog e na Table: o Dialog e a Table não desenham barra de rolagem
    nas seções lidas.

- Código lido em 04/12/2026: `packages/ui/src/components/{organisms,molecules/MenuDropdown,
atoms/{Cell,NavItem,Filter,Icon,Typography}}`, `packages/ui/src/styles.css`,
  `packages/docs/figma-components.md`, `docs/figma/links.md`.
- Dump compacto do Figma desta leitura:
  `/tmp/claude-1000/s/585908946601/scratchpad/figma_dump_stage4.txt` (efêmero).

## Unresolved

None. As seis perguntas foram respondidas pelo usuário em 04/12/2026 (Decided).
