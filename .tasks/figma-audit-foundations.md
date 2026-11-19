# Etapa 1 — Foundations: alinhar tokens e fundações do `@church/ui` ao Figma Lamb

> Build this with **tlc-implement**.
> Every criterion below becomes a check with a proof, referenced by its number. Nothing under
> `Unresolved` gets settled while building.

## Intent

As fundações do Figma Lamb (`7I9GnO3cTPpaJPOUfFsI9t`) foram refeitas entre 13 e 15/11/2026, e o
código ficou para trás. Hoje, `@church/tokens` e `packages/ui/src/styles.css` têm:

- um único par claro/escuro, enquanto o Figma define quatro temas (Painel e App, claro e escuro).
  O destaque muda por plataforma: preto no Painel, azul no App;
- fundo de tela cinza (`#F0F0F2`), contrariando a decisão de 13/11/2026: fundo branco;
- bases de alfa com outra matiz (`#3388FF` contra `blue/50` `#4994FF`, e assim por diante), um
  primitivo errado (`pink33` igual a `pink50`) e sombras de uma camada em preto, em vez das duas
  camadas grafite `#101828`;
- 21 tokens semânticos e 4 estilos de texto ausentes, um tamanho de 11px que o Figma proíbe,
  drawer de 650 em vez de 1000, transição padrão de 300ms em vez de 200 e menus na camada 30, não
  na 52;
- logo com 2 dos 5 lockups.

Quem traduz Figma em código nas etapas 2 a 5 sairia de valores errados e criaria cada componente
sobre tokens que não existem. A fonte não traz números de impacto.

Com a entrega, os tokens e utilitários do `@church/ui` reproduzem as variáveis, estilos de texto
e estilos de efeito do Figma nos quatro temas, selecionados por `data-theme` e `data-platform` no
`<html>`. Painel Light segue como padrão. Os atoms de fundação ganham o que o Figma desenhou:
`Typography` (4 estilos), `Logo` (3 lockups) e `Icon` (cor herdada). O Storybook passa
a alternar a plataforma, e a documentação de mapeamento passa a apontar os nós novos.

Mudanças visíveis no backoffice, todas exigidas pelo Figma: fundo de página branco, sombras mais
suaves, bases de alfa novas, drawer mais largo, transições de 200ms e ícones sem cor explícita na
cor do texto ao lado.

50 critérios ativos em 17 slices (7 de inconsistência, 7 de lacuna, 1 de invariantes e 2 de reauditoria, com os critérios 41 a 52; 31 e 32 retirados pelo usuário) · 7 one-way
doors (+3 decididas pelo usuário) · 0 open, 0 block

## Criteria

Os valores vêm das variáveis e estilos lidos pela Plugin API em 18/11/2026 (ver Sources). "Os
quatro modos" são, nesta ordem: Painel Light (sem atributo), Painel Dark (`data-theme="dark"`),
App Light (`data-platform="app"`) e App Dark (os dois atributos), aplicados no `<html>`.

### Inconsistências (corrigir) — cores primitivas e alfas

1. Sempre, `colors.pink33` vale `#FC97A9` (Figma `pink/33`), e `bg-pink-33` resolve `#FC97A9` em
   Painel Light. Os outros 67 valores de rampa já batem com o Figma (verificado em 18/11) e não
   mudam.
2. Sempre, a base de alfa de cada rampa é a cor do Figma: neutral `#A3ACBD`, red `#E03116`,
   orange `#EE6F2F`, yellow `#F4BF01`, lime `#A8C02E`, green `#30BA53`, cyan `#33C9B9`, blue
   `#4994FF`, indigo `#4441D8`, purple `#A54ED2` e pink `#DA3655`. Assim, `bg-blue-alpha/10`
   resolve `#4994FF` a 10%, e o mesmo vale para `/20` e `/40` e para as demais matizes, nos
   quatro modos.
3. Sempre, os semânticos de alfa usam as bases novas nos quatro modos: `bg-hover` `#A3ACBD` a 10%,
   `bg-selected` `#A3ACBD` a 20%, `bg-accent-subtle` `#4994FF` a 10%, `bg-positive-subtle`
   `#30BA53` a 10%, `bg-danger-subtle` `#E03116` a 10% e `bg-attention-subtle` `#F4BF01` a 10%.
   `bg-scrim` segue `#27272F` a 60%.

### Inconsistências (corrigir) — fundo de página

4. Sempre, `bg-page` resolve `#FEFEFE` em Painel Light e App Light e `#27272F` em Painel Dark e
   App Dark (Figma `bg/page` → `surface/001`), e não mais `#F0F0F2` / `#101015`.
5. Dado o `MemberDrawer` do backoffice (`apps/backoffice/app/(panel)/people/MemberDrawer.tsx`),
   então o bloco `dl` de dados usa `bg-subtle`, não `bg-page`. É o "bloco do drawer" do Figma
   `bg/subtle`. Nenhum outro uso de `bg-page` no código fica como bloco cinza.

### Inconsistências (corrigir) — tipografia

6. Sempre, `typography.size` não tem a chave `10` (11px), e o tema não gera `text-size-10`. O
   menor tamanho é 12px (`text-size-25`), conforme a regra do Figma: "nada fica abaixo de 12".

### Inconsistências (corrigir) — tamanho do drawer

