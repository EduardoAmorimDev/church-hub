# Cobrança de relatório: cobrado hoje, todos os líderes e visão do mentor

Profile: `ui` · handoff: on, um lote.

Sources:

- `.tasks/nudge-status-and-mentor.md`: critérios 1 a 37, Out of scope, Impact e Unresolved. Os
  defaults 4 a 16 em aberto valem como estão escritos; 1, 2 e 3 bloqueiam o go-live.
- Figma IBFC · Backoffice (`HQ5Vfbwug9vzIskrlSIXJW`), página 808:164. **Binding para a
  interface**: 831:203038 (um GC, dois líderes), 831:167621 (lote), 831:185094 (todos cobrados),
  831:188721 (mentor), 831:190127 (lote do mentor), 831:175874 (drawer depois do envio). Abertos
  em 2026-12-22 pelo Figma MCP, com screenshot.
- `docs/backend/ibfc-server-painel-inicio.md` §1, §3 e §4: **binding para as rotas**.
- Dono, 2026-12-22 (conversa): escopo, troca de rota e nova cobrança permitida com alerta.

## Out of scope

O que está no Out of scope da task: Panorama, "Cobrar" na lista de GCs, "Enviando…", badge do menu,
`em-massa`, `template` e a implementação no `ibfc-server`.

## Landing

Toca `apps/backoffice`: o mock (`mock/`), os dois BFF (`app/api/home/late-groups`,
`app/api/nudges`), os serviços, `lib/{lateGroups,nudgeMessage,nudgeStore,homeGrid}.ts` e as telas
`home/` e `nudge/`. Reusa `Alert`, `Avatar`, `AvatarGroup`, `Icon` e `Drawer` do DS, `useLatestLoad`,
`churchTime`, `churchToday` e `daysBefore`.

| One-way door        | Literal shape                                                                           | Alternative rejected                                                                                |
| ------------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Fonte dos atrasados | `GET /admin/inicio/atrasados` (contrato §3), uma chamada                                | `/admin/conformidade` × 5: não traz líderes, data da reunião, "cobrado hoje" nem o escopo do mentor |
| Corpo da cobrança   | `POST /admin/cobrancas` `{ idGrupoCrescimento, mensagem, idsDestinatarios }`, um por GC | `em-massa`: um lote não diz ao modal quais GCs reabrir sem outro formato de resposta                |

- Nada mais aqui é difícil de reverter: os formatos do BFF são internos ao app.

## Checks que mudam

A task substitui critérios de `home.md` e `report-nudge.md` (ver Impact). Os testes desses critérios
são reescritos para o valor novo, não apagados. Saem, com o comportamento que provavam: as cinco
semanas de conformidade (C33 a C36 de `home`), o GC sem relatório (C57 de `home`, C7 de
`report-nudge`) e "não avisa em falha parcial" (C18 de `report-nudge`, agora N21c).

## Test policy (proposta: o repo não declara)

| Código                                            | Provas                     | Cobertura                                         |
| ------------------------------------------------- | -------------------------- | ------------------------------------------------- |
| Decide e é alcançado por uma rota (BFF, mock)     | a rota e o formato         | um caso por entrada aceita, por recusa e por erro |
| Decide na tela (`HomePage`, `NudgeModal`, drawer) | render com Testing Library | um caso por ramo                                  |
| Helper puro (`lib/`)                              | spec próprio               | um caso por linha da tabela                       |
| Serviço que só repassa                            | nenhuma própria            | coberto pela tela                                 |

## Checks

Provas: `npm test -w web -- <caminho> -t "N<n> "`. `home/` é `app/(panel)/home/` e `nudge/` é
`app/(panel)/nudge/`.

### S1 - Atrasados pela rota nova · 9 arquivos · ~38k

- **N1** - Uma chamada a `/admin/inicio/atrasados`, com o bearer, e nenhuma outra. `app/api/home/late-groups/route.spec.ts`
- **N2** - Cada item vira `groupId, groupName, leaders, lateDays, reportCount, meetingDate, lateSince, nudgedToday`, na ordem do backend. `app/api/home/late-groups/route.spec.ts`
- **N3** - 401, 403 e 500 são repassados; 204 e cada corpo fora do contrato dão 502. `app/api/home/late-groups/route.spec.ts`
- **N4** - O mock ordena não cobrados antes, atraso decrescente, nome no empate. `mock/handlers.spec.ts`
- **N4b** - `secretaria`, `lider` e sem papel recebem 403 na leitura e na cobrança. `mock/handlers.spec.ts`
- **N4c** - O BFF lê o mock: 5 de 8 e quatro GCs na ordem. `mock/contract.spec.ts`
- **N5** - Sufixo: "N relatórios", "há N semana(s)", "desde {dia de `lateSince`}". `lib/lateGroups.spec.ts`

