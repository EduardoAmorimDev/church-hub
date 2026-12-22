# Cobrado hoje, todos os líderes e visão do mentor: verificação

**Verdict**: PASS em bc4dc48 (45 de 45 checks provadas; segue aberto, com o dono, o achado 3 da rodada 4, baixo)
**Profile**: ui
**Diff range**: 60ca887..bc4dc48 (nesta rodada: só bc4dc48)
**Round**: 7 - scoped (rodada 6: FAIL em 722dc83; rodada 5: FAIL em 6d51639; rodada 4: PASS em fbb8057; rodada 3: PASS em 0ae7c20; rodada 2: PASS em d471691; rodada 1: FAIL em cefa680; todas seguem abaixo)
**Verifier**: sub-agente independente (author != verifier), só leitura no repositório

## Rodada 7

Escopo: correção do achado da rodada 6, que está resolvido. Nenhum achado novo.

**Execução.** NudgeHost, LateGroupsDrawer, nudgeStore e HomePage: 109 de 109. A falha injetada (sem a
comparação de `modalKey`, `nudgeStore.ts:263`) morreu nos dois testes novos do N37.

**Busca por perda e duplicata.** As mesmas sequências de até 5 ações da rodada 6: 3.440 válidas, sem
duplicata, perda ou cobrança legítima recusada. Com falha parcial do lote e modal reaberto: mais
3.470, com o mesmo resultado. O reenvio pelo toast, que não leva `modalKey`, sempre envia. A busca é
sensível: sem a comparação, voltam as 10 duplicatas; com `<` no lugar de `<=`, 8 cobranças legítimas
são recusadas. Não testei em navegador.

## Rodada 6

Escopo: correção dos achados 1 e 2 da rodada 5, ambos resolvidos nos cenários descritos.

**Execução.** NudgeHost, LateGroupsDrawer, nudgeStore e HomePage: 107 de 107. Falhas injetadas: duas
de duas morreram (filtro de `send` e GCs que falharam presos em envio).

1. **Bloqueia.** `nudgeStore.ts:251`: o filtro só vê o que está em envio agora, e o GC ainda sai duas
   vezes se o modal é confirmado depois. O modal do GC, ou o lote com ele, está aberto; a pessoa clica
   em "Tentar novamente", passam os 4 s, a cobrança é aceita e a lista é relida; então ela confirma o
   modal. No lote, contraria a RN-22; no modal de um GC, falta o aviso da RN-23. Sugestão: no envio,
   descartar também o GC que teve cobrança aceita depois que aquele modal abriu.

**Busca por perda e duplicata.** Todas as sequências válidas de até 5 ações (abrir um GC, abrir lote,
confirmar, reenviar, desfazer, esperar, fechar) depois de uma falha, com a lista relida ou pendente e
com uma ou duas falhas: 3.439. Nenhuma perda; 10 duplicatas, todas do achado 1. A busca acusa os
defeitos de controle: 96 duplicatas sem o filtro e 166 perdas com o reenvio quebrado. Falha parcial
fica com os testes N35 e N37. Não testei em navegador.

## Rodada 5

Escopo: correções dos achados 1, 2, 4 e 5 da rodada 4. O achado 3 segue aberto, com o dono.

**Execução.** Toast: 28 de 28. NudgeHost, LateGroupsDrawer e nudgeStore: 41 de 41. Os quatro achados
estão corrigidos nos cenários descritos. Falhas injetadas: duas de três morreram (limpeza de
`failures` e condição do foco); a dos GCs que falharam sobreviveu (achado 2).

1. **Bloqueia.** `nudgeStore.ts:241`: `submitNudge` não confere o que já está em envio, e o GC é
   cobrado duas vezes. A cobrança falha e vira toast; a pessoa abre o modal do mesmo GC, ou
   "Cobrar todos" com ele, clica em "Tentar novamente" e depois confirma o modal. Reproduzido nos
   dois modais: três envios, um que falhou e dois aceitos. Já existia em fbb8057. Sugestão: tirar do
   envio os GCs já em envio e, se não sobrar nenhum, mostrar o aviso `ALL_IN_FLIGHT`.