7. Sempre, `size.drawer` vale 1000 (Figma `size/drawer`), e `w-drawer` resolve 1000px. O Drawer
   `mode="modal"` mantém o limite `max-w-drawer-modal` (`100% - 48px`).

### Inconsistências (corrigir) — elevação

8. Sempre, cada utilitário de sombra resolve as duas camadas do estilo de efeito do Figma. Todas
   as camadas usam cor `#101828` e spread 0. Formato de cada camada: x y blur alfa.

   | Utilitário                          | Estilo Figma                 | Camada 1  | Camada 2     |
   | ----------------------------------- | ---------------------------- | --------- | ------------ |
   | `shadow-elevation-low-bottom-12`    | `elevation/low/low-bottom`   | 0 1 2 5%  | 0 2 4 4%     |
   | `shadow-elevation-low-low-above`    | `elevation/low/low-above`    | 0 -1 2 5% | 0 -2 4 4%    |
   | `shadow-elevation-low-low-left`     | `elevation/low/low-left`     | -1 0 2 5% | -2 0 4 4%    |
   | `shadow-elevation-low-low-right`    | `elevation/low/low-right`    | 1 0 2 5%  | 2 0 4 4%     |
   | `shadow-elevation-low-bottom-24`    | `elevation/low/bottom`       | 0 1 2 4%  | 0 4 12 6%    |
   | `shadow-elevation-low-above`        | `elevation/low/above`        | 0 -1 2 4% | 0 -4 12 6%   |
   | `shadow-elevation-low-left`         | `elevation/low/left`         | -1 0 2 4% | -4 0 12 6%   |
   | `shadow-elevation-low-right`        | `elevation/low/right`        | 1 0 2 4%  | 4 0 12 6%    |
   | `shadow-elevation-high-bottom`      | `elevation/high/bottom`      | 0 2 4 4%  | 0 10 28 8%   |
   | `shadow-elevation-high-above`       | `elevation/high/above`       | 0 -2 4 4% | 0 -10 28 8%  |
   | `shadow-elevation-high-left`        | `elevation/high/left`        | -2 0 4 4% | -10 0 28 8%  |
   | `shadow-elevation-high-right`       | `elevation/high/right`       | 2 0 4 4%  | 10 0 28 8%   |
   | `shadow-elevation-deep-high-bottom` | `elevation/deep/high/bottom` | 0 4 8 5%  | 0 20 48 12%  |
   | `shadow-elevation-deep-high-above`  | `elevation/deep/high/above`  | 0 -4 8 5% | 0 -20 48 12% |
   | `shadow-elevation-deep-high-left`   | `elevation/deep/high/left`   | -4 0 8 5% | -20 0 48 12% |
   | `shadow-elevation-deep-high-right`  | `elevation/deep/high/right`  | 4 0 8 5%  | 20 0 48 12%  |

### Inconsistências (corrigir) — movimento e camadas

9. Sempre, `--default-transition-duration` vale 200ms (Figma `motion/duration/base`: hover), e não
   300ms.
10. Sempre, `animate-drawer-in` (entrada do Drawer) dura 280ms com
    `cubic-bezier(0.32, 0.72, 0, 1)` (Figma `motion/duration/slow` + `motion/easing/panel`), e não
    250ms `ease-out`.
11. Sempre, os menus e popovers que flutuam sobre a tela ficam na camada 52 (Figma `z/floating`),
    e não na 30: o painel do `MenuDropdown`, o pop-up do `NavItem` colapsado e os popovers de
    `Select` e `DateField`.
12. Sempre, o contêiner de toasts (`ToastContainer` de `@church/ui/molecules/Toast`) fica na
    camada 60 (Figma `z/toast`). Hoje, fica no 9999 padrão do react-toastify. Drawer (41), Dialog
    (50) e BottomSheet (55) já batem com o Figma e não mudam.

### Inconsistências (corrigir) — cor do ícone

13. Dado um `Icon` sem `color`, então ele herda a cor do texto ao redor (`currentColor`), sem
    classe de cor própria. É a regra do Figma Icons: o ícone pega a cor do rótulo ao lado. Com
    `color`, a classe da cor é mantida.
14. Dado um `Icon` com `disabled` e sem `color`, então ele usa `text-disabled`: `#A3ACBD` em
    Painel Light, `#868F9D` em Painel Dark. Hoje, usa `text-neutral-33`.

### Lacunas (adicionar) — semânticos de cor

15. Sempre, existem os semânticos abaixo, com o valor de Painel Light / Painel Dark (App Light e
    App Dark repetem os valores do Painel da mesma aparência):
    - `text-placeholder`: `#868F9D` / `#A3ACBD`;
    - `text-on-solid`: `#FFFFFF` / `#27272F`;
    - `border-emphasis`: `#C1C8D3` / `#686F7A`;
    - `border-strong`: `#A3ACBD` / `#868F9D`.
16. Sempre, existem os estados dos sólidos, com Painel Light / Painel Dark:
    - `bg-accent-solid-hover`: `#2558A1` / `#84B7FF`;
    - `bg-accent-solid-pressed`: `#193C6E` / `#BDD8FF`;
    - `bg-positive-solid-hover` e `bg-positive-solid-pressed`: `#165527` / `#AFE9BE`;
    - `bg-danger-solid-hover`: `#AA2511` / `#F99D8F`;
    - `bg-danger-solid-pressed`: `#761A0C` / `#FCCBC4`.
