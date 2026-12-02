# Etapa 3 — Molecules: alinhar as molecules do `@church/ui` ao Figma Lamb

> Build this with **tlc-implement**.
> Every criterion below becomes a check with a proof, referenced by its number. Nothing under
> `Unresolved` gets settled while building.

## Intent

As 27 páginas de molecules do Figma Lamb (`7I9GnO3cTPpaJPOUfFsI9t`, itens 32 a 58) foram refeitas
entre 14 e 15/11/2026. Os componentes ligaram as cores aos semânticos e aos tokens de plataforma.
Os campos ganharam o estado Skeleton, o Toast ficou opaco, as Tabs viraram o tipo "Linha" e 16
molecules novas entraram. O código do `@church/ui` ainda segue o artefato Lamb anterior. Hoje:

- a família de campos diverge do Figma. O `small` mede 32px (Figma 40). A borda em repouso é
  `border-control` (Figma `border/emphasis`). Erro e sucesso usam rampa crua (`red-67`,
  `green-83`). O desabilitado mantém a borda. O placeholder usa `text-secondary`, os ícones ficam
  um passo menores, e a ajuda muda de tamanho e ganha ícone conforme o `size`. TextField, TextArea,
  SearchField e Field ainda são atoms, e o Figma os trata como molecule (`#46`);
- o Toast é um bloco sólido da cor do status, sem ícone, e some em 6 s (Figma: 5 s, ou 8 s com
  ação). O Alert usa alfas `/40`, ícones preenchidos e título de 14px. As Tabs são chips de 28px.
  O StatCard usa `bg-surface` e números Display, e o Paginator usa texto de 12px e controles de 32px;
- faltam estados que o Figma documenta: Skeleton em campos, Select, ListItem, StatCard e KeyValue;
  layout Inline no Alert; Paginator Compact; StatCard clicável, ativo e atenuado; reticências no
  Breadcrumb;
- faltam 16 componentes: ActionCard, ComboBox, DayPicker, FormGroup, KeyValue, MultiSelect,
  SegmentedControl, Stepper (com o atom Step), Timeline (com o atom TimelineItem), Upload,
  ValueAction, BulkActionBar (com o atom BulkAction), PasswordStrength, PhotoZoom, WeekNavigator
  e TopBar.

Quem paga é o backoffice: o formulário de membro, o login e a lista de pessoas mostram campos,
toasts e cards fora do Figma, e as etapas 4 e 5 vão montar organisms e templates sobre essas
molecules. A fonte não traz números de impacto.

Com a entrega, cada molecule reproduz a sua página do Figma nos quatro temas da etapa 1. Os campos
passam para `@church/ui/molecules/*`, o rótulo e a ajuda viram os atoms `Label` e `HelperText`, e
o `DatePicker` vai para `organisms`. As 16 molecules novas ficam disponíveis. Stories, mapeamento
e links apontam as páginas do Figma, e o backoffice compila com os caminhos e as APIs novos.

O trabalho é grande e pode ser dividido em pull requests nos cortes abaixo, nesta ordem. O corte
1 tem de vir primeiro, porque os outros importam os caminhos novos:

1. mudança de tier e família de campos (critérios 1 a 31), com os consumidores;
2. as outras molecules existentes (critérios 32 a 98);
3. as molecules novas, em grupos independentes entre si (critérios 99 a 205);
4. documentação, links e notas do designer (critérios 206 a 210).

210 critérios em 56 slices (17 de inconsistência, 38 de lacuna e 1 de invariantes) · 19 one-way
doors · 0 open, 0 block

## Criteria

Valores lidos em 01/12/2026 pela Plugin API, somente leitura, nas seções Documentation, Components
e Use cases de cada página (ver Sources). "Os quatro modos" são os da etapa 1: Painel Light, Painel
Dark (`data-theme="dark"`), App Light (`data-platform="app"`) e App Dark.

Os estilos de texto do Figma correspondem às variantes da `Typography`:

- Functional: Large `f1`, Medium `f2`, Small `f3`, Small Long `f3l`, X Small `f4`;
- Body: Large `p0`, Medium `p1`, Small `p2`, Small Long `p2l`, X Small `p3`;
- Headline: Medium `h3`, Small `h4`, X Small `h5`;
- Number: Large `n1`, Medium `n2`.

Os tamanhos de ícone são 16 (`small`), 20 (`medium`), 24 (`large`) e 28 (`xLarge`).

Cada critério leva uma tag de prova `Mnnn` com três dígitos, igual ao seu número (critério 7 =
`M007`), para que nenhuma tag seja prefixo de outra. Toda prova de classe confere também que a
classe gera CSS, pelo padrão `declOf` de `packages/ui/src/styles.spec.ts`. Uma asserção negativa
usa uma classe por `not.toHaveClass`.

### Inconsistências (corrigir) — tier e caminhos

1. **M001** Sempre, `TextField`, `TextArea`, `SearchField` e `Field` são importados de
   `@church/ui/molecules/{TextField,TextArea,SearchField,Field}`, e as pastas
   `components/atoms/{TextField,TextArea,SearchField,Field}` deixam de existir. Hoje ficam em
   `atoms`; o Figma os trata como molecule (`mol_core_input_text`, `mol_core_text_area`,
   `mol_core_input_search` e o privado `_mol_core_text_field`, página `47:339`).
2. **M002** Sempre, o rótulo e a ajuda dos campos são os atoms `@church/ui/atoms/Label` e
   `@church/ui/atoms/HelperText` (Figma `_atom_core_label` e `_atom_core_helper_text`), e
   `atoms/TextField/components` deixa de existir. O `HelperText` é um só componente, com `state`
   `'default' | 'error' | 'success'`, e substitui o `HelperText` e o `FieldHelperText` de hoje. O
   `Checkbox`, que é atom, passa a importar `@church/ui/atoms/HelperText`.
3. **M003** Sempre, o `DatePicker` é importado de `@church/ui/organisms/DatePicker`, e
   `molecules/DatePicker` deixa de existir. No Figma, o DatePicker é organism (`#61`). O
   `DateField` e o `styles.spec.ts` (`DAY_SIZE`) importam o caminho novo. A auditoria do conteúdo
   do `DatePicker` fica para a etapa 4.
4. **M004** Sempre, os consumidores importam os caminhos dos critérios 1 a 3 e nenhum arquivo
   importa os antigos:
   - backoffice: `LoginPage.tsx`, `MemberFormDialog.tsx` e `PeoplePage.tsx`;
   - `@church/ui`: `Select`, `DateField`, `RadioGroup`, `PageJumpField` (Paginator) e `Checkbox`;
   - as stories (`title` `molecules/...`, `atoms/Label`, `atoms/HelperText`,
     `organisms/DatePicker`) e `figma-links.spec.ts`.

   O `grep` por `@church/ui/atoms/(TextField|TextArea|SearchField|Field)`, `TextField/components`
   e `molecules/DatePicker` não acha nada.

### Inconsistências (corrigir) — caixa dos campos (`47:339`, `_mol_core_text_field`)

5. **M005** Sempre, a caixa do `Field` `size="small"` tem 40px de altura, padding 6/12 e raio 8.
   Hoje tem 32px (`h-8`). O `medium` (48, 12/14, raio 12) e o `large` (56, 14/18, raio 16) já
   batem. Vale para todo campo que usa a caixa: TextField, SearchField, Select, DateField e os dois
   campos do Paginator.
6. **M006** Sempre, a caixa habilitada em repouso, vazia ou preenchida, tem borda de 1px
   `border-emphasis`. Hoje é `border-control`.
7. **M007** Quando o ponteiro está sobre a caixa sem foco, a borda é `border-default`. Hoje é
   `border-neutral-83`.
8. **M008** Quando `state="error"`, a caixa tem contorno de 2px `danger-solid`, com a mesma
   construção do foco: borda e anel de 1px. O rótulo fica `text-danger`, e a caixa termina no ícone
   `error_outline` `text-secondary`, do tamanho dos ícones do campo (critério 13). Hoje o contorno
   usa `red-67` cru, o rótulo não muda e não há ícone.
9. **M009** Quando `state="success"` (Figma State=Validation), a caixa tem contorno de 2px
   `positive-solid` e o rótulo fica `text-positive`. A caixa termina no ícone `check_circle`
   `text-secondary`. Hoje a borda é de 1px `border-green-83`, sem ícone, e o rótulo não muda. Se
   faltar utilitário de borda para `positive-solid`, ele entra como alias no `styles.css`.
10. **M010** Quando o campo está desabilitado, a caixa não tem borda visível e o fundo é
    `bg-subtle`. Valor, placeholder, ícones, rótulo e "Opcional" ficam `text-disabled`; o asterisco
    continua `text-danger`. Hoje a borda é `border-default`, o fundo é `bg-hover` e o rótulo fica
    `text-primary`.
11. **M011** Quando o foco está na caixa, o contorno é de 2px `focus-ring`: borda e anel de 1px,
    como hoje (sem mudança). Valor e placeholder digitado ficam `text-primary`.
12. **M012** Sempre, o placeholder dos campos usa `text-placeholder`. Hoje usa `text-secondary`.
13. **M013** Sempre, os ícones dentro da caixa medem 20px no `small`, 24 no `medium` e 28 no
    `large`: adornos, olho da senha, limpar da busca, chevron do Select e do DateField, ícone de
    erro e de sucesso. Hoje medem 16, 20 e 24. O `getClonedResizedIcons` dos campos passa
    `sizeStep="forward"`.
14. **M014** Quando o campo é `readOnly` (Figma State=Solid), o valor usa peso 500 em `text-primary`:
    `f3` no `small`, `f2` no `medium` e `f1` no `large`. Não há borda nem padding, sem mudança.
    Hoje o peso é 400.

### Inconsistências (corrigir) — rótulo e ajuda (`_atom_core_label`, `_atom_core_helper_text`)

15. **M015** Sempre, o rótulo usa Body, peso 400, em `text-primary`: `p3` (12/16) no `small` e `p1` (16/24) no `medium` e no `large`. O asterisco obrigatório é `text-danger`, a 4px do rótulo. O tamanho já bate (sem mudança); o critério protege a troca de pasta do critério 2.
16. **M016** Sempre, o campo opcional mostra o texto "Opcional", sem parênteses, no estilo do
    rótulo (`p3` ou `p1`) em `text-secondary`, alinhado à direita da linha do rótulo. O ícone de
    ajuda (`tooltip`) vem depois dele, no fim da linha. Hoje o texto é "(Opcional)" em 14px, e o
    ícone vem antes dele.
17. **M017** Sempre, o ícone de ajuda do rótulo é `info` preenchido `text-secondary`, com 16px no
    `small`, 20 no `medium` e 18 no `large`. Hoje mede 16 nos três tamanhos.
18. **M018** Sempre, o texto de ajuda e o de erro dos campos usam `p2` (Body/Small 14/16) nos três
    tamanhos, em `text-secondary` ou `text-danger`, sem ícone. Hoje o `small` usa 12px, o
    `medium` e o `large` usam 14/20, e erro e sucesso ganham um ícone antes do texto. Na etapa 2, o
    `HelperText` do Checkbox usava `neutral-67`, `red-67` e `green-67` crus; passa a usar os
    semânticos `text-secondary`, `text-danger` e `text-positive`.
