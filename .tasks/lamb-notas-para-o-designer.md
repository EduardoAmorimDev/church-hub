# Lamb: inconsistências internas para levar ao designer

Levantadas em 2026-10-07 ao comparar o artefato https://claude.ai/artifact/PwGC8XAgiawWSwqvnEbMmb
(última alteração em 2026-10-05) com `@church/ui`. Cada item mostra o que o artefato diz em dois
lugares diferentes e o que `.tasks/lamb-alinhamento.md` assumiu, aplicando a regra de precedência
da seção Decided:

- (a) A regra global de acessibilidade vence o CSS.
- (b) O token declarado vence a aritmética do CSS.
- (c) No resto, vale o `bundle.css`.

## Tokens e regras globais

| #   | Onde                         | Conflito                                                                                                                                                           | Assumido                                                                                                                      |
| --- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| 1   | README · Consumo             | Manda carregar `tokens.css`, que não está no pacote publicado                                                                                                      | Tokens lidos de `tokens.json`                                                                                                 |
| 2   | README · Tipografia          | Manda usar classes `.body-medium`, mas o `bundle.css` só define `.lamb-t-functional-*` e `.lamb-t-body-medium/small/xsmall`; faltam headline, display e body-large | Estilos de `tokens.json` (critério 19)                                                                                        |
| 3   | `bundle.css` · cabeçalho     | Diz "every value reads a token", mas há literais: `14px` no Button lg, alturas 20/24/32 do Badge, gap 18 no AvatarContent, `var(--space-10, 10px)` fora da escala  | Valores do CSS; `space-10` é o `2.5` do Tailwind                                                                              |
| 4   | README · Raios × tokens.json | `radius-2xs` (4px) existe nos tokens e no CountBadge, mas não na lista do README                                                                                   | Mantido (`rounded-sm`)                                                                                                        |
| 5   | README · Ícones              | Fixa 16/20/24, mas o Badge sm usa 14, o Checkbox usa 14 e 26 e a paginação usa 18                                                                                  | CSS (c): tokens 14/18/26 adicionados                                                                                          |
| 6   | README · Texto mínimo 12px   | As iniciais do Avatar xs são 10px                                                                                                                                  | 12px (a)                                                                                                                      |
| 7   | README · Estados             | "Botões escurecem um passo", mas o High neutral vai de neutral-999 para neutral-100 (clareia no light)                                                             | CSS (c)                                                                                                                       |
| 8   | README · Foco                | "Anel 2px offset 2px em todo focável", mas o campo usa borda + sombra de 1px sem offset, e `.lamb :focus-visible` acaba pintando o `<input>` interno               | Campo: borda + sombra (critério 22); demais: anel (critério 4)                                                                |
| 9   | README · Disabled            | "`text-disabled` sobre `bg-disabled`", mas o campo disabled usa `bg-hover` + `border-default`, e o Checkbox usa `neutral-33` cru                                   | CSS (c), com token equivalente                                                                                                |
| 10  | README · Toque               | "Controles de 32px ganham área até 44", mas só o Button sm expande, e só na altura; NavItem, botões de página, fechar do Toast e Checkbox sm não expandem          | Só Button e IconButton `small` (critérios 7 e 9); levar ao designer                                                           |
| 11  | README · Pressed             | Citado em SearchField e Button, mas no campo só existe como hook de demo (`[data-demo=pressed]`)                                                                   | Botão: `:active` = hover; campo: sem pressed                                                                                  |
| 12  | README · Tipografia          | Rótulos "Functional 500", mas `.lamb-label` é 400 16/24; células "Body 400", mas `.lamb-cell-label` é 500                                                          | CSS (c)                                                                                                                       |
| 13  | Estilos inexistentes         | 14/20 (helper, Tooltip, título do Toast), 18/32 (rótulo lg de Checkbox, Radio e Toggle) não são estilos tipográficos                                               | CSS (c); o Figma de novembro resolveu o rótulo lg para Functional/Large 18/28 (`f1`), etapa 2, ciclo 4 de `figma-audit-atoms` |
| 14  | Breakpoint                   | CSS `max-width: 960px`, JS `(max-width: 959px)`, README "abaixo de 960px": em 960 exatos CSS e JS discordam                                                        | Fora desta task (Page/SideMenu)                                                                                               |

