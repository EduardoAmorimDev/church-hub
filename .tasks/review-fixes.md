# Correção dos achados F1 a F15 da revisão do monorepo

> Build this with **tlc-implement**.
> Every criterion below becomes a check with a proof, referenced by its number. Nothing under
> `Unresolved` gets settled while building.
>
> Situação em 2026-12-23: o código dos critérios 1 a 22 já está na árvore de trabalho, sem
> commit. Resta construir o 23 e provar todos. O 22 se prova abrindo o app uma vez no emulador.
>
> Onde um critério daqui contradiz uma task anterior, vale o daqui (tabela em Impact).

## Intent

O Painel diz que fez o que não fez, ou age sobre a pessoa errada. Na revisão, trocar o nascimento de
um membro para 31/02/1991 salvou 1990-01-01, a data anterior, e mostrou "Membro atualizado." (F1).
Uma cobrança seguida de "Sair" em menos de 4 s se perdeu depois do aviso de enviada (F4). Salvar o
visitante A e abrir o B deixou a tela do B mostrando A, e a próxima edição iria para A (F6). Quem
paga é a secretaria, que confia no aviso e não volta para conferir. F12 é de segurança: depois de
15 min sem uso, "Sair" não revoga a sessão, e o refresh token segue válido por até 30 dias.

Com esta task, um aviso de sucesso só aparece para o que foi salvo ou ainda pode ser desfeito, toda
ação com "Desfazer" tem os 4 s, uma resposta atrasada não troca o que está na tela, uma falha de
carga não se passa por lista vazia, e "Sair" envia o pendente e revoga a sessão. As telas são as que
já existem: Início, Solicitações, Pessoas, Visitantes e a tela inicial do app nativo.

25 critérios em 7 slices · 2 one-way doors · 2 em aberto, nenhum bloqueia

## Criteria

### Slice 1: Data inválida não é salva (F1)

1. Dado um membro com nascimento 01/01/1990 em edição, quando a pessoa digita 31/02/1991 e clica em
   "Salvar", então nenhuma requisição de gravação sai, o modal fica aberto com o texto digitado,
   aparece "Data inválida" e não aparece "Membro atualizado.".
2. Dado o cadastro ou a edição de um visitante, quando a primeira visita é uma data que não existe
   (31/02/2026) ou incompleta (10/1) e a pessoa envia, então nenhuma requisição de gravação sai e o
   campo mostra "Data inválida.".

### Slice 2: Todo "Desfazer" tem os 4 segundos (F2, F3)

3. Dadas 4 decisões de solicitação seguidas, então no máximo 2 avisos com
   "Desfazer" aparecem por vez, cada decisão só é enviada 4 s depois de o próprio aviso aparecer, e
   "Desfazer" dentro desse prazo não chama o backend.
4. Dadas 4 cobranças seguidas, então vale o mesmo que em 3.
5. Dada uma cobrança já enviada e a lista de atrasados ainda não relida, quando a pessoa clica no
   "Desfazer" que restou na tela, então o aviso fecha, a cobrança não é cancelada e uma nova
   tentativa de cobrar o mesmo GC não gera outro `POST /api/nudges`.

### Slice 3: "Sair" não perde o pendente e encerra a sessão (F4, F12)

6. Dada uma cobrança ou decisão dentro do prazo ou à espera de vaga, quando a pessoa clica em
   "Sair", então ela é enviada na hora, uma única vez, e o logout só começa depois da resposta. O
   login não mostra o aviso de sessão expirada.
7. Se esse envio falhar, então o logout não acontece e a pessoa continua no Painel, com o erro na
   tela.
8. Dado um access token vencido, quando a pessoa sai, então o BFF chama `POST /auth/refresh` e depois
   `POST /auth/logout` com o access token e o refresh token novos.
9. Se `POST /auth/logout` responder 401, então o BFF renova o token e tenta mais uma vez, com o
   refresh token novo.
