# Etapa 2 — Atoms: alinhar os atoms do `@church/ui` ao Figma Lamb

> Build this with **tlc-implement**.
> Every criterion below becomes a check with a proof, referenced by its number. Nothing under
> `Unresolved` gets settled while building.

## Intent

As páginas de atoms do Figma Lamb (`7I9GnO3cTPpaJPOUfFsI9t`, itens 11 a 31) foram refeitas entre
13 e 15/11/2026: os componentes ligaram as cores aos semânticos e aos tokens de plataforma
(`action/*`, `on/primary`), o Button Small passou de 32 para 40, o CountBadge ficou redondo, o
FilterChip foi para 40 de altura e oito atoms novos entraram. O código do `@church/ui` ainda segue
o artefato Lamb anterior. Hoje:

- Button, Chip, Toggle, Badge, Tag, Checkbox e Radio usam rampas cruas (`blue-83`, `green-100`,
  `neutral-999`, `<hue>-100`) onde o Figma usa semânticos. No tema escuro e no tema App, o
  hover, o pressionado e o selecionado ficam com a cor errada; o cartão do Radio e o Chip
  selecionado ficam pretos no App;
- medidas divergem: Button e IconButton small com 32 (Figma 40), ícones do Button um passo
  menores, caixa do Checkbox medium com 24 (Figma 20) e large com 32 (Figma 36), Radio large com
  28 (Figma 36), Toggle com borda e polegar menor, FilterChip com 32 (Figma 40);
- o Spinner gira em 0,8s, desacelera para 2,4s com movimento reduzido e fica sem nome acessível
  quando não recebe `label`; o CountBadge mostra "0";
- faltam no código PulseDot, CircularButton, FloatingButton (FAB), Filter, IconItem,
  PageIndicator, Progress e a barra de rolagem; faltam também as variantes Rounded e Card e a
  descrição do Checkbox, o selo e o Skeleton do Avatar, os tamanhos e cores do Spinner.

As etapas 3 a 5 montam molecules, organisms e templates sobre esses atoms; com eles errados, cada
etapa herdaria a divergência. A fonte não traz números de impacto.

Com a entrega, cada atom reproduz a página do Figma nos quatro temas da etapa 1 (cores, medidas,
estados e regras de uso), os oito atoms novos ficam disponíveis em `@church/ui/atoms/*` (a barra de
rolagem como utilitário `scrollbar`), o FilterChip passa a ser um atom, e as stories e o
mapeamento apontam as páginas do Figma. Mudanças visíveis no backoffice, todas pedidas pelo
Figma: botões small com 40px, ghost com fundo cinza em todas as cores, Badge `neutral` com fundo
`bg-subtle`, linhas de Checkbox e Radio com 44px também no Painel, contagem zerada some.

90 critérios em 25 slices (11 de inconsistência, 13 de lacuna, 1 de invariantes) · 6 one-way
doors (+7 decididas pelo usuário) · 0 open, 0 block

## Criteria

