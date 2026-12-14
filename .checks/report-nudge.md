# Cobrança de relatório: modal de um GC e em lote, com Desfazer

Profile: `light` (nenhum `## tlc-implement` declarado em `AGENTS.md`) · handoff: on, um lote.

Sources:

- `.tasks/report-nudge.md`: critérios 1–24, Out of scope e Unresolved (defaults 4–12 usados
  como escritos)
- Figma IBFC · Backoffice, página [GCS] Cobrança de relatório (808:164). **Binding para a
  interface**, telas 831:166403, 831:167621, 831:198636 e 831:203038; copy transcrita na task
- Dono, 2026-12-14 (conversa): "Tarefa separada, antes" e "Desfazer, erro reabre"; tudo na
  `main`, sem branch
- `docs/backend/ibfc-server.md` §7 `POST /admin/cobrancas`: corpo, 201, 400 e 204

## Out of scope

- **Entradas do modal** ("Cobrar" da linha do drawer e "Cobrar todos" do herói e do rodapé).
  Esses elementos ainda não existem; quem chama `openNudge` com os alvos é `.tasks/home.md`
  (critérios 21 e 27). Aqui o modal é provado a partir de `openNudge`.
- **Recarga do Início depois do envio.** Aqui só se prova o evento "enviado" (C18); quem escuta
  é a Home (`home.md` C16).
- Mentor, "Já cobrado hoje", vários líderes, "{dia da reunião}"/"{data}", `notificarMentor` e
  WhatsApp: ver Out of scope da task.

## Landing

Toca:

- `apps/backoffice`: um route handler novo (`app/api/nudges`), um service (`services/nudges.ts`),
  os helpers de mensagem e a store em `lib/`, o modal e o host em `app/(panel)/`, e o `AppShell`
  (monta o host);
- `lib/http.ts`, que ganha um parâmetro para não fazer toast de erro.

Reusa do DS: `Modal`, `Checkbox`, `TextArea`, `Alert`, `Avatar`, `Chip` e `toast`. Sem
dependência nova.

| One-way door                                         | Literal shape                                                                                                                                                                                    | Alternative rejected                                                                                                                                                                                                                                                                |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "Desfazer" é envio adiado no cliente (task, Decided) | `scheduleNudge` arma `setTimeout(4000)`; Desfazer só limpa o timer; nenhum `beforeunload`/`keepalive`, então fechar a aba perde o envio                                                          | cancelamento no backend: rota inexistente no `ibfc-server`                                                                                                                                                                                                                          |
| Modal global no shell do Painel com store de módulo  | `NudgeHost` montado no `AppShell` lê `lib/nudgeStore.ts` via `useSyncExternalStore`; quem abre chama `openNudge({ mode, targets })`; quem precisa saber do envio assina `onNudgesSent(listener)` | modal local na página que o abre: desmonta ao navegar, então não reabre com o erro depois dos 4 s (C17, C19), e o herói e o drawer duplicariam o estado. Também foi rejeitada a dependência `zustand`, adotada no repo mas ausente no backoffice, porque o estado é um único objeto |

- Nada mais aqui é difícil de reverter. O BFF `{ reportId, message }` é interno ao app e segue a
  regra de nomes en-US; a task escreveu os nomes do backend (`idRelatorio`, `mensagem`) só para o
  corpo enviado ao `ibfc-server`.

## Checks

### S1: Modal de um GC · ~9 arquivos · ~70 KB · ~18k

**C1**: `openNudge({ mode: 'single', targets: [farol] })` abre um `dialog` com o título
"Cobrar relatório · GC Farol" e um botão "Fechar".
Proof: `npm test -w web -- nudge/NudgeModal.spec.tsx -t "C1 "`

**C2**: O grupo "Para" mostra um checkbox marcado cujo nome acessível é o nome completo do líder,
com o nome visível ao lado.
Proof: `npm test -w web -- nudge/NudgeModal.spec.tsx -t "C2 "`

**C3**: Desmarcar o destinatário desabilita "Enviar cobrança".
Proof: `npm test -w web -- nudge/NudgeModal.spec.tsx -t "C3 "`

**C4**: O campo "Mensagem" tem `maxLength` 280, o contador do DS e o helper "Vai como notificação
no app do líder.". Abre com "Oi, Fulano! O relatório do GC Farol ainda não chegou. Consegue
enviar até amanhã?" para o líder "Fulano de Teste" do GC "Farol".
Proof: `npm test -w web -- nudge/NudgeModal.spec.tsx -t "C4 "`

