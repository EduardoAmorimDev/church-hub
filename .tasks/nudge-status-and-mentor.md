# Cobrança de relatório: cobrado hoje, todos os líderes e visão do mentor

> Build this with **tlc-implement**.
> Every criterion below becomes a check with a proof, referenced by its number. Nothing under
> `Unresolved` gets settled while building.
>
> Continua `.tasks/report-nudge.md` e `.tasks/home.md`. Onde um critério daqui contradiz um de lá,
> vale o daqui (tabela em Impact).

## Intent

Quem cobra um relatório atrasado não vê se o GC já foi cobrado. Em co-mentoria, "os dois mentores
cobravam o mesmo líder" (Figma 808:185). Além disso, a cobrança chega a um só líder por GC e o
mentor, que acompanha a própria carteira, não vê os atrasados nem cobra.

Com esta task, o Início e o modal de cobrança mostram quem já foi cobrado hoje e por quem, a
cobrança vai para todos os líderes do GC, a mensagem cita o dia e a data da reunião, e o mentor
cobra os GCs da carteira. O modal e o drawer passam a seguir as medidas do Figma. Os dados vêm da
rota proposta `GET /admin/inicio/atrasados`, que só o mock responde hoje.

37 critérios em 7 slices · 2 one-way doors · 11 em aberto: 3 bloqueiam o go-live e 8 não bloqueiam

## Criteria

### Slice 1: Atrasados pela rota nova

1. Quando o Início carrega os atrasados, o BFF `GET /api/home/late-groups` faz uma única chamada,
   `GET /admin/inicio/atrasados`, com o bearer da sessão, e nenhuma a `/admin/conformidade`.
2. Cada GC devolvido pelo BFF traz id, nome, líderes (id, nome, primeiro nome), dias de atraso,
   quantidade de relatórios atrasados, a data da reunião do relatório mais antigo, a data
   desde quando está atrasado e `nudgedToday` (`null` ou nome e instante). A ordem é a do backend.
3. Se o backend responder 401, 403 ou 5xx, o BFF repassa o status. Se responder 200 fora do
   contrato (sem `semanaAtual`, item sem líderes, GC sem relatório atrasado) ou 204, o BFF
   responde 502.
4. No mock, a rota devolve primeiro os GCs não cobrados hoje e depois os cobrados; em cada grupo,
   do maior atraso para o menor e, no empate, por nome. Para `secretaria` e `lider` responde 403.
5. O sufixo "desde {dia}" usa a data desde quando o GC está atrasado, no formato `dom`…`sáb`.
   "N relatórios" e "há N semana(s)" seguem como em `.tasks/home.md`.

### Slice 2: Todos os líderes

6. No modal de um GC com dois líderes, "Para" mostra os dois, cada um com checkbox marcado,
   avatar e nome completo (831:203038). Desmarcar um mantém o envio habilitado; desmarcar todos
   desabilita "Enviar cobrança".
7. A variável "{primeiro nome do líder}" vira os primeiros nomes de todos os líderes do GC,
   unidos por ", " e o último por " e ": "Oi, Ana e Marcos!" (831:203038).
8. No lote, a descrição de cada GC é "Atrasado há {d} dias · {nomes completos}", unidos da mesma
   forma: "Ana Prado e Marcos Prado" (831:167621).
9. Ao enviar, sai um `POST /api/nudges` por GC com `{ groupId, message, recipientIds }`, e o BFF
   chama `POST /admin/cobrancas` com `{ idGrupoCrescimento, mensagem, idsDestinatarios }`. No
   modal de um GC, vão só os líderes marcados; no lote, todos os do GC.
10. O BFF responde 400, sem chamar o backend, quando `groupId` é vazio, `recipientIds` é vazio ou
    contém valor que não é texto preenchido, ou `message` é vazia ou passa de 280 caracteres.
11. O toast do modal de um GC é "Cobrança enviada para {nomes dos líderes marcados}.".
12. Se o envio falhar, o modal reabre com os mesmos líderes marcados e o texto digitado.

### Slice 3: Dia e data da reunião

13. O texto padrão é "Oi, {primeiro nome do líder}! O relatório do GC {GC} de {dia da reunião}
    ({data}) ainda não chegou. Consegue enviar até amanhã?" (831:167621). No modal de um GC ele
    abre já trocado: "… do GC Vida Nova de terça (29/09) ainda não chegou…".
14. "{dia da reunião}" vira o dia por extenso, em minúsculas e com acento (`terça`, `sábado`), e
    "{data}" vira a data em `dd/MM`, os dois a partir da `dataReuniao` do relatório atrasado
    mais antigo.
