# Solicitações no Início: card, lista, aprovar, recusar, lote e histórico

Profile: `ui` (`AGENTS.md`) · handoff: on, dois lotes.

Sources:

- `.tasks/change-requests.md`: critérios 1–67, States, Decided, Unresolved e Out of scope. **A copy
  literal de cada critério é binding.** `CR<n>` prova o critério `n`; CR68 em diante provam os
  defaults de "Until answered" dos Unresolved.
- `docs/backend/ibfc-server-solicitacoes.md` §1–§6 e `docs/backend/ibfc-server-painel-inicio.md` §7:
  o contrato que o mock responde e o BFF lê. **Binding para a API.**
- `docs/domain/change_requests.md`: RN-01 a RN-18.
- Figma IBFC · Backoffice (`HQ5Vfbwug9vzIskrlSIXJW`), página **🟡 [INÍCIO] Solicitações** (803:1167).
  **Binding para a interface**: os 14 frames da seção Screens. Aberto em 2026-12-15 pelo Figma MCP
  (textos, notas e estrutura dos frames desktop; imagem de 827:32470 e 829:66642). Tablet e mobile:
  só textos e notas. A transcrição está na task e na seção Screens. O assento tem cota de leitura: o
  builder não relê o Figma; o Verifier lê só o que precisar e para se o Figma recusar.
- Dono, 2026-12-15 (conversa): as 7 decisões listadas em Sources da task. Onde frame e nota
  divergem, vale a nota.

## Out of scope

O Out of scope da task, sem mudança. Não há leitura do Figma em tablet e mobile além dos textos: os
breakpoints (CR59, CR60) são provados pelas classes `mobile-only:`, `tablet-up:` e `desktop-up:`,
porque o jsdom não aplica media query.

## Landing

Toca `apps/backoffice` e um componente de `packages/ui`.

- **Mock:** `mock/db.ts` (solicitações, carteira do mentor), `mock/handlers.ts` (5 rotas, papel pelo
  e-mail de login).
- **BFF:** `app/api/requests/route.ts`, `requests/summary/route.ts`, `requests/[id]/route.ts`,
  `requests/[id]/decision/route.ts`, `requests/approve/route.ts`, `lib/server/requestRoute.ts`
  (leitores do contrato). `backendQuery` e `relayData` de `lib/server/visitorRoute.ts` são reusados.
- **Cliente:** `types/requests.ts`, `services/requests.ts`, `lib/requestChange.ts` (formato e
  destaque), `lib/requestText.ts` (idade, rótulos, concordância), `lib/requestsUrl.ts`,
  `lib/requestsStore.ts` (prazo de Desfazer) e `app/(panel)/home/requests/`.
- **Muda:** `HomePage.tsx`, `AppShell.tsx` (`ROLE_LABEL`), `types/profile.ts`,
  `app/api/profile/route.ts`. `homeGrid.ts` já tem o tipo `requests`.
- **DS:** `Avatar` (`shape`), com spec e story.

Reusa `Drawer` (`navigation`, `onBack`, `footer`), `BulkActionBar`, `Alert`, `Dialog`, `Modal`
`medium` (560), `BottomSheet`, `List`/`ListSection`/`ListItem`, `Checkbox`, `Tag`, `Chip`, `Badge`,
`SearchField`, `EmptyState`, `Avatar`, `toast`, `resolveViewport`, `TaskCard` e `TaskGrid`.

| One-way door                                 | Literal shape                                                                                                                                                                                                                                                                        | Alternative rejected                                                                                                                                             |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rotas BFF                                    | `GET /api/requests?status=pending\|decided&search&page&limit` → `{ data, total, page }`; `GET /api/requests/summary`; `GET /api/requests/:id`; `POST /api/requests/:id/decision`; `POST /api/requests/approve`. Query em inglês; corpos com os nomes do contrato, como em Visitantes | `/api/home/requests`: o detalhe e a decisão não são do Início, e uma página própria teria de mudar as rotas                                                      |
| O BFF recebe também os campos recusados      | corpo do browser `{ camposAprovados, camposRecusados, motivo }`; o BFF responde 400 "Informe o motivo da recusa." quando `camposRecusados` não é vazio e `motivo` é vazio, e manda ao backend só `{ camposAprovados, motivo }`                                                       | repassar o corpo do contrato cru: o BFF não sabe quais campos o pedido tem, e uma decisão parcial sem motivo passaria (critério 65)                              |
| `Avatar` ganha a forma                       | prop `shape?: 'circle' \| 'square'`, padrão `circle`; `square` usa um raio de token no root e na foto; nada mais muda                                                                                                                                                                | `className="rounded-…"` na tela: a foto continuaria redonda por dentro                                                                                           |
| Modal no desktop, folha no mobile            | `resolveViewport(element)` chamado no clique que abre a recusa, e o resultado guardado até fechar                                                                                                                                                                                    | um hook de media query no render: contraria a invariante de `resolveViewport.ts`, e o servidor não sabe a largura                                                |
| Decisões em espera ficam num store de módulo | `lib/requestsStore.ts`: cada decisão tem `ids`, tipo e timer de 4000 ms; a tela calcula pendentes e contadores como "dados do servidor menos os `ids` em espera"; um `id` só sai da espera por Desfazer, por falha, ou quando a recarga depois do envio termina                      | estado React no drawer: fechar o drawer desmontaria o timer e perderia o envio (critério 27); soltar o `id` logo depois do envio faria o contador subir e descer |
| O mock escolhe o papel                       | `login` lê o e-mail (`secretaria@example.test`, `mentor@example.test`, senão `admin`); o papel vai em `roles` do JWT e no refresh token `mock-refresh-<papel>-<uuid>`; um bearer opaco (os testes) vale `admin`                                                                      | guardar o papel no `db`: duas sessões abertas no mesmo mock trocariam de papel entre si                                                                          |