19. **M019** Quando o campo está em erro, o rótulo, mas não o asterisco nem o "Opcional", fica
    `text-danger`. Em sucesso, fica `text-positive`. Nos dois casos, a ajuda continua em
    `text-secondary` no sucesso e passa a `text-danger` no erro.

### Inconsistências (corrigir) — TextArea (`47:339`, `mol_core_text_area`)

20. **M020** Sempre, a caixa do `TextArea` habilitada, em repouso ou preenchida, tem borda de 1px
    `border-default` e fundo `bg-surface`. Hoje usa a borda da caixa comum (`border-control`).
21. **M021** Quando o ponteiro está sobre o `TextArea`, o fundo é `bg-hover` e a borda continua
    `border-default`.
22. **M022** Quando o foco está no `TextArea`, o fundo é `bg-subtle` com contorno de 2px
    `focus-ring`. Em erro, o fundo é `bg-subtle` com contorno de 2px `danger-solid`. Desabilitado,
    o fundo é `bg-subtle` com borda de 1px `border-default`. Hoje o foco e o erro mantêm
    `bg-surface`, e o desabilitado usa `bg-hover`.
23. **M023** Sempre, o rótulo do `TextArea` é o do `medium` (`p1`), o texto digitado e o
    placeholder usam `p0` (Body/Large 18/28), o placeholder fica `text-placeholder`, e o contador
    usa `p3` `text-secondary`. Só a cor do placeholder muda.

### Inconsistências (corrigir) — Select (`13616:7561`, `mol_core_select`)

24. **M024** Sempre, o painel da lista do `Select` tem raio 12 (`rounded-xl`), padding 4, borda de 1px
    `border-default` e fundo `bg-surface`. Hoje tem raio 16 (`rounded-2xl`).
25. **M025** Sempre, cada opção da lista tem altura mínima de 44px nos dois tipos de plataforma,
    padding 8/12, raio 8 e texto `p2l` (Body/Small Long 14/20, peso 400) em `text-primary`. Hoje
    tem 40px no Painel e peso 500 (`font-medium`).
26. **M026** Quando o `Select` abre em popover, a lista começa abaixo do texto de ajuda, sem cobri-lo
    (Figma: "aberto mostra o texto de ajuda e o chevron para cima; a lista vem depois da ajuda").
    Hoje a lista se ancora na caixa e cobre a ajuda.
27. **M027** Sempre, o `Select` sem `size` usa `large`, o Default da tabela Properties. Hoje usa
    `medium`. O `MemberFormDialog` passa `size="medium"` no `Select` de status, para continuar com a
    altura dos `TextField` ao lado.
28. **M028** Sempre, a área que rola da lista do `Select` no popover usa o utilitário `scrollbar`.
    É a pendência da etapa 2 para o `#43`.

### Inconsistências (corrigir) — SearchField (`47:339`, `mol_core_input_search`)

29. **M029** Sempre, o `SearchField` sem `size` usa `medium`, o Default da tabela (sem mudança). O
    ícone `search` segue o critério 13, com 20, 24 e 28px, e o placeholder segue o critério 12. Hoje
    o ícone mede 16, 20 e 24.

### Inconsistências (corrigir) — DateField (caso de uso "Data" de `47:339`)

30. **M030** Sempre, a caixa, o rótulo e a ajuda do `DateField` seguem os critérios 5 a 19 da família
    de campos. A caixa começa com o ícone `event`, usa a máscara `dd/mm/aaaa` e mostra a ajuda "Use
    dia, mês e ano." do caso de uso. Hoje o `DateField` já usa `Field`, `Label` e a máscara; muda o
    que vem dos critérios compartilhados.
31. **M031** Sempre, o `DateField` sem `size` usa `medium`, o Default (Medium, 48px) da tabela do Text field, sem mudança.

### Inconsistências (corrigir) — Alert (`185:4475`, `mol_core_alert`)

32. **M032** Sempre, o título do `Alert` usa `f2` (Functional/Medium 16/24, peso 500) na cor do
    status: `text-positive` (`success`), `text-attention` (`warning`), `text-danger` (`error`) e
    `text-primary` (`info`). Hoje usa 14/20 com peso 600.
33. **M033** Sempre, a descrição do `Alert` usa `p2l` (Body/Small Long 14/20) em `text-secondary`.
    Hoje usa `text-primary`.
34. **M034** Sempre, a borda do `Alert` tem 1px: `green-17` (`success`), `yellow-17` (`warning`),
    `red-17` (`error`) e `border-default` (`info`). O fundo do `info` é `bg-surface`. Hoje as bordas
    são alfas `/40` e o fundo do `info` é `bg-hover`. O Figma liga essas bordas às rampas genéricas,
    sem semântico.
35. **M035** Sempre, o ícone de status do `Alert` é vazado (`fill` 0) e mede 20px: `check_circle` em
    `text-green-83`, `warning_amber` em `text-yellow-83`, `report` em `text-red-67` e `circle` em
    `text-primary` (`info`). Hoje é preenchido, usa `warning` e `info`, e as cores semânticas.
36. **M036** Sempre, o botão de fechar do `Alert` mede 34×34, com padding 8, e o ícone `close` mede
    18px em `text-secondary`. Hoje mede 32×32, e o ícone mede 20px em `text-current`.

### Inconsistências (corrigir) — Toast (`47:343`, `mol_core_toast`)

37. **M037** Sempre, o toast `success`, `warning` ou `error` tem 272px de largura, padding 12, raio 10,
    fundo `bg-surface`, borda de 1px `border-default` e sombra `shadow-elevation-low-bottom`. Hoje
    tem 320px (`max-w-80`), fundo sólido na cor do status e `shadow-elevation-high-bottom`.
38. **M038** Sempre, o título do toast usa `h5` em `text-primary`, e a descrição usa `p3` em
    `text-secondary`. Hoje os dois usam `text-current`.
39. **M039** Sempre, o toast `success`, `warning` ou `error` mostra antes do título um ícone vazado de
    20px, com 12px de espaço: `check_circle` em `text-positive`, `warning_amber` em
    `text-yellow-33` ou `report` em `text-danger`. A descrição e a ação ficam alinhadas ao texto do
    título, com recuo de 32px. O toast `info` segue os critérios 37, 38 e 40, sem ícone (Decided:
    Toast `info`). Hoje não há ícone.
40. **M040** Sempre, o botão de fechar do toast mede 34×34, com padding 8, e o ícone `close` mede
    18px em `text-secondary`. Hoje mede 32×32, e o ícone mede 20px em `text-current`.
41. **M041** Quando um toast não tem ação, ele fecha sozinho em 5000ms. Com ação, fecha em 8000ms.
    Hoje fecha em 6000ms nos dois casos.
42. **M042** Sempre, `apps/backoffice/lib/http.ts` e `LoginPage.tsx` usam o `toast` de
    `@church/ui/molecules/Toast` (`toast.error({ id, title })`, `toast.info({ id, title })`), e não
    o `toast` de `react-toastify` com texto solto. Assim, todo toast do backoffice passa pelo
    componente com ícone, e o `toastId` atual vira `id`.

### Inconsistências (corrigir) — EmptyState (`47:350`, `mol_core_empty_state`)

43. **M043** Sempre, o `EmptyState` sem `variant` usa `page`, o Default da tabela Properties. Hoje usa
    `inline`. O `PeoplePage`, que passa só `size="small"`, passa a ter 360px de altura mínima, como
    no caso de uso "Lista vazia", que usa Page dentro do card.
44. **M044** Sempre, o `variant="inline"` fica em linha. O círculo do ícone vem à esquerda e o texto,
    alinhado à esquerda, à direita, com 16px de espaço. O contêiner tem borda tracejada de 1px
    `border-default`, raio 12 e fundo `bg-page`. No `medium`, o padding é 24 e o círculo mede 48,
    com ícone de 24. No `small`, o padding é 16 e o círculo mede 40, com ícone de 20. As ações vêm
    depois do texto. Hoje o `inline` é uma coluna centralizada, sem borda.
45. **M045** Sempre, no `variant="compact"`, o círculo mede 40px e o ícone 20. Hoje o círculo mede
    32 (`size-8`).
46. **M046** Sempre, o ícone do `EmptyState` é vazado (`fill` 0) no peso padrão, nos três status. O
    `success` usa `check_circle`. Hoje o ícone é preenchido fora do `neutral`, com peso 300, e o
    `success` usa `task_alt`.

### Inconsistências (corrigir) — ListItem (`14171:206`, `mol_core_list_item`)

47. **M047** Sempre, a área principal do `ListItem` não tem raio, e o fundo de hover, pressionado e
    selecionado vai de borda a borda. Hoje tem raio 8 (`rounded-lg`).
48. **M048** Sempre, o `ListItem` sem `density` e fora de uma `List` usa `compact` (48px), o Default
    da tabela Properties. Hoje usa `default`. Dentro de uma `List`, a densidade continua vindo da
    `List`, sem mudança.
49. **M049** Quando o `ListItem` está desabilitado, o ícone do `leading` e o chevron ficam
    `text-disabled`. Hoje ficam `text-secondary`.

### Inconsistências (corrigir) — RadioGroup (`14171:207`, `mol_core_radio_group`)

50. **M050** Sempre, as opções do `RadioGroup` `variant="default"` na vertical ficam a 12px umas das
    outras nos quatro modos (`OPTIONS_GAP.default` = `gap-y-3`). Hoje encostam no App (`gap-y-0`).
    Na horizontal, o espaço é 24px; no cartão, 8px (sem mudança). É a pendência da etapa 2 para o
    `#41`.
51. **M051** Quando o `RadioGroup` está desabilitado, a legenda fica `text-disabled`. Hoje continua
    `text-primary`.

### Inconsistências (corrigir) — Tabs (`14225:205`, `mol_core_tabs`, tipo Linha)

52. **M052** Sempre, as `Tabs` ficam sobre uma linha de base de 1px `border-default`, na largura toda,
    com 4px entre as abas. Hoje são chips de 28px, sem linha.
53. **M053** Sempre, cada aba tem 42px: uma forma de 36px, com padding 0/12 e raio 8, 4px de espaço e
    um indicador de 2px com raio 4 encostado na linha de base. Hoje a aba é o `Chip` `small`.
54. **M054** Quando a aba é a atual, o rótulo usa `h5` (Headline/X Small 14/16, peso 600) em
    `text-primary`, e o indicador é `bg-action-primary` (preto no Painel, azul no App). As outras
    abas usam `f3l` em `text-secondary`, sem indicador.
55. **M055** Quando o ponteiro está sobre uma aba que não é a atual, a forma ganha `bg-hover` e o
    rótulo fica `text-primary`. Desabilitada, a aba usa `text-disabled` e não reage.

### Inconsistências (corrigir) — StatCard (`13619:2134`, `mol_painel_stat_card`)

56. **M056** Sempre, o `StatCard` tem fundo `bg-subtle`, raio 16, 8px entre o rótulo e o número e
    altura mínima de 112px. O padding é 24 no `medium` (Desktop) e 16 no `small` (Mobile). Hoje o
    fundo é `bg-surface`, o espaço é 24 ou 12 e o padding do `small` é 12.
57. **M057** Sempre, o número do `StatCard` usa `n1` (Number/Large 32/40) no `medium` e `n2`
    (Number/Medium 24/32) no `small`, em `text-primary`. Hoje usa `d1` e `d3`.