Valores lidos em 19/11/2026 pela Plugin API (somente leitura) das seções Documentation,
Components e Use cases de cada página (ver Sources). "Os quatro modos" são os da etapa 1: Painel
Light, Painel Dark (`data-theme="dark"`), App Light (`data-platform="app"`) e App Dark. O Figma
`State=Active` do Button e do Chip é o `:active` (mesma leitura da etapa 1, linha "Active do
Button neutral cheio" em `.tasks/figma-audit-foundations.md`). Os estilos de texto do Figma
correspondem às variantes da `Typography`: Functional/Large `f1`, /Medium `f2`, /Small `f3`,
/Small Long `f3l`, /X Small `f4`; Body/Medium `p1`, /Small `p2`, /Small Long `p2l`; Headline/X
Large `h1`, /Medium `h3`, /X Small `h5`.

### Inconsistências (corrigir) — Button e IconButton (`6:151`)

1. Sempre, `Button size="small"` tem 40px de altura, padding 8/12 e raio 8, e `IconButton
size="small"` mede 40×40. O alvo de toque do small continua com pelo menos 44px. Hoje os dois
   têm 32px; o Figma mudou o Small de 32 para 40 em 14/11/2026.
2. Sempre, o espaço entre ícone e rótulo do Button é 8px no `large`, 6px no `medium` e 4px no
   `small`. Hoje é 8px nos três.
3. Sempre, os ícones do Button e do IconButton medem 28px no `large`, 24px no `medium` e 16px no
   `small`. Hoje medem 24, 20 e 16.
4. Sempre, `variant="filled"` usa no hover `bg-accent-solid-hover`, `bg-positive-solid-hover` e
   `bg-danger-solid-hover`, e no `:active` `bg-accent-solid-pressed`, `bg-positive-solid-pressed`
   e `bg-danger-solid-pressed` (accent, positive e destructive), nos quatro modos. O Button não
   usa mais `bg-blue-83`, `bg-green-100` nem `bg-red-83`.
5. Sempre, `variant="ghost"` tem fundo `bg-subtle` nas quatro cores, hover `bg-subtle-hover` e,
   desabilitado, mantém `bg-subtle` com conteúdo `text-disabled`. O conteúdo é `text-accent`
   (accent, com hover `text-link`), `text-action` (neutral, com hover e `:active`
   `text-action-hover`), `text-positive` (positive) e `text-danger` (destructive). Hoje accent,
   positive e destructive têm fundo de alfa colorido, texto `-83` e, desabilitados, `bg-disabled`.
6. Quando `variant="ghost"` está em `:active`, o botão mantém `bg-subtle` e ganha contorno interno
   de 1px `border-strong`.
7. Sempre, `variant="transparent"` não tem fundo em repouso, usa as cores de conteúdo do
   critério 5 (sem o hover `text-link`), e o hover pinta `bg-accent-subtle` (accent),
   `bg-action-subtle` (neutral) e `bg-hover` (positive e destructive).
8. Quando `variant="transparent"` está em `:active`, ganha contorno interno de 1px: `accent-solid`
   (accent), `action-primary` (neutral), e `border-strong` com fundo `bg-subtle` (positive e
   destructive).

### Inconsistências (corrigir) — Checkbox (`167:1943`)

9. Sempre, a caixa visível do Checkbox mede 16px com raio 4 (`small`), 20px com raio 6
   (`medium`) e 36px com raio 6 (`large`), com borda de 2px. Hoje mede 16 (raio 6), 24 (raio 8) e
   32 (raio 10).
10. Sempre, o glifo do Checkbox mede 14px (`small`), 16px (`medium`) e 28px (`large`), os tokens
    de ícone mais próximos dos 13, 16 e 29px do Figma. Hoje mede 14, 20 e 26.
11. Quando a caixa desmarcada e habilitada está em `:active`, o fundo é `bg-selected` com borda
    `border-control`.
12. Quando o Checkbox está marcado ou indeterminado e desabilitado, a caixa tem fundo
    `bg-disabled` sem borda aparente e o glifo é `text-disabled`. Hoje a borda `neutral-33`
    aparece.
13. Quando `state="error"` e o Checkbox está marcado ou indeterminado, o glifo é `text-on-danger`.
    Hoje fica `text-on-primary`, escuro sobre vermelho no Painel Dark.
14. Sempre, a linha do Checkbox tem altura mínima de 44px no `small` e no `medium` e de 52px no
    `large`, com 8px entre a caixa e o texto, nos quatro modos.

### Inconsistências (corrigir) — Radio (`167:1944`)

15. Sempre, o Radio `large` tem círculo de 36px numa caixa de 40px e ponto de 18px. Hoje tem 28,
    32 e 14.
16. Quando `variant="card"` está marcado e habilitado, o cartão tem contorno de 2px
    `action-primary` (preto no Painel, azul no App), também no hover e no `:active`. Hoje é
    `neutral-999` nos quatro modos.
17. Quando `variant="card"` está inválido, o contorno é `danger-solid`: 2px marcado e 1px
    desmarcado. Hoje o contorno preto do marcado vence o vermelho.
18. Sempre, a linha do Radio `variant="default"` tem altura mínima de 44px no `small` e no
    `medium` e de 52px no `large`, também no Painel. Hoje o `RADIO_TOUCH_ROW` zera a altura no
    Painel.

### Inconsistências (corrigir) — Chip (`47:352`)

19. Sempre, o rótulo do Chip em repouso é `text-secondary`; com `selected` ou `active`, é
    `text-primary`.
20. Sempre, os ícones do Chip `medium` medem 20px. Hoje medem 16.
21. Quando o Chip habilitado está em hover ou `:active`, o contorno passa a `action-primary` e o
    fundo não muda. Hoje o fundo vira `bg-hover`.
22. Quando o Chip tem `selected` ou `active`, o fundo é `bg-selected` e o contorno
    `action-primary`. Hoje é `bg-hover` com `border-neutral-999`.
23. Quando o Chip está desabilitado, o chip inteiro fica com opacidade 50% e mantém as cores de
    repouso. Hoje só o texto vira `text-disabled`.

### Inconsistências (corrigir) — CountBadge (`14165:205`)

24. Sempre, o CountBadge é totalmente redondo (`rounded-full`), com 18px de altura, largura
    mínima de 24px, fundo `danger-solid` e número em `f4` `text-on-danger`.
25. Quando `count` é 0 ou negativo, o CountBadge não renderiza nada. Acima de `max` (99), mostra
    `99+` (existing).

### Inconsistências (corrigir) — Tag (`13354:6094`) e Badge (`12971:17488`)

26. Sempre, a `Tag` `color="neutral"` tem fundo `bg-surface`, contorno de 1px `border-default` e
    rótulo e ícones `text-secondary`. Hoje tem fundo `neutral-alpha/10` e texto `neutral-100`.
27. Sempre, as cores da `Tag` são, fundo e rótulo (o ícone acompanha o rótulo): red
    `red-alpha/20` e `red-67`; orange `orange-alpha/20` e `orange-50`; yellow `yellow-alpha/20` e
    `yellow-50`; lime `lime-alpha/20` e `lime-50`; green `green-alpha/20` e `green-67`; cyan
    `cyan-alpha/20` e `cyan-50`; blue `blue-alpha/10` e `blue-67`; indigo `indigo-alpha/10` e
    `indigo-83`; purple `purple-alpha/10` e `purple-67`; pink `pink-alpha/10` e `pink-67`. Hoje
    todas usam alfa 10 e rótulo `-100`.
28. Sempre, o `Badge` `variant="low"` usa as cores da `Tag` do critério 27; o `neutral` tem fundo
    `bg-subtle`, sem contorno, e rótulo `text-secondary`.
29. Sempre, o `Badge` `variant="high"` usa, fundo e rótulo: neutral `bg-surface` com contorno de
    1px `border-default` e `text-secondary`; red `red-67` e `text-on-danger`; orange `orange-50`;
    yellow `yellow-33`; lime `lime-33`; green, cyan, indigo, purple e pink `<hue>-67`; blue
    `blue-67` e `text-on-accent`; nos demais, `text-inverse`. Hoje o neutral é
    `bg-action-primary` e as matizes são `<hue>-83` com `text-on-accent`.

### Inconsistências (corrigir) — Toggle (`47:346`)

30. Sempre, o trilho do Toggle não tem borda, e o polegar fica a 2px da borda: `small` com trilho
    32×18 e polegar 14, `medium` com 40×24 e 20. O `large`, que só existe no código, segue a
    mesma regra (trilho 52×32, polegar 28).
31. Quando desligado e habilitado, o trilho é `neutral-alpha/20`, com hover `bg-subtle-hover` e
    `:active` `bg-selected`; o polegar é `bg-surface` com sombra.
32. Quando ligado e habilitado, o trilho é `action-primary`, com hover `action-primary-hover` e
    `:active` `action-primary-pressed`; o polegar tem a cor `on/primary`, sem sombra. Hoje o
    trilho tem borda `neutral-999`, o hover é `neutral-100` e o polegar é `neutral-00`.
33. Quando desabilitado, ligado ou desligado, o trilho é `bg-disabled`, o polegar `bg-surface` sem
    sombra, e rótulo e descrição ficam `text-disabled`.
34. Quando o Toggle está em `:active`, o polegar mantém a largura. Hoje alonga 4px.
35. Sempre, o polegar não mostra glifo. Enquanto `loading` ou pendente, mostra o Spinner
    (existing, só no código).
36. Sempre, o espaço entre trilho e texto é 8px, e o rótulo usa `p2` (`small`) ou `p1`
    (`medium`), `text-primary`, peso regular. Hoje o espaço é 12px e o rótulo é medium.
37. Sempre, a linha do Toggle tem a altura do trilho nos quatro modos (sai a altura mínima de
    44px do App em `TOGGLE_TOUCH_ROW`), e o trilho mantém sua área de toque de 44px.

### Inconsistências (corrigir) — Tooltip (`12967:2750`)

38. Sempre, o Tooltip sem `size` usa `f1` (Functional/Large), com padding 4/8, raio 8, fundo
    `neutral-999` e texto `text-inverse`. O `size="medium"` continua disponível, só no código.
39. Sempre, o painel do Tooltip fica na camada `LAYER.floating` (`z-52`).

### Inconsistências (corrigir) — Spinner (`14165:207`)

40. Sempre, o Spinner dá uma volta por segundo, linear. Com `prefers-reduced-motion: reduce`,
    continua girando, a 2s por volta. Hoje gira em 0,8s e desacelera para 2,4s.
41. Quando o Spinner é renderizado sem `label` e sem `aria-hidden`, expõe `role="status"` e
    `aria-label="Carregando"`. Com `aria-hidden`, fica fora da árvore de acessibilidade, sem
    `role`.
42. Sempre, os consumidores atuais (`Toggle`, `Dialog` e `MemberFormDialog`) mantêm o que o
    leitor de tela anuncia hoje: onde outro elemento já anuncia a espera, passam `aria-hidden`.

### Inconsistências (corrigir) — Avatar (`47:342`)

43. Sempre, o Avatar sem foto tem fundo `bg-subtle`, contorno interno de 1px `border-default` e
    iniciais em `neutral-50`. Hoje o fundo é `neutral-17` e as iniciais `neutral-100`.
44. Sempre, as iniciais usam `f4` (24 e 32px), `f1` (48px), `h3` (56px) e `h1` (80px). Os três
    menores passam de semibold a medium.

### Inconsistências (corrigir) — FilterChip (`14165:206`)

45. Sempre, o FilterChip tem 40px de altura e raio 8, e o botão de remover tem 40px de largura,
    com ícone `close` de 16px. Hoje tem 32 e 32.
46. Sempre, o campo ("Status:") usa `p2` `text-secondary` e o valor usa `h5` `text-primary`.
47. Sempre, o `variant="removable"` tem fundo `bg-hover` e contorno de 1px `action-primary`. O
    corpo editável em hover pinta `bg-selected`, o remover em `:active` pinta `neutral-alpha/40`.
    Desabilitado, fica sem fundo, com contorno `border-default` e textos `text-disabled`.
48. Sempre, o `variant="toggle"` tem 40px, padding 0/12 e nenhum glifo automático. Selecionado:
    fundo `bg-hover`, contorno `action-primary`, hover `bg-selected`, `:active`
    `neutral-alpha/40`. Não selecionado: fundo `bg-surface`, contorno `border-default`, hover
    `bg-hover`, `:active` `bg-selected`. `aria-pressed` reflete `selected` (existing). Hoje o
    toggle renderiza o `Chip` de 32px com o glifo `check`.
49. Sempre, o FilterChip é importado de `@church/ui/atoms/FilterChip`; o caminho
    `@church/ui/molecules/FilterChip` deixa de existir, e o `FilterBar`, a story e o
    `figma-links.spec.ts` usam o caminho novo.

### Lacunas (adicionar) — Checkbox

50. Quando `variant="rounded"`, a caixa do Checkbox é um círculo (`rounded-full`), com os
    tamanhos, cores e estados dos critérios 9 a 14.
51. Quando `variant="card"`, o Checkbox vira um cartão: padding 16, raio 12, fundo `bg-surface`,
    contorno de 1px `border-default`, caixa e rótulo do `medium`. Hover: `bg-hover` com contorno
    `neutral-33`. Marcado ou indeterminado: contorno de 2px `action-primary`, mantido no hover.
    Desabilitado: `bg-hover` com `border-default`. Inválido: `danger-solid`, 1px desmarcado e 2px
    marcado. Clicar em qualquer ponto do cartão alterna o valor.
52. Quando recebe `description`, o Checkbox mostra o texto 2px abaixo do rótulo, em
    `text-secondary` (`text-disabled` quando desabilitado), e o liga ao input por
    `aria-describedby`.

### Lacunas (adicionar) — Avatar

53. Quando recebe `badge` (um `Icon`), o Avatar mostra um selo circular `bg-attention-subtle` no
    canto inferior direito, 2px para fora do círculo: 16px com ícone de 12 (24 e 32px), 20px com
    ícone de 14 (48 e 56px) e 24px com ícone de 16 (80px). O selo é `aria-hidden`.
54. Quando `loading`, o Avatar mostra só o círculo em `bg-hover` com `animate-skeleton-pulse`, sem
    iniciais, foto nem selo, e expõe `aria-busy="true"`.

### Lacunas (adicionar) — Spinner

55. Quando recebe `size`, o Spinner mede 16px (`small`), 20px (`medium`) ou 24px (`large`). Sem
    `size`, segue o tamanho da fonte (existing).
56. Quando recebe `color`, o arco é `text-primary` (`neutral`), `accent-solid` (`accent`) ou
    `text-inverse` (`inverse`). Sem `color`, usa a cor atual (existing).

### Lacunas (adicionar) — PulseDot (`14287:2328`)

57. `PulseDot` renderiza um ponto de 8px na cor de `color`: `neutral` `text-secondary` (padrão),
    `accent` `accent-solid`, `positive` `positive-solid`, `attention` `attention-solid`,
    `destructive` `danger-solid`, `red` `red-67`, `orange` `orange-50`, `yellow` `yellow-33`,
    `lime` `lime-33`, `green` `green-67`, `cyan` `cyan-67`, `blue` `blue-67`, `indigo`
    `indigo-67`, `purple` `purple-67`, `pink` `pink-67`.
58. Quando `pulse` é verdadeiro (padrão), um anel de 21px na mesma cor, centrado no ponto, anima
    em ciclos de 2s: escala de 0,4 a 1,25 e opacidade de 0,5 a 0 em 1,6s `ease-out`, parado nos
    0,4s restantes. Com `prefers-reduced-motion: reduce`, o anel fica parado, opacidade 24%. Com
    `pulse={false}`, não há anel.
59. Sempre, o PulseDot é `aria-hidden`: o texto ao lado diz o motivo.

### Lacunas (adicionar) — IconItem (`14287:1015`)

60. `IconItem` renderiza um ícone de 16px e um rótulo em `p2`, ambos `text-secondary`, com 8px
    entre eles. O ícone é `aria-hidden`.

### Lacunas (adicionar) — PageIndicator (`14287:1018`)

61. `PageIndicator` com `count` de 2 a 6 renderiza `count` pontos com 8px entre eles. O ponto de
    índice `current` mede 24×8, os demais 8×8, todos `rounded-full`.
62. Sempre, as cores são: `accent` (padrão) com ativo `accent-solid` e inativos `neutral-alpha/20`;
    `neutral` com ativo `text-primary` e inativos `neutral-alpha/20`; `inverse` com ativo
    `text-inverse` e inativos `text-inverse` a 40%.
63. Sempre, os pontos não são interativos, e o conjunto expõe `role="img"` com
    `aria-label="Item {current + 1} de {count}"`.
64. Se `current` estiver fora de `0..count-1`, o ponto ativo é o primeiro (abaixo) ou o último
    (acima). `count` aceita apenas 2 a 6 no tipo.

### Lacunas (adicionar) — Progress (`47:345`)

65. `Progress` `variant="linear"` (padrão) renderiza rótulo e valor (`{value}%`) na mesma linha, em
    `f3` `text-primary` com 12px entre eles, a trilha 8px abaixo e, com `description`, o texto em
    `text-secondary` abaixo. A trilha é `neutral-alpha/20`, `rounded-full`, ocupa a largura do
    contêiner e tem 4px (`small`, padrão), 8px (`medium`) ou 12px (`large`) de altura.
66. Sempre, o preenchimento ocupa `round(value / 10) * 10`% da trilha (passos de 10%, como os 10
    segmentos do Figma), e o texto mostra o valor arredondado ao inteiro. `value` abaixo de 0
    conta como 0 e acima de 100 como 100.
67. Sempre, o preenchimento é `action-primary` (`color="neutral"`, padrão), `positive-solid`
    (`positive`), `attention-solid` (`attention`) ou `danger-solid` (`destructive`).
68. `Progress` `variant="circular"` renderiza um anel de 32px (`small`), 48px (`medium`) ou 64px
    (`large`), com espessura de 1/12 do diâmetro, trilha `neutral-alpha/20` e arco a partir do
    topo, no sentido horário, com o preenchimento do critério 66. O valor fica no centro em `f4`
    (`medium`) ou `f3` (`large`) e não aparece no `small`. O rótulo, opcional, fica ao lado, com
    8px, em `f3` `text-primary`.
69. Sempre, o Progress expõe `role="progressbar"` com `aria-valuenow` (o valor limitado),
    `aria-valuemin="0"` e `aria-valuemax="100"`, nomeado pelo rótulo (ou por `aria-label` quando
    não há rótulo); a descrição entra por `aria-describedby`.

### Lacunas (adicionar) — CircularButton (`14291:723`)

70. `CircularButton` renderiza um `<button>` em coluna, com 8px entre as partes: um círculo de 56px
    `rounded-full` com ícone de 24px e, embaixo, o rótulo em `p2`, que é o nome acessível.
71. Sempre, as cores são: `variant="filled"` (padrão) com fundo `action-primary`, hover
    `action-primary-hover`, `:active` `action-primary-pressed`, ícone `on/primary` e rótulo
    `text-primary`; `variant="ghost"` com `bg-subtle`, hover `bg-subtle-hover`, `:active`
    `bg-selected`, ícone e rótulo `text-primary`; `color="destructive"` com `danger-solid`
    (`-hover`, `-pressed`) e ícone `on/danger` no filled, `danger-subtle` e ícone `text-danger` no
    ghost, rótulo `text-danger` nos dois; desabilitado com `bg-disabled`, ícone e rótulo
    `text-disabled`.
72. Quando `hideLabel` é verdadeiro, o rótulo não aparece e vira o `aria-label` do botão.

### Lacunas (adicionar) — FloatingButton (`14238:2541`)

73. `FloatingButton` renderiza um `<button>` `rounded-full` de 56px de altura, fundo
    `action-primary`, hover `action-primary-hover`, `:active` `action-primary-pressed`, ícone de
    28px e rótulo em `on/primary`, sombra `shadow-elevation-high-bottom`. Desabilitado: fundo
    `bg-disabled`, conteúdo `text-disabled`, sem sombra.
74. Quando `extended` é falso (padrão), mostra só o ícone, 56×56 com padding 14, e o rótulo vira
    o `aria-label`. Quando verdadeiro, mostra ícone e rótulo em `f1`, padding 14/20/14/16, 8px
    entre eles.
75. Sempre, fica fixo a 16px da borda direita e a 24px do fundo, sem `z-index` próprio, e some a
    partir do breakpoint `panel` (960px).

### Lacunas (adicionar) — Filter (`14421:205`)

76. `Filter` `variant="label"` (padrão) renderiza um `<button>` de 40px de altura, padding
    0/8/0/12, 4px entre as partes, raio 8, fundo `bg-subtle`: rótulo (ex.: "Status:") em `p2l`
    `text-secondary`, valor (ex.: "Todos", "Ativo +1") em `f3l` `text-primary` e chevron
    `expand_more` de 20px `text-secondary`.
77. `Filter` `variant="icon"` renderiza o botão de 40px, padding 0/12, 8px entre as partes, raio 8,
    fundo `bg-subtle`, com ícone `tune` de 20px e texto (padrão "Filtros") em `f3l`
    `text-primary`, seguidos do contador.
78. `Filter` `variant="iconOnly"` renderiza um botão de 40×40, raio 8, fundo `bg-subtle`, só com o
    ícone de 20px e o contador no canto superior direito. O texto vira o `aria-label`.
79. Sempre, o contador do Filter é uma pílula de 20px de altura, padding 0/8, `rounded-full`, fundo
    `action-primary` e número em `f4` `on/primary`. Só aparece com `count` maior que 0 e nunca
    mostra 0. Desabilitado, o fundo é `text-disabled`.
80. Quando `open` é verdadeiro, o Filter tem `aria-expanded="true"` e fundo `bg-selected`, e o
    `label` troca o chevron por `expand_less`. O hover também pinta `bg-selected`.
81. Quando desabilitado, o Filter tem fundo `bg-disabled` e textos e ícones `text-disabled`.

### Lacunas (adicionar) — Scrollbar (`154:2022`)

82. Sempre, `@church/tokens` e o CSS têm o token `surface-002`: `#F0F0F2` nos modos claros e
    `#101015` nos escuros (Figma `surface/002`).
83. O utilitário `scrollbar` de `@church/ui/styles.css` dá à área que rola barras de 12px no
    WebKit (vertical e horizontal), trilho `surface-002` e polegar `neutral-33` `rounded-full`. No
    Firefox, `scrollbar-width: thin` com as mesmas cores. O polegar fica transparente até hover
    ou foco dentro da área.

### Lacunas (adicionar) — documentação, links e mapeamento

84. Sempre, `parameters.design` das stories aponta a página do Figma: Avatar `47-342`, Badge
    `12971-17488`, Button e IconButton `6-151`, Checkbox `167-1943`, Chip `47-352`, CircularButton
    `14291-723`, CountBadge `14165-205`, Divider `47-351`, FloatingButton `14238-2541`, Filter
    `14421-205`, FilterChip `14165-206`, IconItem `14287-1015`, PageIndicator `14287-1018`,
    Progress `47-345`, PulseDot `14287-2328`, Radio `167-1944`, Spinner `14165-207`, Tag
    `13354-6094`, Toggle `47-346` e Tooltip `12967-2750`. `figma-links.spec.ts` cobre todas.
85. Sempre, `packages/docs/figma-components.md` e `docs/figma/links.md` listam os mesmos nós do
    critério 84, mais Scrollbar `154-2022` → utilitário `scrollbar`.
86. Sempre, `figma-components.md` registra, por atom, o nome do Figma (`atom_core_*`) e as
    diferenças aceitas: Chips → `Chip`; FAB → `FloatingButton`; Button `Icon only` →
    `IconButton`; Priority e Type do CircularButton → `variant` e `color`; Danger → `destructive`;
    Type Low/High do Badge → `variant`; Type Label/Icon/Icon only do Filter → `variant`;
    Progress Status → `color`; e o que só existe no código (Chip `small`, Toggle `large` e
    `color="accent"`, Tooltip `medium`, Checkbox `state="success"`).
87. Sempre, `.tasks/lamb-notas-para-o-designer.md` ganha uma seção da etapa 2 com as
    contradições internas do Figma: Spinner (texto diz 0,8s, Motion diz 1s por volta); Button
    (acessibilidade cita "Small (32px)", a variante é 40); Badge e Tag (a tabela Properties diz
    padrão Small, o componente diz Medium); Avatar (Skeleton pulsa 1,5s, o skeleton da List
    usa 1,4s).

### Lacunas (adicionar) — padrões dos componentes

88. Sempre, os padrões seguem a coluna Default da tabela Properties do Figma (decisão do usuário de
    2026-11-19): Checkbox, Radio (o `size` padrão do `RadioGroup` e do contexto do Radio) e Toggle
    `size="small"`; `Tag` `color="neutral"` e `size="small"`; `Badge` `size="small"`. O Spinner
    continua sem padrão de `size` e `color` (critérios 55 e 56), e o Button e o IconButton ficam
    `filled`, `neutral` e `medium` (decisão do usuário de 2026-10-07). Consumidores de produção
    afetados: nenhum. `Cell` (`Cell.tsx:66`) e `LoginPage` (`LoginPage.tsx:99`) já passam
    `size="small"` ao Checkbox; não há consumidor de produção de `Radio`, `RadioGroup` nem `Toggle`;
    o único uso de `Tag` (`Badge.tsx:37`) repassa `color`. Por isso nenhuma prop explícita entra.

### Invariantes de entrega

89. Sempre, cada atom criado ou alterado tem spec colocalizada e story com o link do critério 84;
    as cores vêm de tokens (nenhuma rampa crua onde o Figma usa um semântico) e nenhum valor
    arbitrário de Tailwind entra.
90. Sempre, os consumidores em `packages/ui` e `apps/backoffice` compilam e passam nos testes com
    as mudanças de API (caminho do FilterChip, padrões do critério 88, Spinner), e
    `npm run verify` termina verde.

## Out of scope

- TextField, TextArea, SearchField e Field (atoms no código, molecule `#46` no Figma) ficam para a
  etapa 3, inclusive a mudança de tier.
- NavItem vai para a etapa 4 (Navigation `#67`); Cell, para a etapa 4 (Table `#69`).
- AvatarGroup e Stack não têm página no Figma: ficam como estão. Icon, Logo e Typography foram
  tratados na etapa 1.
- `FilterBar` usar o `Filter` novo no lugar do `Button` com `tune` fica para a etapa 4, com o
  organism.
- Aplicar o utilitário `scrollbar` no corpo do Drawer e do Dialog, na lista do Select e na Table
  fica para as etapas 3 (Select `#43`) e 4 (Drawer `#65`, Dialog `#62`, Modal `#64`, Table `#69`).
- O FAB 16px acima da barra inferior no App fica para a etapa 4 (NavigationBar `#71`).
- O Progress dentro do Upload fica para a etapa 3 (`#49`); o cartão do RadioGroup, para a etapa 3
  (`#41`).
- Trocar telas do backoffice para os atoms novos (ex.: "Ações da pessoa" com CircularButton no
  `MemberDrawer`) não faz parte da auditoria do design system.
- Desfoque de fundo do Avatar (`BACKGROUND_BLUR` no Figma): o raio não foi lido e, sobre fundo
  liso, não tem efeito visível.
- Traço do indeterminado do Checkbox: o Figma desenha um retângulo de 8×2 (small) e 10×2
  (medium); o código mantém o glifo `remove` (Decided).
- Aparecer "ao rolar" na barra de rolagem exige JavaScript; o critério 83 cobre hover e foco, que
  é como a área é rolada no desktop.

## Observable

| Surface                          | Decision                                  | Landing                                                           |
| -------------------------------- | ----------------------------------------- | ----------------------------------------------------------------- |
| componente `Button`/`IconButton` | estados enabled, hover, active, disabled  | 4, 5, 6, 7, 8                                                     |
| componente `Button`/`IconButton` | foco visível                              | existing - `:focus-visible` global (outline 2px `focus-ring`)     |
| componente `Checkbox`/`Radio`    | estados enabled, hover, pressed, disabled | 11, 12, 16; hover existing                                        |
| componente `Checkbox`/`Radio`    | erro                                      | 13, 17                                                            |
| componente `Toggle`              | falha ao aplicar                          | existing - Promise rejeitada mantém o estado anterior             |
| componente `Avatar`              | carregando                                | 54                                                                |
| componente `Avatar`              | foto que falha                            | existing - `onError` volta às iniciais                            |
| componente `Spinner`             | nome acessível                            | 41, 42                                                            |
| componente `Progress`            | vazio (0%) e valores fora de 0–100        | 66                                                                |
| componente `Progress`            | nome e descrição acessíveis               | 69                                                                |
| componente `PageIndicator`       | índice fora do intervalo                  | 64                                                                |
| componente `PageIndicator`       | nome acessível                            | 63                                                                |
| componente `Filter`              | aberto, desabilitado, contagem zero       | 79, 80, 81                                                        |
| componente `FloatingButton`      | desktop                                   | 75                                                                |
| componente `CountBadge`          | contagem zero                             | 25                                                                |
| componente `CircularButton`      | rótulo escondido                          | 72                                                                |
| ação destrutiva                  | confirmação                               | n/a - atoms não executam ações; quem confirma é a tela            |
| utilitário `scrollbar`           | área sem rolagem                          | n/a - a barra só existe quando o conteúdo transborda (CSS nativo) |

## Swept

- validation: 25, 64, 66
- failure modes: existing - `Toggle` mantém o estado se a Promise rejeita; `Avatar` volta às
  iniciais no `onError`
- idempotency and retry: n/a - atoms de apresentação, sem escrita
- authorization: n/a - sem dado nem ação protegida
- concurrency and ordering: existing - o `Toggle` ignora cliques enquanto pendente (`busy`)
- data lifecycle: n/a - nada é persistido
- external-dependency failure: existing - imagem do `Avatar` (`onError`)
- state transitions: 6, 8, 11, 21, 22, 31, 32, 80
- observability: n/a - o repositório não tem telemetria de UI

## Impact

| Front       | What changes                                                                                                                                                                                     |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| domain      | novo termo: `PulseDot` - ponto de 8px com anel pulsante, em `@church/ui/atoms/PulseDot`                                                                                                          |
| domain      | novo termo: `CircularButton` - botão circular de 56px com rótulo embaixo, em `@church/ui/atoms/CircularButton`                                                                                   |
| domain      | novo termo: `FloatingButton` - o FAB da tela no celular, em `@church/ui/atoms/FloatingButton`                                                                                                    |
| domain      | novo termo: `Filter` - gatilho de filtro da barra das listas (Label, Icon, Icon only), em `@church/ui/atoms/Filter`                                                                              |
| domain      | novo termo: `IconItem` - ícone de 16px com rótulo curto, em `@church/ui/atoms/IconItem`                                                                                                          |
| domain      | novo termo: `PageIndicator` - pontos de posição numa sequência, em `@church/ui/atoms/PageIndicator`                                                                                              |
| domain      | novo termo: `Progress` - barra ou anel de progresso em passos de 10%, em `@church/ui/atoms/Progress`                                                                                             |
| domain      | novo termo: utilitário `scrollbar` e token `surface-002`, em `@church/ui/styles.css` e `@church/tokens`                                                                                          |
| domain      | termo existente: `FilterChip` muda de caminho (`molecules` → `atoms`) - quem importa hoje: `organisms/FilterBar`, a story e `figma-links.spec.ts`                                                |
| domain      | termo existente: padrões de `size`/`color` (critério 88) - quem omite a prop hoje: `Cell` e `LoginPage` (Checkbox), usos de `Tag`/`Badge` sem `size` (o backoffice passa `color` no `Badge`)     |
| domain      | termo existente: `Spinner` sem `label` passa a se anunciar - quem usa hoje: `Toggle`, `Dialog`, `MemberFormDialog`                                                                               |
| domain      | valores trocados sem trocar nome: Button/IconButton small 32→40 (Paginator, Table, FilterBar e telas mudam de altura), linhas de Checkbox e Radio com 44px no Painel, cores de Badge, Tag e Chip |
| stored data | nada a migrar                                                                                                                                                                                    |

## Decided

| Decision                                             | Shape                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Alternative rejected                                                                                                                                                                  |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Atoms novos e seus caminhos                          | `@church/ui/atoms/{PulseDot,CircularButton,FloatingButton,Filter,IconItem,PageIndicator,Progress}`; FAB se chama `FloatingButton` (nome da lista do usuário), Progress é um componente com `variant` `'linear' \| 'circular'`                                                                                                                                                                                                                           | `Fab` e `ProgressLinear`/`ProgressCircular` (nomes do Figma): sigla nova no repo e duas pastas para a mesma API de valor, rótulo e cor                                                |
| Tier do FilterChip                                   | pasta `atoms/FilterChip`, export `./atoms/*`; `molecules/FilterChip` removida                                                                                                                                                                                                                                                                                                                                                                           | Manter em `molecules`: contraria o tier do Figma, e a composição (só `Icon`) não exige tier acima                                                                                     |
| Barra de rolagem como utilitário                     | `@utility scrollbar` em `packages/ui/src/styles.css` + token `surface-002`; sem componente React                                                                                                                                                                                                                                                                                                                                                        | Componente `ScrollArea`/`Scrollbar` envolvendo o conteúdo: cria um wrapper para o que o CSS resolve na própria área que rola (Drawer, Select, Table)                                  |
| Literais das props novas                             | `PulseDot.color`: `'neutral' \| 'accent' \| 'positive' \| 'attention' \| 'destructive' \| <11 matizes>`; `Progress.color`: `'neutral' \| 'positive' \| 'attention' \| 'destructive'`; `CircularButton`: `variant` `'filled' \| 'ghost'`, `color` `'neutral' \| 'destructive'`; `Filter.variant`: `'label' \| 'icon' \| 'iconOnly'`; `PageIndicator.color`: `'accent' \| 'neutral' \| 'inverse'`; `Checkbox.variant`: `'default' \| 'rounded' \| 'card'` | Nomes do Figma (`Danger`, `Priority Primary/Secondary`, `Type`): conceitos que o repo já nomeia (`destructive`, `variant` filled/ghost) mantêm o nome do repo (memória de 2026-10-08) |
| Spinner anuncia por padrão                           | sem `label` e sem `aria-hidden` → `role="status"` + `aria-label="Carregando"`; `aria-hidden` silencia                                                                                                                                                                                                                                                                                                                                                   | Manter silencioso sem `label`: contraria a regra do Figma "sempre com rótulo acessível"                                                                                               |
| Padrões pela tabela Properties (usuário, 19/11/2026) | critério 88: Checkbox, Radio e Toggle `size="small"`; `Tag` `color="neutral"`; consumidor sem a prop segue o novo padrão, salvo tela ou use case do Figma com outro tamanho (nenhum caso hoje)                                                                                                                                                                                                                                                          | Manter os padrões atuais do código: diverge do que o Figma documenta como Default                                                                                                     |
| Camada do Tooltip (usuário, 19/11/2026)              | `LAYER.floating` (`z-52`), critério 39                                                                                                                                                                                                                                                                                                                                                                                                                  | Manter `z-50`: o Figma não lista tooltip, e a família de popovers já é 52                                                                                                             |
| Camada do FloatingButton (usuário, 19/11/2026)       | sem `z-index` próprio, critério 75                                                                                                                                                                                                                                                                                                                                                                                                                      | Criar uma camada nova: valor que o Figma não define                                                                                                                                   |
| Selo do Avatar (usuário, 19/11/2026)                 | ícone `text-attention`, selo `aria-hidden`, critério 53                                                                                                                                                                                                                                                                                                                                                                                                 | Nome acessível próprio: o Figma trata o avatar como decorativo ao lado do nome                                                                                                        |
| Nome do PageIndicator (usuário, 19/11/2026)          | `role="img"` + `aria-label="Item {n} de {total}"`, critério 63                                                                                                                                                                                                                                                                                                                                                                                          | Pontos sem nome: o leitor de tela não saberia a posição                                                                                                                               |
| Indeterminado do Checkbox (usuário, 19/11/2026)      | glifo `remove` do Material Symbols, como hoje                                                                                                                                                                                                                                                                                                                                                                                                           | Retângulo 8×2/10×2 do Figma: o tamanho do large não foi lido e o glifo já cumpre o papel                                                                                              |
| Comentários sem prefixo (usuário, 19/11/2026)        | `why:`/`hazard:`/`invariant:` vale para todo comentário novo ou alterado nesta etapa (inclusive JSDoc de props): o que só narra sai, o que registra razão, risco ou restrição ganha o prefixo; os 36 arquivos antigos de `e056e80` ficam como estão                                                                                                                                                                                                     | Reescrever também os comentários antigos: fora do escopo da etapa                                                                                                                     |
| Sombra do Tooltip (usuário, ciclo 2, 01/12/2026)     | o painel mantém `shadow-elevation-high-bottom` (elevação `high/bottom` da escala, `#101828`), critério 93; a divergência vai para `.tasks/lamb-notas-para-o-designer.md` (critério 94)                                                                                                                                                                                                                                                                  | Reproduzir a sombra do nó `12967:2756`: preta, solta, em 2 camadas e fora da escala de elevações; exigiria um token de sombra que nenhum outro componente usa                         |
| Padrão do Avatar (usuário, ciclo 3, 01/12/2026)      | `Avatar` sem `size` usa `xSmall` (24px), coluna Default da tabela Properties da página `47:342`, critério 99                                                                                                                                                                                                                                                                                                                                            | Manter `small` (32px): diverge do Default que o Figma documenta                                                                                                                       |
| Rótulo do Radio (usuário, ciclo 3, 01/12/2026)       | `RadioProps.label` continua obrigatório; a diferença com o "Show label: No" da página `167:1944` fica em `figma-components.md`, critério 100                                                                                                                                                                                                                                                                                                            | Tornar `label` opcional, como o Figma: o usuário manteve o rótulo obrigatório                                                                                                         |
| Rótulo large (usuário, ciclo 4, 01/12/2026)          | Checkbox, Radio e Toggle `size="large"` com o rótulo em `TYPOGRAPHY_VARIANTS.f1` (18/28), critério 102                                                                                                                                                                                                                                                                                                                                                  | Manter `text-size-100 leading-8` (18/32): o Figma de novembro resolveu o rótulo large como Functional/Large                                                                           |

## Sources

- Figma `7I9GnO3cTPpaJPOUfFsI9t`, páginas de atoms, lidas em 19/11/2026 pela Plugin API (somente
  leitura) - **binding for the interface**: Avatar `47:342` (set `12967:6150`), Badge `12971:17488`
  (`13803:5494`), Button `6:151` (`12968:2661`), Checkbox `167:1943` (`14289:1204`), Chips `47:352`
  (`13596:6864`), Circular button `14291:723` (`14291:826`), Count badge `14165:205`
  (`14166:225`), Divider `47:351` (`13628:935`), FAB `14238:2541` (`14238:2579`), Filter
  `14421:205` (`14421:291`), Filter chip `14165:206` (`14167:315`), Icon item `14287:1015`
  (`14256:1938`), Page indicator `14287:1018` (`14287:1104`), Progress `47:345` (`14355:2722`,
  `14355:3817`), Pulse dot `14287:2328` (`14287:7768`), Radio `167:1944` (`14168:541`), Scroll bar
  `154:2022` (`13625:5765`), Spinner `14165:207` (`14166:223`), Tag `13354:6094` (`13596:406`),
  Toggle `47:346` (`14291:327`), Tooltip `12967:2750` (`12967:2756`). Variável `surface/002`:
  `#F0F0F2` / `#101015`.
- Trechos que decidem comportamento, citados literalmente:
  - CountBadge: "Até 99; acima, 99+. Some quando zera."
  - Spinner: "Sempre com rótulo acessível (aria-label \"Carregando\")"; Motion: "1 volta por
    segundo, linear" e "prefers-reduced-motion: manter o giro, mais lento (2 s por volta)".
  - Pulse dot: "anel cresce de 0,4 a 1,25 e some em 1,6 s, ease-out, ciclo de 2 s em loop";
    "prefers-reduced-motion: sem pulso, anel fixo a 24%".
  - FAB: "16 da borda direita. Painel: 24 do fundo."; "no desktop (lá o CTA fica no header da
    página)"; "Icon only: o rótulo vai para o leitor de tela".
  - Filter: "Aberto, sempre State=Open: fundo bg/selected e, no Label, chevron para cima. A
    contagem só aparece com filtro ativo e nunca mostra 0."
  - Toggle: "A mudança aplica na hora e, se falhar, volta e avisa com toast."
  - Scroll bar: "Thumb em neutral/33 sobre trilho surface/002; aparece ao rolar ou no hover."