## Componentes

| #   | Componente    | Conflito                                                                                                                                                                                              | Assumido                                                                                 |
| --- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| 15  | Button        | O d.ts tem padrão `status="accent"` e `size="lg"`, mas o README diz que a ação principal do backoffice é `neutral`                                                                                    | Padrão atual, `neutral` (decisão do usuário)                                             |
| 16  | Badge         | O README diz "High = {cor}-83", mas o neutral high é `neutral-999` + `text-inverse`                                                                                                                   | CSS                                                                                      |
| 17  | Tooltip       | Tipografia descrita três vezes: Functional (README), functional-large 18/28 (tokens) e 14/20 (CSS md)                                                                                                 | CSS: 14/20 e 18/28 (critério 16)                                                         |
| 18  | Tooltip       | Sobrescreve o `aria-describedby` do gatilho e apaga o vínculo hint/erro que o README global exige                                                                                                     | Mesclar (a)                                                                              |
| 19  | Icon          | Diz que `expand_more` "tem o mesmo nome" no Symbols; em `material-symbols@0.40.2` ele não existe no tipo                                                                                              | Alias mantido                                                                            |
| 20  | TextField     | `min-height` 48/56, mas padding + linha + borda dá 50/58                                                                                                                                              | 48/56 (b)                                                                                |
| 21  | TextArea      | README e d.ts dizem "conta grafemas", mas o JS conta code points                                                                                                                                      | Code points (comportamento real)                                                         |
| 22  | SearchField   | Sem rótulo visível, contra "todo campo tem rótulo visível"                                                                                                                                            | `label` visível continua opcional; sem ele, `aria-label` "Buscar" (critério 30)          |
| 23  | Campo         | Focado e válido ao mesmo tempo mostra borda verde + sombra neutral-999                                                                                                                                | Foco vence (critério 22)                                                                 |
| 24  | Cell          | Duas linhas somam 50 > `td` 48; o README da Table cita o tipo "Check" no Cell, mas o `CellProps` não tem `check`                                                                                      | Altura mínima 48; `check` mantido no repositório                                         |
| 25  | Toast         | O README diz título headline-x-small 14/16, mas o CSS usa 14/20                                                                                                                                       | CSS (critério 41)                                                                        |
| 26  | Pagination    | Hover dos botões de navegação (`bg-hover`) igual ao repouso (a10): sem feedback                                                                                                                       | Hover `neutral-alpha/20` (critério 39); levar ao designer                                |
| 27  | NavigationBar | O README diz "sem sombra", mas tokens.json atribui `elevation-low-above` à Navigation bar (e o README, ao BottomSheet)                                                                                | Fora desta task                                                                          |
| 28  | NavItem       | `.lamb-navitem[data-active="true"]` nunca é emitido pelo JS (seletor morto)                                                                                                                           | Ignorado                                                                                 |
| 29  | SideMenu      | Pai colapsado vira link para `href`; um pai sem `href` fica sem destino. O Profile sem `role` gera o rótulo "…, undefined"                                                                            | Fora desta task; levar ao designer                                                       |
| 30  | Table         | O preview usa ações de célula como Button `flat` neutral sm, mas o padrão do Button é `high accent lg`; quem omitir as props recebe um botão azul grande na tabela                                    | A Cell usa `IconButton variant="transparent" color="neutral" size="small"` (critério 35) |
| 31  | Section       | Figma (`13630:9165`) e `bundle.css` divergem: gap das ações (16 × 8px), gap dos filtros (16 × 8px), descrição (12/16 a 4px do título × 14/20 a 2px) e padding do rodapé `paginator` (16px × 8px 16px) | CSS (c) (`lamb-fields-lists`, critérios 52, 53 e 55; Unresolved 1); levar ao designer    |

