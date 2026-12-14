# ibfc-server: contratos que faltam para o Início e a Cobrança

> Build this with **tlc-implement**, no repositório `ibfc-server` (não no church-hub).
> Every criterion below becomes a check with a proof, referenced by its number. Nothing under
> `Unresolved` gets settled while building.
>
> Esta task **só especifica**. O dono decidiu em 2026-12-14 ("Front + contrato") que o
> church-hub não implementa o backend agora. Quando um contrato existir, os itens de "Out of
> scope" de `.tasks/home.md` e `.tasks/report-nudge.md` que citam o contrato viram trabalho de
> front.

## Intent

As páginas Figma **[INÍCIO] Início** (796:40475) e **[GCS] Cobrança de relatório** (808:164)
dependem de dados que o `ibfc-server` não expõe. Levantamento de 2026-12-14 no HEAD `b76a8ea`,
com as 42 rotas conferidas contra `docs/backend/ibfc-server.md`:

- Não existe papel `mentor`. O enum é `lider | admin | secretaria` (`PapelUsuario.ts:1-5`). Não
  existe consulta "GCs por mentor" (`IMentoriaGrupoCrescimento.repository.ts:10`).
- A regra de atraso é "quinta depois do sábado" (`PrazoRelatorio.service.ts:23-38`). O produto
  diz "dia seguinte à reunião sem relatório".
- A conformidade cobre uma semana por chamada, e `em-massa` cobra também os GCs no prazo
  (`CobrarEmMassa.usecase.ts:36`).
- Nada lê cobranças ("cobrado hoje", autor, hora). A cobrança notifica só `gc.idLider`, e o push
  é só log.
- Não existem aniversariantes, "parabenizado", indicadores do Panorama nem solicitações.

Sem isso, o Início entrega para o Administrador só um card, o de atrasados, com a regra errada.
Mentor e Secretaria não têm nenhum card.

Com esta task pronta, cada perfil recebe do backend exatamente os conjuntos que a Home conta, já
na regra do produto e no escopo do papel. Cada número tem a lista correspondente.

19 critérios em 4 slices · 0 one-way doors decididas aqui · 10 open, dos quais 3 bloqueiam e 1 bloqueia go-live

## Criteria

### C1: Papel mentor e carteira

1. Existe o papel `mentor` no `roles` do JWT. Uma rota com guard `mentor` responde 403 "Acesso
   restrito para este perfil" a quem não o tem.
2. O mentor obtém a própria carteira: os GCs em que é `id_mentor_pessoa` em
   `mentoria_grupo_crescimento`. Um mentor sem GCs recebe lista vazia (200), e não 204, porque o
   Figma tem o estado "Sua carteira ainda não tem GCs".
3. Um mentor que pede dados de um GC fora da carteira (atrasados, cobrança ou indicador) recebe 403. Um GC pode ter mais de um mentor, e cada mentor vê esse GC.

### C2: Atrasados e cobranças

4. Um relatório fica `atrasado` a partir do dia seguinte ao dia da reunião do GC
   (`grupo_crescimento.dia_semana`) sem relatório entregue, no fuso `America/Sao_Paulo`
   (Unresolved 1).
5. Uma consulta devolve, por GC atrasado (a unidade é o GC, nunca o relatório):
   - o nome do GC;
   - todos os líderes (nome e primeiro nome);
   - o número de relatórios devidos;
   - os ids desses relatórios;
   - a data do primeiro dia de atraso;
   - o dia da semana da reunião;
   - `cobradoHoje`: `null` ou `{ por: <nome>, em: <hora> }`.

   A consulta cobre todas as semanas, não uma por chamada. Junto vêm os números da semana atual:
   entregues, total e quantos GCs ainda vão se reunir.

6. O administrador recebe todos os GCs. O mentor recebe só os da carteira (critério 3). A
   secretaria recebe 403.
7. Uma cobrança feita por qualquer mentor ou pelo administrador marca o GC como `cobradoHoje`
   para todos, com o nome de quem cobrou e a hora. No dia seguinte (meia-noite em
   `America/Sao_Paulo`), `cobradoHoje` volta a `null` se o GC continuar atrasado.
8. A cobrança de um GC notifica todos os líderes do GC, incluindo o líder em treinamento ("A
   cobrança chega ao líder e ao líder em treinamento").
9. O template de cobrança aceita as variáveis "{primeiro nome do líder}", "{GC}", "{dia da
   reunião}" e "{data}", trocadas pelos dados de cada GC. Com dois líderes, a saudação junta os
   primeiros nomes com " e ".
10. A cobrança em lote cobra só GCs `atrasado`, nunca os que estão no prazo. Ela devolve, por GC,
    se a cobrança foi criada ou o motivo de não ter sido.
11. O mentor pode cobrar os GCs da própria carteira. Fora dela, recebe 403.

### C3: Aniversariantes (Secretaria)