58. **M058** Sempre, o rótulo do `StatCard` usa `p2l` (Body/Small Long 14/20) em `text-secondary`, com
    o ícone de 16px na mesma cor, 8px antes do texto. A linha do rótulo reserva 24px à direita
    (`pr-6`). Hoje o rótulo usa `text-size-50` sem a entrelinha 20.

### Inconsistências (corrigir) — Paginator (`13607:2556`, `mol_painel_pagination`)

59. **M059** Sempre, os textos do `Paginator` ("Linhas:", contagem e "Ir para página:") usam `p2l`
    (Inter 14/20) em `text-secondary`. Hoje usam `p3` (12/16).
60. **M060** Sempre, a contagem usa traço médio: "1–10 de 300 itens", "0–0 de 0 itens". Hoje usa
    hífen.
61. **M061** Sempre, os botões de número de página medem no mínimo 40×40, com raio 8. A página atual
    tem contorno interno de 1px `action-primary`. Hoje medem 32 e o contorno é `neutral-999`.
62. **M062** Sempre, o seletor de linhas e o campo "Ir para página" têm 40px de altura (Field
    `small`). O seletor tem 68px de largura (sem mudança), e o campo tem 64px (`w-16`). Hoje têm
    32px de altura, e o campo tem 68 de largura.
63. **M063** Sempre, cada par de setas (primeira e anterior, próxima e última) tem 8px de espaço, e
    os números de página têm 4px. Hoje as setas têm 4.
64. **M064** Quando uma seta está desabilitada, ela mantém o fundo `bg-subtle` do ghost desabilitado
    da etapa 2 e o ícone de 16px do Button `small`. Hoje o fundo some (`disabled:bg-transparent`) e
    o ícone mede 18px.
65. **M065** Sempre, a raiz do `Paginator` não tem padding. Hoje tem 8 (`p-2`).

### Inconsistências (corrigir) — Breadcrumb (`13630:19722`, `mol_painel_breadcrumb`)

66. **M066** Sempre, cada item do `Breadcrumb` tem padding 4/8 e raio 10 (`rounded-10`, nó
    `_atom_painel_breadcrumb_item`). O texto e a barra "/" usam `f3` (Functional/Small 14/16, peso 500) em `text-secondary`, inclusive no item atual, com 8px entre o texto e a barra e entre os
    itens. Hoje o atual fica `text-primary` e o item não tem padding.
67. **M067** Quando o ponteiro está sobre um item com link, o item ganha fundo `bg-hover`, sem
    sublinhado e sem mudar a cor do texto. Hoje o texto fica `text-primary` e sublinhado.

### Inconsistências (corrigir) — esqueleto

68. **M068** Sempre, `animate-skeleton-pulse` dura 1,5 s, `ease-in-out`, em loop, só com
    `motion-safe`. As páginas Text field, Select, List item, Key value, Value action, Combobox e
    Timeline dizem "pulso de 1,5 s". Hoje dura 1,4 s. A `List` e o `Avatar`, que usam o mesmo
    utilitário, passam a 1,5 s.

### Lacunas (adicionar) — estado Skeleton dos campos

69. **M069** Quando `TextField`, `TextArea`, `Select` ou `DateField` recebem `loading`, o rótulo e a
    ajuda continuam visíveis. A caixa vira um bloco `bg-hover` com a mesma altura e o mesmo raio do
    tamanho (40/8, 48/12, 56/16; 100/16 no `TextArea`), com `animate-skeleton-pulse`. Não há campo
    focável, e o bloco tem `aria-busy="true"`.
70. **M070** Quando `loading` passa a `false`, o campo volta com o valor recebido e sem mudar de
    altura.

### Lacunas (adicionar) — Alert

71. **M071** Quando `layout="inline"`, o `Alert` fica em linha. O texto (ícone, título e descrição)
    ocupa o espaço livre, as ações ficam à direita com 16px de espaço, e a largura máxima é 720px.
    O padrão é `layout="stacked"`, o Default da tabela, que é o layout de hoje.
72. **M072** Sempre, as ações do `Alert` são botões de 32px de altura, padding 0/12, raio 8 e rótulo
    `f3`, com 8px entre eles: a primeira é Primary (`bg-action-primary`, `text-on-primary`); a
    segunda, Secondary (borda de 1px `border-control`, `text-primary`). Elas ficam alinhadas ao
    título, com recuo de 32px. É o `_atom_core_feedback_button` do Figma. Hoje `actions` recebe
    qualquer nó.
73. **M073** Sempre, o toast com ação mostra um único botão Secondary do critério 72. Hoje `action`
    recebe qualquer nó.

### Lacunas (adicionar) — ListItem

74. **M074** Quando o `ListItem` recebe `loading`, a mídia vira um círculo de 24px, o título vira uma
    barra de 156px de largura (12px de altura no `compact`, 14 nas outras densidades) e o subtítulo
    vira uma barra de 104×10. As barras têm raio 8 e `bg-hover`, com `animate-skeleton-pulse`. O
    chevron e a ação somem, e a altura da densidade se mantém.

### Lacunas (adicionar) — StatCard

75. **M075** Quando o `StatCard` recebe `loading`, o rótulo e o ícone continuam, e o número vira um
    bloco `bg-hover` de raio 8: 134×24 no `medium`, 144×19 no `small`. A raiz recebe
    `aria-busy="true"`, e nenhum "0" ou "—" aparece.
76. **M076** Sempre, o `PeoplePage` passa `loading` aos três `StatCard` enquanto as contagens não
    chegam. Hoje passa o valor "—".
77. **M077** Quando o `StatCard` recebe `href`, ele é um link, e o nome acessível é o rótulo, ou o
    `aria-label` que o consumidor der. Quando recebe `onClick`, ele é um botão, e `pressed` vira
    `aria-pressed`.
78. **M078** Quando o `StatCard` clicável está sob o ponteiro, o fundo é `bg-subtle-hover`. Com o foco
    visível, tem contorno de 2px `focus-ring`.
79. **M079** Quando o `StatCard` é botão com `pressed` (Figma State=Active), o fundo é `bg-surface`,
    com borda de 1px `border-strong`, e um `check` de 20px em `text-primary` aparece a 16px do topo e
    da direita no `medium` e a 12px no `small`.
80. **M080** Quando o `StatCard` recebe `muted`, o número fica `text-secondary`, e o card não é link
    nem botão, mesmo com `href` ou `onClick`.

### Lacunas (adicionar) — Paginator Compact

81. **M081** Quando `variant="compact"`, o `Paginator` mostra só a contagem curta ("1–10 de 108", sem
    "itens") em `p2l` `text-secondary` e as setas anterior e próxima: Button ghost neutral `medium`
    de 48×48, com ícone de 24, a 8px uma da outra. Não há seletor de linhas, números de página nem
    "Ir para página". O padrão é `variant="full"`, o Default da tabela.
82. **M082** Quando a página atual é a primeira, a seta anterior do compacto fica desabilitada; na
    última, a próxima. As setas nunca são escondidas.

### Lacunas (adicionar) — Tabs

83. **M083** Sempre, cada item de `Tabs` aceita `count`. Um número maior que 0 mostra o `CountBadge`
    depois do rótulo, a 6px dele; 0 não mostra nada, pela regra do CountBadge.
84. **M084** Quando os itens das `Tabs` não têm `href` e o componente recebe `value` e `onChange`, as
    `Tabs` são um `role="tablist"`. Cada aba tem `role="tab"`, `aria-selected` e `aria-controls`,
    as setas ← → movem o foco e selecionam, e `Home` e `End` vão à primeira e à última aba. Com
    `href`, continuam links com `aria-current="page"`, e o backoffice continua navegando entre rotas
    (Decided: Tabs nos dois modos).
85. **M085** Quando as `Tabs` passam da largura disponível, elas rolam na horizontal sem quebrar
    linha. Hoje quebram (`flex-wrap`).

### Lacunas (adicionar) — Breadcrumb

86. **M086** Quando o `Breadcrumb` tem mais de 4 itens, os do meio viram um item "…" em `f3` `text-secondary`. Ficam visíveis o primeiro item, as reticências e os dois últimos (Decided: reticências do Breadcrumb). O "…" é um botão com o nome "Mostrar caminho completo", que mostra todos os itens.

### Lacunas (adicionar) — RadioGroup, Select e SearchField (estados do Figma já cobertos)

87. **M087** Sempre, o `RadioGroup` em erro mostra a mensagem em `p2` `text-danger` abaixo das opções,
    e as opções ficam `invalid`, sem mudança. A legenda usa `f2` (Functional/Medium 16/24), sem
    mudança.
88. **M088** Sempre, o `Select` aberto mostra o `check` de 20px em `text-primary` na opção escolhida,
    com fundo `bg-selected`, sem mudança. A busca tem 40px, padding 8/12, ícone `search` de 20 em
    `text-secondary` e placeholder `p1` em `text-secondary`, sem mudança.

### Lacunas (adicionar) — Toast

89. **M089** Sempre, o contêiner de toasts mostra no máximo 2 ao mesmo tempo (`limit={2}`), e os
    seguintes esperam na fila (Figma: "Empilhar mais de 2 toasts" é Don't).

### Lacunas (adicionar) — EmptyState

90. **M090** Sempre, o `EmptyState` com `status="success"` não mostra ações, mesmo recebendo `actions` (Figma: "Positive (sem ações)"), sem mudança.

### Lacunas (adicionar) — campos (Label)

91. **M091** Sempre, o `Label` aceita `optional`, `tooltip`, `size` e `state` (`default`, `error`,
    `success`, `disabled`). O `state` só muda a cor do texto, pelos critérios 10 e 19, e o `Label`
    não depende de molecule nenhuma.

### Lacunas (adicionar) — Field (adornos)

92. **M092** Quando o campo está em erro ou sucesso e já tem `endAdornment`, o ícone de estado vem
    depois do adorno, com 12px de espaço no `medium` e 14 no `large`. Os nós de Error e Validation
    usam `itemSpacing` 12 e 14; o `small` mantém 8.

### Lacunas (adicionar) — SearchField

93. **M093** Quando o `SearchField` está desabilitado, o ícone `search` fica `text-disabled`, e o
    botão de limpar não aparece (sem mudança).

### Lacunas (adicionar) — mapeamento de nomes das existentes

94. **M094** Sempre, `figma-components.md` registra, por molecule existente, o nome do Figma e as
    diferenças aceitas:
    - Alert: Status Positive/Attention/Negative/Neutral = `variant` `success`/`warning`/`error`/`info`;
    - EmptyState: Status Positive/Destructive = `status` `success`/`error`;
    - StatCard: Size Desktop/Mobile = `size` `medium`/`small`; State Active = `pressed`, Muted =
      `muted`, Skeleton = `loading`; `help`, `trend` e `subs` (com o `SubInfo`) existem só no código;
    - Paginator: Type Full/Compact = `variant`; o "Ir para página" é um campo numérico, não o select
      que o Figma desenha;
    - Toast: `info` existe só no código (react-toastify);
    - Tabs: os dois modos (links e tablist);
    - TextField: State Solid = `readOnly`, Validation = `state="success"`, Skeleton = `loading`;
    - Breadcrumb: nome `mol_painel_breadcrumb`.
95. **M095** Sempre, `figma-components.md` registra que o `Select`, o `DateField`, o `ComboBox` e o
    `MultiSelect` são organisms no código e molecules no Figma: os quatro abrem o
    `organisms/BottomSheet` no App, ou o `DatePicker`, que é organism. Registra também que o
    `DateField` é o caso de uso "Data" do TextField (`47:339`), que o `PageHeader` não tem página de
    molecule (não é o TopBar `14248:618` nem o Week navigator `14243:205`) e que o `DatePicker` é o
    organism `#61`.
96. **M096** Sempre, as linhas antigas de `figma-components.md` que apontam nós do artefato Lamb para
    as molecules desta etapa passam a apontar as páginas do Figma: Field e TextField `13625:7806` e
    `13607:2966` → `47:339`; TextArea `13607:3107` → `47:339`; SearchField `13607:3072` → `47:339`;
    Paginator `13607:2572` → `13607:2556`; Toast `13805:425` → `47:343`; Breadcrumb `13601:3774` →
    `13630:19722`; Alert `13792:9332` → `185:4475`; StatCard `13619:2165` → `13619:2134`. As
    linhas "Created in Lamb, no Figma node" de RadioGroup, EmptyState, ListItem e Select passam a
    citar `14171:207`, `47:350`, `14171:206` e `13616:7561`. A linha "Tab (Backoffice
    `141-4446`)" passa a citar `14225:205`.