## Figma, auditoria das fundações (2026-11-18)

Levantadas na etapa 1 de `.tasks/figma-audit-foundations.md`, comparando o próprio arquivo Figma
(`7I9GnO3cTPpaJPOUfFsI9t`) consigo mesmo.

| #   | Onde                                          | Conflito                                                                                                                                                                                                                                                                                                     | Assumido                                                |
| --- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| 32  | Espaçamento `14070:223`                       | A tabela "Layout por modo" lista `layout/padding/page-top`, `page-x`, `page-bottom`, `layout/gap/header`, `content/gap/default` 16 e `text/gap/detail`, mas a coleção `layout` tem `padding`, `gap`, `content` e `text` large/default/small (`content/gap/default` 12) e `page-bottom` marcado `_deprecated` | Valem as variáveis (decisão do usuário, 2026-11-18)     |
| 33  | Logo `14079:205` × component set `12967:3338` | As variantes `Background=Dark` exportadas têm o anel branco, como o logotipo; a página diz "O anel usa sempre as três cores da marca; só o texto muda de cor com o fundo"                                                                                                                                    | Vale a página: anel nas cores da marca, logotipo branco |

## Figma, auditoria dos atoms (2026-11-19)

Levantadas na etapa 2 de `.tasks/figma-audit-atoms.md`, comparando o próprio arquivo Figma
(`7I9GnO3cTPpaJPOUfFsI9t`) consigo mesmo.

| #   | Onde                                    | Conflito                                                                                                                                                                                    |
| --- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 34  | Spinner `14165:207`                     | O texto da folha diz "gira em 0,8 s"; a nota Motion · for dev e o History dizem 1 volta por segundo. O código segue a Motion (1s; 2s com movimento reduzido).                               |
| 35  | Button `6:151`                          | Acessibilidade cita "No Small (32px), garanta a área ao redor", mas a variante Small tem 40px desde 14/11/2026.                                                                             |
| 36  | Badge e Tag `12971:17488`, `13354:6094` | A tabela Properties diz padrão `Small`; a propriedade do componente diz `Medium`. O código segue a tabela (`small`).                                                                        |
| 37  | Avatar `47:342`                         | O Skeleton pulsa em 1,5 s; o skeleton da List do código usa 1,4 s (`animate-skeleton-pulse`). O Avatar reusa o token de 1,4 s até a List ser auditada.                                      |
| 38  | Tooltip `12967:2756`                    | A sombra do painel é preta e solta, em 2 camadas, fora da escala de elevações (que usa `#101828`). O código mantém `shadow-elevation-high-bottom` (decisão do usuário, ciclo 2 da etapa 2). |
| 39  | CountBadge `14166:225`                  | A descrição do componente diz "radius/2xs"; o histórico da página diz "radius/full". O código segue `full` (critério 24).                                                                   |
| 40  | Spinner `14166:223`                     | A descrição do set diz "Carregando…", com reticências; o rótulo acessível do código é "Carregando" (critério 41).                                                                           |

## Figma, auditoria das molecules (2026-12-01)

Levantadas na etapa 3 de `.tasks/figma-audit-molecules.md` (critério 209), comparando o próprio
arquivo Figma (`7I9GnO3cTPpaJPOUfFsI9t`) consigo mesmo.