10. Se a renovação falhar (500), então `POST /auth/logout` não é chamado, o cookie de sessão é apagado
    mesmo assim e a pessoa vai para `/login`.

### Slice 4: Rede lenta não desfaz a navegação (F5)

11. Dado o drawer de solicitações aberto e uma navegação que leva 700 ms, quando a pessoa digita na
    busca e fecha o drawer, então ele continua fechado e a URL termina em `/home`.
12. Nas mesmas condições, quando a pessoa digita na busca e abre um pedido, então a URL termina com
    `search` e `detail`, e o detalhe continua aberto.

### Slice 5: Pessoas mostra e altera a pessoa certa (F6 a F11)

13. Dado o salvamento do visitante A em andamento, quando a pessoa fecha e abre o visitante B antes da
    resposta, então o drawer continua no B, e "Alterações salvas." aparece e a lista recarrega. Se a
    resposta de A for 204, o drawer do B não fecha.
14. Quando a pessoa vai da página 2 para a 3 de membros e a resposta da 2 chega depois, então a tabela
    mostra as linhas da 3, com o paginador na 3.
15. Se a carga de membros falhar, então a tela mostra "Não foi possível carregar os membros." e o botão
    "Tentar de novo", nunca "Nenhum membro encontrado". O botão refaz a carga da mesma página.
16. Dada uma edição de membro ainda carregando, quando a pessoa cancela e clica em "Adicionar membro",
    então o formulário aparece vazio, sem o indicador "Carregando membro" e com "Salvar" habilitado.
17. Dado um cadastro de visitante em envio, quando a pessoa clica em "Cancelar" e vai para o Início,
    então a resposta mostra "Visitante cadastrado." e a URL continua em `/home`.
18. Dados 60 visitantes em páginas de 10, quando a pessoa abre `page=9`, então a tela vai para
    `page=6` e mostra as linhas dela.

### Slice 6: Teclado dentro dos overlays (F13, F14)

19. Dado um campo de busca com texto dentro de um drawer, quando a pessoa clica em "Limpar busca",
    então o foco fica no campo e o próximo Esc fecha o drawer.
20. Dado o calendário aberto em tela de celular, quando a pessoa dá Tab no último elemento alcançável,
    então o foco vai para o primeiro do modal; com Shift+Tab no primeiro, vai para o último. Ele nunca
    chega à página atrás.

### Slice 7: Tela inicial do app nativo (F15)

21. Sempre, a tela inicial do app nativo usa só componentes do `react-native`, sem elemento HTML.
22. No iOS e no Android, quando a pessoa toca em "teste", então aparece o alerta "Pressed!".

### Slice 2, continuação: o aviso atrás de um erro (F2)

23. Dado outro toast ocupando uma das 2 vagas (um erro, por até 30 s), quando a pessoa decide ou cobra
    e o aviso com "Desfazer" fica na fila, então nada é enviado antes de o aviso aparecer, e os 4 s
    contam a partir dele (decisão do dono, 2026-12-23).

### Slice 3, continuação: a tela trava enquanto sai (F4)

24. Quando a pessoa clica em "Sair", então a tela inteira fica coberta por "Saindo…", acima dos
    avisos, até a sessão terminar: nenhum clique nem Tab chega ao Painel, e Esc não a fecha (decisão do
    dono, 2026-12-23).
25. Se o envio pendente falhar, ou se o logout não responder por falta de rede, então a cobertura some e
    a pessoa volta a usar o Painel; no segundo caso aparece "Não foi possível conectar. Verifique sua
    internet.".

## States

Ciclo de uma ação com "Desfazer" (cobrança ou decisão).

