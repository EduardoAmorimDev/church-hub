# Correção dos achados F1 a F15 Verification

**Verdict**: PASS. 35 de 36 checks provados; R22 é só atestado (app nativo suspenso pelo dono).
**Profile**: ui
**Diff range**: 3c6d28e..árvore de trabalho, com os arquivos não rastreados (nada commitado, por instrução do dono)
**Round**: 3 - scoped (gaps da rodada 2)
**Verifier**: independent sub-agent (author != verifier)

# Rodada 3

Desde a rodada 2 mudaram só `AppShell.tsx`, `AppShell.spec.tsx` e o checklist. `packages/ui` não mudou.

## Gate e provas

- `npm test -w web`: exit 0, 1690 passaram, 0 falharam. Cada teste citado do backoffice apareceu e passou.
- `npm run typecheck -w web` e `npm run lint -w web`: exit 0.
- Design system: 4275 passaram, **carried from rodada 2**. O `npm run verify` completo não foi repetido.

## Checks (verificados nesta rodada)

Linhas de `AppShell.spec.tsx`, salvo indicação.

| Check | Evidence                                                                        | Result |
| ----- | ------------------------------------------------------------------------------- | ------ |
| R6a   | `416-420` - `send` 1 vez, `logout` só depois da resposta                        | PASS   |
| R7    | `444` - `expect(logout).not.toHaveBeenCalled()`                                 | PASS   |
| R24a  | `428,432,435` - cobertura no envio e no logout, ausente depois                  | PASS   |
| R24b  | `SigningOut.spec.tsx:17-28`; no Painel montado, `454-455` e a reprodução abaixo | PASS   |
| R24c  | `454-460` - foco na cobertura, modal ausente; depois, modal com o foco          | PASS   |
| R24d  | `474-476` - rejeição é redirect, sem `toast.error`, cobertura na tela           | PASS   |
| R25a  | `441,445` - cobertura presente, depois ausente                                  | PASS   |
| R25b  | `484-488` - mensagem de conexão e cobertura ausente                             | PASS   |

**Reprodução do defeito da rodada 2** (lote de 2 GCs, um falha, "Sair", releitura pendente), repetida na cópia: durante a
espera há um só dialog, "Saindo…", com o foco. Depois, só o modal de reenvio, com o foco no campo da mensagem e o texto
preservado. `logout` não foi chamado. Corrigido.

## Faults injected (rodada 3)

| Mutation                                                     | Location           | Killed    |
| ------------------------------------------------------------ | ------------------ | --------- |
| `NudgeHost` renderizado durante a saída                      | `AppShell.tsx:110` | sim: R24c |
| o erro aparece também no redirect (sobrevivente da rodada 2) | `AppShell.tsx:61`  | sim: R24d |

## Gaps da rodada 3 (nenhum bloqueia)

1. **Texto digitado no modal de cobrança pode se perder** (`AppShell.tsx:110`, `NudgeModal.tsx:83`). O texto vive no
   estado do modal, e desmontar o `NudgeHost` o descarta; se a saída falha, o modal volta com a mensagem original.
   Reproduzido em jsdom só nesta sequência: menu do perfil aberto, o modal se abre sozinho, a pessoa digita sem clicar em
   nada e então aciona "Sair". Um clique no modal fecha o menu e evita o caso. Não verifiquei num navegador se o menu fica
   acessível sobre o modal. Uma mensagem de falha que ainda está no store não se perde.
2. **O checklist ainda diz "Já está na árvore, menos R23"** no Landing, e R23 já está construído.
3. Continuam da rodada 1: trechos de critério sem asserção, o rótulo "renovação recusada" e os avisos de `act(...)`.

## Árvore

`git status --porcelain` e o diff binário iguais aos do início da rodada. O worktree foi removido.

# Rodada 2 (histórico; veredito daquela rodada: FAIL, 32 de 34)

Entre os arquivos rastreados, só mudaram desde a rodada 1 `AppShell.tsx`, `AppShell.spec.tsx` e as duas docs de
domínio. São novos `SigningOut/` e os textos da task e do checklist.

## Checks (verificados nesta rodada)