97. **M097** Sempre, as linhas de `Label` e `HelperText` (`47:339`, `_atom_core_label` e
    `_atom_core_helper_text`) entram na tabela de componentes de `figma-components.md`.
98. **M098** Sempre, `AvatarContent`, `MenuDropdown` e `Navigation` continuam como estão: não têm
    página nesta etapa e ficam para a etapa 4.

### Lacunas (adicionar) — ActionCard (`14291:328`, sets `14291:637` e `14291:722`)

99. **M099** Sempre, `@church/ui/molecules/ActionCard` exporta `ActionCard` e `ActionCardList`. O
    cartão tem padding `p-layout-padding-small`, 12px de espaço, raio 12, fundo `bg-surface` e
    borda de 1px `border-default`. A ordem é: o controle; o ícone opcional de 24px (`iconName`,
    sem ícone por padrão); e uma coluna de texto com 4px de espaço, com o título em `f2`
    `text-primary` e a descrição opcional em `p2` `text-secondary`.
100. **M100** Sempre, `control` aceita `'checkbox' | 'radio' | 'toggle'`, com `'checkbox'` por padrão,
     e reusa o `Checkbox` `medium`, o `Radio` `medium` e o `Toggle` `small`. O cartão inteiro marca
     ou desmarca o controle, porque o rótulo envolve o cartão.
101. **M101** Quando o cartão está selecionado, a borda é de 2px `action-primary`. Sob o ponteiro, o
     fundo é `bg-hover`. Desabilitado, o fundo é `bg-disabled`, com borda de 1px `border-default`,
     mesmo selecionado, e o cartão não reage. O foco visível usa o anel global de 2px `focus-ring`
     com 2px de afastamento.
102. **M102** Sempre, o `ActionCardList` empilha os cartões com 12px de espaço
     (`direction="vertical"`, padrão). Com `direction="horizontal"`, põe os cartões lado a lado,
     com larguras iguais e 12px de espaço.
103. **M103** Quando os cartões são `radio`, o `ActionCardList` é um `role="radiogroup"` com um
     `name` comum. As setas movem a escolha, como nos radios nativos, e o nome acessível vem do
     `aria-label` ou do `aria-labelledby` do consumidor.

### Lacunas (adicionar) — ComboBox (`14253:205`, set `14253:265`)

104. **M104** Sempre, `@church/ui/organisms/ComboBox` mostra o rótulo em `f3` `text-primary`, a 4px
     da caixa. A caixa tem altura mínima de 48, padding 8/12, raio 12, 4px de espaço, fundo
     `bg-surface` e borda de 1px `border-control`. Os escolhidos viram chips dentro da caixa,
     quebrando linha, antes do texto de busca. O chevron `expand_more` de 24px fica à direita e
     vira `expand_less` quando a lista abre. Aberta, a borda é `border-emphasis`.
105. **M105** Sempre, cada chip mede 24px de altura, com padding 0/4/0/8, 4px de espaço, raio 6 e
     fundo `bg-selected`. O rótulo usa `p2` `text-primary`. O botão de remover mede 20×20, com
     raio 6, ícone `close` de 16 e nome "Remover {rótulo}". Os chips seguem a ordem da escolha e
     nunca cortam o texto com reticências.
106. **M106** Sempre, o campo de busca usa `p2`, e o placeholder "Buscar e adicionar" fica em
     `text-placeholder`. Digitar filtra a lista pelo começo das palavras, sem acento e sem
     diferença de maiúsculas. Sem resultado, a lista mostra "Nenhum item encontrado".
107. **M107** Sempre, a lista aberta tem padding 4, raio 12, borda de 1px `border-default`, fundo
     `bg-surface`, sombra `shadow-elevation-high-bottom` e a camada `LAYER.floating`. Cada opção
     tem 40px, padding 0/12, 8px de espaço, raio 8 e texto `p2` `text-primary`. As escolhidas
     mostram `check` de 20px à direita, e a opção ativa tem `bg-hover`.
108. **M108** Quando a lista está aberta, `Enter` marca ou desmarca a opção ativa. `Backspace` com o
     campo de busca vazio tira o último chip, e `Esc` fecha a lista. O campo tem
     `role="combobox"`, e a lista é um `role="listbox"` com `aria-multiselectable="true"`.
109. **M109** Quando a lista abre no App (mesma regra `auto` do `Select`), ela aparece num
     `BottomSheet` em vez do popover.
110. **M110** Quando o `ComboBox` recebe `loading`, o rótulo fica, e a caixa vira um bloco `bg-hover`
     de 48px com raio 12 e `animate-skeleton-pulse`.
111. **M111** Sempre, o `ComboBox` aceita `control`, `name` e `rules` do react-hook-form, com valor
     `string[]`, como o `Select`.

### Lacunas (adicionar) — DayPicker (`14243:741`, set `14288:499`)

112. **M112** Sempre, `@church/ui/molecules/DayPicker` mostra uma faixa de 7 dias (`days={7}`,
     padrão) ou de 5 (`days={5}`), sem espaço entre eles. Cada dia tem 44px de largura: a letra do
     dia da semana em `f4` `text-secondary`, 4px de espaço e um círculo de 44px com o número em
     `f2` `text-primary`.
113. **M113** Quando o dia é hoje, o círculo tem anel de 2px `border-control`. Quando é o
     escolhido, o círculo é `bg-action-primary`, e o número fica `text-on-primary`. Só um dia fica
     escolhido por vez (`value` e `onChange` com `ISODate`).
114. **M114** Quando `header` é `true` (o padrão é `false`), uma linha acima dos dias mostra o
     IconButton transparent neutral `small` `chevron_left`, o mês em `f3` `text-primary` e o
     `chevron_right`, com 8px de espaço. A linha fica a 12px dos dias, e as setas trocam a semana
     (`onWeekChange`).
115. **M115** Sempre, cada dia é um botão. O escolhido tem `aria-pressed="true"`, e hoje tem
     `aria-current="date"`. O nome acessível é a data por extenso, no formato que o `DatePicker` já
     usa.

### Lacunas (adicionar) — FormGroup (`14251:1243`, componente `14251:1519`)

116. **M116** Sempre, `@church/ui/molecules/FormGroup` mostra o título em `f1` (Functional/Large
     18/28) `text-primary`, a 16px dos campos. Os campos ficam em duas colunas, com 16px de espaço,
     no Painel desktop, e numa coluna no mobile (`data-viewport="mobile"`) e no App.
117. **M117** Sempre, o `FormGroup` tem `role="group"` e `aria-labelledby` no título.

### Lacunas (adicionar) — KeyValue (`14285:1166`, sets `14285:1195` e `14285:1196`)

118. **M118** Sempre, `@church/ui/molecules/KeyValue` exporta `KeyValue` e `KeyValueList`. O
     `KeyValueList` é um `<dl>`, e cada `KeyValue` é um par `<dt>`/`<dd>`.
119. **M119** Sempre, o `KeyValue` com `density="compact"`, o padrão do Figma, usa o rótulo em `p3`
     `text-secondary` e o valor em `p2l` `text-primary`, sem padding e sem divisor. Em
     `layout="horizontal"` (padrão), rótulo e valor ficam nas pontas, com
     `gap-content-gap-large`. Em `layout="vertical"`, o rótulo fica acima, com 2px de espaço.
120. **M120** Sempre, o `KeyValue` com `density="default"` tem padding 12/0, e o rótulo e o valor
     usam `p1`. Em `layout="horizontal"`, o espaço é `gap-content-gap-large`; em
     `layout="vertical"`, 4px. Um divisor de 1px `border-default` fica embaixo (`divider`, padrão
     `true`).
121. **M121** Sempre, no `KeyValueList`, o último `KeyValue` não tem divisor.
122. **M122** Quando o `KeyValue` recebe `iconName`, um ícone de 20px em `text-secondary` aparece 8px
     antes do rótulo.
123. **M123** Quando o `KeyValue` recebe `loading`, o rótulo fica, e o valor vira um bloco
     `bg-hover` de raio 8, com 64×14 no `default` e 64×12 no `compact`, e
     `animate-skeleton-pulse`.

### Lacunas (adicionar) — MultiSelect (`14248:1255`, set `14248:1328`)

124. **M124** Sempre, o gatilho de `@church/ui/organisms/MultiSelect` é o Button ghost neutral
     `small` com o rótulo ("Status") e o ícone final `expand_more` de 16px. Com escolhas, o rótulo
     mostra a contagem ("Status (2)"). Aberto, o ícone vira `expand_less`. O gatilho tem
     `aria-expanded` e `aria-haspopup="true"`.
125. **M125** Quando há ao menos uma escolha, ou a lista está aberta, o gatilho mantém a aparência
     Active do Button ghost: `bg-subtle`, contorno interno de 1px `border-strong` e texto
     `text-action-hover`.
126. **M126** Sempre, o popover tem padding 12, 8px de espaço, raio 12, borda de 1px
     `border-default`, fundo `bg-surface`, sombra `shadow-elevation-high-bottom` e a camada
     `LAYER.floating`. As opções são `Checkbox` `small` em linhas de 44px. O Button transparent
     neutral `small` "Limpar" aparece no fim, só com ao menos uma escolha.
127. **M127** Quando `variant="list"` (o padrão é `"button"`), as mesmas opções e o "Limpar" aparecem
     embutidos, com 8px de espaço, sem gatilho nem popover. É o uso dentro de modal.
128. **M128** Quando a lista reabre, as opções marcadas vêm primeiro. Com mais de 10 opções, um
     `SearchField` `small` aparece no topo e filtra pelo mesmo critério do `ComboBox`.
129. **M129** Quando abre no App, as opções aparecem num `BottomSheet` com o botão "Ver resultados".
     A escolha só se aplica (`onChange`) ao tocar nele. No Painel, cada clique já aplica.

### Lacunas (adicionar) — SegmentedControl (`14239:205`, set `14239:332`)

130. **M130** Sempre, `@church/ui/molecules/SegmentedControl` tem um trilho `bg-subtle` com padding 4,
     4px de espaço e raio 12. As opções têm a mesma largura e ocupam o trilho todo.