```mermaid
stateDiagram-v2
    [*] --> NaFila: já há 2 avisos na tela (3, 4)
    [*] --> NoPrazo: há vaga (3, 4)
    NaFila --> NoPrazo: uma vaga abre e o aviso aparece (3, 4, 23)
    NoPrazo --> Desfeita: "Desfazer" em até 4 s (3, 4)
    NoPrazo --> Enviando: passam os 4 s (3, 4)
    NaFila --> Enviando: "Sair" (6)
    NoPrazo --> Enviando: "Sair" (6)
    Enviando --> Enviando: "Desfazer" tardio só fecha o aviso (5)
    Enviando --> Enviada: sucesso (existente)
    Enviando --> Falhou: erro (existente; com "Sair", 7)
```

## Out of scope

- **Achados menores da revisão** (Esc em ComboBox e MultiSelect, "selecionar todos" da Table, Upload,
  contato repetido na edição de visitante, 502 em `/api/nudges` e outros): não fazem parte de F1 a F15.
  O código e os testes deles também estão na árvore de trabalho e pedem revisão própria.
- **Salvar um visitante cujo GC foi desativado**: o contrato proposto recusa com 400, e mudar isso é
  regra nova.
- **Cancelar uma cobrança já enviada**: não há rota para isso; "Desfazer" é um envio adiado.
- **Enviar o pendente ao fechar ou recarregar a aba**: continua cancelando (RN-11 de
  `docs/domain/change_requests.md`, RN-18 de `docs/domain/growth_group_reports.md`).

## Observable

| Surface                          | Decision                    | Landing                                               |
| -------------------------------- | --------------------------- | ----------------------------------------------------- |
| tela Membros                     | vazio                       | existing - "Nenhum membro encontrado", só com total 0 |
| tela Membros                     | carregando                  | existing - estado de carga da Table                   |
| tela Membros                     | erro                        | 15                                                    |
| tela Membros                     | não autorizado              | existing - `sessionFetch` e redirecionamento ao login |
| tela Membros                     | densidade e ordem           | n/a - colunas e ordem não mudam                       |
| tela Membros                     | ação destrutiva confirma    | n/a - "Inativar" não muda; 14 garante a linha certa   |
| formulário de membro             | carregando                  | 16                                                    |
| formulário de membro             | erro de campo               | 1                                                     |
| tela Visitantes                  | além do fim                 | 18                                                    |
| tela Visitantes                  | vazio, erro, não autorizado | existing - `.tasks/visitors.md`                       |
| formulário e drawer de visitante | erro de campo               | 2                                                     |
| drawer de visitante              | resposta atrasada           | 13                                                    |
| drawer de solicitações           | vazio, carregando, erro     | existing - `.tasks/change-requests.md`                |
| avisos com "Desfazer"            | densidade e ordem           | 3, 4                                                  |
| avisos com "Desfazer"            | outro toast ocupa a vaga    | 23                                                    |
| menu do perfil, "Sair"           | erro                        | 7                                                     |
| menu do perfil, "Sair"           | carregando                  | 24                                                    |
| menu do perfil, "Sair"           | confirma antes              | n/a - nada se perde: o pendente é enviado (6)         |
| tela inicial do app nativo       | vazio, carregando, erro     | n/a - tela estática de exemplo, sem dados             |
| tela inicial do app nativo       | botão                       | 21, 22                                                |

## Swept

- validation: 1, 2
- failure modes: 7, 15
- idempotency and retry: 5 (não cobra duas vezes), 9 (uma nova tentativa de logout)
- authorization: existing - o BFF e o backend decidem o acesso; nada aqui muda papel ou rota
- concurrency and ordering: 11 a 14 e 17 (respostas e navegações fora de ordem)
- data lifecycle: n/a - nada novo é guardado; o pendente vive só na memória da aba
- external-dependency failure: 10
- state transitions: 3, 4, 6, 23
- observability: n/a - o backoffice não tem telemetria, e a falha de revogação em 10 fica sem registro

## Impact

