# Solicitações de alteração: aprovar, recusar e histórico

**Dono:** Eduardo Amorim · **Status:** rascunho, aguardando validação do dono

## Contexto

Solicitação é o pedido de alteração de um ou mais campos do cadastro de uma pessoa ou de um GC
(grupo de crescimento), feito pelo App. No Início do Painel (`/home`), quem tem permissão vê os
pedidos pendentes num drawer, compara o valor atual com o novo, aprova ou recusa com motivo e
consulta o histórico.

O plano está em `.tasks/change-requests.md`. A tela existe no backoffice e roda só sobre o mock, que
responde um contrato proposto. O `ibfc-server` não tem solicitações: hoje `PATCH /perfil/contato`
aplica telefone e e-mail direto, sem aprovação.

## Regras

- **RN-01.** Secretaria vê e decide só os pedidos de perfil, mentor só os dos GCs da própria carteira e Administrador os dois; os outros papéis não têm acesso; quem acumula papéis tem a soma dos acessos. Fonte: .tasks/change-requests.md critério 64 e .tasks/nudge-status-and-mentor.md critério 34
- **RN-02.** Os pendentes são ordenados do mais antigo para o mais novo. Fonte: .tasks/change-requests.md critério 9
- **RN-03.** Um pedido com mais de 7 dias é antigo e é destacado em atenção, sem mudar a ordem. Fonte: .tasks/change-requests.md critério 3 e critério 13
- **RN-04.** Uma decisão fecha o pedido inteiro: cada campo sai aprovado ou recusado, e nenhum continua pendente. Fonte: .tasks/change-requests.md Decided
- **RN-05.** Toda recusa exige um motivo não vazio, sem contar os espaços nas pontas, e a pessoa que pediu vê esse motivo no app. Fonte: .tasks/change-requests.md critério 46 e critério 48
- **RN-06.** Num pedido de vários campos, dá para aprovar só uma parte; os campos não aprovados são recusados com um único motivo. Fonte: .tasks/change-requests.md critério 40
- **RN-07.** Só pedidos de um campo podem ser aprovados em lote; o dia e o horário do GC contam como um campo só. Fonte: .tasks/change-requests.md critério 14, critério 22 e critério 29
- **RN-08.** Não existe recusa em lote. Fonte: .tasks/change-requests.md critério 31
- **RN-09.** A aprovação em lote pede confirmação com o resumo por campo; a de um pedido só, não. Fonte: .tasks/change-requests.md critério 23 e critério 32
- **RN-10.** Uma decisão só é enviada 4 segundos depois de o aviso com "Desfazer" aparecer; "Desfazer" nesse prazo a cancela e nada é registrado. Fonte: .tasks/review-fixes.md critério 3 e critério 23
- **RN-11.** Fechar o drawer ou navegar no backoffice durante os 4 segundos mantém o envio; clicar em "Sair" envia na hora o que está no prazo; fechar ou recarregar a aba cancela. Fonte: .tasks/change-requests.md critério 27 e .tasks/review-fixes.md critério 6
- **RN-12.** Se o campo mudou no Painel depois do pedido, o pedido continua válido, a tela avisa, e aprovar substitui o valor atual. Fonte: .tasks/change-requests.md critério 21
- **RN-13.** O valor "Atual" é sempre o do cadastro no momento da consulta, e não o de quando o pedido foi feito. Fonte: .tasks/change-requests.md critério 21
- **RN-14.** Aprovar um estado civil com cônjuge cria o vínculo nos dois cadastros. Fonte: .tasks/change-requests.md critério 20
- **RN-15.** Um pedido pode remover um valor; aprovar deixa o campo vazio. Fonte: .tasks/change-requests.md critério 19
- **RN-16.** Quando parte do lote falha, só os pedidos que falharam voltam para os pendentes. Fonte: .tasks/change-requests.md critério 34
- **RN-17.** Toda solicitação decidida fica no histórico, com o resultado, quem decidiu e quando. Fonte: .tasks/change-requests.md critério 52
- **RN-18.** Os dados das solicitações só passam pelo BFF e nunca vão a log, a fixture real ou à URL, além do identificador da solicitação e do texto de busca digitado. Fonte: .tasks/change-requests.md critério 66

## Exceções e casos de borda

- Solicitação inexistente (o backend responde 204): o detalhe não abre e aparece "Solicitação não
  encontrada." (critério 45).
- A tela mostra no máximo 2 avisos com "Desfazer"; a decisão seguinte espera uma vaga, e o prazo dela
  só começa quando o aviso aparece.
- Se um envio falha ao clicar em "Sair", a pessoa continua no Painel e vê o erro. Enquanto
  o envio não termina, "Saindo…" cobre a tela e nada mais pode ser feito
  (`.tasks/review-fixes.md` critérios 24 e 25).