### S2 - Todos os líderes · 8 arquivos · ~14k

- **N6** - "Para" lista os dois líderes marcados; com um desmarcado envia, com zero não. `nudge/NudgeModal.spec.tsx`
- **N7** - Primeiros nomes de 1, 2 e 3 líderes: "A", "A e B", "A, B e C". `lib/nudgeMessage.spec.ts`
- **N8** - Descrição do lote com os nomes completos unidos por " e ". `nudge/NudgeModal.spec.tsx`
- **N9** - O navegador envia um POST por GC; um GC leva só os marcados, o lote leva todos. `app/(panel)/NudgeHost.spec.tsx`
- **N9b** - O BFF envia `{ idGrupoCrescimento, mensagem, idsDestinatarios }`. `app/api/nudges/route.spec.ts`
- **N9c** - O BFF cobra pelo mock e recebe 201. `mock/contract.spec.ts`
- **N10** - 400 sem chamar o backend para cada corpo inválido; 280 passa. `app/api/nudges/route.spec.ts`
- **N11** - Toast "Cobrança enviada para {marcados}.". `app/(panel)/NudgeHost.spec.tsx`
- **N12** - Falha reabre com os dois líderes, só o marcado marcado, e o texto. `app/(panel)/NudgeHost.spec.tsx`

### S3 - Dia e data da reunião · mesmos arquivos

- **N13** - Texto padrão literal, e o modal de um GC abre com ele trocado. `lib/nudgeMessage.spec.ts`, `nudge/NudgeModal.spec.tsx`
- **N14** - Os sete dias por extenso, e a data em `dd/MM`. `lib/nudgeMessage.spec.ts`
- **N15** - Quatro chips, na ordem; clicar insere no cursor. `nudge/NudgeModal.spec.tsx`

### S4 - Cobrado hoje · 8 arquivos · ~18k

- **N16** - Contexto com " · 1 cobrado hoje" e " · 2 cobrados hoje"; sem cobrados, sem sufixo; chips dos não cobrados primeiro. `home/HomePage.spec.tsx`
- **N17** - "Cobrar todos" do card e do drawer abre só os não cobrados. `home/HomePage.spec.tsx`, `home/LateGroupsDrawer.spec.tsx`
- **N18** - Todos cobrados: apoio, neutro, `notifications_active`, "Todos cobrados hoje", 3 avatares, "+N", "Ver os N", sem ação; o herói é Solicitações. `home/HomePage.spec.tsx`
- **N18b** - Todos cobrados e nada pendente: o herói é "Tudo em dia". `home/HomePage.spec.tsx`
- **N19** - Linha com "Cobrado hoje por {nome}" em `text-positive`, sem o sufixo e com "Cobrar"; com todos cobrados, sem rodapé. `home/LateGroupsDrawer.spec.tsx`
- **N20** - Alerta de atenção com nome e hora de São Paulo, antes de "Para", com o envio habilitado; sem cobrança hoje, sem alerta. `nudge/NudgeModal.spec.tsx`
- **N21** - O recarregamento depois do envio não mostra skeleton e mantém o drawer aberto, também quando ele falha. `home/HomePage.spec.tsx`
- **N21c** - Avisa com ao menos um sucesso; não avisa se todas falharem. `lib/nudgeStore.spec.tsx`
- **N22** - No mock, a cobrança do admin aparece para o mentor e vice-versa, e some na virada do dia de São Paulo. `mock/handlers.spec.ts`

### S5 - Mentor · mesmos arquivos

- **N23** - Mentor vê card, contexto da carteira, drawer e "Cobrar todos". `home/HomePage.spec.tsx`
- **N23b** - No mock, o mentor só recebe GCs da carteira e `totalGcs` dela. `mock/handlers.spec.ts`
- **N24** - GC fora da carteira: 403 "GC fora da sua carteira" e nada gravado. `mock/handlers.spec.ts`
- **N24b** - O mock recusa mensagem vazia, acima de 280, GC sem atraso e destinatário de fora; GC inexistente dá 204. `mock/handlers.spec.ts`
- **N25** - Carteira vazia: herói neutro "Sua carteira ainda não tem GCs", sem número nem botão. `home/HomePage.spec.tsx`
- **N26** - `secretaria`, `lider` e `null` não chamam a rota. `home/HomePage.spec.tsx`

### S6 - Medidas do Figma · mesmos arquivos

- **N27** - Blocos `gap-4`, "Para" `gap-2`, "GCs" `gap-3`. `nudge/NudgeModal.spec.tsx`
- **N28** - Prévia `p-3` e `rounded-10`. `nudge/NudgeModal.spec.tsx`
- **N29** - Grupo "Variáveis" nomeado, sem texto visível. `nudge/NudgeModal.spec.tsx`
- **N30** - "Cobrar todos" com `mx-auto` no rodapé. `home/LateGroupsDrawer.spec.tsx`
- **N31** - Linha com primeiros nomes; a busca acha pelo nome completo do segundo líder. `home/LateGroupsDrawer.spec.tsx`

