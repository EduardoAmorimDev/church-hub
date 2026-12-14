# Cobrança de relatório: modal de um GC e em lote, com Desfazer

> Build this with **tlc-implement**.
> Every criterion below becomes a check with a proof, referenced by its number. Nothing under
> `Unresolved` gets settled while building.
>
> **Ordem:** entra antes de `.tasks/home.md`, que abre este modal pelo card herói e pelo drawer de
> atrasados. Tudo é feito e commitado na `main`, sem branch nem PR (dono, 2026-12-14).

## Intent

Hoje os relatórios de GC atrasados são cobrados um a um pelo WhatsApp, sem registro de quem já
cobrou. Em co-mentoria, os dois mentores cobram o mesmo líder. Evidência, segundo o Figma
("Comece por aqui", 808:185): "Os relatórios atrasados eram cobrados um a um por WhatsApp, sem
registro de quem já cobrou; em co-mentoria (GCs Gold, com Ezequiel e Felipe) os dois mentores
cobravam o mesmo líder." O backend já registra cobranças (`POST /admin/cobrancas`), mas o
backoffice não tem nenhuma tela para isso.

Com esta task pronta, o Administrador cobra pelo Painel o líder de um GC atrasado, pelo
"Cobrar" da linha do drawer de atrasados, ou vários GCs de uma vez, pelo "Cobrar todos". O
modal segue a página Figma **🟡 [GCS] Cobrança de relatório** (808:164) e o envio fica adiado
por 4 s para permitir "Desfazer". O fluxo de envio foi decidido pelo dono em 2026-12-14:
"Desfazer, erro reabre".

24 critérios em 4 slices · 1 one-way door · 12 open, dos quais 0 bloqueiam e 2 bloqueiam go-live

## Criteria

### Slice 1: Modal de um GC

1. O "Cobrar" de uma linha do drawer de atrasados (`home.md`, critério 27) abre o `Modal` do DS
   em `size="medium"` (560 px), com o título "Cobrar relatório · {nome do GC}" (Unresolved 10) e
   o botão Fechar.
2. O grupo "Para" mostra o líder do GC (`nomeLider` da conformidade) numa linha com checkbox
   marcado, `Avatar` e nome completo. Desmarcar o checkbox desabilita "Enviar cobrança". O
   backend notifica um único líder por GC (Out of scope).
3. O campo "Mensagem" é o `TextArea` do DS. Ele tem `maxLength` 280, o contador "{n} / 280
   caracteres" e o helper "Vai como notificação no app do líder.". Abre pré-preenchido com o
   texto do Unresolved 4, já com os dados do GC.
4. O rodapé tem "Cancelar" (Ghost) e "Enviar cobrança" (primário, ícone `send` antes do
   rótulo). "Enviar cobrança" fica desabilitado quando a mensagem, sem espaços nas pontas, está
   vazia (Unresolved 7).
5. Cancelar, Fechar, Esc e clique no scrim fecham o modal sem enviar nada e descartam o texto.

### Slice 2: Modal em lote

6. O "Cobrar todos" do card herói e do rodapé do drawer abre o mesmo `Modal` medium, com o
   título "Cobrar {N} GCs". N é o número de GCs atrasados que podem ser cobrados, isto é, com
   `idRelatorio` (`home.md`, Unresolved 8).
7. O grupo "GCs" tem um `Checkbox` por GC, todos marcados, do maior atraso para o menor. Cada um
   tem o rótulo "{nome do GC}" e a descrição "Atrasado há {d} dia" ou "Atrasado há {d} dias",
   seguida de " · {nomeLider}". `d` é o maior `diasAtraso` do GC.
8. O campo "Mensagem" segue o critério 3, com o helper "As variáveis são trocadas pelos dados de
   cada GC.". Abaixo dele, o grupo "Variáveis" mostra os chips "{primeiro nome do líder}" e
   "{GC}" (Unresolved 5 e 6).
9. O grupo "Prévia" mostra "Prévia para o {nome do GC}" e a mensagem com as variáveis trocadas
   pelos dados do primeiro GC marcado. A prévia acompanha cada edição da mensagem e cada
   marcação. Sem nenhum GC marcado, a prévia some.
10. O primário mostra "Enviar {k} cobranças", com k igual ao número de GCs marcados, e "Enviar 1
    cobrança" quando k = 1. Com k = 0 ou com a mensagem vazia, fica desabilitado. Desmarcar um
    GC muda o rótulo na hora (de "Enviar 5 cobranças" para "Enviar 4 cobranças").
11. A troca das variáveis acontece por GC: "{primeiro nome do líder}" vira a primeira palavra de
    `nomeLider` e "{GC}" vira o nome do GC. Cada GC recebe a própria mensagem já trocada.