**C5**: Com a mensagem só com espaços, "Enviar cobrança" fica desabilitado; o botão tem o ícone
`send`.
Proof: `npm test -w web -- nudge/NudgeModal.spec.tsx -t "C5 "`

**C6**: "Cancelar", "Fechar" e Esc fecham o modal sem chamar `fetch`. Reabrir mostra o texto
padrão de novo.
Proof: `npm test -w web -- nudge/NudgeModal.spec.tsx -t "C6 "`

### S2: Modal em lote · ~6 arquivos · ~50 KB · ~13k

**C7**: `openNudge({ mode: 'batch', targets })` com 4 alvos, um deles sem `reportId`, abre com o
título "Cobrar 3 GCs" e 3 checkboxes.
Proof: `npm test -w web -- nudge/NudgeModal.spec.tsx -t "C7 "`

**C8**: Os checkboxes vêm todos marcados, do maior `lateDays` para o menor, com o rótulo
"GC {nome}" e a descrição "Atrasado há 4 dias · {líder}" ("Atrasado há 1 dia" quando 1).
Proof: `npm test -w web -- nudge/NudgeModal.spec.tsx -t "C8 "`

**C9**: O helper é "As variáveis são trocadas pelos dados de cada GC." e o grupo "Variáveis" tem
os chips "{primeiro nome do líder}" e "{GC}". Clicar num chip insere a variável na posição do
cursor do campo.
Proof: `npm test -w web -- nudge/NudgeModal.spec.tsx -t "C9 "`

**C10**: "Prévia para o GC {nome}" mostra a mensagem trocada para o primeiro GC marcado. Ela
acompanha a edição e a desmarcação do primeiro GC, e some com nenhum marcado.
Proof: `npm test -w web -- nudge/NudgeModal.spec.tsx -t "C10 "`

**C11**: O primário mostra "Enviar 3 cobranças" e vira "Enviar 2 cobranças" ao desmarcar um GC e
"Enviar 1 cobrança" com um GC. Fica desabilitado com 0 marcados ou com a mensagem vazia.
Proof: `npm test -w web -- nudge/NudgeModal.spec.tsx -t "C11 "`

**C12**: A troca por GC: "{primeiro nome do líder}" vira a primeira palavra do nome do líder e
"{GC}" vira o nome do GC sem um "GC " inicial. O rótulo de exibição acrescenta "GC " só quando o
nome não começa com "GC".
Proof: `npm test -w web -- lib/nudgeMessage.spec.ts -t "C12 "`

### S3: Envio com Desfazer · ~8 arquivos · ~60 KB · ~15k

**C13**: Clicar em "Enviar cobrança" fecha o modal e mostra o toast "Cobrança enviada para
Fulano de Teste." com o botão "Desfazer". Em 3999 ms nenhum `fetch` é feito.
Proof: `npm test -w web -- NudgeHost.spec.tsx -t "C13 "`

**C14**: O toast do lote é "3 líderes cobrados", ou "1 líder cobrado" com um só.
Proof: `npm test -w web -- NudgeHost.spec.tsx -t "C14 "`

**C15**: "Desfazer" dentro dos 4 s: nenhum `POST /api/nudges` até 10 s depois, e o toast some.
Proof: `npm test -w web -- NudgeHost.spec.tsx -t "C15 "`

**C16**: Aos 4000 ms o toast some e sai um `POST /api/nudges` por GC marcado, com
`{ reportId, message }` (relatório mais antigo e texto já trocado). Nenhuma chamada a
`em-massa`.
Proof: `npm test -w web -- NudgeHost.spec.tsx -t "C16 "`

**C17**: Desmontar o componente que chamou `openNudge` durante os 4 s não cancela o envio, e a
store não registra `beforeunload` nem `pagehide`.
Proof: `npm test -w web -- lib/nudgeStore.spec.tsx -t "C17 "`

**C18**: Com todos os POSTs bem-sucedidos, os ouvintes de `onNudgesSent` são chamados uma vez e
nenhum outro toast aparece. Com alguma falha, eles não são chamados.
Proof: `npm test -w web -- lib/nudgeStore.spec.tsx -t "C18 "`

**C19**: Falha de um GC (500, rede ou 204) reabre o modal com o alerta "Não foi possível enviar a
cobrança. Tente de novo.", com a mensagem editada e o destinatário preservados. "Enviar cobrança"
agenda de novo.
Proof: `npm test -w web -- NudgeHost.spec.tsx -t "C19 "`