131. **M131** Sempre, cada opção mede 36px de altura no `size="medium"` (padrão) e 44 no `"large"`,
     com padding 0/12, 8px de espaço, raio 10 e rótulo em `f3`, sem quebra de linha.
132. **M132** Quando a opção é a escolhida, ela tem fundo `bg-surface`, sombra
     `shadow-elevation-low-bottom` e rótulo `text-primary`. As outras usam `text-secondary`, sem
     fundo.
133. **M133** Sempre, o controle é um `role="radiogroup"`. Cada opção é um `role="radio"` com
     `aria-checked`, e as setas movem o foco e escolhem, com tabindex itinerante. Aceita de 2 a 4
     opções.
134. **M134** Quando uma opção recebe `count` maior que 0, o `CountBadge` aparece depois do rótulo.

### Lacunas (adicionar) — Step (`14357:205`, set `14357:269`)

135. **M135** Sempre, `@church/ui/atoms/Step` mostra o marcador entre as linhas de 2px de antes e de
     depois, e o rótulo abaixo, a 6px. No `size="medium"` (padrão), o marcador mede 40px e o
     rótulo usa `f3`. No `"small"`, mede 32 e o rótulo usa `f4`.
136. **M136** Quando `state="done"`, o marcador é `bg-action-primary`, com borda de 1,5px
     `action-primary` e `check` em `text-on-primary` (18px no `medium`, 14 no `small`). As duas
     linhas são `bg-action-primary`, e o rótulo fica `text-secondary`.
137. **M137** Quando `state="current"`, o marcador é `bg-surface`, com borda de 2px `action-primary`.
     O número usa `f3` (`f4` no `small`) em `text-primary`, e o rótulo também fica `text-primary`.
     A linha de depois é `border-control`.
138. **M138** Quando `state="upcoming"`, o marcador é `bg-surface`, com borda de 1,5px
     `border-control`. O número e o rótulo ficam `text-secondary`, e as linhas são `border-control`.
139. **M139** Quando `state="error"`, o marcador é `bg-danger-subtle`, com borda de 1,5px
     `danger-solid`, e o número e o rótulo ficam `text-danger`.
140. **M140** Sempre, a largura de borda de 1,5px vem de um alias no `styles.css`, porque a escala do
     Tailwind só gera larguras inteiras. Nenhum valor arbitrário entra.

### Lacunas (adicionar) — Stepper (`14357:205`, componente `14357:270`)

141. **M141** Sempre, `@church/ui/molecules/Stepper` mostra o resumo "Etapa {n} de {total} ·
     {rótulo}" em `f3` `text-primary` (`summary`, padrão `true`), a 12px das etapas. As etapas usam
     o `Step`, de 2 a 6.
142. **M142** Sempre, a primeira etapa não tem linha antes, e a última não tem linha depois. As
     etapas antes de `current` são `done`, as depois são `upcoming`, e as listadas em `errorSteps`
     são `error`.
143. **M143** Sempre, a etapa atual tem `aria-current="step"`, e as etapas ficam numa lista ordenada
     (`<ol>`).

### Lacunas (adicionar) — TimelineItem (`14254:205`, set `14254:325`)

144. **M144** Sempre, `@church/ui/atoms/TimelineItem` tem recuo de 16px à esquerda para o trilho. A
     área do conteúdo tem padding 12, 16px de espaço, raio 12 e altura mínima de 44px. O texto tem
     4px de espaço: o título em `f2` `text-primary`, com o `Badge` opcional a 8px (`badge`); o
     detalhe em `p2` `text-secondary`. A meta em `p2` `text-secondary` fica à direita.
145. **M145** Sempre, o trilho é uma linha de 2px `border-strong`, que passa pelo nó de 12px. Quando
     o item é `current`, o nó é preenchido de `positive-solid`. Nos outros, o nó é `bg-surface` com
     borda de 2px `border-strong`.
146. **M146** Quando o item é link ou botão (`href` ou `onClick`), sob o ponteiro a área ganha
     `bg-hover`, e com o foco visível ganha contorno de 2px `focus-ring`.
147. **M147** Quando o item recebe `loading`, o título vira um bloco de 124×24, o selo vira um de
     47×24, o detalhe vira um de 121×10 e a meta vira um de 64×10. Os blocos têm raio 8 e
     `bg-hover`. O trilho e o nó continuam.

### Lacunas (adicionar) — Timeline (`14254:205`, componente `14254:326`)

148. **M148** Sempre, `@church/ui/molecules/Timeline` empilha os `TimelineItem` sem espaço entre
     eles, para o trilho ficar contínuo. O primeiro não tem trilho acima, e o último não tem
     trilho abaixo.
149. **M149** Quando há mais de 5 itens, a `Timeline` mostra os 5 primeiros e o Button transparent
     neutral `small` "Ver todos ({total})", com recuo de 16px e 4px acima (`onShowAll`). Com 5 ou
     menos, o botão não aparece.
150. **M150** Sempre, a `Timeline` é uma lista (`<ol>`), e cada item é um `<li>`.

### Lacunas (adicionar) — Upload (`14171:208`, set `14177:583`)

151. **M151** Sempre, `@church/ui/molecules/Upload` com `variant="dropzone"` (padrão) mostra o rótulo
     em `p1` `text-primary`, a 8px da área. A área tem padding 24, 8px de espaço, raio 12, fundo
     `bg-surface` e borda tracejada de 1px `border-control`. Dentro dela ficam o ícone
     `upload_file` de 32px, a instrução "Arraste o arquivo aqui ou escolha no computador" em `p2l`,
     com "escolha no computador" em `text-link`, e o `hint` de formatos em `p3` `text-secondary`.
152. **M152** Sempre, "escolha no computador" é um botão que abre o seletor de arquivos nativo (`input
type="file"`, com `accept` e `multiple` repassados). Soltar arquivos na área chama
     `onFilesSelect(files)` com os mesmos `File[]`.
153. **M153** Quando o ponteiro está sobre a área, o fundo é `bg-hover`. Quando um arquivo é
     arrastado sobre ela (Figma State=Drag), a borda é tracejada de 2px `accent-solid`, o fundo é
     `bg-accent-subtle`, e a instrução vira "Solte para enviar" em `p2l` `text-accent`.
154. **M154** Quando o `Upload` recebe `error`, a borda da área é `danger-solid`, e a mensagem aparece
     abaixo dela em `p3` `text-danger`, ligada por `aria-describedby`.
155. **M155** Quando o `Upload` está desabilitado, a área tem fundo `bg-disabled` e borda
     `border-default`. Rótulo, instrução e formatos ficam `text-disabled`, soltar arquivos não faz
     nada, e a lista de arquivos não aparece.
156. **M156** Sempre, cada arquivo de `files` é uma linha com padding 12, 12px de espaço, raio 12,
     borda de 1px `border-default` e fundo `bg-surface`. A linha tem: uma miniatura de 48px, raio
     8, `bg-hover` e ícone `description` de 24; o nome em `f3l` `text-primary`; e a meta em `p3`.
     As linhas ficam a 8px umas das outras.
157. **M157** Quando o arquivo está `done`, a meta mostra o `check_circle` de 16px e o tamanho em
     `text-secondary`. O botão transparent neutral `small` `delete_outline` tem o nome "Remover
     {nome}" e chama `onRemove(id)`.
158. **M158** Quando o arquivo está `uploading`, a meta mostra a barra de progresso de 200px de
     largura (o `Progress` linear no tamanho novo de trilha 6px, Decided: tamanhos do Upload) e a
     porcentagem em `p3`
     `text-secondary`. O botão `close` tem o nome "Cancelar envio de {nome}" e chama
     `onRemove(id)`.
159. **M159** Quando `variant="button"`, o `Upload` mostra o Button ghost neutral `small` "Anexar
     arquivo", com o ícone inicial `upload_file`, e o `hint` em `p3` `text-secondary` a 12px. Os
     arquivos aparecem abaixo, como no critério 156.
160. **M160** Quando `variant="avatar"`, o `Upload` mostra o `Avatar` no tamanho novo de 64px (Decided:
     tamanhos do Upload),
     com as iniciais em `h3` `text-secondary` sobre `bg-hover`, ou a foto. A 16px ficam o Button
     ghost neutral `small` "Trocar foto" e o Button transparent neutral `small` "Remover", com 8px
     de espaço; "Remover" só aparece com foto.

### Lacunas (adicionar) — ValueAction (`14250:205`, set `14288:783`)

161. **M161** Sempre, `@church/ui/molecules/ValueAction` mostra o valor em `p2` `text-primary` e, a
     4px, os botões IconButton transparent neutral `small` de 40px, com ícone de 16px em
     `text-action`. O botão de máscara aparece com `mask` (padrão `true`); o de copiar, com `copy`
     (padrão `true`).
162. **M162** Quando `mask` é `true`, o componente começa mascarado e mostra `maskedValue`. O botão
     tem o ícone `visibility` e o nome "Mostrar {label}". Desmascarado, mostra `value`, o ícone
     `visibility_off` e o nome "Ocultar {label}", com `aria-pressed` refletindo o estado.
163. **M163** Quando o botão "Copiar {label}" é ativado e `navigator.clipboard.writeText(value)`
     resolve, o ícone vira `check` em `text-positive` por 2000ms, contados da última cópia, e
     `onCopy` é chamado. Se a promessa rejeitar, o ícone continua `content_copy`, `onCopy` não é
     chamado, e `onCopyError` recebe o erro.
164. **M164** Quando o `ValueAction` recebe `loading`, o valor vira um bloco de 103×10, com raio 8 e
     `bg-hover`. Os botões somem, e a altura de 40px se mantém.

### Lacunas (adicionar) — BulkAction (`14247:205`, set `14247:245`)

165. **M165** Sempre, `@church/ui/atoms/BulkAction` é um botão de 40px de altura, com padding 0/12,
     8px de espaço e raio 12. Tem o ícone opcional de 20px e o rótulo em `f3`, os dois em
     `text-inverse`. Sob o ponteiro, o fundo é `bg-neutral-100`.
166. **M166** Quando `color="destructive"`, o ícone e o rótulo ficam `text-red-33`. Desabilitado, os
     dois ficam `text-neutral-67`, e o botão não reage nem muda de fundo.
167. **M167** Quando o `BulkAction` tem só ícone (o "Limpar" com `close`), ele exige `aria-label`.
     Quando tem `chevron` (o "Mais"), mostra `expand_more` de 20px depois do rótulo.

### Lacunas (adicionar) — BulkActionBar (`14247:205`, set `14247:569`)

168. **M168** Sempre, `@church/ui/molecules/BulkActionBar` tem 56px de altura, padding 8/8/8/16, 8px
     de espaço, raio 16, fundo `bg-neutral-999` e sombra `shadow-elevation-high-bottom`. A
     contagem (`count`, que decide o critério 197, e o texto `label`, por exemplo "3 selecionados") usa `h5` `text-inverse`. As ações ficam a 4px
     umas das outras, e o "Limpar" (`onClear`, nome "Limpar seleção") fica no fim.
169. **M169** Quando a barra recebe mais de 3 ações, mostra as 3 primeiras e um `BulkAction`
     "Mais", com chevron, que abre o `MenuDropdown` com as restantes. A barra aceita até 4 ações.
170. **M170** Sempre, com `size="small"` (Figma Mobile), a barra ocupa a largura toda. O padrão é
     `size="medium"` (Desktop). As ações destrutivas vêm por último, na ordem recebida.