- Nada mais é difícil de reverter. O mock é em memória, e os componentes da tela são locais ao app.

## Screens (ui)

| Screen                   | Copy e elementos                                                                                                                                  | Arranjo                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Visual não provado                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------- |
| 828:33743 administrador  | "Solicitações", "Buscar por nome", "Pendentes · 10", "Selecionar os 9 pedidos de um campo", "Histórico · 17"; card do Início (CR1)                | uma coluna: busca, seção de pendentes (título, checkbox de seleção, linhas), seção de histórico recolhida por último; linha em três colunas: checkbox; conteúdo (avatar, nome e idade; abaixo, a tag do campo; abaixo, Atual à esquerda de Novo); e os botões à direita, ao lado do conteúdo, Recusar antes de Aprovar (CR93)                                                                                                                                            | espaçamento, cor e peso da linha       |
| 828:39798 secretaria     | "Alterações de perfil"; card "Alterações de perfil para aprovar"                                                                                  | igual ao administrador, sem linhas de GC; `/home` só com este card, como principal                                                                                                                                                                                                                                                                                                                                                                                       | espaçamento e cor                      |
| 828:44285 mentor         | "Edições de GC"; "pedido por {nome} · há N dias" em toda linha                                                                                    | igual, com avatar quadrado                                                                                                                                                                                                                                                                                                                                                                                                                                               | raio do avatar                         |
| 829:36100 desfazer       | "{Campo} de {Nome} aprovado", "Desfazer"                                                                                                          | o alerta fica **no lugar** da linha, na mesma posição da lista, e não num toast                                                                                                                                                                                                                                                                                                                                                                                          | cor do alerta                          |
| 829:49062 lote           | "2 selecionadas", "Aprovar 2", × ("Limpar seleção")                                                                                               | barra sobre o fim do drawer, **dentro** do painel, fora da área que rola; linhas selecionadas sem botões                                                                                                                                                                                                                                                                                                                                                                 | posição exata, sombra e cor da barra   |
| 829:52137 confirmação    | "Aprovar 2 alterações?", "As pessoas recebem um aviso no app.", "1 telefone · 1 profissão", "Cancelar", "Aprovar 2"                               | dialog **sobre** o drawer, que continua aberto; Cancelar antes de Aprovar                                                                                                                                                                                                                                                                                                                                                                                                | largura e espaçamento                  |
| 829:66371 detalhe        | "Detalhes da solicitação", "8 de 10", "Pendente", "Tipo", "Enviada em", "Origem", "Alterações" + contador, "Recusar tudo", "Aprovar 3 alterações" | no **mesmo** drawer: cabeçalho com Voltar, ‹ ›, título, posição e ×; identidade **acima** de "Alterações", num contêiner com borda em duas colunas: painel (avatar, nome e selo, linha) e os 3 atributos empilhados, rótulo ao lado do valor (CR94); chips numa faixa **antes** dos blocos; um bloco por campo, na ordem dos chips, com o checkbox sozinho numa coluna e a tag com ícone acima de Atual e Novo; rodapé fixo e centralizado, secundário antes do primário | espaçamento, opacidade percebida, peso |
| 829:76448 recusar        | "Recusar alteração de {campo}?", "{primeiro nome} vê o motivo no app.", "Motivo", "Escreva o motivo", 3 chips, "Cancelar", "Recusar"              | modal sobre o drawer: texto, campo, chips **abaixo** do campo, rodapé                                                                                                                                                                                                                                                                                                                                                                                                    | espaçamento                            |
| 829:117333 conflito      | o texto de CR21                                                                                                                                   | o alerta fica **dentro** da linha ou do bloco do campo, junto do Atual e Novo                                                                                                                                                                                                                                                                                                                                                                                            | cor                                    |
| 829:121761 motivo vazio  | "Escreva o motivo" como erro do campo                                                                                                             | o erro é do campo, e não um alerta no modal                                                                                                                                                                                                                                                                                                                                                                                                                              | cor                                    |
| 829:125935 sem pendentes | "Pendentes · 0", "Nenhuma solicitação pendente", "Hoje", itens do histórico                                                                       | o vazio fica **dentro** da seção de pendentes; o histórico fica abaixo, aberto, como lista sem moldura agrupada por data, com a decisão à direita do item (CR97)                                                                                                                                                                                                                                                                                                         | espaçamento                            |
| 829:128772 busca vazia   | `Nada encontrado para "{termo}"`, "Limpar busca", ícone `search_off`                                                                              | o vazio substitui as duas seções; a busca continua no topo                                                                                                                                                                                                                                                                                                                                                                                                               | espaçamento                            |
| 829:131375 carregando    | busca e 3 esqueletos                                                                                                                              | a busca fica acima dos esqueletos; nenhuma seção nem contador                                                                                                                                                                                                                                                                                                                                                                                                            | altura do esqueleto                    |
| 829:132462 erro          | "Não foi possível carregar", "Tentar novamente", ícone `cloud_off`                                                                                | no corpo do drawer, que continua aberto e com ×                                                                                                                                                                                                                                                                                                                                                                                                                          | espaçamento                            |

