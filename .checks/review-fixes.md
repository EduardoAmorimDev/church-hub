# Correção dos achados F1 a F15 da revisão do monorepo

Profile: `ui` · handoff: on, um lote.

Sources:

- `.tasks/review-fixes.md`: critérios 1 a 25, Out of scope, Decided e Unresolved. 1 e 2 em aberto valem
  como estão escritos.
- `docs/domain/{change_requests,growth_group_reports}.md`: RN-10 e RN-11; RN-17, RN-18 e RN-27.
- `docs/backend/ibfc-server.md`, `POST /auth/logout`: **binding para a rota** (JWT, corpo
  `{ refreshToken }`).
- Dono, 2026-12-23 (conversa): "sim para as duas" (23 e a prova do 22); "sem commit" segue valendo.

Nenhuma fonte é desenho: a task corrige comportamento de telas existentes e não muda composição. Só há dois
elementos novos, ambos sem node no Figma: o erro de Membros (R15), com a `Section` do DS, e a cobertura
"Saindo…" (R24a, pedido do dono), com `Spinner` e `Typography`.

## Out of scope

O Out of scope da task: achados menores, GC desativado, cancelar cobrança enviada, enviar ao fechar a
aba. Os menores estão na mesma árvore de trabalho e não são julgados aqui.

## Landing

Toca `packages/ui` (DateField, SearchField, useModalLayer, Paginator, Toast `onOpen`), `apps/backoffice`
(`lib/undoWindow`, `lib/useLatestParams`, os dois stores, `lib/server/backend`, `AppShell`, `SigningOut`, `people/`) e
`apps/app/app/index.tsx`. Já está na árvore.

| One-way door                | Literal shape                                                                                                                   | Alternative rejected                                                                                                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Valor do DateField no form  | `YYYY-MM-DD`, `null` ou o texto recusado; o schema aceita só `YYYY-MM-DD`                                                       | erro só dentro do campo: o resolver não o vê e envia a data anterior                                                                                                     |
| Janela única de "Desfazer"  | `openUndoWindow({ id, title?, autoClose?, send, onUndo })` e `sendWaiting(): Promise<boolean>`                                  | um timer por store: nenhum sabe quantos avisos há na tela nem o que falta enviar                                                                                         |
| Quando os 4 s começam (R23) | com `title`, no `onOpen` do toast; sem `title`, ao abrir a janela. Sem `ToastContainer` montado, a ação com aviso não é enviada | começar ao pedir o toast e rearmar no `onOpen`, como estava: com um erro na vaga, o envio sai sem "Desfazer" ter aparecido. O contêiner está em `app/layout.tsx`, sempre |

- Nada mais aqui é difícil de reverter.

## Test policy (proposta: o repo não declara)

| Código                                                          | Provas                             | Cobertura                                 |
| --------------------------------------------------------------- | ---------------------------------- | ----------------------------------------- |
| Decide e é alcançado por uma rota ou action (`auth`, `backend`) | a action, com o backend simulado   | um caso por estado do token e por falha   |
| Decide em `lib/` (`undoWindow`, `useLatestParams`)              | spec próprio                       | um caso por transição do diagrama da task |
| Decide na tela ou no componente do DS                           | render com Testing Library         | um caso por ramo                          |
| Tela nativa, sem runner                                         | comando e uma execução no emulador | R21 por comando, R22 por execução (dono)  |

Evidence: `undoWindow.ts` decide sobre fila, prazo, envio, desfazer e "Sair" (5 transições);
`revokeSession` decide sobre token válido, vencido, 401 e renovação recusada (4); os stores só repassam a
`openUndoWindow`. As linhas não vão para as diretrizes do repo sem um sim do dono.

## Checks

Provas: `npm test -w web -- <caminho> -t "<nome>"`, ou `-w @church/ui` quando o caminho começa por
`src/`. `people/` e `home/` são `app/(panel)/people/` e `app/(panel)/home/`.

### S1 - Data inválida não é salva · 8 arquivos · ~32k

- **R1** - Membro com 31/02/1991: nenhum envio, "Data inválida", sem sucesso.
  `people/MemberFormDialog/MemberFormDialog.spec.tsx` "an impossible birth date blocks the save"
- **R2a** - Edição de visitante com data que não existe: nenhum envio e "Data inválida.".
  `people/visitors/VisitorDrawer/VisitorDrawer.spec.tsx` "an impossible first visit blocks the save"
- **R2b** - Cadastro de visitante com 31/02/2026 e com 10/1: nenhum POST e "Data inválida.".
  `people/visitors/AddVisitorModal/AddVisitorModal.spec.tsx` "blocks the create"
- **R2c** - O DateField entrega ao form o texto recusado, nunca a data anterior.
  `src/components/organisms/DateField/DateField.spec.tsx` "never submits a date other"