### Lacunas (adicionar) — PasswordStrength (`14250:753`, set `14250:780`)

171. **M171** Sempre, `@church/ui/molecules/PasswordStrength` mostra três segmentos de 4px de
     altura, com 4px de espaço e raio 8, e um texto em `p3` `text-secondary` 4px abaixo. Os
     segmentos ocupam a largura do contêiner.
172. **M172** Sempre, com `level="empty"` (padrão), os três segmentos são `border-default`, e o texto é
     "Use 8 caracteres ou mais, com letra e número.". Com `"weak"`, o primeiro segmento tem a cor
     de `text-danger`, e o texto é "Senha fraca". Com `"medium"`, os dois primeiros têm a cor de
     `text-attention`, e o texto é "Senha média". Com `"strong"`, os três têm a cor de
     `text-positive`, e o texto é "Senha forte". As cores de preenchimento vêm de aliases no
     `styles.css`, sem valor arbitrário.
173. **M173** Sempre, o texto do nível tem `aria-live="polite"` e é anunciado quando o `level` muda.

### Lacunas (adicionar) — PhotoZoom (`14254:973`, set `14254:1016`)

174. **M174** Sempre, `@church/ui/molecules/PhotoZoom` com `src` mostra o `Avatar` `xLarge` (80px) e,
     no canto inferior direito, o botão de ampliar: um círculo de 24px `bg-action-primary`, com
     anel de 2px `bg-surface` e ícone `search` de 16 em `text-on-primary`. O nome do botão é
     "Ampliar foto de {name}". Sem `src`, mostra só o `Avatar`, sem botão.
175. **M175** Quando o avatar ou o botão é ativado, abre sobre o scrim `bg-scrim` um quadro com
     padding 16, 8px de espaço, raio 16, fundo `bg-surface` e sombra
     `shadow-elevation-deep-high-bottom`. No quadro ficam o nome em `f3` `text-primary`, o
     IconButton transparent neutral `small` `close` ("Fechar") e a foto inteira (`object-contain`)
     com no máximo 640×480 e raio 12.
176. **M176** Quando o quadro está aberto, `Esc`, o botão fechar e o clique no scrim fecham o quadro,
     e o foco volta ao avatar. O quadro tem `role="dialog"`, `aria-modal="true"` e a camada do
     `useModalLayer`.

### Lacunas (adicionar) — WeekNavigator (página Painel `14243:205`, set `14243:239`)

177. **M177** Sempre, `@church/ui/molecules/WeekNavigator` mostra o IconButton ghost neutral `small`
     `chevron_left` ("Semana anterior"), o `label` ("Semana de 28/09 a 04/10") em `f3`
     `text-primary`, centralizado em 184px de largura fixa, e o `chevron_right` ("Próxima semana"),
     com 8px de espaço.
178. **M178** Quando `current` é `true` (padrão), a seta da próxima semana fica desabilitada. Quando é
     `false`, aparece depois dela o Button transparent neutral `small` "Esta semana", que chama
     `onCurrentWeek`.
179. **M179** Sempre, o rótulo tem `aria-live="polite"` e é anunciado quando muda.

### Lacunas (adicionar) — TopBar (`14248:618`, set `14286:512`)

180. **M180** Sempre, `@church/ui/molecules/TopBar` é um `<header>` de 56px, com padding 0/2, 4px de
     espaço e fundo `bg-page`. Tem o `leading` (0 ou 1 IconButton transparent neutral `medium` de
     48px, voltar ou fechar), o bloco de título e o `trailing` (até 3 IconButton).
181. **M181** Sempre, o título usa `h4` (Headline/Small 16/24) `text-primary` num `<h1>` (Decided:
     título da TopBar), e o `subtitle` opcional usa `p3` `text-secondary`. Com `align="center"`
     (padrão), o bloco de título fica centralizado; com `"left"`, alinhado à esquerda.
182. **M182** Quando `scrolled` é `true`, a barra ganha borda inferior de 1px `border-default`.

### Lacunas (adicionar) — tokens e utilitários que as novas pedem

183. **M183** Sempre, os utilitários de cor que as molecules novas pedem resolvem para os semânticos
     do Figma nos quatro modos: `bg-accent-subtle`, `border-accent-solid`, `border-danger-solid`,
     `border-positive-solid`, `border-action-primary`, `bg-danger-subtle` e os preenchimentos de
     `text-danger`, `text-attention` e `text-positive` (critério 172). O que faltar entra como alias
     no `styles.css`.

### Lacunas (adicionar) — RHF nas molecules novas de formulário

184. **M184** Sempre, `SegmentedControl`, `ActionCardList` (com `radio` ou `checkbox`) e `MultiSelect`
     aceitam `control`, `name` e `rules` do react-hook-form, como os campos existentes. Sem
     `name`, funcionam controlados por `value` e `onChange`.

### Lacunas (adicionar) — exportação e Storybook das novas

185. **M185** Sempre, cada componente novo resolve pelos `exports` do pacote no caminho do seu tier:
     `atoms/{Label,HelperText,Step,TimelineItem,BulkAction}`,
     `molecules/{ActionCard,DayPicker,FormGroup,KeyValue,SegmentedControl,Stepper,Timeline,Upload,
ValueAction,BulkActionBar,PasswordStrength,PhotoZoom,WeekNavigator,TopBar}` e
     `organisms/{ComboBox,MultiSelect}`.
186. **M186** Sempre, cada componente novo tem uma story por variante e estado do set do Figma, além
     dos casos de uso da página.
187. **M187** Sempre, as histórias de ActionCard, DayPicker, SegmentedControl, Stepper, Timeline,
     Upload, ValueAction, WeekNavigator e TopBar usam dados sintéticos com valores evidentemente
     falsos ("Pessoa Exemplo", "000.000.000-00"), nunca dados reais.

### Lacunas (adicionar) — critérios por componente novo: estado vazio e bordas

188. **M188** Quando o `ComboBox` não tem escolhas, mostra só o placeholder, sem chips (Figma
     State=Empty).
189. **M189** Quando o `MultiSelect` não tem escolhas, o rótulo do gatilho não mostra contagem, e o
     "Limpar" não aparece.
190. **M190** Sempre, a `Timeline` mostra os itens na ordem recebida, sem reordenar. "Mais recente em cima" é responsabilidade de quem monta a lista.
191. **M191** Sempre, o valor do `KeyValue` aceita `ReactNode`, para receber um `ValueAction` (caso de uso "CPF mascarado no drawer" da página Value action).
192. **M192** Quando o `Stepper` recebe `current` fora de 1 a `steps.length`, ele usa o valor mais
     próximo dentro do intervalo e não quebra.
193. **M193** Quando o `DayPicker` recebe `value` fora da semana mostrada, nenhum dia aparece
     escolhido.
194. **M194** Quando o `SegmentedControl` recebe menos de 2 ou mais de 4 opções, ele renderiza as que
     recebeu, e a story documenta o limite de 2 a 4.
195. **M195** Quando o `Upload` recebe `files` vazio, a lista de arquivos não aparece.
196. **M196** Quando o `PhotoZoom` recebe `src` que falha ao carregar, o `Avatar` volta às iniciais
     (comportamento do `Avatar`), e o botão de ampliar some.
197. **M197** Quando `count` é 0, a `BulkActionBar` não renderiza (Figma Don't: "Abrir sem seleção").
198. **M198** Quando o `ValueAction` recebe `mask={false}` e `copy={false}`, mostra só o valor.
199. **M199** Sempre, o nível do `PasswordStrength` aparece no texto, e não só na cor dos segmentos (Figma: "Sempre com texto … A cor acompanha, nunca substitui").
200. **M200** Quando o `ActionCard` não recebe `description` (Figma `◇ Description` desligado), a coluna de texto mostra só o título.
201. **M201** Sempre, as setas do `WeekNavigator` ficam no mesmo lugar quando o rótulo muda, porque o rótulo tem 184px fixos, também com texto mais curto.
202. **M202** Sempre, os slots `leading` e `trailing` da `TopBar` têm a mesma largura (96px nos nós), e com `align="center"` o título fica centralizado na barra, também sem `leading`.
203. **M203** Quando o `FormGroup` recebe um único campo, ele ocupa só a primeira coluna.
204. **M204** Quando o `Stepper` tem `summary={false}`, o resumo não aparece, e a etapa atual
     continua com `aria-current="step"`.
205. **M205** Quando o `TimelineItem` não tem `href` nem `onClick`, ele não é focável e não tem hover.

### Lacunas (adicionar) — documentação, links e notas do designer

206. **M206** Sempre, `parameters.design` das stories aponta a página do Figma, e `figma-links.spec.ts`
     cobre todas:
     - existentes: Alert `185-4475`, Breadcrumb `13630-19722`, EmptyState `47-350`, ListItem
       `14171-206`, Paginator `13607-2556`, RadioGroup `14171-207`, Select `13616-7561`, StatCard
       `13619-2134`, Tabs `14225-205`, Toast `47-343`;
     - família de campos: TextField, TextArea, SearchField, Field, DateField, Label e HelperText
       `47-339`;
     - novas: ActionCard `14291-328`, ComboBox `14253-205`, DayPicker `14243-741`, FormGroup
       `14251-1243`, KeyValue `14285-1166`, MultiSelect `14248-1255`, SegmentedControl
       `14239-205`, Step e Stepper `14357-205`, TimelineItem e Timeline `14254-205`, Upload
       `14171-208`, ValueAction `14250-205`, BulkAction e BulkActionBar `14247-205`,
       PasswordStrength `14250-753`, PhotoZoom `14254-973`, WeekNavigator `14243-205` e TopBar
       `14248-618`.
207. **M207** Sempre, `packages/docs/figma-components.md` e `docs/figma/links.md` listam os mesmos nós
     do critério 206, com o caminho de import novo de cada componente (critérios 1 a 3 e 185).
208. **M208** Sempre, `figma-components.md` registra, por molecule nova, o nome do Figma e as
     diferenças aceitas:
     - `mol_core_combobox` = `ComboBox`;
     - `mol_painel_week_navigator` = `WeekNavigator`;
     - `mol_app_top_bar` = `TopBar`;
     - `mol_painel_bulk_action_bar` = `BulkActionBar`;
     - `atom_painel_bulk_action` = `BulkAction`;
     - Danger e Destructive = `color="destructive"`;
     - Desktop e Mobile = `size` `medium` e `small`;
     - Type List do MultiSelect = `variant="list"`;
     - Size Compact e Default do KeyValue = `density`;
     - Direction do ActionCardList = `direction`;
     - Masked do ValueAction = estado interno com `mask`;
     - State Skeleton = `loading`;
     - Level do PasswordStrength = `level`;
     - Week Current e Past = `current`.
209. **M209** Sempre, `.tasks/lamb-notas-para-o-designer.md` ganha uma seção da etapa 3 com as
     contradições internas do Figma lidas nesta auditoria:
     - Text field: o Default da tabela é Medium (48px), e o do componente é Large (56px);
     - Select: o Default de State da tabela é Enabled, e o do componente é Open;
     - Toast: a descrição e o histórico dizem `elevation/high/bottom`, e o nó usa
       `elevation/low/bottom`; o gap é 8 no Positive e 12 nos outros; a tabela de tokens ainda
       cita `positive/subtle` e a barra `positive/solid`, que saíram;
     - Breadcrumb: a descrição diz raio 8, e o nó usa `radius/md` (10);
     - Key value: a tabela diz Body/Medium e `content/gap/default` para o Compact, e os nós usam
       Body/X Small, Body/Small Long e `content/gap/large`; o Size não está na tabela;
     - Combobox: o Enabled tem borda `border/control`, e o Open tem `border/emphasis`, ao contrário
       do Text field;
     - Timeline: o Don't cita `atom_core_progress Steps`, que virou o Stepper;
     - Week navigator: o Don't cita `mol_core_date_field` (saiu) e `mol_app_day_picker` (hoje
       `mol_core_day_picker`);
     - Upload: o avatar de 64px e a trilha de 6px não existiam no Avatar e no Progress e entraram
       nos atoms (Decided: tamanhos do Upload);
     - Text field: no Hover, o rótulo tem opacidade 0,9;
     - os `gap` de 6px (rótulo e caixa do Medium, rótulo do Step) e o padding 6 do Small ficam fora
       da regra J1 da página Espaçamento.