### Slice 3: Envio com Desfazer

12. Quando a pessoa clica no primário, o modal fecha na hora e aparece um toast `success`. No
    modal de um GC, o texto é "Cobrança enviada para {nomeLider}.". No lote, é "{k} líderes
    cobrados" ("1 líder cobrado" quando k = 1). O toast tem a ação "Desfazer". Durante 4 s
    nenhuma requisição de cobrança é feita.
13. Clicar em "Desfazer" dentro dos 4 s fecha o toast e cancela o envio: nenhum
    `POST /admin/cobrancas` é feito e nada muda na página.
14. Ao fim dos 4 s, o toast é fechado e sai um `POST /admin/cobrancas` por GC, com
    `{ idRelatorio, mensagem }`. `idRelatorio` é o do relatório atrasado mais antigo do GC
    (Unresolved 8) e `mensagem` é o texto trocado do critério 11. O `POST
/admin/cobrancas/em-massa` nunca é usado, porque ele também cobra GCs ainda no prazo.
15. Se a pessoa navegar para outra rota do backoffice durante os 4 s, o envio sai mesmo assim no
    fim do prazo (Unresolved 9). Se fechar ou recarregar a aba durante os 4 s, nada é enviado.
16. Quando todos os POSTs dão certo, a página Início recarrega o card de atrasados (`home.md`,
    critério 16). Nenhum outro toast aparece.
17. Se o POST de um GC falhar (4xx, 5xx, 204 ou rede), o modal de um GC reabre com o `Alert`
    danger "Não foi possível enviar a cobrança. Tente de novo." no topo. O destinatário e a
    mensagem digitada continuam como estavam. "Enviar cobrança" repete o fluxo a partir do
    critério 12.
18. Se algum POST do lote falhar, o modal em lote reabre só com os GCs que falharam, todos
    marcados, com a mensagem preservada e o `Alert` danger "Não foi possível enviar {f}
    cobranças. Tente de novo." (Unresolved 11). Os GCs que deram certo não são enviados de novo.
19. Os erros de cobrança aparecem só no modal reaberto: o `apiFetch` não faz toast nessas
    chamadas. O 401 continua levando ao login.

### Slice 4: Breakpoints e acessibilidade

20. No tablet (768–1023 px), o modal tem 560 px e fica centralizado. Abaixo de 768 px, é o
    `Modal` em `size="fullScreen"`: o conteúdo rola dentro do modal e o rodapé fica fixo.
21. O toast com "Desfazer" é anunciado com `role="status"` (comportamento do DS para
    `success`), e "Desfazer" é alcançável por teclado durante os 4 s.
22. Ao abrir, o foco vai para o campo "Mensagem". Quando o modal fecha por Cancelar, Fechar ou
    Esc, o foco volta ao botão que o abriu.
23. Os checkboxes de "Para" e "GCs" têm nome acessível: o nome do líder e o nome do GC.
24. O BFF de cobrança é um route handler que só aceita `{ idRelatorio, mensagem }`. Com corpo sem
    `idRelatorio` string não vazia, ou com `mensagem` vazia ou acima de 280 caracteres antes da
    troca, ele responde 400 sem chamar o backend.

## Out of scope

- **Mentor cobra a carteira e co-mentoria.** O backend não tem papel `mentor` (contrato C1).
- **"Já cobrado hoje", "Cobrado hoje por {nome}" e o alerta Attention proposto.** O backend não
  lê cobranças, e o alerta é só uma proposta 🟡 (contrato C2).
- **Vários líderes em "Para" (GC com dois líderes) e saudação com os primeiros nomes juntos.** O
  `RegistrarCobranca` notifica só `gc.idLider` (contrato C2).
- **Variáveis "{dia da reunião}" e "{data}".** A conformidade não traz o dia da reunião
  (contrato C2).