Todas as provas foram repetidas, com exit 0: `npm test -w web` com 1688 e `npm test -w @church/ui` com 4275, 0 falhas.
Cada teste citado por R1 a R25b apareceu e passou. R21: exit 0.

| Check           | Evidence                                                                                            | Result                                                                                                         |
| --------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| R24a            | `AppShell.spec.tsx:404,408,411` - cobertura presente no envio e no logout, ausente depois           | PASS, com o mutante abaixo: o teste resolve `logout()`, e no Next o logout que dá certo rejeita com o redirect |
| R24b            | `SigningOut.spec.tsx:17-28` - `z-70`, foco, Tab, Shift+Tab e Esc                                    | **FAIL**: o teste isolado passa, mas no Painel a cobertura perde o foco (gap 1)                                |
| R25a            | `AppShell.spec.tsx:417,420,421` - cobertura, `logout` não chamado, cobertura some                   | PASS                                                                                                           |
| R25b            | `AppShell.spec.tsx:429-433` - "Não foi possível conectar. Verifique sua internet." e cobertura some | PASS                                                                                                           |
| R6a (rejulgado) | `AppShell.spec.tsx:392-396` - `send` 1 vez, `logout` só depois da resposta                          | PASS                                                                                                           |
| R7 (rejulgado)  | `AppShell.spec.tsx:420` - `expect(logout).not.toHaveBeenCalled()`                                   | PASS                                                                                                           |

## Faults injected (rodada 2)

| Mutation                                                            | Location           | Killed                                                                                 |
| ------------------------------------------------------------------- | ------------------ | -------------------------------------------------------------------------------------- |
| a cobertura não é renderizada                                       | `AppShell.tsx:118` | sim: R24a e R25a. R25b também caiu, mas pode ser efeito do teste anterior interrompido |
| o `catch` mostra erro também no redirect de um logout que deu certo | `AppShell.tsx:61`  | **não: 27 de 27 passaram - fix required**                                              |

R25b não teve uma falha própria, pelo limite de duas.

## Gaps da rodada 2, por ordem

1. **O modal de cobrança tira o foco da cobertura** (`nudgeStore.ts:237`, `useModalLayer.ts:79-95`, `SigningOut.tsx`).
   Reproduzido na cópia, com o `AppShell` e o `NudgeHost` reais e serviço simulado: lote de 2 GCs, um falha, "Sair". O modal
   de reenvio abre por baixo de "Saindo…" e o foco vai para o campo da mensagem, contra o critério 24. Quando a
   cobertura some, o foco vai para o botão do perfil, atrás do modal aberto. Pede correção e um teste no `AppShell`.
2. **O redirect do logout não tem prova no `AppShell`** (`AppShell.spec.tsx:399`). O código atual está certo:
   `rejectionMessage` relança o redirect. Falta um caso em que `logout` rejeita com `NEXT_REDIRECT`, sem aviso de erro e
   com a cobertura na tela. Sem ele, um "Algo deu errado" a cada saída passaria despercebido.
3. **O checklist não acompanhou a mudança** (`.checks/review-fixes.md`): Sources ainda diz "critérios 1 a 23", Landing não
   cita `SigningOut` e diz que só Membros tem elemento novo, e Swept e Coverage não citam R24 e R25.

Situação dos achados da rodada 1: o 1 (ação perdida depois de "Sair") está fechado para clique e para os avisos, por
leitura. O modal do gap 1 ainda aceita teclado, mas ele só abre quando um envio falhou, e nesse caso o logout não
acontece. O 2 (número do critério 23) está resolvido. O 3 e o 4 continuam.

## Árvore

`git status --porcelain` e o diff binário iguais aos do início da rodada. O worktree foi removido. O `npm run verify` não
foi repetido: typecheck e lint do código novo não foram verificados nesta rodada.

# Rodada 1 (carried from: rodada 1, 3c6d28e + árvore de trabalho)

Veredito daquela rodada: PASS, 29 de 30. As provas foram repetidas na rodada 2; citações, cobertura, política de testes
e falhas abaixo são herdadas. As linhas de `AppShell.spec.tsx` em R6a e R7 valem pela tabela da rodada 2.

## Binding sources