**C20**: Com 2 de 3 envios do lote falhando, o modal reabre com o título "Cobrar 2 GCs", só os 2
que falharam, ambos marcados, a mensagem preservada e o alerta "Não foi possível enviar 2
cobranças. Tente de novo.". Reenviar faz só 2 POSTs.
Proof: `npm test -w web -- NudgeHost.spec.tsx -t "C20 "`

**C21**: `apiFetch(url, options, { toastErrors: false })` não faz toast num 500, mas um 401
continua levando a `/login?session=expired`.
Proof: `npm test -w web -- lib/http.spec.ts -t "C21 "`

**C22**: `POST /api/nudges` envia `POST /admin/cobrancas` com `{ idRelatorio, mensagem }` e o
Bearer da sessão. Um 201 vira 201 `{ data }`, um 204 vira 204 e um 400 é repassado com o corpo.
Proof: `npm test -w web -- app/api/nudges/route.spec.ts -t "C22 "`

**C23**: `POST /api/nudges` responde 400 sem chamar o backend quando falta `reportId` (string não
vazia), quando `message` está vazia ou só com espaços e quando `message` passa de 280
caracteres.
Proof: `npm test -w web -- app/api/nudges/route.spec.ts -t "C23 "`

### S4: Breakpoints e acessibilidade · ~3 arquivos · ~25 KB · ~6k

**C24**: O painel do modal é o `Modal` `medium` do DS (classe `max-w-140`, 560 px). Abaixo de
768 px vale a tela cheia do próprio DS (existing).
Proof: `npm test -w web -- nudge/NudgeModal.spec.tsx -t "C24 "`

**C25**: O toast de envio é anunciado com `role="status"` e "Desfazer" é um `button` focável.
Proof: `npm test -w web -- NudgeHost.spec.tsx -t "C25 "`

**C26**: Ao abrir, o foco está no campo "Mensagem". Ao fechar com Cancelar, o foco volta ao
botão que chamou `openNudge`.
Proof: `npm test -w web -- NudgeHost.spec.tsx -t "C26 "`

**C27**: No lote, cada checkbox tem como nome acessível o rótulo do GC ("GC Vida Nova").
Proof: `npm test -w web -- nudge/NudgeModal.spec.tsx -t "C27 "`

## Swept

- validation: C3, C5, C11, C23
- failure modes: C19, C20
- idempotency and retry: C20 (o retry não reenvia quem já foi); uma resposta perdida seguida de
  retry duplica a cobrança, sem trava no backend (task Unresolved 3, fora deste build)
- authorization: existing: `PapeisGuard` `admin` em `/admin/cobrancas` (um 403 cai em C19/C20);
  sessão via `sessionFetch`
- concurrency and ordering: C15, C17 (o timer vive fora da árvore do modal); dois admins
  cobrando o mesmo GC: task Unresolved 3
- data lifecycle: not in scope: o front não guarda nada
- dependency failure: C19, C20, C22
- state transitions: C13, C15, C16, C19 (diagrama em States da task)
- observability: not in scope: o backoffice não tem telemetria; a cobrança fica registrada no
  backend

## Coverage

- Claims naming a status code, route or response shape: C16, C22, C23. C22 e C23 cruzam o
  boundary do route handler. C16 prova a rota e o corpo chamados pelo cliente; C22 prova o
  repasse ao backend.

## Handoff

S1–S4 ≈ 52k tokens de leitura, todos em `apps/backoffice` mais as props dos componentes do DS,
bem abaixo de 150k: um único lote, sem handoff.

Desvio declarado (copy do DS × Figma IBFC): o contador do `TextArea` do DS mostra "98/280" com
" caracteres" só para leitor de tela. O Figma IBFC escreve "98 / 280 caracteres". C4 usa o
contador do DS, porque mudá-lo afetaria todos os apps; fica relatado ao dono.

Round 1 do Verifier (FAIL 26/27, C18) → correção só nos specs, sem mudar check nem código:

- C18 agora afirma que nenhum outro toast aparece.
- C16 afirma o método `POST`.
- C2 e C8 afirmam o texto visível.
- C23 ganhou o caso `''`.

"Relatório atrasado mais antigo" (C16) é escolhido por quem monta o `NudgeTarget` (`reportId`,
`types/nudge.ts`), isto é, pelo builder de `.tasks/home.md`. Aqui o modal envia o `reportId`
recebido, e o critério volta a valer quando a Home montar os alvos.