| #   | Onde                                   | Conflito                                                                                                                                                                                                                                                          |
| --- | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 41  | Text field `47:339`                    | O Default da tabela Properties é Medium (48px); o do componente é Large (56px). O código segue a tabela.                                                                                                                                                          |
| 42  | Select `13616:7561`                    | O Default de State da tabela é Enabled; o do componente é Open. O código segue a tabela.                                                                                                                                                                          |
| 43  | Toast `47:343`                         | A descrição e o histórico dizem `elevation/high/bottom`; o nó usa `elevation/low/bottom`, que o código segue. O gap é 8 no Positive e 12 nos outros status. A tabela de tokens ainda cita `positive/subtle` e a barra `positive/solid`, que saíram do componente. |
| 44  | Breadcrumb `13630:19722`               | A descrição diz raio 8; o nó usa `radius/md` (10), que o código segue.                                                                                                                                                                                            |
| 45  | Key value `14285:1166`                 | A tabela diz Body/Medium e `content/gap/default` para o Compact; os nós usam Body/X Small, Body/Small Long e `content/gap/large`, que o código segue. O Size não está na tabela.                                                                                  |
| 46  | Combobox `14253:205`                   | O Enabled tem borda `border/control` e o Open tem `border/emphasis`, ao contrário do Text field.                                                                                                                                                                  |
| 47  | Timeline `14254:205`                   | O Don't cita `atom_core_progress Steps`, que virou o Stepper (`14357:205`).                                                                                                                                                                                       |
| 48  | Week navigator `14243:205`             | O Don't cita `mol_core_date_field` (saiu do arquivo) e `mol_app_day_picker` (hoje `mol_core_day_picker`).                                                                                                                                                         |
| 49  | Upload `14171:208`                     | O avatar de 64px e a trilha de 6px não existiam no Avatar e no Progress; entraram nos atoms como `largePlus` e `smallPlus` (Decided: tamanhos do Upload).                                                                                                         |
| 50  | Text field `47:339`                    | No Hover, o rótulo tem opacidade 0,9, o único estado com opacidade no rótulo.                                                                                                                                                                                     |
| 51  | Text field `47:339` e Step `14357:205` | Os gap de 6px (rótulo e caixa do Medium, rótulo do Step) e o padding 6 do Small ficam fora da regra J1 da página Espaçamento (`14070:223`). O código segue os nós.                                                                                                |

Partes que o Figma não desenha e que o código decidiu na etapa 3 (Landing do lote 3):

| #   | Onde                     | Lacuna                                                                                                                                                                      |
| --- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 52  | Avatar `47:342`          | O `largePlus` (64px) só aparece no Upload, sem iniciais nem selo próprios: o código usa iniciais `h3` (`text-size-200 font-semibold`) e o selo do `large` (20px, glifo 14). |
| 53  | Progress `47:345`        | O `smallPlus` (trilha de 6px) só existe no linear do Upload; no circular, o código repete o anel do `small` (32px).                                                         |
| 54  | AvatarGroup (sem página) | O grupo não ganha o `largePlus`: o Figma não define a sobreposição para 64px, e o tamanho fica fora do `size` do grupo.                                                     |
| 55  | Step `14357:205`         | O traço de 1,5px do marcador não é variável do Figma; o código criou o alias `border-1.5` no `styles.css` (critério 140).                                                   |

Diferença que o código manteve na reauditoria da etapa 3 (lote 5, decisão do usuário em 02/12/2026):

| #   | Onde                  | Diferença                                                                                                                                                                                                          |
| --- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 56  | Stat card `14101:299` | O Focus desenha o anel de 2px (`focus/ring`) colado ao cartão, sem offset; o código mantém `outline-offset-2` no StatCard e nos outros anéis de foco do repositório (convenção única de foco, decisão do usuário). |

## Figma, auditoria dos organisms (2026-12-04)

Levantadas na etapa 4 de `.tasks/figma-audit-organisms.md` (critério 89), comparando o próprio
arquivo Figma (`7I9GnO3cTPpaJPOUfFsI9t`) consigo mesmo. Regra do usuário em 04/12/2026: onde a
documentação e o nó divergem, vale o nó desenhado; a única exceção é o padding padrão do Card.