15. O lote oferece quatro chips, nesta ordem: "{primeiro nome do líder}", "{GC}",
    "{dia da reunião}" e "{data}". Clicar insere a variável no cursor.

### Slice 4: Cobrado hoje

16. Com parte dos GCs cobrada hoje, o card herói mantém o total e acrescenta ao contexto
    " · 1 cobrado hoje" ou " · {n} cobrados hoje". Os chips mostram primeiro os não cobrados.
17. "Cobrar todos", no card e no drawer, abre o lote só com os GCs não cobrados hoje.
18. Com todos os GCs cobrados hoje, o card sai do herói e vira card de apoio, neutro, com o ícone
    `notifications_active`, o total, "Todos cobrados hoje", os avatares dos 3 primeiros GCs,
    "+{resto}" e "Ver os {N}", sem "Cobrar todos" (831:185094). O herói passa a ser Solicitações,
    se houver pendente, ou "Tudo em dia".
19. No drawer, a linha de um GC cobrado hoje mostra "Cobrado hoje por {nome}" em `text/positive`
    no lugar do sufixo e mantém o botão "Cobrar". Com todos cobrados, o drawer não tem rodapé.
20. O modal de um GC já cobrado hoje mostra, acima de "Para", o `Alert` de atenção "Cobrado hoje
    por {nome} às {HH:mm}", no fuso `America/Sao_Paulo`. O envio continua habilitado (831:203560).
21. Depois de um envio em que ao menos uma cobrança deu certo, o Início recarrega os atrasados sem
    skeleton e sem fechar o drawer. Se todas falharem, não recarrega.
22. No mock, uma cobrança marca o GC como cobrado hoje para o administrador e para os mentores. No
    dia seguinte, em `America/Sao_Paulo`, a marca some.

### Slice 5: Mentor

23. Com o papel `mentor`, o Início mostra o card de atrasados com os GCs da carteira, "Esta semana:
    {entregues} de {total da carteira} entregaram", o drawer e o modal (831:188721, 831:190127).
24. No mock, o mentor que cobra um GC fora da carteira recebe 403 "GC fora da sua carteira" e
    nenhuma cobrança é gravada.
25. O mentor sem nenhum GC na carteira vê o card principal neutro "Sua carteira ainda não tem
    GCs", sem número e sem ação, no lugar de "Tudo em dia".
26. Com `secretaria`, `lider` ou sem papel, o Início não chama a rota de atrasados.

### Slice 6: Medidas do Figma

27. No modal, os blocos ficam a 16 px um do outro, os destinatários a 8 px e os GCs a 12 px.
28. A prévia tem 12 px de padding e raio de 10 px.
29. O grupo de variáveis não tem título visível, e o nome acessível continua "Variáveis".
30. No drawer, "Cobrar todos" fica centralizado no rodapé.
31. No drawer, a linha mostra os primeiros nomes dos líderes ("Ana e Marcos · desde ter"); a busca
    encontra pelo nome do GC ou pelo nome completo de qualquer líder.

### Slice 7: Decisões do dono depois da entrega (2026-12-22)

32. "Cobrar todos" deixa de fora o GC cuja cobrança ainda está em envio: desde a confirmação até a
    lista ser lida de novo. Desfazer ou falhar devolve o GC ao lote. Se todos estiverem em envio, o
    modal não abre e um toast diz "Estas cobranças já estão sendo enviadas.".
33. "Nenhum GC se reuniu ainda nesta semana" aparece só quando `gcsQueJaSeReuniram` é 0 (contrato
    §3). Se algum GC já se reuniu e nenhum entregou, o texto é "0 de {total} relatórios entregues
    nesta semana".

34. Quem acumula papéis tem a soma dos acessos deles. Secretaria e mentor vê os atrasados da carteira
    e as solicitações de perfil e de GC da carteira, com o título "Solicitações para aprovar";
    administrador com qualquer outro papel vê o que o administrador vê.

35. A linha de um GC em envio mostra "Cobrar" desabilitado, desde a confirmação até a lista ser lida
    de novo. Desfazer ou falhar habilita o botão outra vez.

36. O foco do teclado não sai do drawer nem do modal de cobrança: quando um toast some, o foco volta
    para onde estava, e a lista do drawer só o recebe sem modal aberto por cima.
37. Se um envio falha com o modal de outra cobrança aberto, o modal e o texto digitado ficam como
    estão, e um toast diz "Não foi possível enviar a cobrança do {GC}." com "Tentar novamente", que
    reenvia a mesma cobrança, mesmo com a lista ainda sendo relida. Se o GC for cobrado de novo por
    outro caminho, o toast não o reenvia. Nenhum caminho envia um GC que já está em envio, nem
    um que foi cobrado depois que o modal abriu; se não sobrar nenhum, um toast avisa. Sem modal aberto, vale o critério 12.