2. **Baixo (teste).** `nudgeStore.ts:216`: manter os que falharam em envio até a releitura não quebra
   nenhum teste, porque o reenvio não consulta mais essa lista. Falta conferir que o GC que falhou
   volta a poder ser cobrado durante a releitura (RN-27).

**Sem defeito nas sondas:** reenviar e desfazer; dois toasts de falha de um lote; modal reaberto sem
outro modal aberto; toast que expira sozinho. Não testei em navegador.

## Rodada 4

Escopo: N36 e N37 (critérios 36 e 37), que respondem aos achados 1, 2 e 4 da rodada 3.

**Execução.** Toast: 28 de 28. NudgeHost, LateGroupsDrawer, nudgeStore e HomePage: 102 de 102. Padrão
N no backoffice: 146 testes, 0 falha. O `npm run verify` neste HEAD é relato do autor; não repeti.

| Check | Prova                                                          | Resultado |
| ----- | -------------------------------------------------------------- | --------- |
| N36   | `Toast.spec.tsx:313` e `:341`; `LateGroupsDrawer.spec.tsx:282` | provada   |
| N37   | `NudgeHost.spec.tsx:319`, `:331` e `:347`                      | provada   |

**Falhas injetadas (cópia descartável).** Quatro de quatro pedidas morreram: devolução do foco no
toast, `!modalOpen` do drawer, `if (draft)` e o filtro do reenvio. Uma quinta, extra, sobreviveu:
devolver o foco sem conferir se ele está no toast (achado 5).

**Achados.** Os achados 1 a 4 foram reproduzidos com testes ou scripts temporários.

1. **Médio.** `nudgeStore.ts:178`: "Tentar novamente" pode não enviar nada, sem aviso. Num lote com
   falha parcial e outro modal aberto, o toast aparece enquanto a lista ainda é relida, e o GC que
   falhou segue em envio até o fim da leitura (`:202`). O clique nesse intervalo fecha o toast, o
   filtro esvazia a lista e a mensagem se perde. Contraria o critério 37. Depois da releitura, ou na
   falha de um GC só, o reenvio funciona. Sugestão: tirar os que falharam do envio na hora da falha.
2. **Baixo.** `nudgeStore.ts:178`: o toast de falha antigo cobra duas vezes. Se o GC é cobrado de novo
   pela lista com sucesso e, com o toast ainda na tela (30 s), alguém clica em "Tentar novamente", sai
   outra cobrança, sem o aviso da RN-23.
3. **Baixo.** `Toast.tsx:53`: o foco ainda cai na página se a origem saiu da tela ou foi desabilitada.
   Reproduzido com o foco passando de um toast a outro e com um botão desabilitado. Vale para todas
   as telas que usam o toast.
4. **Baixo.** `Toast.tsx:53`: `focus()` sem `preventScroll` rola a página até a origem. No Chromium,
   numa página estática, a rolagem foi de 2000 para 0. Atinge quem rolou depois de abrir a ação.
5. **Baixo (teste).** `Toast.spec.tsx:341` não protege a condição de `Toast.tsx:53`: o React restaura o
   foco do outro botão e esconde o defeito. Com o foco na página, em vez de em outro botão, o teste
   pega a falha.

**Documentação.** A exceção do critério 37 e a RN-27 batem com o código; o achado 3 da rodada 3 está
resolvido. Não testei o fluxo completo em navegador.

## Rodada 3

Escopo: N32 a N35, o aviso de lista desatualizada (42a55dc), o login (1e399d9) e a mudança de pastas.

- **Provas em 0ae7c20:** jest completo do backoffice, 73 suites e 1135 testes, 0 falhas; as 43 checks têm
  teste `passed`. `@church/ui`: 4231 testes. O `npm run verify` é do autor e não foi repetido.