- Sem nenhum pendente, o histórico abre sozinho (critério 53).
- Uma decisão que falha no envio volta para os pendentes (critérios 26, 34 e 51).
- "Pedido por {nome}" aparece sempre em pedido de GC e, em pedido de perfil, só quando quem pediu é
  outra pessoa (critério 12).
- Dois usuários decidem o mesmo pedido: vale a primeira decisão, e a segunda recebe "Esta
  solicitação já foi decidida." (pergunta 12 abaixo, proposta).

## Fora do escopo do front

Garantias que o contrato vai pôr no backend, que o front não reimplementa:

- criar a solicitação no App, no lugar de aplicar a mudança direto;
- o escopo por papel e a carteira do mentor;
- gravar os valores aprovados e o vínculo de cônjuge nos dois cadastros;
- saber quando cada campo foi alterado no Painel;
- recusar a segunda decisão sobre o mesmo pedido;
- registrar quem decidiu e quando, e avisar a pessoa no app.

## Perguntas em aberto

Linhas abertas do Unresolved de `.tasks/change-requests.md` que tocam regra de negócio, com a
resposta provisória. As de texto e de layout ficam só na task.

- **1 (bloqueia go-live).** O `ibfc-server` implementa o contrato, o papel `mentor` e a carteira?
  Em uso: a tela só funciona no mock.
- **2 (bloqueia go-live).** Validação LGPD com DPO e Jurídico: quem vê cada campo, por quanto tempo o
  histórico guarda os valores e o que pode ir no motivo em texto livre. Em uso: nenhum dado real.
- **3 (bloqueia go-live).** Quais campos passam a gerar solicitação no App? Em uso: telefone,
  e-mail, profissão, endereço, nascimento e estado civil da pessoa; dia e horário do GC.
- **4 (bloqueia go-live).** O push do backend só grava log. Em uso: a tela promete o aviso, que não
  chega a ninguém.
- **5.** Sem pendentes, o que o Início mostra e como se chega ao histórico? Em uso: o card some.
- **6.** Quantos pendentes e decididos carregar? Em uso: 100 de cada.
- **12.** Duas decisões sobre o mesmo pedido? Em uso: vale a primeira.
- **14.** A busca encontra quem pediu? Em uso: não; só a pessoa ou o GC do pedido.
- **16.** Limite de caracteres do motivo? Em uso: 280.
- **19.** Um pedido que espera o prazo de Desfazer entra no lote? Em uso: não.
- **22 (respondida em 2026-12-22).** Perfil acumulado: vale a maior visibilidade (RN-01).
- **24.** Alguém pode aprovar o próprio pedido, ou o mentor a edição do próprio GC? Em uso: sem trava
  no front.

- **25.** Aprovar um e-mail muda o login da pessoa. E se ele já estiver em uso, ou se o pedido for
  remover o e-mail? Em uso: e-mail em uso não é aprovado e o pedido continua pendente; a remoção está
  sem resposta.

- **26.** CEP, estado e país do endereço ficam fora do texto do Figma. Em uso: quando um deles muda, ele
  aparece em Atual e Novo, para que quem aprova veja tudo o que aprova.

- **27.** Ao clicar em "Sair" com uma decisão ainda no prazo, enviar ou cancelar? Em uso: enviar antes de
  sair, porque o aviso já disse que foi.

## Arquivos

- `.tasks/change-requests.md`: o plano, com os critérios e as decisões.
- `docs/backend/ibfc-server-solicitacoes.md`: o contrato (proposta).
- `docs/backend/ibfc-server-painel-inicio.md` §7: o resumo do card (proposta).
- `apps/backoffice/app/(panel)/home/HomePage/HomePage.tsx`: quem vê o card, e o resumo menos os pedidos em
  espera.
- `apps/backoffice/app/(panel)/home/requests/`: o card, o drawer, a linha, o detalhe, a recusa e o
  histórico.
- `apps/backoffice/lib/undoWindow/undoWindow.ts`: o prazo de Desfazer e a fila dos avisos.
- `apps/backoffice/lib/requestsStore/requestsStore.ts`: o envio e os pedidos em espera.
- `apps/backoffice/lib/requestChange/requestChange.ts` e `apps/backoffice/lib/requestText/requestText.ts`: Atual e Novo, o que
  é destacado, a idade e os textos.
- `apps/backoffice/lib/requestsUrl/requestsUrl.ts`: o que vai para a URL (RN-18).
- `apps/backoffice/app/api/requests/`, `apps/backoffice/lib/server/requestRoute/requestRoute.ts` e
  `apps/backoffice/lib/server/role/role.ts`: o BFF, a validação do motivo e o papel.
- `apps/backoffice/services/requests/requests.ts` e `apps/backoffice/types/requests/requests.ts`.
- `apps/backoffice/mock/handlers/handlers.ts` e `apps/backoffice/mock/db/db.ts`: as rotas e os pedidos fictícios.