## States

```mermaid
stateDiagram-v2
    NaoCobrado --> CobradoHoje: cobrança enviada (22)
    CobradoHoje --> CobradoHoje: nova cobrança, com aviso (20)
    CobradoHoje --> NaoCobrado: virada do dia, se ainda atrasado (22)
```

## Out of scope

- **Panorama na página.** As definições dos indicadores estão pendentes (P4 do contrato).
- **"Cobrar" na lista de GCs.** A lista está "Em construção".
- **Estado "Enviando…" do modal.** O modal fecha antes do envio (dono, 2026-12-14).
- **Badge do item Início no menu.** Pertence à navegação.
- **`POST /admin/cobrancas/em-massa` e `GET /admin/cobrancas/template`.** O front segue com uma
  chamada por GC e com o texto do Figma.
- **Implementação no `ibfc-server`.**

## Observable

| Surface                         | Decision                    | Landing                                            |
| ------------------------------- | --------------------------- | -------------------------------------------------- |
| screen `/home` (admin, mentor)  | loading                     | existing - skeleton da grade; 21 no recarregamento |
| screen `/home` (admin, mentor)  | empty                       | existing - "Tudo em dia"; 25                       |
| screen `/home` (admin, mentor)  | error                       | existing - card em erro com "Tentar novamente"     |
| screen `/home`                  | unauthorised                | 26; existing - 403 esconde o card                  |
| screen `/home`                  | density and ordering        | 4, 16, 18                                          |
| drawer atrasados                | ordering                    | 4                                                  |
| drawer atrasados                | empty (busca)               | existing - "Nenhum GC encontrado"                  |
| drawer atrasados                | footer com todos cobrados   | 19                                                 |
| modal                           | default                     | 6, 13, 15, 20                                      |
| modal                           | error                       | 12; existing - alerta de falha                     |
| modal                           | destructive action confirms | existing - Desfazer por 4 s                        |
| API `GET /api/home/late-groups` | shape, errors               | 2, 3                                               |
| API `POST /api/nudges`          | shape, errors               | 9, 10; existing - `relayError`                     |
| API do BFF                      | who may call it             | existing - sessão; papel no backend (4, 24)        |
| API do BFF                      | rate limit                  | n/a - o backend não tem limite                     |

## Swept

- validation: 3, 10
- failure modes: 12, 21
- idempotency and retry: Unresolved 4 (resposta perdida pode cobrar duas vezes)
- authorization: 4, 24, 26
- concurrency and ordering: Unresolved 5 (dois mentores ao mesmo tempo)
- data lifecycle: 22
- external-dependency failure: 3
- state transitions: 18, 22
- observability: n/a - o backoffice não tem telemetria; a falha aparece no card ou no modal

## Impact

| Front       | What changes                                                                                                                                                                                   |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| domain      | novo termo: `nudgedToday`, a última cobrança do GC no dia corrente da igreja; vive em `LateGroup`                                                                                              |
| domain      | `LateGroup` perde `leaderName` e `reportId` e ganha `leaders`, `meetingDate`, `lateSince`. Quem lê hoje: Início, drawer, `NudgeTarget`, modal e `nudgeStore`                                   |
| domain      | RN-13 deixa de existir: a rota garante relatório para todo GC atrasado, então toda linha tem "Cobrar"                                                                                          |
| critérios   | `change-requests.md` 6 e o default do Unresolved 5 (só para o mentor), `home.md` 16, 18, 21, 24, 27 e 29 e `report-nudge.md` 2, 3, 6, 7, 8, 11, 14, 16 e 24 passam a valer como descritos aqui |
| produção    | contra o `ibfc-server` atual, o card de atrasados do administrador passa a ficar em erro (rota inexistente)                                                                                    |
| stored data | nada a migrar; o mock é só memória                                                                                                                                                             |

## Decided

| Decision            | Shape                                                                                                           | Alternative rejected                                                                                |
| ------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Fonte dos atrasados | `GET /admin/inicio/atrasados`, contrato §3                                                                      | manter `/admin/conformidade`: não tem líderes, data da reunião, "cobrado hoje" nem escopo de mentor |
| Corpo da cobrança   | `POST /admin/cobrancas` `{ idGrupoCrescimento, mensagem, idsDestinatarios }`, um por GC, com o texto já trocado | `em-massa`: aceita uma mensagem só com a sintaxe do backend e não é preciso para o retry por GC     |

## Surface