- `.tasks/figma-audit-foundations.md` (etapa 1, `e056e80`) - tokens, temas, `LAYER`,
  `TYPOGRAPHY_VARIANTS` e os itens que o `Out of scope` dela destina à etapa 2.
- `.tasks/lamb-alinhamento.md` - conversa de 2026-10-07: padrão do Button `filled` + `neutral` +
  `medium`.
- Memórias do usuário: nomes de props do repo (2026-10-07 e 2026-10-08); MVP, opção mais simples
  (2026-10-09); decisões da auditoria (2026-11-18).

This task is the record of decision. If a linked document diverges, ask before building.

## Unresolved

| #   | Kind | Question | Until answered |
| --- | ---- | -------- | -------------- |
|     |      | None     |                |

## Reauditoria (ciclo 2)

Reauditoria de 01/12/2026 sobre o ciclo 1 (critérios 1 a 90, verificado e não commitado sobre
`e056e80`). Ela achou duas divergências. Os valores vieram do orquestrador, lidos do Figma;
nenhuma leitura nova foi feita. O estado pressionado do Figma é o `:active`, como no critério 11.

4 critérios em 3 slices · 1 decisão do usuário (linha "Sombra do Tooltip" de `Decided`) · 0 open,
0 block

### Contorno ao pressionar — Radio padrão (`167:1944`)