| Front             | What changes                                                                                                                                                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| domain            | termo existente: "4 segundos" contava do clique e passa a contar de quando o aviso aparece (3, 4). Dependem dele `nudgeStore` e `requestsStore`                                                                                 |
| domain            | termo existente: "Sair" encerrava a sessão na hora e passa a enviar o pendente antes (6, 7). Quem o usa é o `AppShell`                                                                                                          |
| domain            | termo existente: o valor de um `DateField` com `name` era data ISO ou `null` e passa a incluir o texto recusado. Dependem dele o formulário de membro e o `visitorSchema`                                                       |
| regras de negócio | RN-10 e RN-11 de `docs/domain/change_requests.md`; RN-17 e RN-18 de `docs/domain/growth_group_reports.md`. Texto já atualizado e status em rascunho; a `Fonte` delas passa a citar 3, 4 e 6 desta task                          |
| tasks anteriores  | `.tasks/report-nudge.md` 12 a 15 e `.tasks/change-requests.md` 24, 25, 27, 33 e 50: o prazo segue 3 e 4, e "Sair" segue 6. `.tasks/lamb-fields-lists.md` 35: já corrigido. `.tasks/backoffice-shell-navegacao.md` 25: ver 6 e 7 |
| stored data       | nada a migrar. Se alguma edição já salvou a data anterior por causa de F1, o cadastro não deixa rastro disso                                                                                                                    |

## Decided

| Decision                                              | Shape                                                                                                                                                                                               | Alternative rejected                                                                                                                                                      |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| O formulário recebe o texto recusado pelo `DateField` | com `name`, o valor é `YYYY-MM-DD`, `null` ou o texto digitado; `rules` já o recusa, e um schema (resolver) tem de aceitar só `YYYY-MM-DD`. `onChange` continua com data ou `null`                  | manter o erro só dentro do campo: o resolver do zod não o enxerga e envia a data anterior. O custo é que um schema novo sem essa checagem deixa passar o texto            |
| Toda ação com "Desfazer" passa por uma janela só      | `openUndoWindow({ id, title?, autoClose?, send: () => Promise<boolean>, onUndo })` e `sendWaiting(): Promise<boolean>` em `~/lib/undoWindow`; no máximo `TOAST_LIMIT` (2) janelas com aviso por vez | um timer por store, como antes: nenhum sabe quantos avisos há na tela, nem "Sair" sabe o que falta enviar. Aumentar `TOAST_LIMIT`: contraria o limite de 2 avisos do Lamb |

## Sources

- Lista de achados F1 a F15 da revisão, colada na conversa em 2026-12-23, sem endereço próprio. O
  trecho de cada achado que decide algo está copiado em Intent e nos critérios.
- Pedidos do dono na conversa, em 2026-12-22: "sim, corrija os três com testes, sem commit" (F1, F6,
  F7) e "agora corrija os outros achados, com testes e sem commit".
- Dono, 2026-12-23: "sim, implemente o bloqueio com "Saindo…"" (24, 25).
- Respostas do dono em 2026-12-23, "sim para as duas": a ação espera o aviso de erro liberar a vaga
  antes de contar os 4 s (23), e abrir o app uma vez no emulador basta como prova de F15 (22).
- `docs/domain/change_requests.md`, `docs/domain/growth_group_reports.md`, `docs/domain/visitors.md` e
  `docs/domain/members.md`: as regras que os achados contrariam.
- `docs/backend/ibfc-server.md`, `POST /auth/logout`: exige JWT e revoga o refresh token do corpo (8, 9).

This task is the record of decision. If a linked document diverges, ask before building.

## Unresolved

| #   | Kind | Question                                                   | Until answered                                                                                                                     |
| --- | ---- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 1   | open | Ao clicar em "Sair" com algo no prazo, enviar ou cancelar? | Em uso: enviar, porque o aviso já diz que foi (6, 7). Se for cancelar, 6 e 7 mudam, com RN-11 e RN-18                              |
| 2   | open | Por quanto tempo "Sair" espera um envio que não responde?  | Em uso: sem limite, porque as chamadas do Painel não têm timeout; recarregar a aba libera a tela e cancela o que não chegou a sair |