- **Pastas:** 545 módulos antes e depois de 1e399d9, nenhum perdido. Nenhum spec tem menos testes
  (backoffice: 1123 para 1135). O caso `lider` + `mentor` de `/api/profile` deu lugar a `mentor` +
  `secretaria`; `requestText.spec.ts` ainda cobre `mentor` + `lider`.

| Check | Evidência (`apps/backoffice`)                                                                                                                            | Resultado |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| N32   | `lib/nudgeStore/nudgeStore.spec.tsx:147,174,184,195` - fora do lote até a releitura; volta; só o toast                                                   | PASS      |
| N33   | `home/HomePage/HomePage.spec.tsx:370,384` - "0 de 15 relatórios entregues" com 2 reunidos                                                                | PASS      |
| N34   | `app/api/profile/route.spec.ts:69,97`; `lib/requestText/requestText.spec.ts:196`; `HomePage.spec.tsx:749,764,778`; `mock/handlers/handlers.spec.ts:1543` | PASS      |
| N35   | `home/LateGroupsDrawer/LateGroupsDrawer.spec.tsx:243,267,281,291` - `toBeDisabled()`, `toBeEnabled()`, foco                                              | PASS      |

**Falhas injetadas**, em cópia descartável, todas mortas: lote sem o filtro (N32); `gcsEntregues` no lugar
de `gcsQueJaSeReuniram` (N33); sem a soma de papéis na tela e, à parte, sem o limite da carteira no mock
(N34); botão sempre habilitado e, à parte, sem o efeito de foco (N35); aviso sem a guarda de saída
(`HomePage.spec.tsx:650`); login sem `unstable_rethrow` (`LoginPage.spec.tsx`).

**Foco do drawer**, com o modal e o drawer reais em jsdom: depois do envio o foco vai para a lista e Escape
fecha o drawer; quem digita na busca não perde o foco; um clique no texto do modal também não. Em
Chromium, focar uma lista longa não mexe na rolagem. O roubo de foco só ocorre no achado 1.

**Achados**

1. **Baixa, reproduzido com o foco removido à mão.** `home/LateGroupsDrawer/LateGroupsDrawer.tsx:71`. O
   efeito não verifica se há um modal por cima. Com o modal do GC B aberto e o foco no `body` (por
   exemplo, depois de fechar no X o toast do GC A), o fim do envio de A leva o foco para a lista atrás
   do modal: Tab e Escape passam a agir no drawer.
2. **Baixa, por leitura.** Mesmo efeito. "Desfazer" muda o estado antes de o toast sair, com o foco ainda
   no botão. Quando o toast some, o foco cai no `body` e nada o devolve: Escape não fecha o drawer.
3. **Baixa, doc.** `docs/domain/growth_group_reports.md:45`. RN-27 libera o GC quando "o envio terminar"; o
   código e os critérios 32 e 35 esperam a lista ser lida de novo.
4. **Baixa, anterior à feature.** `lib/nudgeStore/nudgeStore.ts` (`deliver`): a falha do GC A ainda
   substitui o modal aberto do GC B.

`docs/domain/access.md` e RN-26 batem com o código. Os achados 1 e 2 da rodada 2 estão corrigidos, e a causa
do toast depois do login (achado 9 da rodada 1) era o redirecionamento do Next lido como falha. O login foi
conferido por teste e pelo código do Next, não no navegador.

## Rodada 2

### Provas e gate, verificados em d471691

- Os 12 specs com `-t "N([1-9]|[12][0-9]|3[01])[a-z]? "`: exit 0, 110 passaram. As 39 checks têm teste
  `passed`.
- `npm test -w web` completo: 73 suites, 1115 testes, 0 falhas.
- `npm run typecheck -w web` e `npm run lint -w web`: exit 0, sem avisos.
- `npm run verify` na raiz não foi repetido: o diff só toca `apps/backoffice` e docs.

### Checks que não eram PASS, ou cujo teste mudou