- **"Cobrar" na lista de GCs.** A lista está "Em construção".
- **`notificarMentor` e a cobrança de mentores.** Estão fora no próprio Figma ("Fora: cobrança de
  mentores").
- **Envio por WhatsApp.** Está fora no Figma.

## Observable

| Surface                       | Decision                         | Landing                                                                                      |
| ----------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------- |
| modal um GC                   | default                          | 1, 2, 3, 4                                                                                   |
| modal um GC                   | error                            | 17                                                                                           |
| modal um GC                   | loading ("Enviando…")            | n/a: o modal fecha antes do envio (decisão do dono, 2026-12-14)                              |
| modal um GC                   | empty (sem destinatário marcado) | 2                                                                                            |
| modal em lote                 | default                          | 6, 7, 8, 9, 10                                                                               |
| modal em lote                 | empty (nenhum GC marcado)        | 9, 10                                                                                        |
| modal em lote                 | error (parcial ou total)         | 18                                                                                           |
| modais                        | unauthorised                     | n/a: só abrem a partir do card de atrasados, que só existe para `admin`; um 403 cai no 17/18 |
| modais                        | destructive action confirms      | 12, 13 (Desfazer por 4 s)                                                                    |
| toast                         | copy e ação                      | 12, 13                                                                                       |
| route handler BFF de cobrança | error shape and codes            | 24; existing: `relayError` para respostas do backend                                         |
| route handler BFF de cobrança | who may call it                  | existing: sessão (`sessionFetch`) + `PapeisGuard` `admin`                                    |
| route handler BFF de cobrança | rate limit                       | n/a: o backend não tem limite; o limite de uma cobrança por GC por dia é 🟡 (Unresolved 3)   |

## Swept

- validation: 4, 10, 24
- failure modes: 17, 18
- idempotency and retry: 18 (o retry só reenvia os GCs que falharam); Unresolved 3 (sem trava
  no backend, uma resposta perdida seguida de retry duplica a cobrança)
- authorization: existing: `PapeisGuard` `admin` em `/admin/cobrancas`; o modal só é alcançável
  pelo card do admin (`home.md`, 24)
- concurrency and ordering: 13, 15 (o prazo de 4 s não depende do modal montado); Unresolved 3
  (dois admins cobrando o mesmo GC no mesmo dia)
- data lifecycle: n/a: o front não guarda nada; a cobrança é persistida pelo backend
- external-dependency failure: 17, 18; Unresolved 2 (o push é só log)
- state transitions: 12, 13, 14, 17 (diagrama em States)
- observability: n/a: o backoffice não tem telemetria; a cobrança fica registrada na tabela
  `cobranca` do backend, com autor e data

## States

```mermaid
stateDiagram-v2
    [*] --> Editando: Cobrar / Cobrar todos (1, 6)
    Editando --> [*]: Cancelar, Fechar, Esc (5)
    Editando --> Agendado: Enviar (12)
    Agendado --> [*]: Desfazer em até 4 s (13)
    Agendado --> Enviando: fim dos 4 s (14, 15)
    Enviando --> [*]: todos ok, Início recarrega (16)
    Enviando --> EditandoComErro: algum POST falha (17, 18)
    EditandoComErro --> Agendado: Enviar de novo (17)
```

## Impact

| Front       | What changes                                                                                                                                           |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| domain      | novo termo: `PendingNudge`, cobrança agendada no cliente durante a janela de Desfazer. Vive fora do modal, para sobreviver à navegação (15).           |
| domain      | termo existente: `apiFetch` sempre faz toast de erro. Aqui o erro vai para o modal (19); o mesmo ajuste de `home.md` (toast opcional) atende aos dois. |
| HTTP        | novo route handler BFF para `POST /admin/cobrancas`; nenhum route handler existente muda                                                               |
| stored data | nada a migrar; o backend já tem a tabela `cobranca`                                                                                                    |

## Decided

| Decision                                | Shape                                                                                                                                                                                                             | Alternative rejected                                                                                                                                                     |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| "Desfazer" é um envio adiado no cliente | o front agenda o `POST /admin/cobrancas` para 4 s depois do clique e só cancela o timer local; fechar a aba dentro da janela perde o envio (15). Abre precedente: futuras ações com Desfazer vão copiar o padrão. | cancelamento no backend (cobrança agendada + rota de cancelar): não existe no `ibfc-server`, e criá-la sai do escopo "front + contrato" (fica como opção no contrato C2) |

## Sources

- Figma IBFC · Backoffice, página **🟡 [GCS] Cobrança de relatório** (`HQ5Vfbwug9vzIskrlSIXJW`,
  808:164). **Binding para a interface.** Telas:
  - 831:166403 (um GC) e 831:167621 (lote);
  - 831:175874 (drawer após enviar);
  - 831:198636 (erro) e 831:203038 (dois líderes);
  - tablet 831:168962 e mobile 831:171449.

  A transcrição literal está em `/tmp/claude-1000/s/835271692465/scratchpad/cobranca-notes.md`
  (efêmera). As linhas que decidem estão copiadas abaixo.

- "Comece por aqui" (808:185), literal:
  - "Só relatório atrasado é cobrado […] A unidade é o GC; um GC pode dever mais de um
    relatório."
  - "Texto padrão editável, até 280 caracteres. No lote, variáveis {primeiro nome do líder},
    {GC}, {dia da reunião} e {data}, com prévia do primeiro GC."
  - "Toast com Desfazer por 4 s; o envio só sai quando o prazo termina."
  - "Enviando (primário ocupado), erro com alerta e texto preservado."
  - "Desktop: modal Medium. Tablet: modal de 560 centralizado. Mobile: modal em Full screen com
    rodapé fixo."
- Notas, literal:
  - 831:168044: "Mensagem padrão editável, até 280 caracteres, com contador." / "'Vai como
    notificação no app do líder.'"
  - 831:168050: "Primário conta os marcados: 'Enviar 5 cobranças'."
  - 831:176402: "Toast 'Cobrança enviada para {líder}.'"
  - 831:185138: "Toast '5 líderes cobrados' com Desfazer por 4 s."
  - 831:199171: "A mensagem editada não se perde; 'Enviar cobrança' tenta de novo."
- Dono, 2026-12-14 (chat, sem endereço): "Tarefa separada, antes" e "Desfazer, erro reabre".
  Ou seja: Enviar fecha o modal e mostra o toast com Desfazer por 4 s, só depois sai o POST, e
  se o POST falhar o modal reabre com o alerta e o texto preservado.
- `docs/backend/ibfc-server.md` §7 (`/admin/cobrancas*`);
  `ibfc-server/src/gestao/application/usecases/RegistrarCobranca.usecase.ts:48-106` (um líder,
  placeholders `{{lider}}`, `{{gc}}`, `{{situacao}}` e `{{diasAtraso}}`, sem trava diária);
  `CobrarEmMassa.usecase.ts:36` (cobra também os pendentes).

This task is the record of decision. If a linked document diverges, ask before building.

## Unresolved

| #   | Kind           | Question                                                                                                                                                                                                                                                                                 | Until answered                                                                                 |
| --- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| 1   | blocks go-live | A regra de "atrasado" do produto (dia seguinte à reunião) não é a do backend (quinta depois do sábado). Decide: Lucas com o Denis; o backend implementa (contrato C2).                                                                                                                   | Só itens `situacao: 'atrasado'` do backend entram no modal.                                    |
| 2   | blocks go-live | O push do backend é um adaptador de log (`LogNotificacaoPushService`): nenhuma notificação real chega ao líder.                                                                                                                                                                          | Os critérios passam, mas a cobrança não chega a ninguém.                                       |
| 3   | open           | 🟡 Limite de uma cobrança por GC por dia, e se o retry depois de uma resposta perdida pode duplicar. Decide: Lucas com o Denis (contrato C2).                                                                                                                                            | Sem trava: dois envios no mesmo dia geram duas cobranças.                                      |
| 4   | open           | Texto padrão da mensagem: o do Figma ("Oi, {primeiro nome do líder}! O relatório do GC {GC} de {dia da reunião} ({data}) ainda não chegou. Consegue enviar até amanhã?") usa variáveis que o front não tem, e o template do backend (`GET /admin/cobrancas/template`) usa outra sintaxe. | Texto do Figma sem o trecho " de {dia da reunião} ({data})"; o template do backend não é lido. |
| 5   | open           | Chips de variável: inserem a variável no cursor ou são só referência?                                                                                                                                                                                                                    | Clicar insere a variável na posição do cursor do campo "Mensagem".                             |
| 6   | open           | Faltam "{dia da reunião}" e "{data}" (contrato C2).                                                                                                                                                                                                                                      | Só "{primeiro nome do líder}" e "{GC}" são oferecidas e trocadas.                              |
| 7   | open           | Mensagem vazia: o backend usa o template padrão quando `mensagem` vem vazia. O front deve permitir isso?                                                                                                                                                                                 | O envio fica desabilitado com a mensagem vazia (4, 10).                                        |
| 8   | open           | GC que deve mais de um relatório: cobrar só o mais antigo ou um por relatório (o que gera vários pushes ao mesmo líder)?                                                                                                                                                                 | Um POST por GC, para o relatório atrasado mais antigo.                                         |
| 9   | open           | A navegação interna durante os 4 s mantém o envio?                                                                                                                                                                                                                                       | Mantém (15); só fechar ou recarregar a aba perde.                                              |
| 10  | open           | Prefixo "GC" no título e nos rótulos: o Figma escreve "GC Farol", mas o nome no backend pode já começar com "GC".                                                                                                                                                                        | Acrescenta "GC " só quando o nome não começa com "GC".                                         |
| 11  | open           | Copy do erro parcial do lote.                                                                                                                                                                                                                                                            | "Não foi possível enviar {f} cobranças. Tente de novo." (variação do texto de um GC).          |
| 12  | open           | O toast do DS com ação fecha sozinho em 8 s (Lamb), mas o Desfazer vale 4 s.                                                                                                                                                                                                             | O toast é fechado no fim dos 4 s, quando o envio começa (14).                                  |