17. Sempre, existem os fundos neutros e de destaque, com o mesmo valor nos quatro modos:
    `bg-subtle` (`#A3ACBD` a 10%), `bg-subtle-hover` (`#A3ACBD` a 20%), `bg-highlight` (`#F4BF01`
    a 40%) e `bg-highlight-subtle` (`#F4BF01` a 20%).
18. Sempre, existem os tokens de marca e vidro, com o mesmo valor nos quatro modos:
    - `text-on-brand` `#FFFFFF`;
    - `text-on-brand-secondary` `#FFFFFF` a 92%;
    - `bg-glass` `#FFFFFF` a 12%;
    - `bg-glass-pressed` `#FFFFFF` a 20%;
    - `border-glass` `#FFFFFF` a 36%;
    - `border-glass-divider` `#FFFFFF` a 24%;
    - as cores de gradiente `brand-gradient-start` `#0158E5` e `brand-gradient-end` `#007EEC`,
      para `from-*` e `to-*`.
19. Sempre, existem as cores de gráfico (Figma `chart/*`), com Painel Light / Painel Dark:
    - `chart-series-1`: `#3175D4` / `#4994FF`;
    - `chart-series-2`: `#A54ED2` / `#C076E5`;
    - `chart-series-3`: `#008578` / `#00A696`;
    - `chart-series-4`: `#DA3655` / `#F7617D`;
    - `chart-series-5`: `#EE6F2F` / `#BE5826`;
    - `chart-series-6`: `#279644` / `#30BA53`;
    - `chart-grid`: igual a `border-default`;
    - `chart-axis`: igual a `border-strong`;
    - `chart-label`: igual a `text-secondary`.

### Lacunas (adicionar) — quatro temas

20. Sempre, os oito semânticos de plataforma resolvem nos quatro modos (Painel Light | Painel Dark
    | App Light | App Dark):

    | Utilitário                          | Painel L      | Painel D      | App L         | App D         |
    | ----------------------------------- | ------------- | ------------- | ------------- | ------------- |
    | `bg-action-primary`                 | `#27272F`     | `#FFFFFF`     | `#3175D4`     | `#4994FF`     |
    | `bg-action-primary-hover`           | `#474B53`     | `#DEE1E8`     | `#2558A1`     | `#84B7FF`     |
    | `bg-action-primary-pressed`         | `#686F7A`     | `#C1C8D3`     | `#193C6E`     | `#BDD8FF`     |
    | `text-on-primary`                   | `#FFFFFF`     | `#27272F`     | `#FFFFFF`     | `#FFFFFF`     |
    | anel de foco (`outline-focus-ring`) | `#27272F`     | `#FFFFFF`     | `#3175D4`     | `#4994FF`     |
    | `text-action`                       | `#686F7A`     | `#C1C8D3`     | `#3175D4`     | `#4994FF`     |
    | `text-action-hover`                 | `#27272F`     | `#FFFFFF`     | `#2558A1`     | `#84B7FF`     |
    | `bg-action-subtle`                  | `#A3ACBD` 10% | `#A3ACBD` 10% | `#4994FF` 10% | `#4994FF` 10% |

21. Sempre, `data-platform="app"` só muda os oito semânticos do critério 20. Todos os outros
    utilitários de cor resolvem igual no Painel e no App da mesma aparência. Por exemplo,
    `bg-accent-solid` é `#3175D4` em Painel Light e em App Light, e `text-primary` é `#27272F`
    nos dois. As rampas genéricas invertem só com `data-theme="dark"`.
22. Se `data-platform` tiver valor diferente de `app`, ou não existir, então o tema resolvido é o
    do Painel. Sem `data-theme` nem `data-platform` no `<html>`, o resultado é Painel Light, que é
    o caso do backoffice: `apps/backoffice/app/layout.tsx` não muda.
23. Sempre, `@church/ui/models` exporta `PlatformEnum` com `PANEL = 'panel'` e `APP = 'app'`. A
    barra do Storybook ganha um seletor "Platform" (Panel/App) ao lado do "Theme". Ao trocar a
    plataforma, o decorator põe `data-platform="app"` no `<html>` (App) ou o remove (Panel), sem
    recarregar a story. As quatro combinações ficam visíveis em qualquer story.

### Lacunas (adicionar) — tipografia

24. Sempre, `Typography` aceita mais quatro variantes, além das 16 de hoje (todas sem caixa alta
    forçada):
    - `f3l` (Functional/Small Long): Inter 500 14/20, `<span>`;
    - `p2l` (Body/Small Long): Inter 400 14/20, `<p>`;
    - `n1` (Number/Large): Oswald 500 32/40, `<span>`;
    - `n2` (Number/Medium): Oswald 500 24/32, `<span>`.

    Os tamanhos vêm de tokens; o 32 entra em `packages/tokens`, e nenhum valor é arbitrário.

25. Sempre, as 16 variantes de hoje continuam iguais aos estilos do Figma:
    - Display L/M/S: Oswald 700, caixa alta, 36/40, 30/36 e 24/30;
    - Headline XL/L/M/S/XS: Inter 600, 30/36, 24/28, 20/28, 16/24 e 14/16;
    - Functional L/M/S/XS: Inter 500, 18/28, 16/24, 14/16 e 12/16;
    - Body L/M/S/XS: Inter 400, 18/28, 16/24, 14/16 e 12/16.

    A spec cobre as 20 variantes contra esses valores.