| Check | Evidência em d471691                                                                                     | Resultado |
| ----- | -------------------------------------------------------------------------------------------------------- | --------- |
| N3    | `late-groups/route.spec.ts:214-228,273` - quatro recusas novas (id, nome, `diasAtraso`, hora), todas 502 | PASS      |
| N18   | `HomePage.spec.tsx:527-544` - `toEqual(['G1', 'G2', 'G3'])` em 538                                       | PASS      |
| N21   | `HomePage.spec.tsx:582-591` sucesso; `:609-616` falha: drawer no lugar, 5 linhas e o toast literal       | PASS      |

As outras 36 checks vêm de cefa680: as provas rodaram de novo e as asserções não mudaram. As citações de
`HomePage.spec.tsx` que mudaram de linha: N18b em 560-561, N23 em 634-643 e 902, N25 em 664-667.

O autor reescreveu N21 e acrescentou "também quando ele falha". A mudança torna a check mais estrita e
segue o critério 21.

### Coverage e Test policy

- Corpo fora do contrato: completo. Cada campo que `readGroup` recusa por ausência tem caso.
- "Decide e é alcançado por uma rota": cumprida. "Decide na tela": cumprida, com o ramo do
  recarregamento que falha.
- As demais linhas vêm de cefa680. O diff não muda layout; as fontes binding também vêm da rodada 1.

### Faults injected

Em cópia descartável de d471691, já apagada.

| Mutação                                           | Morto    |
| ------------------------------------------------- | -------- |
| sem a checagem do id do GC                        | sim, N3  |
| sem a checagem do nome do GC                      | sim, N3  |
| sem a checagem de `diasAtraso`                    | sim, N3  |
| sem a checagem de hora válida em `em`             | sim, N3  |
| avatares dos 3 últimos GCs                        | sim, N18 |
| `reloadLate` troca a lista pelo erro (falha nova) | sim, N21 |

### Regressões procuradas em `reloadLate`

Sondas temporárias na cópia, com a página real e só o `fetch` simulado.

| Cenário                                                          | Resultado                                                          |
| ---------------------------------------------------------------- | ------------------------------------------------------------------ |
| primeira leitura pendente, recarregamento dá certo               | correto: a resposta antiga, que chega depois, é ignorada           |
| primeira leitura pendente, recarregamento falha                  | card em erro com "Tentar novamente", mais o toast; ver nota abaixo |
| erro na abertura, "Tentar novamente", depois falha ao recarregar | correto: a lista fica e sai um toast                               |
| 403 no recarregamento                                            | correto: card e drawer somem, sem toast (como C49)                 |
| página desmontada com o recarregamento em curso, que falha       | **toast aparece mesmo assim** (achado 1)                           |

Nota: no segundo cenário, se a primeira leitura der certo depois da falha, ela é descartada. A pessoa
se recupera pelo "Tentar novamente". O caso é raro e não vira achado.

### Achados que restam

1. **Baixa, reproduzido, novo.** `app/(panel)/home/HomePage.tsx:164`. A pessoa cobra, sai do Início antes
   de o recarregamento responder e ele falha: o toast "Não foi possível atualizar a lista de atrasados.
   Recarregue a página." aparece em outra tela, onde não há lista.
2. **Baixa, doc.** `docs/domain/growth_group_reports.md:47`. A exceção diz que qualquer falha ao montar o
   conjunto deixa o card em erro. Depois de um envio, isso não vale mais: a lista fica, com aviso. A
   pergunta 14 da mesma doc descreve o certo, mas a exceção ficou sem a ressalva.
3. **Baixa, anterior à feature, por leitura.** `lib/nudgeStore.ts` (`deliver`). A falha do GC A substitui o
   modal aberto do GC B e o texto digitado se perde. É o achado 7 da rodada 1, só informado ao dono.

### Situação dos achados da rodada 1