| Route                       | In                                   | Out                           | Status                  | Criteria |
| --------------------------- | ------------------------------------ | ----------------------------- | ----------------------- | -------- |
| `GET /api/home/late-groups` | -                                    | `kpis`, `scopeSize`, `groups` | 200, 401, 403, 5xx, 502 | 1, 2, 3  |
| `POST /api/nudges`          | `groupId`, `message`, `recipientIds` | `data`                        | 201, 204, 400, 403      | 9, 10    |

## Sources

- Figma IBFC · Backoffice (`HQ5Vfbwug9vzIskrlSIXJW`), página 808:164. **Binding para a
  interface.** Lidos em 2026-12-22: 831:203038, 831:167621, 831:185094, 831:188721, 831:190127 e
  831:175874. Tablet e mobile seguem `report-nudge.md` 20.
- Notas, literal:
  - 831:190537: "Escopo: GCs da carteira. Em co-mentoria, a cobrança de um mentor vale para o
    outro."
  - 831:203560: "Todos os líderes entram em 'Para'; a saudação junta os primeiros nomes." /
    "🟡 Proposta: alerta Attention 'Cobrado hoje por {nome} às {hora}' acima de 'Para', sem
    bloquear o envio."
  - 831:176402: "A linha passa a contar como cobrada hoje para todos os mentores e o
    administrador."
  - 831:131758 (transcrita em `ibfc-server-home-contracts.md`): "Linha cobrada: 'Cobrado hoje por
    {nome}' em text/positive."
- `docs/backend/ibfc-server-painel-inicio.md` §1, §3 e §4.
- Dono, 2026-12-22 (chat): "pode seguir com as três recomendações", isto é: entram os itens 1 a 4
  e os ajustes visuais, com o atraso longo em vermelho mantido; troca para a rota proposta; GC
  cobrado hoje pode ser cobrado de novo, com alerta, e fica fora do "Cobrar todos".
- Dono, 2026-12-22 (chat): "pode seguir com as recomendações": critérios 32 e 33, e a linha já
  cobrada mantém "Cobrar" (19). Fecham os números 6, 13 e 15 do Unresolved, que não são reusados.
- Dono, 2026-12-22 (chat): "se há sobrepossição de perfil de usuário, sempre siga pela maior
  visibilidade": critério 34. Fecha o número 16 do Unresolved.
- Dono, 2026-12-22 (chat): "um toast informando o erro é o suficiente" quando a lista não recarrega.
  Confirma o comportamento em uso e fecha o número 14 do Unresolved.
- Dono, 2026-12-22 (chat): "desabilita o botão": critério 35.
- Dono, 2026-12-22 (chat): "corrige os três": critérios 36 e 37.

This task is the record of decision. If a linked document diverges, ask before building.

## Unresolved

| #   | Kind           | Question                                                                                                                        | Until answered                                                             |
| --- | -------------- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 1   | blocks go-live | O `ibfc-server` implementa a rota de atrasados, a cobrança por GC, o papel `mentor` e a carteira?                               | Só o mock responde; fora dele o card fica em erro.                         |
| 2   | blocks go-live | P2: limite de uma cobrança por GC por dia. Decide: Lucas com o Denis.                                                           | Decisão provisória do dono: pode cobrar de novo, com o alerta (20).        |
| 3   | blocks go-live | P1 e P6: regra de atraso do produto e provedor real de push.                                                                    | O front mostra o atraso que o backend calcular; nenhuma notificação chega. |
| 4   | open           | Uma resposta perdida seguida de novo envio cobra duas vezes.                                                                    | Sem trava, como hoje.                                                      |
| 5   | open           | Dois mentores cobram o mesmo GC antes de recarregar a página.                                                                   | As duas saem; a marca mostra a última.                                     |
| 7   | open           | "desde {dia}" é o dia da reunião ou o primeiro dia de atraso? O Figma escreve "de terça (29/09)" e "desde ter" para o mesmo GC. | Primeiro dia de atraso, como diz o contrato §3.                            |
| 8   | open           | Desmarcar um líder deve tirar o nome dele da saudação já preenchida?                                                            | O texto não muda; a pessoa edita.                                          |
| 9   | open           | Mensagem que passa de 280 só depois da troca das variáveis.                                                                     | O BFF recusa e o modal reabre com o erro, como hoje.                       |
| 10  | open           | Texto de apoio do card "Sua carteira ainda não tem GCs".                                                                        | Sem texto de apoio.                                                        |
| 11  | open           | "5 líderes cobrados" conta GCs ou pessoas, se um GC tem dois líderes?                                                           | Conta GCs, como no Figma (5 GCs, 7 líderes).                               |
| 12  | open           | Toast "acima do rodapé do drawer" (831:176402). O toast do DS fica no canto inferior direito da tela.                           | Fica onde está; mudar é uma decisão do DS.                                 |