### S7 - Decisões do dono depois da entrega

- **N32** - "Cobrar todos" pula o GC em envio até a lista ser lida de novo; Desfazer e falha o
  devolvem; com todos em envio, só o toast. `lib/nudgeStore.spec.tsx`
- **N33** - "Nenhum GC se reuniu ainda" só com `gcsQueJaSeReuniram` 0. `home/HomePage.spec.tsx`

- **N34** - papéis acumulados somam os acessos, no BFF, na tela e no mock. `app/api/profile/route.spec.ts`,
  `lib/requestText.spec.ts`, `home/HomePage.spec.tsx`, `mock/handlers.spec.ts`

- **N35** - "Cobrar" da linha desabilitado com a cobrança em envio. `home/LateGroupsDrawer.spec.tsx`

- **N36** - foco devolvido pelo toast e respeitado pelo drawer. `ui/molecules/Toast.spec.tsx`,
  `home/LateGroupsDrawer.spec.tsx`
- **N37** - falha com outro modal aberto vira toast com reenvio. `NudgeHost.spec.tsx`

## Screens (ui)

| Tela                      | Texto e elementos | Arranjo                                                       | Visual sem prova                 |
| ------------------------- | ----------------- | ------------------------------------------------------------- | -------------------------------- |
| 831:203038 um GC          | N6, N13           | alerta antes de "Para" (N20), "Para" antes de "Mensagem" (N6) | cor, peso, espaço interno do DS  |
| 831:167621 lote           | N8, N13, N15      | GCs, Mensagem, chips, prévia, nesta ordem (N15)               | cor, peso                        |
| 831:185094 todos cobrados | N18               | Solicitações é o herói, atrasados é apoio (N18)               | cor do sino, elevação            |
| 831:188721 mentor         | N23               | atrasados é o herói (N23)                                     | espaço entre os cards            |
| 831:190127 lote do mentor | N23               | o mesmo modal de 831:167621                                   | -                                |
| 831:175874 drawer         | N19, N31          | rodapé centralizado (N30)                                     | posição do toast (Unresolved 12) |

## Swept

- validation: N3, N10, N24b
- failure modes: N12, N21c
- idempotency and retry: Unresolved 4
- authorization: N4b, N24, N26
- concurrency and ordering: Unresolved 5
- data lifecycle: N22
- external-dependency failure: N3
- state transitions: N18, N22
- observability: fora do escopo, o backoffice não tem telemetria

## Coverage

| Conjunto (tamanho)             | Membro -> prova                                                                                                                                    | Sem prova |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| papéis (5)                     | admin N4 · mentor N23, N23b · secretaria N4b, N26 · lider N4b, N26 · nenhum N4b, N26                                                               | -         |
| variáveis (4)                  | líder N7 · GC N13 · dia N14 · data N14                                                                                                             | -         |
| dias da semana (7)             | N14, tabela com os 7                                                                                                                               | -         |
| corpo fora do contrato (8)     | 204 · sem `data` · sem `escopo` · sem `semanaAtual` · sem líderes · sem relatórios · data inválida · `cobradoHoje` inválido, todos em N3           | -         |
| corpo de cobrança inválido (9) | sem GC · GC vazio · sem destinatários · lista vazia · destinatário vazio · destinatário não texto · mensagem vazia · 281 · sem corpo, todos em N10 | -         |
| estados do card (5)            | nenhum cobrado N16 · parte N16 · todos N18 · nenhum atrasado C45 · carteira vazia N25                                                              | -         |
| recusas do mock (6)            | papel N4b · carteira N24 · mensagem vazia, longa, sem atraso, destinatário N24b                                                                    | -         |

- Checks que citam status ou formato: N1, N2, N3, N4b, N4c, N9b, N9c, N10, N24, N24b. Todos têm
  prova que chama a rota.

## Handoff

- S1 a S6 somam ~70k tokens de leitura, abaixo de 150k: um lote só.
- Rodada 1 do verificador: FAIL em N3 e N21. Correções: o recarregamento que falha mantém a lista e
  avisa (Unresolved 14), N3 cobre id, nome, `diasAtraso` e hora inválidos, e N18 nomeia os três
  avatares. As linhas 13 a 16 do Unresolved vêm dos achados que são decisão do dono.
- Rodada 2 do verificador: PASS, 39 de 39, em d471691. Depois dela, sem nova rodada: o aviso de
  lista desatualizada não aparece mais fora do Início, com teste, e a exceção entrou no domínio.
- S7 (N32 a N35) entrou depois da rodada 2 e passou na rodada 3: PASS, 43 de 43, em 0ae7c20.