## Test policy (proposta: o repositório não declara quanto do espaço de entrada provar)

| Código                                        | Provas exigidas                                                | Cobertura esperada                                                   |
| --------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------- |
| Decide e é alcançado por uma rota (mock, BFF) | uma no handler e uma pela rota do BFF                          | cada status e mensagem do contrato no handler; repasse e 502 na rota |
| Decide e não cruza rota (`lib/*`)             | uma no próprio módulo                                          | um caso por linha da tabela de decisão                               |
| Componente                                    | spec ao lado do componente, com o service ou o `fetch` mockado | cada estado da seção Screens e o caminho de rejeição de cada envio   |
| Service que só repassa                        | nenhuma própria além do caminho 403 e do 409                   | coberto pela tela                                                    |

Evidência: `lib/requestChange.ts` decide por 7 campos mais vazio, remoção e sem parte igual;
`lib/requestsStore.ts` tem 3 tipos de envio e 4 saídas; `lib/server/requestRoute.ts` valida uma união
de 7 campos. Análogos no repositório: `lib/visitorsUrl.spec.ts`, `mock/handlers.spec.ts`. A proposta
vale só para esta entrega; nada foi escrito no `AGENTS.md`.

## Checks

Backoffice: `npm test -w web -- <caminho> -t "CR<n> "`. DS: `npm test -w @church/ui -- <caminho> -t
"CR<n> "`. O nome de cada teste começa com `CR<n> ` (o `C<n> ` já é usado nesses arquivos por outras
tasks). `Proof:` traz só o caminho; `home/` é `app/(panel)/home/`, sem `(panel)` no comando, porque o
padrão do jest é regex. A afirmação completa, com a copy, é a do critério de mesmo número na task; a
linha abaixo fixa o que a asserção precisa conter.

### S10 - Mock e BFF · ~16 arquivos · ~105 KB · ~26k

**CR61** - As 5 rotas respondem no mock com os formatos, status e mensagens da proposta (§3–§6: 200,
204, 400 com cada mensagem, 401 sem bearer, 403 fora do escopo, 409 de já decidida e de e-mail em uso;
no lote, 200 com `falhas`) e estão em `MOCKED_ROUTES`.
Proof: `mock/handlers.spec.ts`

**CR62** - O seed tem 10 pendentes (8 `perfil`, 2 `gc`; 9 de um campo, 1 de três; a mais antiga com 9
dias; um conflito, um `atual: null`, um `novo: null`, um cônjuge) e 17 decididos, com datas relativas
a agora e nomes `Pessoa Exemplo`/`GC Exemplo`. Ao menos um decidido é de um GC fora da carteira.
Proof: `mock/handlers.spec.ts`

**CR63** - O login dá `secretaria`, `mentor` ou `admin` pelo e-mail, e o refresh mantém o papel.
Proof: `mock/handlers.spec.ts`

**CR64** - Escopo por papel no resumo, na lista, no detalhe, na decisão e no lote; `lider` recebe 403
em todas; o 403 chega à tela como "Sem permissão para realizar esta ação.".
Proof: `mock/handlers.spec.ts`
Proof: `services/requests.spec.ts`

**CR65** - `POST /api/requests/:id/decision` com `camposRecusados` não vazio e `motivo` nulo, vazio ou
só com espaços responde 400 "Informe o motivo da recusa." sem nenhum `fetch` ao backend; com motivo,
o backend recebe só `camposAprovados` e `motivo`.
Proof: `app/api/requests/[id]/decision/route.spec.ts`

**CR66** - Nenhuma rota BFF de solicitações chama `console.*`; depois de buscar, abrir e decidir, a URL
só tem `drawer`, `search` e `detail`.
Proof: `app/api/requests/route.spec.ts`
Proof: `home/requests/RequestsDrawer.spec.tsx`