### S2 - Todo "Desfazer" tem os 4 segundos · 7 arquivos · ~26k

- **R3** - Quatro decisões seguidas: 2 avisos por vez, cada POST 4 s depois do próprio aviso.
  `lib/requestsStore/requestsStore.spec.ts` "four decisions in a row"
- **R4** - Quatro cobranças seguidas: idem.
  `lib/nudgeStore/nudgeStore.spec.tsx` "four nudges in a row"
- **R4b** - "Desfazer" no prazo do terceiro aviso cancela o envio dele.
  `lib/undoWindow/undoWindow.spec.ts` "the third waits for a slot"
- **R5** - "Desfazer" tardio não cancela nem libera o GC.
  `lib/nudgeStore/nudgeStore.spec.tsx` "neither cancels the nudge"
- **R23** - Com toasts reais e um erro na vaga: nada é enviado antes de o aviso aparecer, e o envio sai
  4 s depois dele. `lib/undoWindow/undoWindow.toast.spec.tsx` "waits for an error toast"

### S3 - "Sair" não perde o pendente e encerra a sessão · 7 arquivos · ~24k

- **R6a** - "Sair" envia uma vez e só depois chama `logout`.
  `app/(panel)/AppShell/AppShell.spec.tsx` "sends it first"
- **R6b** - O que está no prazo e o que está na fila saem na hora, uma vez.
  `lib/undoWindow/undoWindow.spec.ts` "sends the shown and the queued"
- **R7** - Envio que falha: `logout` não é chamado.
  `app/(panel)/AppShell/AppShell.spec.tsx` "stays signed in when it fails"
- **R8** - Token vencido: `/auth/refresh` e depois `/auth/logout` com os tokens novos.
  `app/actions/auth/auth.spec.ts` "expired: renews first"
- **R9** - 401 em `/auth/logout`: renova e tenta mais uma vez.
  `app/actions/auth/auth.spec.ts` "refused with a 401"
- **R10** - Renovação com 500: sem `/auth/logout`, cookie apagado, `/login`.
  `app/actions/auth/auth.spec.ts` "a renewal that fails"

- **R24a** - "Sair" cobre a tela com "Saindo…" até o envio e o logout terminarem.
  `app/(panel)/AppShell/AppShell.spec.tsx` "covers the screen"
- **R24b** - A cobertura prende o foco, ignora Esc e fica acima dos avisos (`z-70`).
  `app/(panel)/SigningOut/SigningOut.spec.tsx` "keeps the focus"
- **R24c** - O modal de cobrança reaberto por uma falha só aparece, com o foco, depois que a cobertura some.
  `app/(panel)/AppShell/AppShell.spec.tsx` "waits for the cover"
- **R24d** - O redirect de um logout que deu certo não mostra erro e mantém a cobertura.
  `app/(panel)/AppShell/AppShell.spec.tsx` "the redirect of a sign-out"
- **R25a** - Envio que falha: a cobertura some e o Painel volta.
  `app/(panel)/AppShell/AppShell.spec.tsx` "stays signed in when it fails"
- **R25b** - Logout sem rede: a cobertura some e aparece a mensagem de conexão.
  `app/(panel)/AppShell/AppShell.spec.tsx` "a sign-out that never got out"

### S4 - Rede lenta não desfaz a navegação · 5 arquivos · ~22k

- **R11** - Digitar e fechar o drawer com a navegação retida termina em `/home`, sem drawer.
  `home/requests/RequestsDrawer/RequestsDrawer.spec.tsx` "typing and closing"
- **R12** - Digitar e abrir um pedido termina com `search` e `detail`.
  `home/requests/RequestsDrawer/RequestsDrawer.spec.tsx` "typing and opening a request"

### S5 - Pessoas mostra e altera a pessoa certa · 9 arquivos · ~36k

- **R13a** - Resposta de A com B aberto: B fica, com aviso e recarga.
  `people/visitors/VisitorDrawer/VisitorDrawer.spec.tsx` "keeps the visitor now open"
- **R13b** - 204 de A não fecha B. `people/visitors/VisitorDrawer/VisitorDrawer.spec.tsx` "a 204 for the previous"
- **R14** - Página 2 atrasada não substitui a 3. `people/PeoplePage/PeoplePage.spec.tsx` "a late page 2"
- **R15** - Falha mostra o erro e "Tentar de novo", que recarrega.
  `people/PeoplePage/PeoplePage.spec.tsx` "a failed page says so"
- **R16** - Edição cancelada não deixa o cadastro carregando.
  `people/MemberFormDialog/MemberFormDialog.spec.tsx` "an edit cancelled while it loads"