210. **M210** Sempre, `docs/figma/links.md` ganha a seção "Molecules" com as 27 páginas da etapa
     (`#32` a `#58`), e cada linha leva o componente do código.

### Invariantes de entrega

As invariantes abaixo valem para toda a entrega e não têm número próprio; cada critério as cumpre.

- Cada componente criado ou alterado tem spec colocalizada e story com o link do critério 206,
  variantes via `tv`, cores de tokens (nenhuma rampa crua onde o Figma usa um semântico) e nenhum
  valor arbitrário de Tailwind.
- O nome de cada teste começa pela tag do critério (`M001`…`M210`). Toda prova de classe confere
  que a classe gera CSS pelo padrão `declOf`. Uma asserção negativa testa uma classe por
  `not.toHaveClass`.
- Comentários novos só com `why:`, `hazard:` ou `invariant:`, em no máximo 5 linhas, sem narrar o
  código.
- Os consumidores em `packages/ui` e `apps/backoffice` compilam e passam nos testes com as mudanças
  de caminho e de API, e `npm run verify` termina verde.

## Out of scope

- Conteúdo do `DatePicker` (calendário de mês): é o organism `#61` da etapa 4. Aqui só muda o tier
  (critério 3).
- `AvatarContent`, `MenuDropdown` e `Navigation`: não têm página nesta etapa e ficam para a etapa 4
  (Menu, Navigation `#67`).
- `PageHeader`: não tem página de molecule. O TopBar (`14248:618`) é a barra do App, e a página
  Painel (`14243:205`) é o Week navigator. Fica para a etapa 4 ou 5, com o Page template.
- Posição da `BulkActionBar` sobre a tabela, ligação com a seleção da `Table` e confirmação da ação
  destrutiva: são do organism Table (`#69`), na etapa 4.
- `FilterBar` usar `MultiSelect`, e telas do backoffice adotarem as molecules novas: a auditoria
  cobre o design system, não as telas. Só os consumidores de API alterada são ajustados.
- Estado de erro por arquivo do Upload (`_mol_core_upload_file` Status=Error) e estados Hover,
  Focus e Disabled de `_atom_core_tab`, `_atom_core_segment` e `_atom_core_day`: ficam nas seções
  "Private parts", fora do recorte lido. As Tabs usam os tokens da tabela "Color tokens" da página
  (critério 55).
- Ponto de compromisso (`◇ Event`) do DayPicker: as seções lidas não mostram o nó. Ele é lido numa
  reauditoria e construído depois (Decided: `◇ Event` do DayPicker).
- Tamanho Small 40 no Painel e Medium 48 no App ("Do" do Text field): é decisão de tela, fica para
  as telas.
- Cálculo da força da senha: o Figma só define a apresentação. O nível vem do consumidor.
- Envio real dos arquivos do Upload: o componente só recebe `files` com estado e progresso.
- Regra J1 de espaçamento: os valores seguem os nós; as exceções vão para as notas do designer
  (critério 209).

## Observable

| Surface                        | Decision                                  | Landing                                                     |
| ------------------------------ | ----------------------------------------- | ----------------------------------------------------------- |
| campos (`TextField` e família) | enabled, hover, focus, filled, disabled   | 6, 7, 10, 11, 20, 21, 22                                    |
| campos                         | erro e sucesso                            | 8, 9, 19, 22                                                |
| campos                         | carregando                                | 69, 70                                                      |
| campos                         | somente leitura                           | 14                                                          |
| `Select`                       | aberto, vazio de busca                    | 24, 25, 26, 88; existing - "Nenhum resultado para …"        |
| `Alert`                        | quatro status, fechar                     | 32 a 36                                                     |
| `Toast`                        | três status, ação, fechar, tempo          | 37 a 41, 73, 89                                             |
| `Toast`                        | variante `info`                           | 37, 38, 39 (sem ícone), 40                                  |
| `EmptyState`                   | Page, Inline, Compact                     | 43 a 46                                                     |
| `ListItem`                     | hover, pressed, focus, selected, disabled | 47, 49; existing - hover, pressed e foco                    |
| `ListItem`                     | carregando                                | 74                                                          |
| `StatCard`                     | carregando, clicável, ativo, atenuado     | 75 a 80                                                     |
| `Paginator`                    | lista vazia                               | 60; existing - página 1 atual sem alvo                      |
| `Paginator`                    | mobile                                    | 81, 82                                                      |
| `Tabs`                         | atual, hover, disabled, contagem, teclado | 54, 55, 83, 84                                              |
| `Breadcrumb`                   | mais de 4 níveis                          | 86                                                          |
| `RadioGroup`                   | erro, disabled                            | 51, 87                                                      |
| `ActionCard`                   | selected, hover, focus, disabled          | 101                                                         |
| `ComboBox`                     | vazio, aberto, sem resultado, carregando  | 106, 107, 110, 188                                          |
| `MultiSelect`                  | vazio, ativo, aberto, App                 | 125, 126, 129, 189                                          |
| `DayPicker`                    | hoje, escolhido, fora da semana           | 113, 193                                                    |
| `KeyValue`                     | vazio, carregando                         | 123, 191                                                    |
| `Stepper`                      | done, current, upcoming, error            | 136 a 139, 142                                              |
| `Timeline`                     | vazio, mais de 5, carregando              | 147, 149, 190                                               |
| `Upload`                       | hover, drag, erro, disabled, vazio        | 153, 154, 155, 195                                          |
| `Upload`                       | erro por arquivo                          | n/a - fora do recorte lido (Out of scope)                   |
| `ValueAction`                  | mascarado, copiado, falha ao copiar       | 162, 163                                                    |
| `ValueAction`                  | carregando                                | 164                                                         |
| `PasswordStrength`             | quatro níveis                             | 172, 173                                                    |
| `PhotoZoom`                    | sem foto, foto que falha, aberto, fechar  | 174, 176, 196                                               |
| `WeekNavigator`                | semana atual e passada                    | 178                                                         |
| `TopBar`                       | rolada, sem leading                       | 182, 202                                                    |
| `BulkActionBar`                | mais de 3 ações, sem seleção              | 169, 197                                                    |
| ação destrutiva                | confirmação                               | n/a - molecules não executam a ação; quem confirma é a tela |
| documentação                   | links e mapeamento                        | 94 a 97, 206 a 210                                          |

## Swept

- validation: 60, 172, 192, 193, 194, 199
- failure modes: 163 (cópia rejeitada), 196 (foto que falha); existing - `Avatar` volta às
  iniciais
- idempotency and retry: n/a - componentes de apresentação; o envio do Upload e a cópia não são
  repetidos pelo componente
- authorization: n/a - sem dado nem ação protegida
- concurrency and ordering: 163 (o "copiado" conta a partir da última cópia), 105 (chips na ordem
  da escolha), 89 (fila de toasts)
- data lifecycle: n/a - nada é persistido
- external-dependency failure: 163 (`navigator.clipboard`); n/a para o seletor de arquivos nativo,
  que não falha de forma observável
- state transitions: 70, 84, 113, 125, 129, 153, 162, 163, 176, 178
- observability: n/a - o repositório não tem telemetria de UI

## Impact

| Front       | What changed                                                                                                                                                                                                                                         |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| domain      | termo existente: `TextField`, `TextArea`, `SearchField`, `Field` mudam de caminho (`atoms` → `molecules`). Quem importa hoje: `LoginPage`, `MemberFormDialog`, `PeoplePage`, `Select`, `DateField`, `PageJumpField`, stories e `figma-links.spec.ts` |
| domain      | novo termo: `Label` e `HelperText` - rótulo e ajuda dos campos, em `@church/ui/atoms/*`; `TextField/components` some. Quem importa hoje: `Select`, `DateField`, `RadioGroup`, `SearchField`, `TextArea`, `Checkbox`                                  |
| domain      | termo existente: `DatePicker` muda de caminho (`molecules` → `organisms`). Quem importa hoje: `DateField`, `styles.spec.ts`, stories e `figma-links.spec.ts`                                                                                         |
| domain      | termo existente: `Alert.actions` e `Toast.action` deixam de aceitar qualquer nó (critérios 72 e 73). Quem usa hoje: nenhum consumidor de produção                                                                                                    |
| domain      | termo existente: padrões trocados (`Select` `large`, `EmptyState` `page`, `ListItem` `compact`). Quem omite a prop hoje: `MemberFormDialog` (Select, ajustado), `PeoplePage` (EmptyState), nenhum ListItem fora de `List`                            |
| domain      | termo existente: `toast` de `react-toastify` usado direto. Quem usa hoje: `lib/http.ts` e `LoginPage`, que passam ao `toast` do DS (critério 42)                                                                                                     |
| domain      | novo termo: `loading` - estado Skeleton do Figma; já existe no `Avatar` e passa a valer em campos, `Select`, `ListItem`, `StatCard`, `KeyValue`, `ValueAction`, `TimelineItem` e `ComboBox`                                                          |
| domain      | novos termos: 16 molecules e 3 atoms (critério 185), cada um no caminho do seu tier                                                                                                                                                                  |
| domain      | valores trocados sem trocar nome: caixa `small` de 32 para 40 (Paginator, LoginPage `size="small"`), bordas e cores dos campos, Toast opaco, Tabs em linha, StatCard `bg-subtle` com Number, pulso 1,4 → 1,5 s (List e Avatar)                       |
| stored data | nada a migrar                                                                                                                                                                                                                                        |

## Decided