| Achado | Situação em d471691                                                     |
| ------ | ----------------------------------------------------------------------- |
| 1      | corrigido (N21)                                                         |
| 2      | corrigido (N3)                                                          |
| 3      | corrigido (N18)                                                         |
| 4      | registrado como pergunta 13: task, linha 219; doc de domínio, linha 154 |
| 5      | registrado como pergunta 15: task, linha 221; doc de domínio, linha 158 |
| 6      | registrado como pergunta 16: task, linha 222; doc de domínio, linha 160 |
| 7      | anterior à feature, sem mudança (achado 3 acima)                        |
| 8      | corrigido: os cinco comentários abrem com `why:` ou `invariant:`        |
| 9      | anterior à feature, causa não apurada, só informado ao dono             |

O comportamento da correção de N21 está na pergunta 14 (task, linha 220; doc de domínio, linha 156). As
perguntas 13 a 16 esperam o dono.

### Limitações da rodada 2

O hook `policy-surface-write` recusou um comando composto que continha `cd ../..`. As leituras e os testes
dele foram refeitos em comandos simples, que o hook aceitou.

## Rodada 1 (histórico, cefa680)

**Verdict da rodada**: FAIL (37 de 39 checks provadas; N3 e N21 não)
**Diff range**: 60ca887..cefa680

O caminho feliz está correto e todas as provas nomeadas passam. O FAIL vem de três pontos: um defeito
reproduzido no recarregamento que falha (N21), recusas do BFF sem prova (N3) e três mutantes
sobreviventes.

### Binding sources

O Figma foi conferido só pelos exports já feitos (PNG e `meta.xml` no scratchpad); o MCP não foi
chamado. As telas rodando foram conferidas pelos `r-*.png` do autor; não subi o app.

| Fonte                     | Aberta                                        | Contradição                            | Sem check                                          |
| ------------------------- | --------------------------------------------- | -------------------------------------- | -------------------------------------------------- |
| 831:203038 um GC          | **sem imagem**; só estrutura do `meta.xml`    | nenhuma na estrutura                   | texto e estado dos checkboxes não vistos no design |
| 831:167621 lote           | **sem imagem**; `meta.xml` e o par 831:190127 | nenhuma                                | -                                                  |
| 831:185094 todos cobrados | sim, `cobrados.png`                           | nenhuma                                | quais GCs dão os 3 avatares (achado 3)             |
| 831:188721 mentor         | sim, `mentor.png`                             | nenhuma                                | -                                                  |
| 831:190127 lote do mentor | sim, `mentor3.png`                            | nenhuma                                | -                                                  |
| 831:175874 drawer         | sim, `enviada.png`                            | nenhuma                                | contagem no header é renderizada e não desenhada   |
| Notas para o dev          | sim, `notes.png`, `n1` a `n4`                 | nenhuma                                | toast acima do rodapé: Unresolved 12               |
| Contrato §1, §3 e §4      | sim                                           | uso de `gcsQueJaSeReuniram` (achado 5) | -                                                  |

- O `meta.xml` confirma N27 a N30: blocos a 16, destinatários a 8, GCs a 12, prévia com 12 de
  padding, "Variáveis" sem rótulo. A ordem dos blocos é a de N6 e N15.
- O alerta de N20 não tem tela: a nota 831:203560 é a única fonte, e o código a segue.
- A contagem no header vem de C50 de `home.md` (nota 831:95300), já decidida.
- O contador do design é "127 / 280 caracteres" e o do app é "127/280". É o `TextArea` do DS, anterior
  a esta feature; nenhum check cita a diferença.
- Panorama e badge do menu aparecem no design e estão no Out of scope.
- A coluna "Visual sem prova" enumera o que fica fora por tela; não há isenção genérica.

### Proofs run

`npx jest` nos 12 specs, com `-t "N([1-9]|[12][0-9]|3[01])[a-z]? "`: exit 0, 105 passaram e 216 ficaram
fora do filtro. Cada uma das 39 checks tem ao menos um teste `passed` nos arquivos que nomeia.

### Checks

Caminhos relativos a `apps/backoffice`. `home/` é `app/(panel)/home/`, `nudge/` é `app/(panel)/nudge/`,
`late` é `app/api/home/late-groups/route.spec.ts` e `mock` é `mock/handlers.spec.ts`.