| #   | Onde                        | Conflito                                                                                                                                                                                                                                                           |
| --- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 57  | Card `14284:35108`          | O Padding default é Default na tabela Properties e Compact no componente. O código segue a tabela (`padding="default"`), por decisão do usuário em 04/12/2026.                                                                                                     |
| 58  | Card `14284:34852`          | A descrição do set, a tabela de cores e o caso de uso "Aviso fixo" (`14284:35671`) ainda citam o Elevated e as cores de status (Accent, Positive, Attention, Danger), que saíram em 14/11. O código só tem Outlined e Filled; a story do caso de uso usa o Filled. |
| 59  | Dialog `14178:662`          | A descrição do set diz Small 400, Medium 480 e Large 560; os nós medem 400/560/720, que o código segue.                                                                                                                                                            |
| 60  | Drawer `14118:1237`         | O corpo é 8/24/48 na documentação e 32/24/32 no nó (o código segue o nó). O Tablet mede 514 no texto e 620 no nó. O Mobile separa as seções por 32 no texto e por 48 no nó. Tablet e Mobile ficam para a etapa 5.                                                  |
| 61  | Table `13616:5097`          | O header tem 44 na documentação e 40 no nó, que o código segue.                                                                                                                                                                                                    |
| 62  | Table card `14436:715`      | O gap do corpo é 16 no Enabled e 8 no Pressed e no Focus. O código usa 16 em todos os estados do modo Default e 8 no Selection (reauditoria, 08/12/2026).                                                                                                          |
| 63  | Date picker `14179:966`     | A regra cita os atalhos "Hoje, Esta semana, Este mês"; os nós só têm Hoje e Ontem, que o código segue.                                                                                                                                                             |
| 64  | Section `14442:2683`        | O título é 18/24 na documentação e Functional/Large 18/28 no nó; o código usa `f1` (18/28).                                                                                                                                                                        |
| 65  | Navigation bar `13158:4048` | O caso de uso "Tela do App" (`14301:8633`) não desenha o item selecionado: os cinco itens estão com Selected=False. A sombra da barra é crua (DROP_SHADOW blur 8, `#000` a 12%) e não é uma elevação. O set não tem descrição.                                     |

Escolhas do usuário em 04/12/2026 onde o Figma silencia ou se contradiz (Decided da task):

| #   | Onde                                                   | Escolha                                                                                                                                                                                             |
| --- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 66  | Contradições de medida                                 | Vale o nó desenhado: header da Table 40, corpo do Drawer 32/24, título da Section 18/28 (`f1`), gap 16 do Table card no Enabled. Só o padding padrão do Card segue a tabela Properties (`default`). |
| 67  | Pop-up do NavItem recolhido e `ColumnPreview` da Table | O Figma não dá sombra (o código usava `shadow-xl` e `shadow-lg`, fora das elevações): passam a `shadow-elevation-low-bottom-24`.                                                                    |
| 68  | Navigation bar `13158:4048`                            | A sombra crua vira a elevação `shadow-elevation-low-above`, sem token novo.                                                                                                                         |
| 69  | Bottom sheet `14178:758`                               | O Figma não define a entrada: fica `sheet-in 250ms ease-out`, e não a entrada dos painéis (`motion/duration/slow` com `motion/easing/panel`).                                                       |
| 70  | Bottom sheet, Dialog e Modal                           | `◇ Close` e `◇ Scrim` não viram props: o fechar e o scrim estão sempre presentes.                                                                                                                   |
| 71  | Date picker `14179:966`                                | No Range, "Hoje" e "Ontem" marcam início e fim no mesmo dia como rascunho e esperam o "Aplicar".                                                                                                    |
| 72  | Table, caso "Tabela carregando" `14312:6947`           | O caso pede "círculo e barra na coluna de pessoa", mas nada no set diz qual coluna é a de pessoa: a coluna ganha `skeleton: 'avatar'` no código; sem ela, vale o tipo da célula na primeira linha.  |
| 73  | Navigation bar, item `13158:2292`                      | O selecionado só existe em Private parts (Selected=True Style=Acent): o código segue esse item, com `accent/subtle` no contêiner, glifo preenchido e rótulo em `text/accent`.                       |

Partes que o Figma não desenha e que o código decidiu (Landing dos lotes 3 e 4):