| Decision                            | Shape                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Alternative rejected                                                                                                                                                                                                |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tier da família de campos           | pastas `molecules/{TextField,TextArea,SearchField,Field}`, export `./molecules/*`; pastas de `atoms` removidas                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Manter em `atoms`: contraria o Figma (`#46`, `_mol_core_text_field`), e a composição (Label, HelperText, Icon) não pede tier acima                                                                                  |
| Rótulo e ajuda como atoms           | `atoms/Label` e `atoms/HelperText` (um só `HelperText`, com `state` `'default' \| 'error' \| 'success'`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Deixar em `molecules/TextField/components`: o `Checkbox` (atom) importaria uma molecule, contra a direção do atomic design; o Figma os trata como atoms privados                                                    |
| Tier do DatePicker                  | pasta `organisms/DatePicker`; o conteúdo fica para a etapa 4 (`#61`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Mover só na etapa 4: o usuário pôs o `DatePicker` no escopo desta etapa, e a regra de tier é seguir o Figma                                                                                                         |
| Organisms por composição            | `Select` e `DateField` ficam em `organisms`; `ComboBox` e `MultiSelect` nascem em `organisms/{ComboBox,MultiSelect}`, porque os quatro abrem o `organisms/BottomSheet` (ou o `DatePicker`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Molecules, como no Figma: uma molecule importaria um organism                                                                                                                                                       |
| Nomes e caminhos das novas          | `molecules/{ActionCard (+ActionCardList), DayPicker, FormGroup, KeyValue (+KeyValueList), SegmentedControl, Stepper, Timeline, Upload, ValueAction, BulkActionBar, PasswordStrength, PhotoZoom, WeekNavigator, TopBar}`, `atoms/{Step, TimelineItem, BulkAction}`, `organisms/{ComboBox, MultiSelect}`                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Nomes do Figma com prefixo (`mol_painel_week_navigator`) ou a página "Painel": não dizem o que o componente é; ActionCardList e KeyValueList em pastas próprias: dobram pastas para um contêiner sem estado próprio |
| `loading` como estado Skeleton      | prop booleana `loading`, já usada pelo `Avatar`; liga `aria-busy` e `animate-skeleton-pulse`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `state="skeleton"` ou `skeleton`: o `state` dos campos é erro/sucesso, e o repositório já tem `loading`                                                                                                             |
| Ações do Alert e do Toast           | `Alert.actions?: [{ label: string; onClick: () => void }, { label; onClick }?]` (Primary e Secondary, critério 72); `ToastProps.action?: { label: string; onClick: () => void }` (Secondary); botão interno de 32px                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Continuar com `ReactNode`: deixa o consumidor pôr o Button de 40px, que o Figma trocou em 15/11/2026 ("botões grandes pesavam nesse contexto")                                                                      |
| Literais das props novas            | `ActionCard.control` `'checkbox' \| 'radio' \| 'toggle'`; `ActionCardList.direction` `'vertical' \| 'horizontal'`; `KeyValue.density` `'compact' \| 'default'`, `layout` `'horizontal' \| 'vertical'`; `MultiSelect.variant` `'button' \| 'list'`; `Paginator.variant` `'full' \| 'compact'`; `Alert.layout` `'stacked' \| 'inline'`; `SegmentedControl.size` e `Step.size` `'medium' \| 'large'` e `'medium' \| 'small'`; `Step.state` `'done' \| 'current' \| 'upcoming' \| 'error'`; `Upload.variant` `'dropzone' \| 'button' \| 'avatar'`; `PasswordStrength.level` `'empty' \| 'weak' \| 'medium' \| 'strong'`; `BulkAction.color` `'neutral' \| 'destructive'`; `BulkActionBar.size` `'medium' \| 'small'`; `TopBar.align` `'center' \| 'left'`; `DayPicker.days` `7 \| 5` | Nomes do Figma (`Type`, `Status`, `Desktop`/`Mobile`, `Size=Compact`): o repositório já nomeia esses conceitos (`variant`, `color`, `size`, `density` do ListItem)                                                  |
| API do Upload                       | `files: { id: string; name: string; size: string; status: 'uploading' \| 'done'; progress?: number }[]`, `onFilesSelect(files: File[])`, `onRemove(id)`, `label`, `hint`, `error`, `accept`, `multiple`, `disabled`, `variant`; para `avatar`: `src`, `initials`, `onRemove`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | O Upload enviar os arquivos: prende o componente a um cliente HTTP, e o Figma só define a apresentação                                                                                                              |
| Pulso do Skeleton                   | `--animate-skeleton-pulse: skeleton-pulse 1.5s ease-in-out infinite`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Manter 1,4 s: as sete páginas de molecules com Skeleton dizem 1,5 s                                                                                                                                                 |
| Sombra do Toast                     | `shadow-elevation-low-bottom`, o efeito aplicado no nó `13805:425`; a divergência com a descrição vai para as notas (critério 209)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | `elevation/high/bottom` da descrição: o que renderiza no Figma é o efeito do nó                                                                                                                                     |
| Raio do item do Breadcrumb          | `rounded-10` (`radius/md` ligado ao nó `_atom_painel_breadcrumb_item`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Raio 8 da descrição: o nó liga a variável `radius/md`                                                                                                                                                               |
| `SubInfo`, `help`, `trend` e `subs` | ficam no `StatCard` como "existe só no código" (critério 94)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Remover, como o histórico do Figma ("sem sub info e helper"): o usuário decidiu que nenhum componente do código é apagado por faltar no Figma                                                                       |
| Tabs nos dois modos                 | visual Linha (critérios 52 a 55, 83, 85) com e sem `href`: com `href`, links com `aria-current="page"`, e o backoffice continua navegando entre rotas; sem `href`, `role="tablist"` (critério 84). Usuário, 01/12/2026                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Só `tablist`: o backoffice teria de trocar a navegação de Pessoas; só o visual: perde o teclado WAI-ARIA que o Figma pede                                                                                           |
| Tamanhos do Upload                  | o `Progress` ganha um tamanho com trilha de 6px e o `Avatar` um de 64px, nos atoms; o `Upload` reusa os dois (critérios 158 e 160). O nome de cada tamanho segue a regra do repo (`small`/`medium`/`large`…) e é registrado em `Landing` no lote que os constrói. Usuário, 01/12/2026                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Reusar o tamanho mais próximo (4px e 56px): perde fidelidade; desenhar dentro do Upload: duplica os atoms                                                                                                           |
| Toast `info`                        | caixa opaca dos critérios 37, 38 e 40, sem ícone. Usuário, 01/12/2026                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Ícone `info` em `text-primary`: inventa um ícone que o Figma não desenha                                                                                                                                            |
| `◇ Event` do DayPicker              | o `DayPicker` sai sem `events`; o nó privado `_atom_core_day` é lido numa reauditoria, e o ponto é construído depois (Out of scope). Usuário, 01/12/2026                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Construir agora com o `PulseDot` sem pulso: adivinha um nó que não foi lido                                                                                                                                         |
| Reticências do Breadcrumb           | acima de 4 níveis: o primeiro item, "…" e os dois últimos; o "…" é um botão que mostra o caminho completo (critério 86). Usuário, 01/12/2026                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Primeiro, "…" e o último, com "…" só texto: perde níveis para quem usa teclado                                                                                                                                      |
| Título da TopBar                    | `<h1>` (critério 181). Usuário, 01/12/2026                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Prop `headingLevel`, como no `EmptyState`: a barra nomeia a tela do App, e a prop abriria um nível que ninguém usa                                                                                                  |

## Sources

- Figma `7I9GnO3cTPpaJPOUfFsI9t`, páginas de molecules, lidas em 01/12/2026 pela Plugin API
  (somente leitura), só nas seções Documentation, Components e Use cases - **binding for the
  interface**:
  - ActionCard `14291:328` (sets `14291:637`, `14291:722`);
  - Alert `185:4475` (`13792:9332`);
  - ComboBox `14253:205` (`14253:265`);
  - DayPicker `14243:741` (`14288:499`);
  - EmptyState `47:350` (`14176:654`);
  - FormGroup `14251:1243` (`14251:1519`);
  - KeyValue `14285:1166` (`14285:1195`, `14285:1196`);
  - ListItem `14171:206` (`14175:852`);
  - MultiSelect `14248:1255` (`14248:1328`);
  - RadioGroup `14171:207` (`14175:525`);
  - SegmentedControl `14239:205` (`14239:332`);
  - Select `13616:7561` (`14173:655`);
  - Stepper `14357:205` (`14357:269`, `14357:270`);
  - Tabs `14225:205` (`14225:495`);
  - TextField `47:339` (`13607:2966`, `13607:3107`, `13607:3072`);
  - Timeline `14254:205` (`14254:325`, `14254:326`);
  - Toast `47:343` (`13805:425`);
  - Upload `14171:208` (`14177:583`);
  - ValueAction `14250:205` (`14288:783`);
  - Breadcrumb `13630:19722` (`13601:3774`);
  - BulkActionBar `14247:205` (`14247:569`, `14247:245`);
  - Paginator `13607:2556` (`14104:297`);
  - PasswordStrength `14250:753` (`14250:780`);
  - PhotoZoom `14254:973` (`14254:1016`);
  - StatCard `13619:2134` (`13619:2165`);
  - Painel/WeekNavigator `14243:205` (`14243:239`);
  - TopBar `14248:618` (`14286:512`).
- Trechos que decidem comportamento, citados literalmente:
  - Combobox: "Enter marca ou desmarca; Backspace no campo vazio tira o último chip; Esc fecha. No
    celular abre em org_core_bottom_sheet."; "Busca filtra pelo começo das palavras, sem acento.
    Chips na ordem da escolha. Sem resultado: Nenhum item encontrado."
  - Multi select: "No celular as opções abrem em org_core_bottom_sheet com Ver resultados"; "Com
    mais de 10 opções ganha busca no topo. Marcados primeiro ao reabrir."; "Mostre Limpar só com
    seleção."; "Aplicar a cada clique no celular" (Don't).
  - Toast: "Some em 5 s; com ação, 8 s."; "Empilhar mais de 2 toasts" (Don't).
  - Tabs: "WAI-ARIA tablist: setas ← →, Home e End; conteúdo da aba ativa logo abaixo"; "No
    celular as abas rolam na horizontal."; "Para navegar entre páginas (use o menu lateral)"
    (Don't use).
  - Breadcrumb: "O último item é a página atual e não é link. Mais de 4 níveis: os do meio viram
    reticências."
  - Value action: "Copiado mostra o check verde por 2 s e um toast avisa."; "Mostrar dado sensível
    aberto por padrão" (Don't).
  - Password strength: "O texto é anunciado ao mudar (aria-live)."
  - Photo zoom: "Esc, ✕ ou clique fora fecham e o foco volta ao avatar. Sem foto (iniciais) não há
    o que ampliar".
  - Week navigator: "Nunca deixe avançar para o futuro. O rótulo diz o intervalo completo … e é
    lido pelo leitor de tela quando muda."; "O rótulo tem largura fixa de 184".
  - Timeline: "Mais recente em cima. Até 5 à vista; o resto em Ver todos (N)."
  - Stepper: "o resumo repete a etapa atual em texto para leitores de tela".
  - Text field e outros: "bg/hover · radius/sm (radius/full em mídia) · pulso de 1,5 s".
- `.tasks/figma-audit-foundations.md` (etapa 1, `e056e80`) e `.tasks/figma-audit-atoms.md` (etapa
  2, `334d204`): tokens, temas, `LAYER`, `TYPOGRAPHY_VARIANTS`, o Button e os atoms que as
  molecules reusam, e os itens que o `Out of scope` delas manda para a etapa 3 (tier dos campos,
  `scrollbar` no Select, Progress no Upload, cartão e espaço do RadioGroup).
- Decisões do usuário para esta etapa (prompt do orquestrador, 01/12/2026): Figma como fonte de
  verdade; tier do Figma, salvo composição; convenções de props do repo; Default da tabela
  Properties; Upload agora; nenhum componente apagado; reuso antes de criar; API pública pode
  mudar com os consumidores ajustados; MVP na decisão delegada.

This task is the record of decision. If a linked document diverges, ask before building.

## Unresolved

None. As 6 perguntas `open` foram respondidas pelo usuário em 01/12/2026 e estão em `Decided`.