**CR67** - Cada rota do mock passa pelo BFF real com o formato que o cliente lê, e um corpo fora do
contrato (lista, resumo, detalhe, decisão e lote) vira 502 com a mensagem genérica.
Proof: `mock/contract.spec.ts`
Proof: `app/api/requests/route.spec.ts`

**CR77** (Unresolved 14) - `busca` acha pelo `titulo`, sem caixa nem acento, e não acha pelo nome do
solicitante.
Proof: `mock/handlers.spec.ts`

**CR85** (Unresolved 22) - `/api/profile` devolve `mentor` para `roles: ['mentor']`, `admin` para
`['mentor','admin']` e `mentor` para `['lider','mentor']`.
Proof: `app/api/profile/route.spec.ts`

### S3 - Atual → Novo · ~5 arquivos · ~25 KB · ~6k

**CR16** - As 7 linhas da tabela do critério 16, cada uma com as partes destacadas exatas.
Proof: `lib/requestChange.spec.ts`

**CR17** - Sem parte igual, um único trecho destacado com o Novo inteiro, inclusive em estado civil.
Proof: `lib/requestChange.spec.ts`

**CR18** - `atual: null` mostra "Não informado" em `text-disabled`.
Proof: `home/requests/ChangeValue.spec.tsx`

**CR19** - `novo: null` mostra "Remover {campo}" em `text-danger`, sem `bg-highlight`.
Proof: `home/requests/ChangeValue.spec.tsx`

**CR20** - Com cônjuge, "{estado} · com {nome}" e a nota do vínculo; sem cônjuge, nenhum dos dois.
Proof: `home/requests/ChangeValue.spec.tsx`

**CR21** - Com `alteradoNoPainelEm`, o alerta com artigo e concordância certos para os 7 campos e a
data `dd/mm`; sem ele, nenhum alerta.
Proof: `lib/requestText.spec.ts`
Proof: `home/requests/ChangeValue.spec.tsx`

**CR22** - `diaHorario` sai como "Sábado, 17h" e "Terça, 19h30" e conta como um campo.
Proof: `lib/requestChange.spec.ts`

**CR11** - `Avatar` com `shape="square"` não tem `rounded-full` no root nem na foto; o padrão continua
redondo. A linha usa `square` só em `tipo: 'gc'`.
Proof: `src/components/atoms/Avatar/Avatar.spec.tsx` (DS)
Proof: `home/requests/RequestRow.spec.tsx`

**CR13** - Idade: 23 h → "há 23 h", 24 h → "há 1 dia", 2 dias → "há 2 dias"; 7 dias sem
`text-attention`, 8 dias com.
Proof: `lib/requestText.spec.ts`
Proof: `home/requests/RequestRow.spec.tsx`

**CR74** (Unresolved 11) - Concordância: "Profissão de … aprovada", "Data de nascimento de …
aprovada", "Telefone de … aprovado", para os 7 campos.
Proof: `lib/requestText.spec.ts`

**CR78** (Unresolved 15) - Só a hora muda: "Horário da reunião"; o dia muda: "Dia e horário".
Proof: `lib/requestText.spec.ts`

**CR84** (Unresolved 21) - 59 min → "há menos de 1 h".
Proof: `lib/requestText.spec.ts`

**CR90** (Unresolved 26, acrescentado depois do lote 1; o lote 2 fecha) - Endereço em que muda só o CEP,
só o estado ou só o país: a parte aparece nos dois lados e só ela é destacada no Novo; sem mudança
nelas, os textos do critério 16 não mudam.
Proof: `lib/requestChange.spec.ts`

**CR91** (acrescentado depois do lote 1; o lote 2 fecha) - Num pedido decidido, o detalhe não mostra
"Aprovar cria o vínculo nos dois cadastros." nem o alerta de conflito, que falam de aprovar.
Proof: `home/requests/RequestDetail.spec.tsx`

### S1 - Card no Início · ~8 arquivos · ~50 KB · ~13k

**CR1** - Admin: título, total, contexto, link e ação do critério 1, com o card de atrasados também
presente.
**CR2** - Título e contexto de secretaria e de mentor.
**CR3** - Contexto com `text-attention` para 8 dias e sem ele para 7.
**CR4** - Como apoio, 3 avatares e "+7" para 10; como principal, 3 chips "{nome} · {campo}" e "+7".
**CR5** - O número, "Ver as {N}" e "Revisar" abrem o drawer, cada um, com `?drawer=requests`.
**CR6** - Secretaria e mentor: banner e só este card, sem chamada a `/api/home/late-groups`; `lider` e
papel nulo: "Em construção", sem chamada ao resumo.
**CR7** - Resumo com 500: erro só neste card, e "Tentar novamente" refaz só o resumo; com 403, sem
card e sem toast.
**CR68** (Unresolved 5) - Total 0: sem card; admin sem atrasados vê "Tudo em dia", secretaria e mentor
"Em construção", nunca "Tudo em dia"; `?drawer=requests` ainda abre o drawer.
**CR87** - Entre o envio aceito e o fim da recarga, o total do card não volta a subir.
Proof (CR1–CR7, CR68, CR87, um teste por número): `home/HomePage.spec.tsx`