- **R17** - Cadastro cancelado não traz a pessoa de volta.
  `people/visitors/VisitorsPage/VisitorsPage.spec.tsx` "never brings back"
- **R18** - `page=9` de 60 vai para `page=6`.
  `people/visitors/VisitorsPage/VisitorsPage.spec.tsx` "moves to the last page"

### S6 - Teclado dentro dos overlays · 4 arquivos · ~20k

- **R19a** - "Limpar busca" mantém o foco no campo.
  `src/components/molecules/SearchField/SearchField.spec.tsx` "keeps the focus in the field"
- **R19b** - Num drawer real, o Esc seguinte o fecha.
  `home/LateGroupsDrawer/LateGroupsDrawer.spec.tsx` "Esc after"
- **R20a** - Tab e Shift+Tab dão a volta ignorando `tabindex="-1"`.
  `src/components/utils/useModalLayer/useModalLayer.spec.tsx` "stops that Tab skips"
- **R20b** - No calendário em sheet, Tab no último alcançável volta ao primeiro.
  `src/components/organisms/DateField/DateField.spec.tsx` "Tab never leaves the calendar sheet"

### S7 - Tela inicial do app nativo · 1 arquivo · ~1k

- **R21** - Nenhum elemento HTML na tela. `test -z "$(grep -nE '<[a-z]' apps/app/app/index.tsx)"`
- **R22** - No emulador Android, tocar em "teste" mostra "Pressed!". Execução única, com captura e
  `uiautomator dump`. iOS fica sem prova: não há simulador neste sistema.

## Swept

- validation: R1, R2a, R2b, R2c
- failure modes: R7, R15, R25a, R25b
- idempotency: R5, R6b, R9
- authorization: existing - o BFF e o backend decidem o acesso
- concurrency: R24a, R24c, R11, R12, R13a, R13b, R14, R17
- data lifecycle: não se aplica - nada novo é guardado
- dependency failure: R10
- state transitions: R3, R4, R4b, R6b, R23
- observability: fora do escopo - o backoffice não tem telemetria

## Coverage

| Set (size)                                 | Member -> proof                                                                                                                     | Unproven |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- | -------- |
| transições de "Desfazer" (6)               | fila→prazo R3, R4, R23 · prazo→desfeita R4b · prazo→enviando R3, R4 · fila→enviando R6b · prazo→enviando por "Sair" R6b · tardio R5 | -        |
| estado do token no logout (4)              | válido: `auth.spec.ts` existente · vencido R8 · 401 R9 · renovação recusada R10                                                     | -        |
| campos de data de Pessoas (3)              | nascimento R1 · primeira visita na edição R2a · no cadastro R2b                                                                     | -        |
| fim de "Sair" (4)                          | deu certo R24a, R24d · envio falhou R25a · modal reaberto R24c · sem rede R25b                                                      | -        |
| texto recusado pelo DateField (3)          | não existe, incompleto e fora do limite, os três em R2c                                                                             | -        |
| plataformas do app nativo (2)              | Android R22                                                                                                                         | iOS      |
| contêiner de toast por montagem do app (1) | `app/layout.tsx`, o único                                                                                                           | -        |

- Checks que citam rota ou status: R8, R9, R10 (action com o backend simulado), R13b.

## Handoff

Um lote: S1 a S7 somam ~161k lidos, mas só R23 e as provas novas (R2b, R3, R4, R11, R12, R19b, R20b, R22)
são trabalho; o resto já está construído e é só provado.

Registro de 2026-12-23:

- R22 provado no Android, com a `index.tsx` montada direto e o `expo-router` fora do caminho (configuração
  temporária do Metro, fora do repositório). **Pelo caminho normal o app não abre**, por duas falhas
  anteriores à task: `disableHierarchicalLookup` em `apps/app/metro.config.js` impede resolver
  `@expo/metro-runtime`, e o Babel não preenche `EXPO_ROUTER_APP_ROOT`. Corrigir isso é decisão do dono.
- `NudgeHost.spec.tsx`, `LateGroupsDrawer.spec.tsx`, `undoWindow.toast.spec.tsx` e `test/toast/` adaptados
  ao R23 com autorização do dono (2026-12-23): o aviso simulado passa a "abrir" e a "sair", sem mudar
  asserção de teste antigo.
- Dono, 2026-12-23: "O app nativo deixa assim por enquanto, foca no web". R22 no iOS e a abertura do app
  pelo `expo-router` ficam fora desta entrega.
- Navegador, 1440 e 390 px, com o mock: R23 (a ação esperou 5,4 s por 2 avisos de erro e o POST saiu 4,0 s
  depois de o "Desfazer" aparecer), R2b, R15, R18 e R19b nas duas larguras; R20b em 390 px (30 Tabs, nenhum
  fora do sheet).