| Source                                                 | Opened                  | Contradiction                                                                                                    | Uncovered |
| ------------------------------------------------------ | ----------------------- | ---------------------------------------------------------------------------------------------------------------- | --------- |
| `docs/backend/ibfc-server.md:913`, `POST /auth/logout` | sim, arquivo local      | nenhuma: JWT e corpo `{ refreshToken }` são o que R8 e R9 afirmam. A rotação do refresh (linha 211) é respeitada | -         |
| desenho                                                | não há fonte de desenho | n/a: o checklist declara que nenhuma composição muda                                                             | -         |

O estado de erro de Membros não tem node no Figma. R15 cobre o título, o botão e a ausência do vazio.

## Checks

Comandos, na raiz, os dois com exit 0:

- `npm test -w web -- --json <15 padrões de caminho>`: 331 passaram, 0 falharam.
- `npm test -w @church/ui -- --json DateField SearchField useModalLayer Toast Paginator`: 147 passaram, 0 falharam.

A saída com `--verbose` não listou os testes por nome. O resultado de cada um foi lido do JSON do Jest.

| Check | Claim                                         | Proof run | Evidence                                                                                                                                   | Result   |
| ----- | --------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| R1    | 31/02/1991 não é enviado                      | 1 teste   | `MemberFormDialog.spec.tsx:326-329` - `findByText('Data inválida')`, `expect(mockUpdate).not.toHaveBeenCalled()`, sem `toast.success`      | PASS     |
| R2a   | edição de visitante bloqueada                 | 1 teste   | `VisitorDrawer.spec.tsx:664-665` - `findByText('Data inválida.')`, `callsTo('PATCH', …)` com tamanho 0                                     | PASS     |
| R2b   | cadastro bloqueado com 31/02/2026 e 10/1      | 2 testes  | `AddVisitorModal.spec.tsx:550-551` - `findByText('Data inválida.')`, `expect(posts()).toHaveLength(0)`                                     | PASS     |
| R2c   | o form nunca recebe a data anterior           | 7 testes  | `DateField.spec.tsx:700-701` - mensagem e `expect(onSubmit).not.toHaveBeenCalled()`, para os três tipos de recusa                          | PASS     |
| R3    | 4 decisões, 2 avisos por vez, 4 s de cada     | 1 teste   | `requestsStore.spec.ts:261-272` - 2 avisos, `sent()` vazio em 3999 ms, depois 1 e 2, depois os 4                                           | PASS     |
| R4    | 4 cobranças, idem                             | 1 teste   | `nudgeStore.spec.tsx:271-282` - 2 avisos, 0 chamadas em 3999 ms, depois 2, depois 4                                                        | PASS     |
| R4b   | "Desfazer" do terceiro cancela o envio        | 1 teste   | `undoWindow.spec.ts:61-62` - `onUndo` 1 vez, `expect(third.send).not.toHaveBeenCalled()`                                                   | PASS     |
| R5    | "Desfazer" tardio não cancela nem libera      | 1 teste   | `nudgeStore.spec.tsx:246` - `expect(nudgeCalls()).toHaveLength(1)` depois de desfazer e cobrar de novo                                     | PASS     |
| R23   | espera o erro liberar a vaga, depois 4 s      | 1 teste   | `undoWindow.toast.spec.tsx:37,45,48,50` - `send` não chamado até o botão existir e chamado 1 vez 4 s depois                                | PASS     |
| R6a   | envia antes do `logout`                       | 1 teste   | `AppShell.spec.tsx:390-394` - `send` 1 vez, `logout` não chamado, e chamado só depois da resposta                                          | PASS     |
| R6b   | no prazo e na fila saem na hora, uma vez      | 1 teste   | `undoWindow.spec.ts:120,127` - `expect(send).toHaveBeenCalledTimes(1)` nas 3 janelas, antes e depois do prazo                              | PASS     |
| R7    | envio que falha não chama `logout`            | 1 teste   | `AppShell.spec.tsx:401` - `expect(logout).not.toHaveBeenCalled()`                                                                          | PASS     |
| R8    | vencido: renova e revoga com os novos         | 1 teste   | `auth.spec.ts:291` - `[['Bearer access-fake-new', 'refresh-fake-new']]`                                                                    | PASS     |
| R9    | 401: renova e tenta mais uma vez              | 1 teste   | `auth.spec.ts:306-309` - par antigo, depois par novo                                                                                       | PASS     |
| R10   | renovação com 500: sem `/auth/logout`         | 1 teste   | `auth.spec.ts:318-320` - `NEXT_REDIRECT /login`, 0 chamadas, `maxAge` 0                                                                    | PASS     |
| R11   | digitar e fechar termina em `/home`           | 1 teste   | `RequestsDrawer.spec.tsx:1034-1035` - `currentHref()` é `/home`, sem dialog                                                                | PASS     |
| R12   | digitar e abrir mantém `search` e `detail`    | 1 teste   | `RequestsDrawer.spec.tsx:1043-1045` - `Pes`, `sol-fake-03` e o dialog com a pessoa                                                         | PASS     |
| R13a  | B fica aberto, com aviso e recarga            | 1 teste   | `VisitorDrawer.spec.tsx:627-632` - `onSaved` 1 vez, "Alterações salvas.", 08 na tela e 07 não                                              | PASS     |
| R13b  | 204 de A não fecha B                          | 1 teste   | `VisitorDrawer.spec.tsx:652` - `expect(onNotFound).not.toHaveBeenCalled()`                                                                 | PASS     |
| R14   | página 2 atrasada não substitui a 3           | 1 teste   | `PeoplePage.spec.tsx:605-606` - pessoa da 3 na tela, a da 2 não                                                                            | PASS     |
| R15   | falha mostra erro e recarrega                 | 1 teste   | `PeoplePage.spec.tsx:630-642` - o erro, sem "Nenhum membro encontrado", e as linhas da 3 após o botão                                      | PASS     |
| R16   | edição cancelada não prende o cadastro        | 1 teste   | `MemberFormDialog.spec.tsx:347-349` - sem "Carregando membro", `expect(saveButton()).toBeEnabled()`                                        | PASS     |
| R17   | cadastro cancelado não traz de volta          | 1 teste   | `VisitorsPage.spec.tsx:1341` - `expect(currentHref()).toBe('/home')`                                                                       | PASS     |
| R18   | `page=9` vai para `page=6`                    | 1 teste   | `VisitorsPage.spec.tsx:1297-1299` - linha 51 na tela, `page` igual a `'6'`                                                                 | PASS     |
| R19a  | o foco fica no campo                          | 1 teste   | `SearchField.spec.tsx:282` - `expect(input).toHaveFocus()`                                                                                 | PASS     |
| R19b  | o Esc seguinte fecha o drawer                 | 1 teste   | `LateGroupsDrawer.spec.tsx:374-378` - foco no campo, `onClose` 1 vez depois do Esc                                                         | PASS     |
| R20a  | Tab e Shift+Tab ignoram `tabindex="-1"`       | 2 testes  | `useModalLayer.spec.tsx:211,214` - `expect(first).toHaveFocus()`, `expect(day).toHaveFocus()`                                              | PASS     |
| R20b  | o Tab não sai do sheet                        | 1 teste   | `DateField.spec.tsx:543,545,549` - volta ao primeiro, ao último, e 12 Tabs dentro do sheet                                                 | PASS     |
| R21   | nenhum elemento HTML na tela nativa           | comando   | `test -z "$(grep -nE '<[a-z]' apps/app/app/index.tsx)"` com exit 0; a tela usa `Pressable` e `Text`                                        | PASS     |
| R22   | tocar em "teste" mostra "Pressed!" no Android | não rodei | registro do autor em `.checks/review-fixes.md:165`. A captura e o `uiautomator dump` não foram apresentados. App nativo suspenso pelo dono | ATESTADO |