**CR89** - O menu do perfil mostra "Mentor" para `mentor`.
Proof: `app/(panel)/AppShell.spec.tsx`

### S2 - Lista de pendentes · ~6 arquivos · ~35 KB · ~9k

**CR8** - Título por papel, e o drawer aberto direto pela URL.
**CR9** - A ordem do corpo, os contadores e o Histórico recolhido.
Proof (CR8, CR9): `home/requests/RequestsDrawer.spec.tsx`

**CR10** - A linha de um campo, com Recusar antes de Aprovar.
**CR12** - "pedido por" em todo GC; em perfil só com `propriaPessoa: false`.
**CR14** - A linha de vários campos: 3 tags, "Revisar 3 campos", sem checkbox, Atual/Novo, Recusar ou
Aprovar.
**CR15** - Lado a lado a partir do desktop; Endereço empilhado sempre.
Proof (CR10, CR12, CR14, CR15): `home/requests/RequestRow.spec.tsx`

**CR69** (Unresolved 6) - Pendentes e decididos são pedidos com `limit=100`; "Pendentes" e "Histórico"
usam `total`, e "Selecionar os" conta os carregados de um campo.
Proof: `home/requests/RequestsDrawer.spec.tsx`

### S4 - Aprovar um pedido · ~4 arquivos · ~20 KB · ~5k

**CR23** - A linha vira o alerta na mesma posição; os três contadores baixam 1 antes de qualquer
`fetch` de decisão.
**CR24** - "Desfazer" em 3999 ms: zero chamadas, a linha e os contadores voltam.
**CR25** - Em 4000 ms sai um POST com `camposAprovados: [campo]` e `motivo: null`; com sucesso, pendentes,
histórico e resumo são recarregados.
**CR26** - Com 500, a linha e os contadores voltam, e o toast é "Não foi possível aprovar. Tente de
novo.".
Proof (CR23–CR26): `home/requests/RequestsDrawer.spec.tsx`
Proof (CR23, contador do card): `home/HomePage.spec.tsx`

**CR27** - Desmontar o drawer durante a espera mantém o envio em 4000 ms; nada é gravado em
`localStorage` ou `sessionStorage`.
Proof: `lib/requestsStore.spec.ts`

**CR75** (Unresolved 12) - 409 `SolicitacaoJaDecididaException`: toast "Esta solicitação já foi
decidida." e recarga da lista.
**CR86** (Unresolved 25) - 409 `EmailEmUsoException`: toast "Este e-mail já está em uso", e o pedido
volta.
**CR88** - Dois cliques em Aprovar geram um POST.
Proof (CR75, CR86, CR88): `lib/requestsStore.spec.ts`

### S5 - Aprovar em lote · ~3 arquivos · ~15 KB · ~4k

**CR28** - Linha marcada: `bg-subtle`, borda de ênfase e sem os dois botões.
**CR29** - Marcar todos, indeterminado, desmarcar todos.
**CR30** - "1 selecionada", "2 selecionadas", "Aprovar 2", "Limpar seleção"; sem seleção, sem barra.
**CR31** - A barra não tem botão com "Recusar".
**CR32** - Dialog com o resumo por campo no singular e no plural ("2 telefones · 1 profissão").
**CR33** - Confirmar tira as linhas, baixa os contadores, e em 4000 ms sai **um** POST com os ids;
Desfazer antes disso não chama nada.
**CR34** - Com `falhas: [b]`, só `b` volta.
**CR72** (Unresolved 9) - Os toasts "{N} alterações aprovadas", "1 alteração aprovada", "Alteração de
{campo} recusada" e "Não foi possível aprovar {f} alterações. Tente de novo.".
**CR82** (Unresolved 19) - Um pedido em espera sai da seleção, do lote, de "Selecionar os" e de ‹ ›.
Proof (CR28–CR34, CR72, CR82): `home/requests/RequestsDrawer.spec.tsx`

### S6 - Detalhe · ~5 arquivos · ~30 KB · ~8k