91. Quando o Radio `variant="default"` está desmarcado, habilitado e válido e a linha está em
    `:active`, o círculo tem contorno `border-control`
    (`not-disabled:not-checked:group-active:border-control`). Na CSS gerada, essa regra vem
    depois da regra do hover `not-disabled:not-checked:group-hover:border-neutral-83`, então
    vence ao pressionar com o ponteiro em cima. Hoje o contorno `neutral-83` do hover continua no
    `:active`. O Radio inválido mantém o contorno vermelho ao pressionar (existing, sem mudança).
    O Checkbox padrão já segue esse padrão (critério 11, `group-active:border-control`).

### Contorno ao pressionar — cartões do Radio e do Checkbox (`167:1944`, `167:1943`)

92. Quando o cartão está desmarcado e habilitado e está em `:active`, ele tem fundo `bg-selected`
    e contorno `border-default` (`active:bg-selected` + `active:border-default`). Na CSS gerada,
    a regra `active:border-default` vem depois de `hover:border-neutral-33`. Vale para o Radio
    `variant="card"` válido e para o Checkbox `variant="card"` com `state` `default` ou `success`.
    Hoje o contorno `neutral-33` do hover continua no `:active`. O cartão marcado, o inválido (ou
    `state="error"`) e o desabilitado não mudam.