| #   | Onde                                | Lacuna                                                                                                                                                                 |
| --- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 74  | Modal `14219:381`, Full screen      | O nó só desenha primária e secundária. A `tertiaryAction` entra por último na coluna, como Button transparent neutral `medium` na largura toda.                        |
| 75  | Table card `14436:715`              | O Badge (o "status" da regra) vem por padrão neutral, `low` e `small`; o consumidor troca a cor.                                                                       |
| 76  | Table card `14436:715`              | A regra diz "Título 16 com o status à direita". O código lê "Badge à direita" como o badge logo depois do título, a 8px (o gap da linha), sem empurrá-lo para a borda. |
| 77  | Modal `14219:381`                   | O Figma não define o primeiro foco: o código foca o `[data-autofocus]`, senão o primeiro campo do corpo, senão o painel.                                               |
| 78  | Section `14442:2683`, Empty e Error | O Figma não dá a cópia dos estados: sem `empty` ou `error`, o código mostra a área centralizada vazia, sem texto padrão.                                               |

Re-adiados ou sem desenho utilizável nas seções lidas:

| #   | Item                                              | Destino                                                                                            |
| --- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 79  | FAB a 16px acima da Navigation bar                | A página `#71` só diz "use o FAB": a posição é do template do App, na etapa 5.                     |
| 80  | `PageHeader`                                      | Não tem página de organism: fica para a etapa 5, com o template Page.                              |
| 81  | Marca de seleção do item do Menu (Checkbox/Radio) | Só existe em Private parts (`14133:5497`), fora das seções lidas: continua re-adiada.              |
| 82  | `AvatarContent`                                   | Nenhuma página das etapas 1 a 4 o desenha; o perfil do menu é o botão do SideMenu. Fica como está. |

Reauditoria de 08/12/2026 (lote 6 de `.checks/figma-audit-organisms.md`), escolhas do usuário e leituras
do código:

| #   | Onde                     | Nota                                                                                                                                                                                                                                                                                      |
| --- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 83  | Date picker `14179:966`  | O `◇ Shortcuts` vem ligado por padrão no set (e no caso de uso `14301:3674`). O código mantém os atalhos opt-in (`shortcuts` vazio por padrão), por decisão do usuário em 08/12/2026.                                                                                                     |
| 84  | Dialog `14178:662`       | O `⇄ Icon` troca o glifo do status. No código vira `iconName` e só aparece com `color`: sem `color` (Icon off) não há ícone, por decisão do usuário em 08/12/2026.                                                                                                                        |
| 85  | Section `13596:6581`     | O `◇ Sub filters` liga a faixa de chips: no código vira `chips`, a 12 da barra (16 sem chips). O arquivo não dá a distância entre chips: o código usa 8, como o FilterBar. A doc dá 12 entre chips e corpo, e o código segue a doc (12), porque nenhuma Section desenhada mostra a faixa. |
| 86  | Table, doc `14133:8476`  | Regra "a linha atenuada (GC inativo)": a linha `disabled` pinta o texto em `text/secondary`. No código, o rótulo da célula lê o `data-disabled` da linha.                                                                                                                                 |
| 87  | Table, caso `14312:6947` | A célula em esqueleto tem duas barras 48×10 em `bg/hover`. O caso não desenha célula Avatar em esqueleto: o círculo da coluna de pessoa usa `bg/hover`, como as barras.                                                                                                                   |
| 88  | Table card `14436:715`   | No modo Selection, o Focus (anel de 2 por dentro) aparece quando o Checkbox tem foco de teclado: o Checkbox é o único controle do cartão. O Skeleton tem gap 8 e altura 122 no nó; o código segue o gap 8.                                                                                |
| 89  | Drawer `14118:1237`      | A doc diz que o scrim escurece "ao mesmo tempo" na entrada (280, curva de painel). A saída não fala do scrim: o código o apaga junto com o painel (200, curva de painel).                                                                                                                 |