**CR35** - O mesmo drawer troca de conteúdo, com Voltar, ‹ ›, posição e ×; `&detail=<id>` entra e sai
da URL.
**CR36** - Identidade, selo, linha e os 3 atributos, com "dd/mm/aaaa às 21h14"; sem `subtitulo`, sem a
linha.
**CR37** - Contador, um chip por campo; clicar no chip rola até o bloco e põe a borda de acento por
1000 ms, sem mudar o checkbox.
**CR38** - Blocos marcados ao abrir; desmarcado com `opacity-55` ou equivalente de token e "· não será
aprovado".
**CR39** - Os três rótulos do primário, o último desabilitado, e "Recusar tudo".
**CR40** - Com um de três desmarcado, o primário abre o motivo, e sai uma chamada com 2
`camposAprovados`, 1 `camposRecusados` e o motivo.
**CR41** - "Recusar tudo": uma chamada com `camposAprovados: []` e um motivo.
**CR42** - Pedido de um campo: sem checkbox, "Recusar", "Aprovar" e o aviso acima dos botões.
**CR43** - Avança para o próximo pendente, com o toast "{Nome}: 2 aprovados, 1 recusado" (singular
quando 1) e "Desfazer".
**CR44** - ‹ desabilitado no primeiro, › no último, na ordem da lista.
**CR45** - 204: sai `detail`, aparece a lista e o toast "Solicitação não encontrada.".
**CR70** (Unresolved 7) - Spinner enquanto carrega; erro com "Tentar novamente", que refaz só o detalhe.
**CR80** (Unresolved 17) - Decidir o último pendente volta à lista.
**CR81** (Unresolved 18) - Desfazer devolve o pedido à lista sem mover o drawer, e a posição é
recalculada.
**CR83** (Unresolved 20) - Chip marcado com ícone `check`, desmarcado com `close`.
Proof (CR35–CR45, CR70, CR80, CR81, CR83): `home/requests/RequestDetail.spec.tsx`

### S7 - Recusar · ~3 arquivos · ~12 KB · ~3k

**CR46** - Título, texto, campo sem asterisco, placeholder e os dois botões.
**CR47** - Cada um dos 3 chips preenche o campo com o próprio texto.
**CR48** - Vazio e só espaços: nenhum envio, o erro no campo e o foco nele.
**CR49** - Com `data-viewport="mobile"`, uma folha com "Confirmar" antes de "Voltar", e sem modal.
**CR73** (Unresolved 10) - Três campos: "Recusar 3 alterações?"; em GC, o primeiro nome do solicitante.
**CR79** (Unresolved 16) - O campo aceita 280 caracteres, e não 281.
Proof (CR46–CR49, CR73, CR79): `home/requests/RefuseRequest.spec.tsx`

**CR50** - Recusar tira a linha, Desfazer a devolve sem chamada, e depois do envio ela está no
Histórico como "Recusada por".
**CR51** - Com 500, a linha volta, e o toast é "Não foi possível recusar. Tente de novo.".
Proof (CR50, CR51): `home/requests/RequestsDrawer.spec.tsx`

### S8 - Histórico, busca, carregando e erro · ~4 arquivos · ~20 KB · ~5k

**CR52** - Abre e recolhe; grupos "Hoje" e `dd/mm/aaaa`; item com ícone, título, "{atual} → {novo}" e
a meta em `text-positive` ou `text-danger`.
**CR53** - Zero pendentes: o vazio, sem checkbox de seleção, e o Histórico aberto sem clique.
**CR54** - Item do Histórico abre o detalhe sem checkbox e sem rodapé.
**CR55** - A busca vai nas duas listas, e a URL ganha `search`.
**CR56** - Busca sem resultado nas duas listas, e "Limpar busca" volta.
**CR57** - Busca e 3 esqueletos, sem "Pendentes".
**CR58** - Erro no corpo, drawer aberto, sem toast, e "Tentar novamente" refaz as listas.
**CR76** (Unresolved 13) - 299 ms sem chamada, 300 ms com uma; a resposta antiga que chega depois é
ignorada.
Proof (CR52–CR58, CR76): `home/requests/RequestsDrawer.spec.tsx`

**CR71** (Unresolved 8) - Selo "Aprovada", "Recusada" ou "Aprovada em parte", quem decidiu, quando e o
motivo quando houver.
Proof: `home/requests/RequestDetail.spec.tsx`

### S9 - Tablet e mobile · mesmos arquivos de S2 a S8

**CR59** - Sem largura própria no `Drawer`; Atual/Novo em coluna fora do desktop; o alerta de aprovação
sem `inline` fora do desktop; a recusa em `Modal` `medium`.
**CR60** - No mobile: ações da linha e do rodapé em coluna, Aprovar primeiro, largura total; barra de
seleção em largura total com `pb-safe-area` ou o token equivalente.
Proof (CR59, CR60): `home/requests/RequestRow.spec.tsx`
Proof (CR59, CR60): `home/requests/RequestsDrawer.spec.tsx`

### Arranjo e falhas (rodada 1 do verificador)

A seção Screens tinha transcrito errado o arranjo da linha, do detalhe e do histórico; as linhas dela
foram corrigidas pelo Figma e os checks abaixo fixam o que faltava. Nenhum check foi retirado.

**CR92** - O ícone de cada campo; Endereço é `home`, e o GC que muda também o dia é `event`.
Proof: `home/requests/fieldIcon.spec.tsx`

**CR93** - A linha em três colunas: checkbox, conteúdo com a tag numa linha própria abaixo do nome, e
as ações ao lado do conteúdo; no mobile elas descem.
Proof: `home/requests/RequestRow.spec.tsx`