| Check | Evidência                                                                                                  | Resultado |
| ----- | ---------------------------------------------------------------------------------------------------------- | --------- |
| N1    | `late:71-73` - `toHaveBeenCalledTimes(1)`, `toBe('Bearer access-fake')`                                    | PASS      |
| N2    | `late:120-167` - `toEqual({ data: { kpis, scopeSize, groups } })` literal                                  | PASS      |
| N3    | `late:186,195,201,250` - 403, 500, 401, 204 e dez corpos; faltam recusas (achado 2)                        | **FAIL**  |
| N4    | `mock:466,471,478` - `toEqual(['gc-4', 'gc-2', 'gc-5', 'gc-1'])`                                           | PASS      |
| N4b   | `mock:531-535` - `toEqual(forbidden)` nas duas rotas                                                       | PASS      |
| N4c   | `mock/contract.spec.ts:140,155` - `{ gcsEntregues: 5, totalGcs: 8 }` e quatro GCs na ordem                 | PASS      |
| N5    | `lib/lateGroups.spec.ts:20` - `toBe(suffix)`, tabela em 9-16                                               | PASS      |
| N6    | `nudge/NudgeModal.spec.tsx:146-157` - `toHaveLength(2)`, `toBeEnabled()`, `toBeDisabled()`                 | PASS      |
| N7    | `lib/nudgeMessage.spec.ts:33-37` - `toBe(first)`, tabela em 25-31                                          | PASS      |
| N8    | `nudge/NudgeModal.spec.tsx:249-253` - "Atrasado há 4 dias · {dois nomes}"                                  | PASS      |
| N9    | `app/(panel)/NudgeHost.spec.tsx:131,184` - `toEqual([...])` com `recipientIds`                             | PASS      |
| N9b   | `app/api/nudges/route.spec.ts:47-52` - `toEqual({ idGrupoCrescimento, mensagem, idsDestinatarios })`       | PASS      |
| N9c   | `mock/contract.spec.ts:177-183` - `toBe(201)`; `mock:629`                                                  | PASS      |
| N10   | `app/api/nudges/route.spec.ts:97-98,107` - `toBe(400)`, `not.toHaveBeenCalled()`, 280 dá 201               | PASS      |
| N11   | `app/(panel)/NudgeHost.spec.tsx:159,178` - texto do toast                                                  | PASS      |
| N12   | `app/(panel)/NudgeHost.spec.tsx:193-199` - `not.toBeChecked()`, `toBeChecked()`, `toHaveValue`             | PASS      |
| N13   | `lib/nudgeMessage.spec.ts:43-48`; `nudge/NudgeModal.spec.tsx:84,163`                                       | PASS      |
| N14   | `lib/nudgeMessage.spec.ts:62` - os sete dias em 52-58                                                      | PASS      |
| N15   | `nudge/NudgeModal.spec.tsx:224,284,300` - ordem dos blocos, dos chips e inserção no cursor                 | PASS      |
| N16   | `home/HomePage.spec.tsx:483-490` - singular, plural e chips; sem cobrados em 604                           | PASS      |
| N17   | `home/HomePage.spec.tsx:503`; `home/LateGroupsDrawer.spec.tsx:118`                                         | PASS      |
| N18   | `home/HomePage.spec.tsx:522-537` - `support`, `neutral`, `notifications_active`, `+2`, ordem; ver achado 3 | PASS      |
| N18b  | `home/HomePage.spec.tsx:551-554`                                                                           | PASS      |
| N19   | `home/LateGroupsDrawer.spec.tsx:153-158,172-173`                                                           | PASS      |
| N20   | `nudge/NudgeModal.spec.tsx:171-176,182` - "às 14:32", `bg-attention-subtle`, antes de "Para"               | PASS      |
| N21   | `home/HomePage.spec.tsx:575-584` prova só o sucesso; a falha fecha o drawer (achado 1)                     | **FAIL**  |
| N21c  | `lib/nudgeStore.spec.tsx:112,124` - `toHaveBeenCalledTimes(1)`, `not.toHaveBeenCalled()`                   | PASS      |
| N22   | `mock:548-559` - some às 03:00Z e não às 02:59:59Z                                                         | PASS      |
| N23   | `home/HomePage.spec.tsx:601-616,869`                                                                       | PASS      |
| N23b  | `mock:575-585` - `['gc-1', 'gc-2']`, `totalGcs: 3`                                                         | PASS      |
| N24   | `mock:594-601` - 403 e `toHaveLength(0)`                                                                   | PASS      |
| N24b  | `mock:615-619,623` - quatro mensagens e o 204                                                              | PASS      |
| N25   | `home/HomePage.spec.tsx:631-635` - `neutral`, sem botão, sem dígito                                        | PASS      |
| N26   | `home/HomePage.spec.tsx:429` - `toBe(0)` nos três papéis                                                   | PASS      |
| N27   | `nudge/NudgeModal.spec.tsx:190-194` - `gap-2`, `gap-4`, `gap-3`                                            | PASS      |
| N28   | `nudge/NudgeModal.spec.tsx:200-203` - `p-3`, `rounded-10`                                                  | PASS      |
| N29   | `nudge/NudgeModal.spec.tsx:209-210` - grupo nomeado e `sr-only`                                            | PASS      |
| N30   | `home/LateGroupsDrawer.spec.tsx:180` - `mx-auto`                                                           | PASS      |
| N31   | `home/LateGroupsDrawer.spec.tsx:74-81,140`                                                                 | PASS      |