### Sombra do Tooltip (`12967:2750`)

93. Sempre, o painel do Tooltip usa `shadow-elevation-high-bottom`, que resolve para
    `0px 2px 4px 0 #1018280A, 0px 10px 28px 0 #10182814` (decisão do usuário, linha "Sombra do
    Tooltip" de `Decided`).
94. Sempre, a seção da etapa 2 de `.tasks/lamb-notas-para-o-designer.md` registra que o nó
    `12967:2756` usa uma sombra preta solta em 2 camadas, fora da escala de elevações
    (`#101828`), e que o código mantém `shadow-elevation-high-bottom`.

### Out of scope (ciclo 2)

- Outros estados do Radio e do Checkbox (hover, marcado, inválido, desabilitado): seguem os
  critérios 11 a 17 e 51, sem mudança.
- Criar um token para a sombra solta do nó `12967:2756`: rejeitado em `Decided`.

### Observable (ciclo 2)

| Surface                       | Decision                | Landing                                     |
| ----------------------------- | ----------------------- | ------------------------------------------- |
| componente `Radio`            | pressionado, desmarcado | 91                                          |
| componente `Radio`/`Checkbox` | cartão pressionado      | 92                                          |
| componente `Radio`/`Checkbox` | pressionado, inválido   | existing - contorno vermelho/`danger-solid` |
| componente `Tooltip`          | elevação                | 93                                          |
| documento do designer         | divergência registrada  | 94                                          |

### Swept (ciclo 2)

- validation: n/a - nenhuma entrada nova
- failure modes: n/a - só classes de estado e documentação
- idempotency and retry: n/a - atoms de apresentação, sem escrita
- authorization: n/a - sem dado nem ação protegida
- concurrency and ordering: n/a - sem efeito assíncrono; a ordem das regras CSS é a do critério
  91 e do 92
- data lifecycle: n/a - nada é persistido
- external-dependency failure: n/a - nenhuma dependência externa
- state transitions: 91, 92
- observability: n/a - o repositório não tem telemetria de UI

### Impact (ciclo 2)

| Front       | What changes                                                                                                                                           |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| domain      | valores trocados sem trocar nome: contorno pressionado do Radio padrão e dos cartões. Consumidores: `RadioGroup` (cartão do Radio); nenhum de produção |
| stored data | nada a migrar                                                                                                                                          |

## Reauditoria (ciclo 3)

Reauditoria de 01/12/2026 sobre os ciclos 1 e 2 (critérios 1 a 94, verificados e não commitados
sobre `e056e80`). Os valores vieram do orquestrador, lidos do Figma; nenhuma leitura nova foi
feita. A numeração começa em 96 porque o checklist já usa `C95` no gate do ciclo 2, verificado
como PASS em `.checks/figma-audit-atoms.verified.md`.

6 critérios em 5 slices · 2 decisões do usuário (linhas "Padrão do Avatar" e "Rótulo do Radio"
de `Decided`) · 0 open, 0 block

### Cor do ícone — FilterChip (set `14167:315`, página `14165:206`)

96. Sempre, a raiz do FilterChip habilitado tem `text-primary`, e a do desabilitado tem
    `text-disabled` (sem `text-primary`), nas formas `removable` e `toggle`. Os ícones (o `close`
    do remover e o `iconName`) usam `text-current` e herdam essa cor: o Figma pede o Close em
    `text/primary` e, no Disabled, em `text/disabled`. Hoje a raiz não tem cor de texto; é uma
    regressão da mudança de molecule para atom (`molecules/FilterChip` em `e056e80` tinha
    `text-primary` e `text-disabled`).

### Hover do botão de remover — FilterChip (`14165:206`)

97. Quando o botão de remover está em hover, o fundo não muda: o remover não tem
    `hover:bg-selected`; no hover, só o corpo editável pinta `bg-selected` (critério 47, sem
    mudança). Em `:active`, o remover pinta `bg-neutral-a40`, o alias de Figma `neutral/a40`
    (`--color-neutral-a40` em `styles.css`, `#A3ACBD` a 40%, igual nos quatro modos), e o toggle
    selecionado em `:active` usa o mesmo alias. A classe de rampa crua `bg-neutral-alpha/40` sai
    do FilterChip.

### Cartão só com descrição — Checkbox (`167:1943`)

98. Quando o Checkbox recebe `description` sem `label`, a linha é um `<label>` que contém o input,
    como já acontece com `label`. Clicar no texto da descrição alterna o valor e, no
    `variant="card"`, clicar no próprio cartão também alterna (critério 51). A descrição continua
    ligada por `aria-describedby`. Hoje a linha vira `<span>` e o clique fora da caixa não faz
    nada.

### Tamanho padrão — Avatar (`47:342`)

99. Sempre, o Avatar sem `size` usa `xSmall`: 24px (`size-6`), iniciais em `f4`
    (`text-size-25`, `font-medium`) e selo de 16px (`size-4`) com ícone de 12, conforme a coluna
    Default da tabela Properties do Figma. A story mostra `xSmall` como padrão. Consumidores de
    produção, todos com `size` explícito e sem mudança visual: `AvatarContent` (`large`),
    `ProfileButton` (`small`), `MemberDrawer` (`large`), `Cell` (`small`) e `AvatarGroup` (repassa
    o próprio `size`, padrão `small`).

### Rótulo do Radio (`167:1944`)

100. Sempre, `RadioProps.label` continua obrigatório (existing), e a linha Radio de
     `packages/docs/figma-components.md` registra a diferença aceita: o Figma tem "Show label:
     No", o código exige `label`.

### Notas para o designer

101. Sempre, a tabela da etapa 2 de `.tasks/lamb-notas-para-o-designer.md` ganha duas linhas:
     CountBadge `14166:225` (a descrição diz "radius/2xs" e o histórico da página diz
     "radius/full"; o código segue `full`) e Spinner `14166:223` (a descrição do set diz
     "Carregando…", com reticências; o código usa "Carregando").

### Out of scope (ciclo 3)

- O padrão de `size` do `AvatarGroup` (`small`): o AvatarGroup não tem página no Figma (`Out of
scope` do ciclo 1).
- Trocar `bg-neutral-alpha/20` por um alias em outros atoms (Toggle, Progress, PageIndicator): a
  reauditoria só apontou o `neutral/a40` do FilterChip.
- Cartão do Checkbox sem `label` e sem `description`: a reauditoria apontou só o caso com
  `description`.
- Radio sem rótulo visível ("Show label: No"): rejeitado em `Decided`.

### Observable (ciclo 3)

| Surface                 | Decision                          | Landing                                     |
| ----------------------- | --------------------------------- | ------------------------------------------- |
| componente `FilterChip` | cor dos ícones, desabilitado      | 96                                          |
| componente `FilterChip` | hover e pressionado do remover    | 97                                          |
| componente `Checkbox`   | clique no cartão só com descrição | 98                                          |
| componente `Avatar`     | tamanho sem `size`                | 99                                          |
| componente `Radio`      | sem rótulo visível                | 100; existing - `label` obrigatório no tipo |
| documento do designer   | divergências registradas          | 101                                         |

### Swept (ciclo 3)

- validation: n/a - nenhuma entrada nova
- failure modes: n/a - classes, marcação e documentação
- idempotency and retry: n/a - atoms de apresentação, sem escrita
- authorization: n/a - sem dado nem ação protegida
- concurrency and ordering: n/a - sem efeito assíncrono
- data lifecycle: n/a - nada é persistido
- external-dependency failure: n/a - nenhuma dependência externa
- state transitions: 97, 98
- observability: n/a - o repositório não tem telemetria de UI

### Impact (ciclo 3)

| Front       | What changes                                                                                                                        |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| domain      | novo termo: alias `--color-neutral-a40` (Figma `neutral/a40`) em `@church/ui/styles.css`, classe `bg-neutral-a40`                   |
| domain      | termo existente: padrão do `Avatar.size` (`small` → `xSmall`) - quem omite a prop hoje: nenhum consumidor de produção (critério 99) |
| domain      | valores trocados sem trocar nome: cor dos ícones e hover do remover do FilterChip; consumidor: `FilterBar`                          |
| stored data | nada a migrar                                                                                                                       |

## Reauditoria (ciclo 4)

Reauditoria de 01/12/2026 sobre os ciclos 1 a 3 (critérios 1 a 101, não commitados sobre
`e056e80`). Os valores vieram de uma releitura do Figma feita pelo orquestrador; nenhuma leitura
nova foi feita neste ciclo. Os nós citados são do arquivo `7I9GnO3cTPpaJPOUfFsI9t`.

4 critérios em 3 slices · 1 decisão do usuário (linha "Rótulo large" de `Decided`) · 0 open,
0 block

### Rótulo large — Checkbox, Radio e Toggle

102. Sempre, o rótulo do Checkbox, do Radio e do Toggle com `size="large"` usa a variante `f1` de
     `TYPOGRAPHY_VARIANTS` (`font-sans font-medium text-size-100`, Functional/Large 18/28), sem
     `leading-8`. Figma: Checkbox nó `14289:820` (texto `14289:825`) e Radio nó `14168:373`
     (texto `14168:378`); o Toggle large só existe no código e segue a mesma regra (decisão do
     usuário). Com `f1`, o rótulo do Toggle large passa de peso regular a medium. Hoje os três
     usam `text-size-100 leading-8` (18/32).
103. Sempre, o item 13 de `.tasks/lamb-notas-para-o-designer.md` registra que o Figma de
     novembro resolveu o rótulo large para 18/28 (`f1`), no lugar dos 18/32 assumidos.

### Descrição do cartão — Checkbox (nó `14289:1060`, texto `14289:1066`)

104. Quando `variant="card"` recebe `description`, o texto usa 14/20 (`text-size-50` com
     `leading-5`, Inter Regular, o `p2l`), como o cartão do Radio (`description: 'leading-5'`).
     Hoje sai em 14/16. A descrição do `variant="default"` não muda.

### Área da caixa — Checkbox (nós `14289:581`/`582`, `14289:821`/`822`, `14289:1061`)

105. Sempre, a caixa visível do Checkbox fica centrada numa área maior, no molde do Radio: 20px
     dentro de 24 (`box: size-6`) no `medium` e no `card`, 36px dentro de 40 (`box: size-10`) no
     `large`; o glifo fica centrado na caixa visível. O rótulo começa 8px depois da área
     (`gap-2`, sem mudança). O `small` mantém a área do tamanho da caixa (16px, sem classe de
     tamanho no `box`), porque a releitura não trouxe a área do small. A célula de seleção do
     `Cell` (`size="small"`, raiz `size-8`) não cresce.

### Out of scope (ciclo 4)

- Área do Checkbox `small`: o Figma lido não deu o valor; fica como está até uma leitura do nó.
- Descrição do Checkbox `variant="default"`: a releitura apontou só a do cartão.

### Observable (ciclo 4)

| Surface               | Decision                  | Landing                                |
| --------------------- | ------------------------- | -------------------------------------- |
| componente `Checkbox` | rótulo large, descrição   | 102, 104                               |
| componente `Checkbox` | área de toque em volta    | 105; existing - linha de 44/52px (C14) |
| componente `Radio`    | rótulo large              | 102                                    |
| componente `Toggle`   | rótulo large              | 102                                    |
| componente `Cell`     | célula de seleção de 32px | 105                                    |
| documento do designer | divergência resolvida     | 103                                    |

### Swept (ciclo 4)

- validation: n/a - nenhuma entrada nova
- failure modes: n/a - só classes e documentação
- idempotency and retry: n/a - atoms de apresentação, sem escrita
- authorization: n/a - sem dado nem ação protegida
- concurrency and ordering: n/a - sem efeito assíncrono
- data lifecycle: n/a - nada é persistido
- external-dependency failure: n/a - nenhuma dependência externa
- state transitions: n/a - nenhum estado novo
- observability: n/a - o repositório não tem telemetria de UI

### Impact (ciclo 4)

| Front       | What changes                                                                                                                                                                                                                                   |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| domain      | valores trocados sem trocar nome: rótulo large 18/32 → 18/28 (Toggle large também fica medium), área da caixa do Checkbox medium e large. Consumidor de produção: nenhum com `medium`, `large` ou `card` (`Cell` e `LoginPage` passam `small`) |
| stored data | nada a migrar                                                                                                                                                                                                                                  |