Também são só atestadas as passagens no navegador em 1440 e 390 px (`.checks/review-fixes.md:174`).

## Coverage

Recalculada a partir do código.

| Set                           | Resultado                                                                                                                                                                                        |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| transições de "Desfazer" (6)  | completas                                                                                                                                                                                        |
| estado do token no logout (4) | completas nos ramos de `revokeSession`. O rótulo "renovação recusada" é impreciso: R10 prova o 500, e um refresh recusado com 4xx não tem caso em `auth.spec.ts` (mesmo ramo em `revokeSession`) |
| campos de data de Pessoas (3) | completos: só `MemberFormDialog.tsx` e `VisitorFields.tsx` usam `DateField`                                                                                                                      |
| texto recusado (3)            | completos em R2c                                                                                                                                                                                 |
| plataformas nativas (2)       | Android atestado; iOS sem prova, declarado e excluído pelo dono                                                                                                                                  |
| contêiner de toast (1)        | lido: `apps/backoffice/app/layout.tsx:31` é o único fora de specs                                                                                                                                |

## Test policy rows

| Row                                         | Files it classifies                   | Required proof             | Expectation met                                               |
| ------------------------------------------- | ------------------------------------- | -------------------------- | ------------------------------------------------------------- |
| Decide e é alcançado por uma rota ou action | `auth.ts`, `backend.ts`               | a action, backend simulado | sim: válido, vencido, 401, renovação com 500 e logout com 500 |
| Decide em `lib/`                            | `undoWindow.ts`, `useLatestParams.ts` | spec próprio               | sim                                                           |
| Decide na tela ou no componente do DS       | telas de Pessoas, `AppShell`, DS      | render com Testing Library | sim                                                           |
| Tela nativa, sem runner                     | `apps/app/app/index.tsx`              | comando e execução única   | R21 sim; R22 atestado                                         |