12. A secretaria obtém os aniversariantes de hoje com nome, GC, idade e se há telefone. Quem não
    tem telefone vem marcado e fica fora da contagem da ação. Administrador e mentor recebem 403
    (Figma: "aniversariantes para administrador e mentor" está fora).
13. A secretaria marca uma pessoa como "parabenizada" hoje. A marca é visível para todas as
    pessoas com papel secretaria e some à meia-noite (Unresolved 4).
14. A contagem "Aniversariantes na semana" vem com a lista das pessoas que ela conta.

### C5: Panorama

15. Cada indicador devolve o número e a lista exata do conjunto contado. Os indicadores por papel
    são:
    - **Administrador:** Membros sem GC, Presença média (8 semanas), Muitas faltas e Visitantes
      na semana.
    - **Mentor**, no escopo da carteira: Presença média, Muitas faltas, Visitantes na semana e
      Participantes.
    - **Secretaria:** Membros sem GC, Visitantes na semana, Aniversariantes na semana e Novos
      membros no mês.
16. Presença média (8 semanas) devolve, por GC, o percentual e o número de encontros nas últimas
    8 semanas, do menor percentual para o maior.
17. Muitas faltas reúne as pessoas abaixo de 70% de presença nos últimos 10 encontros ("mesma
    regra do App"). Cada linha traz a pessoa, o GC e "N de 10 encontros", do menor para o maior.
    Zero aparece como 0.
18. Sem histórico suficiente, o indicador vem como "coletando", com o progresso: "3 de 8
    semanas" para presença e "3 de 10 encontros" para faltas. Esse estado não é erro.
19. Participantes (mentor) vem agrupado por GC da carteira, com o papel de cada pessoa (Líder,
    Participante ou Visitante). Novos membros no mês vem pela data de ingresso.

## Out of scope

- **Solicitações de alteração de perfil e de edição de GC (C4).** O domínio não existe no
  backend: `PATCH /perfil/contato` aplica a mudança direto. O fluxo completo (aprovar, recusar,
  lote e detalhe) está na página Figma [INÍCIO] Solicitações (803:1167) e precisa de um plano
  próprio a partir dela.
- **Envio real de push.** O adaptador atual é só log. Trocar pelo provedor real é trabalho de
  infraestrutura à parte (go-live de `report-nudge.md`).
- **Implementação.** Esta task fixa o que o front precisa observar; rotas, nomes e formato
  ficam com quem implementa (Unresolved 2).

## Observable

| Surface                | Decision              | Landing                                                                                           |
| ---------------------- | --------------------- | ------------------------------------------------------------------------------------------------- |
| API de atrasados       | response shape        | 5; Unresolved 2                                                                                   |
| API de atrasados       | error shape and codes | existing: envelope `{ error, message }`, 403 do `PapeisGuard`, 204 para "não encontrado" (doc §3) |
| API de atrasados       | who may call it       | 6                                                                                                 |
| API de cobrança        | who may call it       | 11                                                                                                |
| API de cobrança        | rate limit            | Unresolved 3                                                                                      |
| API de aniversariantes | who may call it       | 12                                                                                                |
| API de aniversariantes | response shape        | 12; Unresolved 2                                                                                  |
| API do Panorama        | response shape        | 15–19; Unresolved 2                                                                               |
| API do Panorama        | empty                 | 18 (coletando); 2 (carteira vazia)                                                                |
| todas                  | versioning            | n/a: o backend não versiona rotas hoje; o único consumidor é o backoffice                         |

## Swept

- validation: Unresolved 2 (os parâmetros dependem das rotas escolhidas)
- failure modes: existing: envelope de erro do `HttpInterceptor`
- idempotency and retry: 13 (marcar "parabenizado" duas vezes no mesmo dia continua uma marca);
  Unresolved 3 (cobrança)
- authorization: 1, 3, 6, 11, 12
- concurrency and ordering: 7 (duas pessoas cobram o mesmo GC: ambas veem o primeiro autor);
  Unresolved 3
- data lifecycle: 7, 13 (marcas que zeram à meia-noite); Unresolved 5 (data de nascimento e
  telefone, LGPD)
- external-dependency failure: n/a: só banco próprio; o push é tratado à parte (Out of scope)
- state transitions: 4, 7 (atrasado → cobrado hoje → atrasado no dia seguinte)
- observability: Unresolved 6

## Impact

| Front       | What changes                                                                                                                                                                                                                                               |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| domain      | novo termo: papel `mentor`. Hoje `PapelUsuario` tem 3 valores; quem ramifica nele: `PapeisGuard`, o `PRECEDENCE` do `/api/profile` no backoffice e `ROLE_LABEL` no `AppShell`.                                                                             |
| domain      | termo existente: `atrasado` muda de significado (quinta depois do sábado → dia seguinte à reunião). Quem ramifica hoje: `ConsultarConformidadeSemana`, `RegistrarCobranca` (texto "atrasado há N dia(s)"), `CobrarEmMassa` e o app do líder (`GET /home`). |
| domain      | novo termo: `cobradoHoje`. Hoje a tabela `cobranca` grava `id_admin_solicitante` e `criado_em`, mas nada lê.                                                                                                                                               |
| stored data | "parabenizado" precisa de armazenamento novo; o resto deriva de tabelas existentes (`relatorio`, `presenca_relatorio`, `participante_grupo_crescimento`, `pessoa`)                                                                                         |

## Decided

| Decision                                                                                                                                       | Shape | Alternative rejected                                                     |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------------------------------------------------------------------------ |
| None: os one-way doors (papel `mentor` no JWT, formato das rotas, armazenamento de "parabenizado") ficam para quem implementa, no Unresolved 2 | n/a   | decidir o formato daqui, sem ler o código do backend que vai sustentá-lo |

## Sources

- Figma **[INÍCIO] Início** (796:40475) e **[GCS] Cobrança de relatório** (808:164). Regras
  literais em `.tasks/home.md` e `.tasks/report-nudge.md` (Sources) e nas notas:
  - 829:163682: "Escopo: só GCs da carteira do mentor (um GC pode ter mais de um mentor)."
  - 829:165384: "Aniversariante sem telefone fica fora da contagem da ação." / "Panorama: Membros
    sem GC, Visitantes na semana, Aniversariantes na semana, Novos membros no mês."
  - 831:115091 / 831:115097: "Presença por GC, da menor para a maior, com o número de encontros
    nas últimas 8 semanas." / "Muitas faltas: abaixo de 70% nos últimos 10 encontros (mesma regra
    do App)."
  - 831:131758: "Linha cobrada: 'Cobrado hoje por {nome}' em text/positive." / "No dia seguinte
    volta a 'Cobrar' se o relatório continuar atrasado."
  - 808:185: "A cobrança chega ao líder e ao líder em treinamento como push e recado no card do
    App."
- **Contrato proposto:** `docs/backend/ibfc-server-painel-inicio.md` (rotas, formatos, erros, pendências P1–P7 e LGPD).
- Levantamento do `ibfc-server`, 2026-12-14, com as evidências de arquivo e linha citadas em
  Intent.

This task is the record of decision. If a linked document diverges, ask before building.

## Unresolved

| #   | Kind           | Question                                                                                                                                                                                                                                               | Until answered                                                               |
| --- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| 1   | blocks         | A regra de atraso do produto substitui a do backend também no app do líder (`GET /home`, prazo exibido)? Decide: Lucas com o Denis.                                                                                                                    | Critério 4 não pode ser implementado sem saber se o app do líder muda junto. |
| 2   | open           | Rotas, nomes e formato: proposta escrita a pedido do dono (user delegated, 2026-12-14) em `docs/backend/ibfc-server-painel-inicio.md`, um endpoint por card. Falta o aceite de quem implementa o backend.                                              | Os critérios usam as rotas da proposta.                                      |
| 3   | blocks         | 🟡 Limite de uma cobrança por GC por dia: o backend recusa a segunda (com qual erro) ou só avisa ("Cobrado hoje por {nome} às {hora}", proposta Attention)? Decide: Lucas com o Denis.                                                                 | Critérios 7 e 10 ficam sem o comportamento do segundo envio.                 |
| 4   | blocks         | 🟡 A marca "parabenizado" é compartilhada entre as secretarias e zera à meia-noite? Decide: Lucas com o Denis.                                                                                                                                         | Critério 13 é a leitura atual da nota, ainda não confirmada.                 |
| 5   | blocks go-live | Expor data de nascimento, idade e telefone para a secretaria (e o `wa.me`) envolve dado pessoal de membros de igreja, sensível pela LGPD (art. 5º, II), e o doc §10 item 2 já registra `/core/pessoas` sem autenticação. Validar com o DPO / Jurídico. | C3 não vai ao ar sem a validação.                                            |
| 6   | open           | Que registro o backend deve manter de quem leu os indicadores e as listas (auditoria de acesso a dados sensíveis)?                                                                                                                                     | Nenhum registro além dos logs atuais.                                        |
| 7   | open           | ❓ Perfil acumulado (administrador que também é mentor): qual visão prevalece? Decide: Lucas com o Denis.                                                                                                                                              | O backoffice usa a precedência atual (`admin` primeiro).                     |
| 8   | open           | Como alguém recebe o papel `mentor`. A proposta usa a rota existente `POST /admin/usuarios/:idPessoa/papeis` (§1 da proposta).                                                                                                                         | Papel concedido por essa rota; ter carteira não concede o papel.             |
| 9   | open           | "Ainda vão se reunir" (critério 5) conta GCs cujo dia de reunião desta semana ainda não chegou?                                                                                                                                                        | Leitura atual: sim, pelo `dia_semana`.                                       |
| 10  | open           | O `GET /perfil` deve passar a devolver os papéis, para o backoffice parar de decodificar o JWT sem validar a assinatura (`app/api/profile/route.ts`)?                                                                                                  | O backoffice continua decodificando o JWT.                                   |