### Lacunas (adicionar) — logo

26. Sempre, `Logo` aceita `variant` `vertical`, `horizontalStacked` e `acronym`, além de `full` e
    `symbol`. Cada um desenha a arte da variante Light do Figma, com anel em `brand-red`,
    `brand-blue` e `brand-teal` e logotipo em `currentColor`:
    - `vertical`: `14078:1285`, `viewBox` 67×52;
    - `horizontalStacked`: `14078:1357`, `viewBox` 79×41;
    - `acronym`: `14078:1429`, `viewBox` 122×41.

    A altura padrão continua 40px (`h-10`), e a proporção é a do `viewBox`. O nome acessível
    padrão (`label`) passa a ser "Igreja Batista Filadélfia de Canoas" em todos os lockups (hoje
    "Igreja Batista Filadélfia"); um `label` passado continua vencendo.

27. Sempre, a story do `Logo` mostra os cinco lockups em fundo claro e em fundo escuro. No escuro,
    o contêiner define o texto em `text-on-brand`, e só o logotipo muda de cor (Figma "Background
    Dark"). `full` e `symbol` não mudam.

### Lacunas (adicionar) — layout

28. Sempre, `@church/tokens` exporta os 12 tokens da coleção `layout` com os quatro modos do
    Figma. O CSS publica cada um como variável. O valor padrão é o de Painel Desktop, e o de App
    vale sob `[data-platform="app"]`:

    | Variável                   | Painel Desktop | App  |
    | -------------------------- | -------------- | ---- |
    | `--layout-padding-large`   | 32px           | 24px |
    | `--layout-padding-default` | 24px           | 16px |
    | `--layout-padding-small`   | 16px           | 16px |
    | `--layout-gap-large`       | 32px           | 24px |
    | `--layout-gap-default`     | 24px           | 24px |
    | `--layout-gap-small`       | 16px           | 16px |
    | `--content-gap-large`      | 16px           | 16px |
    | `--content-gap-default`    | 12px           | 12px |
    | `--content-gap-small`      | 8px            | 8px  |
    | `--text-gap-large`         | 8px            | 8px  |
    | `--text-gap-default`       | 4px            | 8px  |
    | `--text-gap-small`         | 0px            | 0px  |

    Os valores de Painel Tablet e Painel Mobile ficam nos dados do pacote:
    - Tablet: padding large 32 e default 24; gap large 32 e default 24; text gap default 4;
    - Mobile: padding large 24 e default 16; gap large 24 e default 16; text gap default 4.

    O tema expõe as variáveis como utilitários de espaçamento sem valor arbitrário.

### Lacunas (adicionar) — movimento e camadas

29. Sempre, `@church/tokens` exporta `motion` e `layer`:
    - `motion`: durations fast 150, base 200 e slow 280; easing panel
      `cubic-bezier(0.32, 0.72, 0, 1)`;
    - `layer`: drawer 41, dialog 50, floating 52, sheet 55 e toast 60.

    O CSS publica as durações e o easing como variáveis, e `ease-panel` é um utilitário que
    resolve `cubic-bezier(0.32, 0.72, 0, 1)`.

30. Sempre, os valores de camada nos componentes vêm de `layer`. As camadas 41, 50, 52, 55 e 60
    usadas pelo Drawer, Dialog, menus, BottomSheet e Toast são as do token, e uma spec compara
    as classes com `layer`.

### Lacunas (adicionar) — critérios 31 e 32 retirados

31. Retirado do escopo por decisão do usuário em 2026-11-18 (ver Out of scope).
32. Retirado do escopo por decisão do usuário em 2026-11-18 (ver Out of scope).

### Lacunas (adicionar) — documentação e links

33. Sempre, a tabela Foundations de `docs/figma/links.md` lista os dez nós do pedido:
    - Templates `14037:1743`;
    - Cores `14194:718`;
    - Tipografia `14069:223`;
    - Logo `14079:205`;
    - Espaçamento `14070:223`;
    - Radius `14071:223`;
    - Sizes `14072:206`;
    - Elevations `14073:389`;
    - Motion `14074:206`;
    - Icons `14288:34306`.
34. Sempre, `parameters.design` aponta os nós novos: `Logo.stories.tsx` para `14079:205`,
    `Typography.stories.tsx` para `14069:223` e `Icon.stories.tsx` para `14288:34306`.
    `src/figma-links.spec.ts` tem as linhas de Logo, Typography e Icon com esses nós, e passa.
35. Sempre, `packages/docs/figma-components.md` documenta o mapeamento:
    - **Text styles:** os 20 estilos do Figma, cada um com sua variante.
    - **Semantic tokens:** cada semântico com os valores de Painel Light, Painel Dark, App Light e
      App Dark.
    - **Variables:** as coleções `dimension` e `layout`, com space em passos de 4px do Tailwind,
      size (`size/control/sm` → `h-10`, `size/chip` → `h-8`, `size/touch-target` → 44px),
      motion, z e layout.
    - **Radius:** a tabela ganha `3xl` 32px → `rounded-4xl` e `full` → `rounded-full`.
36. Sempre, `packages/docs/color-system.md` descreve as três camadas (primitivo, genérica,
    semântica) e os quatro temas pelos dois atributos. Cita o caminho do CSS gerado
    `@church/tokens/styles/root.css`, não o `colors.css` inexistente de hoje.

### Invariantes de entrega

37. Sempre, as specs de `styles.spec.ts` resolvem cada valor de cor dos critérios 1 a 4 e 15 a 21
    nos modos indicados, compilando o `styles.css` real com Tailwind. Não basta comparar o
    arquivo TS.
38. Sempre, nenhum arquivo de `packages/ui/src` ou `apps/backoffice` usa `text-size-10`, nem um
    utilitário removido ou renomeado por esta task. `npm run verify` passa em todos os
    workspaces.
39. Sempre, nenhum valor de cor, sombra, duração, camada ou tamanho desta task entra como valor
    arbitrário do Tailwind ou cor inline. Tudo nasce em `packages/tokens` e é mapeado no `@theme`
    (regra do lint e Princípio IV).
40. Sempre, cada componente cujo arquivo esta task altera tem spec atualizada e passando.
    Componentes nessa situação: `Icon`, `Logo`, `Typography`, `MenuDropdown`, `NavItem`,
    `Select`, `DateField`, `Toast` e `Drawer`, se a classe mudar, e qualquer spec que afirme
    classes de cor antigas.

### Reauditoria (ciclo 2) — inconsistências (corrigir)

A reauditoria do passo 5, feita em 18/11/2026 sobre o código já corrigido, achou três
inconsistências. O usuário mandou corrigir as três na etapa 1. Os valores vêm da tabela
"Components" e dos tokens de plataforma de Temas (`14194:719`), da tabela "Size" do Logo
(`14079:205`) e das regras de Icons (`14288:34306`). Os valores de cor são os do critério 20.

41. Dado um `Button` com `color="neutral"` e `variant="filled"` (Figma High Neutral), então:
    - o fundo é `bg-action-primary` e o texto `text-on-primary`;
    - o hover é `bg-action-primary-hover`;
    - o active é `bg-action-primary-pressed`.

    Valores em Painel Light: `#27272F` / `#FFFFFF`, hover `#474B53`, active `#686F7A`. Em App
    Light: `#3175D4` / `#FFFFFF`, hover `#2558A1`, active `#193C6E`.

42. Dado um `Button` com `color="neutral"` e `variant="ghost"` (Low) ou `variant="transparent"`
    (Flat), então o texto e o ícone são `text-action`, e o hover e o active são
    `text-action-hover`. No `transparent`, o fundo de hover e active é `bg-action-subtle`. O fundo
    do `ghost` não muda (`bg-neutral-alpha/10`, `/20` no hover).

    Valores de `text-action`: `#686F7A` em Painel Light e `#3175D4` em App Light. O `IconButton`
    herda as mesmas classes porque usa o `buttonBase`.

43. Dado um `Checkbox` no estado `default`, marcado ou indeterminado, então a caixa tem
    `border-action-primary` e `bg-action-primary`, e o check ou o traço é `text-on-primary`. Os
    estados `error` e `success` não mudam.
44. Dado um `Radio` marcado, então o círculo tem `border-action-primary` e o ponto,
    `text-action-primary`. A borda do cartão no `variant="card"` não muda.
45. Dado um `FilterChip` aplicado (não desabilitado), então a borda é `border-action-primary`.
46. Dado o `DatePicker`, então:
    - o anel de hoje é `inset-ring-action-primary`;
    - o dia selecionado é `bg-action-primary` com `text-on-primary` e hover
      `bg-action-primary-hover`.
47. Sempre, `action/primary` também existe como cor genérica do tema (`--color-action-primary`),
    para borda, anel e texto, com os valores de `bg-action-primary` nos quatro modos. Ela é um dos
    tokens que só a plataforma muda (critério 21).
48. Dado o `SideMenu` expandido, então o `Logo` Horizontal (`full`) tem 32px de altura (`h-8`).
    O Symbol do menu recolhido segue com 32px.
49. Dada a tela de login do backoffice (`apps/backoffice/app/login/LoginPage.tsx`), então o `Logo`
    é o Horizontal (`full`) com 40px de altura (`h-10`), e não mais o Symbol com 56px.
50. Dado um `Icon` sem `size`, então ele tem 24px (`text-icon-24!`, `size="large"`), o padrão das
    regras de Icons.
51. Sempre, todo `Icon` que hoje renderiza sem `size` e sem pai que o redimensione mantém 20px
    com `size="medium"` explícito. São estes:
    - o ícone do `MenuItem`;
    - a seta do `PageSizeSelect` do `Paginator`;
    - as setas dos selects de mês e ano do `DatePicker`;
    - os ícones de contato do `MemberDrawer`.

    O `IconButton` sem `size` passa a usar `medium` como padrão, e assim o ícone segue o tamanho
    do botão.

### Reauditoria (ciclo 3) — inconsistências (corrigir)

A segunda reauditoria do passo 5, em 19/11/2026, achou uma inconsistência, e o usuário mandou
corrigir na etapa 1. Fonte: tabela "Components" de Temas (`14194:719`), linha "Todos os
controles · Anel de foco · `focus/ring` · Preto no Painel, azul no App".

52. Dado o foco por teclado na alça de arrastar coluna da `Table` (o botão "Reordenar coluna …"
    de `TableHead`), então o anel é `focus-visible:ring-focus-ring`, e não
    `focus-visible:ring-neutral-999`. O anel resolve `#27272F` em Painel Light, `#FFFFFF` em
    Painel Dark, `#3175D4` em App Light e `#4994FF` em App Dark (valores de `focus/ring` do
    critério 20).

## Out of scope

- Toggle (`Toggle.tsx`: trilho ligado com `border-neutral-999`, hover em `neutral-100` e thumb
  em `text-neutral-999`), Chip selecionado (`Chip.tsx`: `border-neutral-999`) e Tooltip
  (`Tooltip.tsx`: `bg-neutral-999`) ainda usam `neutral-999`. A página Temas (`14194:719`) não os
  lista entre os componentes que seguem a plataforma, então vão para a etapa 2, nas páginas de
  Toggle (#30), Chips (#15) e Tooltip (#31).
- A alça do BottomSheet (`BottomSheet.tsx`: `before:bg-neutral-999`) usa `neutral-999` e vai para
  a etapa 4, na página do BottomSheet (#59).
- Glifo WhatsApp do Figma Icons (`14240:210`), critérios 31 e 32: o usuário decidiu em
  2026-11-18 que não é necessário.
- Template de página do designer (Figma `14037:1743`): é o modelo de documentação de feature
  ("Comece por aqui", colunas Desktop, Tablet e Mobile, coleção `handoff`). Não vira código; a
  coleção `handoff` "nunca entra em tela de produto".
- Troca dos tokens de `layout` em Painel Tablet e Painel Mobile por media query vai para a
  etapa 5. Os breakpoints do Painel ficam no `Painel · Page` (`13505:266`): abaixo de 768, barra
  superior; tablet em 834. Hoje o código usa 960, e o template Page é o item 72.
- Saída animada de 200ms dos painéis e entrada do MenuDrawer (Figma Motion "Saída · 200 ms" e
  "menu mobile entra com a curva de painel") vão para a etapa 4. Mudam o ciclo de montagem do
  Drawer (#65) e do MenuDrawer (Navigation #67); aqui só entram os tokens e a entrada do Drawer.
- Largura `min(1000px, 100vw − 320px)` e raio do drawer de entidade (Figma `radius/lg` 12 contra
  `rounded-3xl` de hoje) vão para a etapa 4 (Drawer #65). Aqui muda só o token.
- `shadow-xl` no pop-up do NavItem e `shadow-lg` no `ColumnPreview` da Table não são elevações do
  Figma. Vão para a etapa 4 (Navigation #67, Table #69).
- Camada do Tooltip (z-50; o Figma não lista tooltip nas camadas) e Spinner com movimento reduzido
  (o Figma manda parar loops; o código desacelera para 2,4s) vão para a etapa 2 (Tooltip #31,
  Spinner #28).
- Duração de entrada do BottomSheet (250ms; a página Motion não cita sheet) vai para a etapa 4
  (BottomSheet #59).
- Regra J1 de espaçamento (padding, margin e gap só em 4, 8, 12, 16, 24, 32, 40 e 48, mais 10, 14
  e 18 dentro de componente; 2, 6, 20 e 56 só para tamanho e posição) e alturas de controle e
  chip por componente ficam para as auditorias das etapas 2 a 5. Exemplo: o `px-5` (20px) do Page
  vai para a etapa 5.
- Nomes de variáveis CSS iguais ao "code syntax" do Figma (`--superficie-cinza`, `--vidro-*`,
  `--z-flutuante`, `--font-size-*`) também ficam fora. Esse code syntax descreve outro código
  ("src/ds/lamb-claude-design/tokens.json", card Reference de Cores), mistura português e inglês
  e contraria a regra de nomes em inglês do repositório. O mapeamento fica em
  `figma-components.md`.
- Páginas de documentação das fundações no Storybook também ficam fora: a documentação de tokens
  vive em `packages/docs`.
- `surface/002` não é apontado por nenhum semântico do Figma ("Componentes e telas usam só a
  semântica"), então não ganha utilitário.

- Sombra do `MenuDrawer` (`shadow-elevation-low-left` e `low-right`, contra `high/left` dos
  drawers em Elevations) vai para a etapa 4. Decisão do usuário em 2026-11-18; fecha com
  Navigation `47:336` ou Menu `47:338`.
- Vão para a etapa 2 (Button, Checkbox e Radio):
  - borda do cartão do `Radio` `variant="card"` marcado;
  - hover do Checkbox marcado (`action/primary-hover`, uso da tabela semântica de Cores);
  - pressed de accent, positive e danger no Button.

  A Temas não cita esses itens; cada um fica na auditoria do seu componente.

- `MenuItem`: a Temas lista "ponto e check de seleção", mas o `MenuItem` de hoje não desenha
  marca de seleção, então não há o que ligar. Volta na etapa 4 (Menu `47:338`).

## Observable

| Surface                                                       | Decision                                                          | Landing                                                           |
| ------------------------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------- |
| API `Typography` (`variant`)                                  | valores novos e tags                                              | 24, 25                                                            |
| API `Typography`                                              | variante inexistente                                              | existing - união TS de `variant` rejeita em typecheck             |
| API `Logo` (`variant`)                                        | valores novos, padrão, proporção                                  | 26                                                                |
| API `Logo`                                                    | fundo escuro                                                      | 27                                                                |
| API `Icon` (`color` ausente, `disabled`)                      | cor padrão                                                        | 13, 14                                                            |
| API `Icon` (glifo customizado)                                | render, tamanho, acessibilidade                                   | n/a - critérios 31 e 32 retirados (Out of scope)                  |
| API `PlatformEnum`                                            | valores                                                           | 23                                                                |
| contrato de tema (`data-theme`, `data-platform`)              | quatro modos                                                      | 20, 21                                                            |
| contrato de tema                                              | valor desconhecido ou ausente                                     | 22                                                                |
| utilitários de cor                                            | valores por modo                                                  | 1–4, 15–21                                                        |
| utilitários de sombra, raio, layout e movimento               | valores                                                           | 8, 9, 10, 28, 29                                                  |
| utilitário removido `text-size-10`                            | consumidores                                                      | 6, 38                                                             |
| screen Storybook (barra)                                      | seletor de plataforma, troca sem recarregar                       | 23                                                                |
| screen backoffice (`MemberDrawer`)                            | bloco de dados após fundo branco                                  | 5                                                                 |
| screen backoffice                                             | tema padrão                                                       | 22                                                                |
| document `figma-components.md`, `color-system.md`, `links.md` | estrutura e o que o leitor faz depois (mapear Figma → utilitário) | 33, 35, 36                                                        |
| collection (tabela de estilos de texto)                       | ordem e nomes                                                     | 35 - ordem do Figma (Display, Headline, Functional, Body, Number) |
| screen backoffice                                             | estados vazio, carregando, erro e não autorizado                  | n/a - nenhuma tela nova; só valores de token                      |

## Swept

- validation: existing - as uniões TS de `variant` (Typography, Logo) e de `IconName` rejeitam valores fora da lista no typecheck.
- failure modes: 22 (atributo de plataforma desconhecido cai no Painel).
- idempotency and retry: n/a - CSS e componentes puros, sem efeito colateral.
- authorization: n/a - sem dado nem ação protegida.
- concurrency and ordering: 21, 22 (a ordem da cascata entre `[data-theme]` e `[data-platform]` é observada pelos valores dos quatro modos).
- data lifecycle: n/a - nada persistido.
- external-dependency failure: existing - Oswald vem do `next/font` como fonte variável (cobre os pesos 500 e 700) em `apps/backoffice/app/layout.tsx` e no decorator do Storybook; sem a fonte, vale o fallback do navegador.
- state transitions: 23 (troca de plataforma ou tema em tempo de execução muda os valores sem recarregar).
- observability: n/a - sem diagnóstico em runtime; a prova é a spec que resolve os valores.

## Impact

| Front       | What changes                                                                                                                                                                                                                                   |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| domain      | termo existente: `bg-page` era cinza (`#F0F0F2`) e passa a ser branco (`surface/001`). Quem usa: `templates/Page` (fundo de tela, certo), `MemberDrawer` (bloco cinza, passa a `bg-subtle`) e o decorator do Storybook (fundo de tela, certo). |
| domain      | termo novo: plataforma (`data-platform="app"`), o eixo Painel/App dos temas, ao lado da aparência (`data-theme`). Vive em `styles.css` e em `PlatformEnum`.                                                                                    |
| domain      | termos existentes: `bg-action-primary` e `outline-focus-ring` passam a depender da plataforma (azul no App). Todo componente que os usa (Button neutral, Checkbox, Radio, foco) fica azul no App sem mudar código.                             |
| domain      | termo existente: `Icon` sem `color` era `text-neutral-100` e passa a herdar a cor. Quem depende: todo `Icon` sem `color` (Badge, Avatar e campos; as specs que afirmam `text-neutral-100` mudam).                                              |
| domain      | utilitário removido: `text-size-10`. Consumidores hoje: nenhum (grep de 18/11).                                                                                                                                                                |
| domain      | valores trocados sem trocar nome: bases de alfa, `pink-33`, 16 sombras, `w-drawer`, duração padrão e camadas 30→52 e 9999→60.                                                                                                                  |
| stored data | nada a migrar                                                                                                                                                                                                                                  |

## Decided

| Decision                                    | Shape                                                                                                                                                                                                                                             | Alternative rejected                                                                                                                                                  |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Contrato dos quatro temas                   | `<html data-theme="dark"? data-platform="app"?>`: `data-theme` já existente inverte a genérica; `data-platform="app"` troca só os 7 `platform/*` (8 semânticos); sem atributo = Painel Light (nota "Dev note · Como levar" de Temas `14194:719`). | Um `data-theme` com quatro valores (`painel-dark`…): quebra quem já usa `data-theme="dark"` e diverge da nota do Figma.                                               |
| `bg-page` passa a branco                    | `bg-page` → `surface/001`; bloco cinza → `bg-subtle`                                                                                                                                                                                              | Manter `#F0F0F2`: contraria a decisão de 13/11/2026 ("um fundo só, branco, no Painel e no App").                                                                      |
| Nomes das variantes novas de `Typography`   | `f3l`, `p2l`, `n1`, `n2`                                                                                                                                                                                                                          | Nomes do Figma (`functional-small-long`): quebra a convenção letra+dígito das 16 variantes existentes, que outras telas já importam.                                  |
| Literais novos de `Logo.variant`            | `'vertical' \| 'horizontalStacked' \| 'acronym'` (camelCase como `xSmall` do `Icon`); `full` segue sendo o Horizontal                                                                                                                             | `'horizontal'` no lugar de `full`: renomeia prop por convenção, vetado pela decisão de 2026-10-07.                                                                    |
| `Icon` sem `color` herda a cor              | sem classe de cor; `disabled` sem cor → `text-disabled`                                                                                                                                                                                           | Manter `neutral` (`text-neutral-100`) como padrão: contraria a regra do Figma Icons, e cada componente teria de passar a cor.                                         |
| Remover `text-size-10`                      | chave `10` sai de `typography.size`                                                                                                                                                                                                               | Manter sem uso: deixa disponível um tamanho que o Figma proíbe.                                                                                                       |
| `PlatformEnum` público                      | `PlatformEnum { PANEL = 'panel', APP = 'app' }` em `@church/ui/models`, `panel` como em `--breakpoint-panel`                                                                                                                                      | `'painel'`: identificador em português, contra a regra de nomes en-US.                                                                                                |
| Nomes de raio (usuário, 18/11/2026)         | escala do Tailwind mantida (`rounded-lg` = `radius/sm` 8px); só a tabela de mapeamento de `figma-components.md` cresce (critério 35)                                                                                                              | Renomear o tema para os nomes do Figma e migrar ~150 classes: recusado pelo usuário.                                                                                  |
| Coleção `layout` (usuário, 18/11/2026)      | valem as variáveis da coleção (critério 28); a divergência da tabela "Layout por modo" (`14070:223`) vai para `.tasks/lamb-notas-para-o-designer.md`                                                                                              | A tabela da página Espaçamento (`page-top`, `page-x`…): mais antiga que as variáveis e com `page-bottom` já `_deprecated`.                                            |
| Rótulo do `Logo` (usuário, 18/11/2026)      | `label` padrão "Igreja Batista Filadélfia de Canoas" (critério 26)                                                                                                                                                                                | Manter "Igreja Batista Filadélfia": diverge do logotipo do Figma.                                                                                                     |
| Medidas dos lockups novos (18/11/2026)      | `viewBox` dos SVGs Light que o usuário exportou do component set `12967:3338`: `0 0 67 52`, `0 0 79 41` e `0 0 122 41` (critério 26)                                                                                                              | 66×51, 78×40 e 121×40 do `get_metadata`: são as caixas arredondadas do nó, não a arte; o SVG exportado é a referência do asset (pedido do Verifier, rodada 1)         |
| `action/primary` como cor genérica          | `--color-action-primary` nos quatro blocos de tema (borda, anel e texto); `bg-action-primary` segue em `--background-color-action-primary`                                                                                                        | Um utilitário por namespace (`--border-color-*`, `--ring-color-*`): três mapeamentos por modo para o mesmo token.                                                     |
| Active do Button neutral cheio              | `not-disabled:active:bg-action-primary-pressed`, só no High Neutral                                                                                                                                                                               | Active igual ao hover (regra do artefato Lamb, nota 11 do designer): o Figma tem a variável `action/primary-pressed` com o uso "Estado Active do botão neutro cheio". |
| `IconButton` com `size="medium"` por padrão | parâmetro `size = 'medium'`, repassado ao ícone                                                                                                                                                                                                   | Sem padrão: com o padrão novo do `Icon`, um `IconButton` sem `size` teria botão de 48px e ícone de 24px.                                                              |

## Sources

- Figma `7I9GnO3cTPpaJPOUfFsI9t`, lido em 18/11/2026. É **binding**, e os valores estão transcritos
  nos critérios:
  - Cores e Temas `14194:718`, com "Spec · Colors" `14062:344` e "Spec · Temas" `14194:719`
    (semânticos, plataforma, Dev note);
  - Tipografia `14069:223`;
  - Logo `14079:205`, com o component set `12967:3338` e as variantes `14078:1285`,
    `14078:1357`, `14078:1429` (Light) e `14078:1321`, `14078:1393`, `14078:1439` (Dark);
  - Espaçamento `14070:223`;
  - Radius `14071:223`;
  - Sizes `14072:206`;
  - Elevations `14073:389`;
  - Motion `14074:206`;
  - Icons `14288:34306`;
  - Templates `14037:1743`, sem código.
- Variáveis do Figma: coleções `.colors-primitive`, `colors-generic` (Painel Light, Painel Dark,
  App Light, App Dark), `colors-semantic`, `Typography`, `dimension` e `layout`. Também os 20
  estilos de texto e os 16 estilos de efeito. Tudo foi lido pela Plugin API (`use_figma`,
  somente leitura) em 18/11/2026, e os valores estão transcritos nos critérios 1 a 4, 8, 15 a 21,
  24, 25, 28 e 29.
- Decisões do usuário em 18/11/2026, na sessão: Figma é a fonte de verdade; implementar os
  quatro temas; convenções de props mantidas; mudança de API pública permitida. Respostas aos
  quatro pontos abertos (via orquestrador): raio mantém a escala do Tailwind; `layout` segue as
  variáveis; rótulo do `Logo` segue o Figma; breakpoints de tablet e mobile ficam para a etapa 5.

This task is the record of decision. If a linked document diverges, ask before building.

## Unresolved

| #    | Kind | Question | Until answered |
| ---- | ---- | -------- | -------------- |
| None |      |          |                |

Os quatro pontos abertos foram respondidos pelo usuário em 18/11/2026: raio, `layout` e rótulo do
`Logo` estão em `Decided`; os breakpoints de tablet e mobile seguem em `Out of scope`, com destino
na etapa 5.