**CR94** - No detalhe: identidade em contêiner de duas colunas, selo "Pendente" verde, avatar quadrado
para GC, bloco com checkbox sozinho e tag com ícone, rodapé centralizado.
Proof: `home/requests/RequestDetail.spec.tsx`

**CR95** - O alerta de conflito aparece também na linha de vários campos, um por campo alterado, e
ocupa a largura do lugar dele.
Proof: `home/requests/RequestRow.spec.tsx`
Proof: `home/requests/ConflictAlert.spec.tsx`

**CR96** - Um 500 na decisão do detalhe devolve o pedido e mostra o toast de aprovar ou de recusar.
Proof: `home/requests/RequestDetail.spec.tsx`

**CR97** - No histórico a decisão fica à direita do item e, no mobile, abaixo dele.
Proof: `home/requests/RequestHistory.spec.tsx`

**CR87** e **CR72** ganharam o caso que faltava: duas decisões próximas com recarga lenta
(`home/HomePage.spec.tsx`, `home/requests/RequestsDrawer.spec.tsx`, `lib/useLatestLoad.spec.ts`) e o
toast da falha parcial do lote (`home/requests/RequestsDrawer.spec.tsx`). **CR80** fixa o comportamento
de hoje: decidir o da última posição volta à lista mesmo com pendentes anteriores; o dono confirma.

## Swept

- validation: CR48, CR65, CR79
- failure modes: CR26, CR34, CR51
- idempotency and retry: CR88 no clique; a repetição depois de resposta perdida recebe o 409 de CR75
- authorization: CR64
- concurrency and ordering: CR75 (duas pessoas), CR76 (respostas fora de ordem), CR82, CR87
- data lifecycle: not in scope - retenção do histórico é o Unresolved 2, que bloqueia o go-live
- external-dependency failure: CR7, CR58, CR67, CR70
- state transitions: CR23–CR26, CR33, CR43, CR50
- observability: not in scope - dado pessoal não vai a log (CR66)

## Coverage

| Set (size)                       | Member -> proof                                                                                                                                                                                                                                                                                       | Unproven |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `campo` (7)                      | telefone, email, dataNascimento, diaHorario, endereco CR16 · estadoCivil CR17, CR20 · profissao CR17; os 7 em CR21 e CR74                                                                                                                                                                             | -        |
| valor (4)                        | alterado CR16 · vazio antes CR18 · remoção CR19 · conflito CR21                                                                                                                                                                                                                                       | -        |
| papel (5)                        | admin CR1 · secretaria, mentor CR2, CR6, CR64 · lider CR6, CR64 · nulo CR6                                                                                                                                                                                                                            | -        |
| rotas do contrato (5)            | resumo, lista, detalhe, decisão, lote, todas em CR61, CR64 e CR67                                                                                                                                                                                                                                     | -        |
| status da decisão (6)            | 200 CR25 · 204, 400, 403 CR61, CR64 · 409 já decidida CR75 · 409 e-mail CR86                                                                                                                                                                                                                          | -        |
| envio em espera (4 origens)      | linha CR23 · lote CR33 · detalhe CR43 · recusa CR50                                                                                                                                                                                                                                                   | -        |
| saída da espera (4)              | Desfazer CR24, CR33, CR50, CR81 · sucesso CR25 · falha CR26, CR51 · falha parcial CR34                                                                                                                                                                                                                | -        |
| limites (5)                      | 7/8 dias CR3, CR13 · 23/24 h CR13 · 59 min CR84 · 3999/4000 ms CR24, CR25 · 280/281 CR79                                                                                                                                                                                                              | -        |
| decisões simultâneas (2)         | duas no mesmo intervalo, com recarga lenta CR87 · recarga superada CR87                                                                                                                                                                                                                               | -        |
| arranjo e falhas da rodada 1 (6) | ícones CR92 · linha CR93 · detalhe CR94 · conflito em vários campos CR95 · falha no detalhe CR96 · histórico CR97                                                                                                                                                                                     | -        |
| resultado da decisão (3)         | aprovada, recusada, parcial CR71                                                                                                                                                                                                                                                                      | -        |
| designed screens (14)            | 828:33743 CR9, CR10 · 828:39798 CR2, CR6, CR8 · 828:44285 CR2, CR8, CR11, CR12 · 829:36100 CR23 · 829:49062 CR28–CR31 · 829:52137 CR32 · 829:66371 CR35–CR39 · 829:76448 CR46, CR47 · 829:117333 CR21 · 829:121761 CR48 · 829:125935 CR52, CR53 · 829:128772 CR56 · 829:131375 CR57 · 829:132462 CR58 | -        |

- Claims que nomeiam status, rota ou formato de resposta: CR61, CR64, CR65, CR67, CR75, CR85, CR86;
  CR61, CR64, CR65, CR67 e CR85 cruzam a fronteira. CR75 e CR86 provam a reação da tela, e o 409 em si é
  provado em CR61.