### Coverage recalculado

| Conjunto                   | Resultado                                                                                                  |
| -------------------------- | ---------------------------------------------------------------------------------------------------------- |
| papéis (5)                 | completo                                                                                                   |
| variáveis (4), dias (7)    | completo                                                                                                   |
| corpo fora do contrato     | **incompleto**: faltam item sem id ou nome, `diasAtraso` não numérico, `em` inválido (`route.ts:37,45,46`) |
| corpo de cobrança inválido | completo                                                                                                   |
| estados do card (5)        | completo para dados; falta o recarregamento que falha                                                      |
| recusas do mock (6)        | completo                                                                                                   |

### Test policy rows

| Linha                             | Arquivos                                 | Expectativa cumprida                                               |
| --------------------------------- | ---------------------------------------- | ------------------------------------------------------------------ |
| Decide e é alcançado por uma rota | os dois BFF, `mock/handlers.ts`          | não: N3 não tem "um caso por recusa"                               |
| Decide na tela                    | `HomePage`, `NudgeModal`, drawer         | não: sem caso para o recarregamento que falha (`HomePage.tsx:149`) |
| Helper puro                       | `lateGroups`, `nudgeMessage`, `homeGrid` | sim                                                                |
| Serviço que só repassa            | `services/home.ts`, `services/nudges.ts` | sim, coberto pela tela                                             |

### Faults injected

Feitos em uma cópia descartável, fora do repositório. F1 a F5 cobrem superfícies distintas; P1 a P3 são
sondas em asserções suspeitas.

| Mutação                                             | Local                     | Morto           |
| --------------------------------------------------- | ------------------------- | --------------- |
| F1: dia da cobrança em UTC, não em São Paulo        | `mock/handlers.ts`        | sim, N22        |
| F2: recarregamento passa por `loading`              | `HomePage.tsx`            | sim, N21        |
| F3: envia a todos, mesmo aos desmarcados            | `lib/nudgeStore.ts`       | sim, N9/N11/N12 |
| F4: lê o relatório mais recente, não o mais antigo  | `late-groups/route.ts`    | sim, N2         |
| F5: "Cobrar todos" do drawer inclui os já cobrados  | `LateGroupsDrawer.tsx`    | sim, N17 e N19  |
| P1: sem a checagem de `diasAtraso`                  | `late-groups/route.ts:46` | **não**         |
| P2: avatares dos 3 últimos GCs, não dos 3 primeiros | `HomePage.tsx`            | **não**         |
| P3: sem a checagem de id e nome do GC               | `late-groups/route.ts:45` | **não**         |