## Faults injected

Em um worktree descartável com a árvore de trabalho aplicada e verde antes das falhas. O spec do DateField
importa de `'.'`, ou seja, da cópia.

| Mutation                                                     | Location                  | Killed                                             |
| ------------------------------------------------------------ | ------------------------- | -------------------------------------------------- |
| os 4 s começam ao pedir o aviso, e não no `onOpen`           | `undoWindow.ts`           | sim: R23 e "nothing is sent while the toast waits" |
| "Sair" não espera o envio e ignora a falha                   | `AppShell.tsx`            | sim: R6a e R7                                      |
| `revokeSession` envia uma vez com o token atual, sem renovar | `backend.ts`              | sim: R8, R9 e R10                                  |
| `latest()` lê a URL mostrada, e não a última escrita         | `useLatestParams.ts`      | sim: R11, R12 e o spec próprio                     |
| o texto recusado chega ao form como `null`                   | `DateField/data/index.ts` | sim: os 3 casos de R2c e C35                       |

5 de 5 detectadas. S5 (Pessoas) e S6 (teclado) não receberam falha, por causa do limite de cinco.

## Achados que não bloqueiam

1. **Ação feita depois de clicar em "Sair" pode se perder** (só leitura). `undoWindow.ts`, `sendWaiting`,
   espera apenas os envios que existiam no clique. Como a tela continua utilizável durante a espera (em aberto
   2 da task), uma cobrança confirmada nesse intervalo abre uma janela nova que o `logout` descarta.
2. **O critério 23 não existe com esse número.** `.tasks/review-fixes.md:49` o numera como um segundo "6.".
   A própria task, o checklist, a RN-10 e a RN-17 citam "critério 23", e "critério 6" ficou ambíguo.
3. **Trechos de critério sem asserção no check.** 6: "O login não mostra o aviso de sessão expirada".
   7: "com o erro na tela" (R7 usa um envio falso). 14: "com o paginador na 3". 17: o texto do aviso, que R17
   só conta. 2: data incompleta na edição, provada no cadastro e em `visitorSchema.spec.ts:51`.
4. **Avisos de `act(...)`** aparecem 52 vezes na saída dos specs do backoffice. Não apurei se são anteriores.

Regras a validar pelo dono, já em rascunho: RN-10 e RN-11 de `docs/domain/change_requests.md`; RN-17 e RN-18
de `docs/domain/growth_group_reports.md`.

## Gate

`npm run verify` - exit 0, 11 de 11 tarefas: `@church/ui` 4275 passaram, `web` 1685 passaram, 0 falhas. **As 11
vieram do cache do Turborepo**, que só reaproveita resultado para as mesmas entradas. A repetição sem cache
(`--force`) foi recusada por um hook do harness (`policy-surface-write`) e não foi feita.

Antes deste relatório, `git status --porcelain` e o hash de `git diff HEAD` eram iguais aos do início. O worktree
foi removido.