## Handoff

Dois lotes, um agente novo por lote, sem subagentes.

- **Lote 1: S10 e S3** (~32k de código, mais ~20k de task, contrato e checklist). Mock, BFF, service,
  tipos, formatação, textos e o `Avatar`. Dentro de S3, CR11 e CR13 têm uma prova em
  `RequestRow.spec.tsx`, e CR18–CR21 em `ChangeValue.spec.tsx`: o lote 1 cria `ChangeValue.tsx` e deixa
  as duas provas de `RequestRow` para o lote 2.
- **Lote 2: S1, S2, S4–S9** (~47k de código, ~13k do DS, mais o diff do lote 1). A tela.
- A soma cabe em 150k, mas o corte é aqui porque a superfície muda: o lote 1 lê `mock/` e `app/api/`; o
  lote 2 lê `home/` e `packages/ui`.
- Sem commit durante o build: o diff de cada lote é a árvore de trabalho contra `682d3b7`.
- **Fronteira (lote 1):** fechadas CR16–CR22, CR61–CR65, CR67, CR74, CR77, CR78, CR84, CR85 e CR89; CR11, CR13 e
  CR66 só na prova deste lote (faltam `RequestRow.spec.tsx` e `RequestsDrawer.spec.tsx`, do lote 2).
- **Decidido durante o lote 1:** a leitura do papel no JWT foi para `lib/server/role.ts`, usada pelo BFF e pelo mock;
  número e complemento são partes separadas, que viram um trecho só quando as duas mudam; `fieldTag` dá "Nascimento" só na tag.
- **Abandonado:** gravar no mock os valores aprovados em `pessoas` e nos GCs, porque nenhum critério pede; Membros
  continua com o valor antigo depois de aprovar.
- **Fronteira (lote 2):** fechadas CR1–CR10, CR12, CR14, CR15, CR23–CR60, CR66, CR68–CR73, CR75, CR76, CR79–CR83,
  CR86–CR88, CR90 e CR91, e as provas de tela de CR11 e CR13.
- **Decidido durante o lote 2:** `AlertAction` do DS ganhou `aria-label` opcional, para o "Desfazer" da linha dizer de quem é;
  `TaskCard` ganhou `more`, o "+N" quando só as 3 primeiras vêm no resumo. Os dois são opcionais e não mudam quem já usa.
- **Textos sem fonte na task, a confirmar com o dono:** "há menos de 1 dia" no card; "1 pode ser aprovada em lote";
  "Selecionar o pedido de um campo"; "Aprovada em parte por …" no histórico; "Aprovar 1 alteração?" e "A pessoa recebe um
  aviso no app." no lote de um; o toast do detalhe mantém o zero ("3 aprovados, 0 recusados").
- **Abandonado:** `useSyncExternalStore` no store de espera, porque a atualização síncrona faria o contador subir por um
  quadro no fim da recarga (CR87); ficou estado com efeito.
- **Limite conhecido:** o foco preso no drawer não deixa o teclado chegar ao "Desfazer" do toast (lote, detalhe e recusa);
  já era assim no DS. O "Desfazer" da linha recebe o foco.
- **Passada no navegador (orquestrador, depois do lote 2):** os estados desktop e os principais de tablet e mobile abertos
  contra o mock, sem erro no console. Corrigido para bater com 827:32470 e 829:66642: valor de Atual e Novo em 14px, nome
  da linha em 14px, nota do vínculo em 12px, nome do detalhe em 18px, rodapé com botões `large` e ícone `check`, e o rótulo
  curto "Nascimento" nos chips, nos blocos e no histórico.
- **Correções da rodada 1 do verificador:** a passada no navegador acima só tinha acertado tamanhos de
  texto. Agora o arranjo da linha, do detalhe e do histórico segue os prints de 828:33743, 829:66642 e
  829:125935 lidos no começo. `lib/useLatestLoad.ts` faz uma recarga superada esperar a que a
  substituiu, e por isso um pedido só sai da espera com dado novo na tela.
- **Desvios que ficam:** a barra de seleção ocupa o rodapé do drawer, e no desenho ela flutua, porque o
  `Drawer` do DS não tem outro lugar fixo fora da rolagem. Os ícones de Tipo, Enviada em e Origem são
  escolha desta entrega: o Figma deixou os de membro, e a nota 10 dele diz que o código difere ali.
- **Risco conhecido:** se o resumo do Início for lido entre o servidor aceitar uma segunda decisão e a
  resposta dela chegar, o card desconta essa decisão duas vezes até a recarga seguinte.
- **Correções da rodada 2 do verificador:** o spec dos ícones era `.ts` e o Jest não o carregava; virou
  `.tsx`. CR95 agora testa dois conflitos. O erro da lista usa `cloud_off` e botão secundário, como em
  829:132462. A barra de seleção no rodapé e CR80 esperam o dono.