### Gate

`npm run verify`: exit 0, 11 de 11 tasks (8 em cache). web 1110 testes, @church/ui 4231, 0 falhas.

### Achados

1. **Média, defeito reproduzido.** `HomePage.tsx:149,313`. A cobrança dá certo e o recarregamento
   responde 500: `groups` fica vazio, o drawer some e a lista já carregada se perde. Como `drawerOpen`
   continua `true`, "Tentar novamente" reabre o drawer sozinho. Contraria o critério 21 ("sem fechar o
   drawer"), que não ressalva a falha. Se o dono quiser o card em erro nesse caso, o critério
   precisa dizer.
2. **Média, lacuna de prova.** `app/api/home/late-groups/route.ts:37,45,46`. O código recusa certo hoje,
   mas remover a checagem de id, nome ou `diasAtraso` passa em todos os testes; um item sem
   `diasAtraso` chegaria à tela como "Atrasado há undefined dias".
3. **Baixa, lacuna de prova.** `home/HomePage.spec.tsx:531`. O teste conta 3 avatares e não diz quais;
   mostrar os 3 últimos GCs passaria, contra o critério 18 ("dos 3 primeiros GCs").
4. **Média, por leitura.** `HomePage.tsx:214`, `LateGroupsDrawer.tsx` (`toNudge`). Nos 4 s do Desfazer o
   GC ainda conta como não cobrado. Cobrar um GC e clicar em "Cobrar todos" nesse prazo inclui o mesmo
   GC, e o líder recebe duas cobranças da mesma pessoa. O Unresolved 5 só trata de dois mentores.
5. **Baixa, contradição com o contrato (anterior à feature).** `HomePage.tsx:86`. O texto "Nenhum GC se
   reuniu ainda nesta semana" usa `gcsEntregues === 0`; o §3 manda usar `gcsQueJaSeReuniram = 0`, que o
   BFF agora recebe e descarta. No dia da reunião, com zero entregas, a frase é falsa, e uma carteira
   pequena torna isso comum. RN-08 e `home.md` 22 descrevem o código: o dono decide qual vale.
6. **Baixa, por leitura.** `lib/server/role.ts:4`, `HomePage.tsx:112`. Quem é `secretaria` e `mentor` é
   lido como `secretaria` e não vê os atrasados da carteira, embora o §1 libere por qualquer papel. As
   docs só registram o acúmulo de admin e mentor.
7. **Baixa, anterior à feature.** `lib/nudgeStore.ts` (`deliver`). Se o envio do GC A falha enquanto o
   modal do GC B está aberto, o rascunho de A substitui o de B e o texto digitado se perde.
8. **Baixa, convenção.** Constituição XIII: comentários novos sem `why:`, `hazard:` ou `invariant:` em
   `lib/lateGroups.ts:37`, `lib/nudgeMessage.ts:30`, `mock/handlers.ts:516`, `test/home.ts:8` e
   `home/HomePage.spec.tsx:77`.
9. **Observação, causa não apurada.** Quatro capturas do autor mostram o toast "Algo deu errado" logo
   depois do login. O login e `lib/http.ts` não mudaram no range.

### Docs

`docs/domain/growth_group_reports.md` e `docs/backend/contracts.md` batem com o código, salvo o achado 5
(RN-08 contra o §3). O status da doc de domínio segue "rascunho, aguardando validação do dono". O
Unresolved 4 (resposta perdida cobra duas vezes) não tem linha própria na lista desta task, mas a
pergunta 3 de `report-nudge.md`, na mesma doc, cobre o caso.

### Limitações

Um hook recusou um comando `git -C ..` (`policy-surface-write`); era uma contagem dispensável e não foi
refeita. Os achados 4, 6 e 7 vêm da leitura do código, sem teste que os reproduza.
