# Contratos do backend: índice das rotas

Uma linha por rota que o backoffice usa, que o mock responde ou que uma proposta de contrato
pede ao `ibfc-server`. O contrato de cada rota fica no arquivo e na seção da coluna "Contrato";
este índice não repete corpo nem status. A fonte de verdade do que existe é
`docs/backend/ibfc-server.md`, que lista também as rotas do app do líder, fora daqui.

- **Estado:** `implementado no ibfc-server` quando a rota está documentada em
  `docs/backend/ibfc-server.md`; `proposto` quando só existe numa proposta
  (`ibfc-server-visitantes.md`, `ibfc-server-painel-inicio.md`, `ibfc-server-solicitacoes.md`,
  `ibfc-server-configuracoes.md` ou `ibfc-server-acesso.md`).
- Uma rota que existe e que uma proposta muda tem duas linhas: a de hoje e a mudança proposta.
- **No mock:** `sim` quando a rota está em `MOCKED_ROUTES` (`apps/backoffice/mock/handlers/handlers.ts`).
  O mock responde o formato da proposta quando a rota tem uma (Visitantes, Solicitações, Configurações, acesso,
  atrasados do Início e cobrança por GC).

| Rota                                                          | Estado                      | Contrato                                                                                                           | Tela que consome                                                | No mock |
| ------------------------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- | ------- |
| `POST /auth/login`                                            | implementado no ibfc-server | [`ibfc-server.md` §8](ibfc-server.md#8-auth-e-pessoas)                                                             | Login                                                           | sim     |
| `POST /auth/login` com `tentativasRestantes` e `bloqueadoAte` | proposto                    | [`ibfc-server-acesso.md` §1](ibfc-server-acesso.md#1-post-authlogin)                                               | Login: aviso e bloqueio                                         | sim     |
| `POST /auth/recuperacao-senha`                                | implementado no ibfc-server | [`ibfc-server.md` §8](ibfc-server.md#8-auth-e-pessoas)                                                             | Esqueci minha senha                                             | sim     |
| `POST /auth/recuperacao-senha` sem o link na resposta         | proposto                    | [`ibfc-server-acesso.md` §2](ibfc-server-acesso.md#2-post-authrecuperacao-senha)                                   | Esqueci minha senha                                             | sim     |
| `GET /auth/recuperacao-senha/:token`                          | implementado no ibfc-server | [`ibfc-server.md` §8](ibfc-server.md#8-auth-e-pessoas)                                                             | Nova senha                                                      | sim     |
| `POST /auth/redefinir-senha`                                  | implementado no ibfc-server | [`ibfc-server.md` §8](ibfc-server.md#8-auth-e-pessoas)                                                             | Nova senha                                                      | sim     |
| `GET /auth/convites/:token`                                   | implementado no ibfc-server | [`ibfc-server.md` §8](ibfc-server.md#8-auth-e-pessoas)                                                             | nenhuma: o Painel precisa dos papéis                            | sim     |
| `GET /auth/convites/:token` com `papeis` e convite cancelado  | proposto                    | [`ibfc-server-acesso.md` §4](ibfc-server-acesso.md#4-get-authconvitestoken)                                        | Convite: criar acesso                                           | sim     |
| `POST /auth/ativar-conta`                                     | implementado no ibfc-server | [`ibfc-server.md` §8](ibfc-server.md#8-auth-e-pessoas)                                                             | nenhuma: o Painel envia o nome                                  | sim     |
| `POST /auth/ativar-conta` com `nome`                          | proposto                    | [`ibfc-server-acesso.md` §5](ibfc-server-acesso.md#5-post-authativar-conta)                                        | Convite: criar acesso                                           | sim     |
| `POST /auth/refresh`                                          | implementado no ibfc-server | [`ibfc-server.md` §8](ibfc-server.md#8-auth-e-pessoas)                                                             | todas: renovação da sessão no BFF                               | sim     |
| `POST /auth/logout`                                           | implementado no ibfc-server | [`ibfc-server.md` §8](ibfc-server.md#8-auth-e-pessoas)                                                             | todas: "Sair" no menu do perfil                                 | sim     |
| `GET /perfil`                                                 | implementado no ibfc-server | [`ibfc-server.md` §8](ibfc-server.md#8-auth-e-pessoas)                                                             | shell (nome e papel) e banner do Início                         | sim     |
| `GET /perfil` com `papeis`                                    | proposto                    | [`ibfc-server-painel-inicio.md` §8](ibfc-server-painel-inicio.md#8-perfil-e-carteira-do-mentor)                    | shell e Início: papel sem decodificar o JWT                     | não     |
| `GET /admin/membros`                                          | implementado no ibfc-server | [`ibfc-server.md` §7](ibfc-server.md#7-endpoints-do-painel-adminsecretaria)                                        | Membros: lista e totais                                         | sim     |
| `GET /admin/membros/exportar`                                 | implementado no ibfc-server | [`ibfc-server.md` §7](ibfc-server.md#7-endpoints-do-painel-adminsecretaria)                                        | nenhuma: o BFF existe, a tela não tem o botão                   | sim     |
| `POST /admin/membros/:id/inativar`                            | implementado no ibfc-server | [`ibfc-server.md` §7](ibfc-server.md#7-endpoints-do-painel-adminsecretaria)                                        | Membros: Inativar                                               | sim     |
| `GET /core/pessoas/:id`                                       | implementado no ibfc-server | [`ibfc-server.md` §8](ibfc-server.md#8-auth-e-pessoas)                                                             | Membros: Editar                                                 | sim     |
| `POST /core/pessoas`                                          | implementado no ibfc-server | [`ibfc-server.md` §8](ibfc-server.md#8-auth-e-pessoas)                                                             | Membros: Adicionar                                              | sim     |
| `PATCH /core/pessoas/:id`                                     | implementado no ibfc-server | [`ibfc-server.md` §8](ibfc-server.md#8-auth-e-pessoas)                                                             | Membros: Editar                                                 | sim     |
| `GET /admin/conformidade`                                     | implementado no ibfc-server | [`ibfc-server.md` §7](ibfc-server.md#7-endpoints-do-painel-adminsecretaria)                                        | nenhuma: a rota de atrasados substituiu                         | sim     |
| `GET /admin/inicio/atrasados`                                 | proposto                    | [`ibfc-server-painel-inicio.md` §3](ibfc-server-painel-inicio.md#3-atrasados-do-início)                            | Início: card e drawer de atrasados (admin e mentor)             | sim     |
| `GET /admin/cobrancas/template`                               | implementado no ibfc-server | [`ibfc-server.md` §7](ibfc-server.md#7-endpoints-do-painel-adminsecretaria)                                        | nenhuma: o modal usa o texto do Figma                           | não     |
| `GET /admin/cobrancas/template` com as variáveis novas        | proposto                    | [`ibfc-server-painel-inicio.md` §4](ibfc-server-painel-inicio.md#4-cobranças)                                      | Cobrança: texto padrão do modal                                 | não     |
| `POST /admin/cobrancas`                                       | implementado no ibfc-server | [`ibfc-server.md` §7](ibfc-server.md#7-endpoints-do-painel-adminsecretaria)                                        | nenhuma: o front envia o corpo por GC                           | sim     |
| `POST /admin/cobrancas` por GC (`idGrupoCrescimento`)         | proposto                    | [`ibfc-server-painel-inicio.md` §4](ibfc-server-painel-inicio.md#4-cobranças)                                      | Cobrança: modal de um GC e em lote (um POST por GC)             | sim     |
| `POST /admin/cobrancas/em-massa`                              | implementado no ibfc-server | [`ibfc-server.md` §7](ibfc-server.md#7-endpoints-do-painel-adminsecretaria)                                        | nenhuma: cobra também GCs no prazo                              | não     |
| `POST /admin/cobrancas/em-massa` só com GCs atrasados         | proposto                    | [`ibfc-server-painel-inicio.md` §4](ibfc-server-painel-inicio.md#4-cobranças)                                      | Cobrança: modal em lote                                         | não     |
| `GET /admin/inicio/aniversariantes`                           | proposto                    | [`ibfc-server-painel-inicio.md` §5](ibfc-server-painel-inicio.md#5-aniversariantes)                                | Início: card Aniversariantes (ainda não renderizado)            | não     |
| `POST /admin/inicio/aniversariantes/:idPessoa/parabenizar`    | proposto                    | [`ibfc-server-painel-inicio.md` §5](ibfc-server-painel-inicio.md#5-aniversariantes)                                | Início: card Aniversariantes (ainda não renderizado)            | não     |
| `GET /admin/inicio/panorama`                                  | proposto                    | [`ibfc-server-painel-inicio.md` §6](ibfc-server-painel-inicio.md#6-panorama)                                       | Início: Panorama (componente pronto, não renderizado)           | não     |
| `GET /admin/inicio/panorama/:chave`                           | proposto                    | [`ibfc-server-painel-inicio.md` §6](ibfc-server-painel-inicio.md#6-panorama)                                       | Início: lista de cada indicador do Panorama                     | não     |
| `GET /admin/inicio/solicitacoes/resumo`                       | proposto                    | [`ibfc-server-painel-inicio.md` §7](ibfc-server-painel-inicio.md#7-solicitações-resumo-do-card)                    | Início: card Solicitações                                       | sim     |
| `GET /admin/mentoria/carteira`                                | proposto                    | [`ibfc-server-painel-inicio.md` §8](ibfc-server-painel-inicio.md#8-perfil-e-carteira-do-mentor)                    | nenhuma: `escopo` dos atrasados já diz se a carteira está vazia | não     |
| `GET /admin/visitantes` como fila de revisão                  | implementado no ibfc-server | [`ibfc-server.md` §7](ibfc-server.md#7-endpoints-do-painel-adminsecretaria)                                        | nenhuma: a proposta de Visitantes substitui a fila              | não     |
| `GET /admin/visitantes` como lista completa                   | proposto                    | [`ibfc-server-visitantes.md` §2](ibfc-server-visitantes.md#2-get-adminvisitantes)                                  | Visitantes: lista, busca e filtros                              | sim     |
| `GET /admin/visitantes/:idPessoa`                             | proposto                    | [`ibfc-server-visitantes.md` §3](ibfc-server-visitantes.md#3-get-adminvisitantesidpessoa)                          | Visitantes: detalhe                                             | sim     |
| `GET /admin/visitantes/duplicatas`                            | proposto                    | [`ibfc-server-visitantes.md` §4](ibfc-server-visitantes.md#4-get-adminvisitantesduplicatas)                        | Visitantes: aviso de duplicata no cadastro                      | sim     |
| `POST /admin/visitantes`                                      | proposto                    | [`ibfc-server-visitantes.md` §5](ibfc-server-visitantes.md#5-post-adminvisitantes-e-patch-adminvisitantesidpessoa) | Visitantes: cadastro                                            | sim     |
| `PATCH /admin/visitantes/:idPessoa`                           | proposto                    | [`ibfc-server-visitantes.md` §5](ibfc-server-visitantes.md#5-post-adminvisitantes-e-patch-adminvisitantesidpessoa) | Visitantes: edição                                              | sim     |
| `GET /admin/grupos-crescimento`                               | proposto                    | [`ibfc-server-visitantes.md` §6](ibfc-server-visitantes.md#6-get-admingrupos-crescimento)                          | Visitantes: filtro GC e campo GC                                | sim     |
| `GET /admin/solicitacoes`                                     | proposto                    | [`ibfc-server-solicitacoes.md` §3](ibfc-server-solicitacoes.md#3-get-adminsolicitacoes)                            | Solicitações: pendentes, histórico e busca                      | sim     |
| `GET /admin/solicitacoes/:idSolicitacao`                      | proposto                    | [`ibfc-server-solicitacoes.md` §4](ibfc-server-solicitacoes.md#4-get-adminsolicitacoesidsolicitacao)               | Solicitações: detalhe                                           | sim     |
| `POST /admin/solicitacoes/:idSolicitacao/decisao`             | proposto                    | [`ibfc-server-solicitacoes.md` §5](ibfc-server-solicitacoes.md#5-post-adminsolicitacoesidsolicitacaodecisao)       | Solicitações: aprovar, aprovar em parte e recusar               | sim     |
| `POST /admin/solicitacoes/aprovar`                            | proposto                    | [`ibfc-server-solicitacoes.md` §6](ibfc-server-solicitacoes.md#6-post-adminsolicitacoesaprovar)                    | Solicitações: aprovar em lote                                   | sim     |
| `PATCH /admin/perfil`                                         | proposto                    | [`ibfc-server-configuracoes.md` §3](ibfc-server-configuracoes.md#3-patch-adminperfil)                              | Configurações: Meu perfil                                       | sim     |
| `POST /admin/perfil/senha`                                    | proposto                    | [`ibfc-server-configuracoes.md` §4](ibfc-server-configuracoes.md#4-post-adminperfilsenha)                          | Configurações: Alterar senha                                    | sim     |
| `GET /admin/usuarios`                                         | proposto                    | [`ibfc-server-configuracoes.md` §5](ibfc-server-configuracoes.md#5-get-adminusuarios)                              | Configurações: Usuários e acessos                               | sim     |
| `PUT /admin/usuarios/:idPessoa/acesso`                        | proposto                    | [`ibfc-server-configuracoes.md` §6](ibfc-server-configuracoes.md#6-put-adminusuariosidpessoaacesso)                | Configurações: Editar acesso e carteira                         | sim     |
| `DELETE /admin/usuarios/:idPessoa/acesso`                     | proposto                    | [`ibfc-server-configuracoes.md` §7](ibfc-server-configuracoes.md#7-delete-adminusuariosidpessoaacesso)             | Configurações: Desativar acesso                                 | sim     |
| `POST /admin/convites`                                        | proposto                    | [`ibfc-server-configuracoes.md` §8](ibfc-server-configuracoes.md#8-convites)                                       | Configurações: Convidar                                         | sim     |
| `POST /admin/convites/:idConvite/reenviar`                    | proposto                    | [`ibfc-server-configuracoes.md` §8](ibfc-server-configuracoes.md#8-convites)                                       | Configurações: Reenviar convite                                 | sim     |
| `DELETE /admin/convites/:idConvite`                           | proposto                    | [`ibfc-server-configuracoes.md` §8](ibfc-server-configuracoes.md#8-convites)                                       | Configurações: Revogar convite                                  | sim     |

## O que o backend precisa implementar

Primeiro o que vale para todas as telas e as decisões que faltam; depois, as linhas `proposto` da
tabela, agrupadas pela tela que as espera. Cada item aponta para a seção do contrato, que tem corpo,
status e mensagens.

### Comum a todas as telas

- Papel `mentor`, carteira e soma dos acessos de quem acumula papéis:
  [§1](ibfc-server-painel-inicio.md#1-visão-geral-e-papéis) e
  [§8](ibfc-server-painel-inicio.md#8-perfil-e-carteira-do-mentor) do contrato do Início.
- Provedor real de push: hoje só grava log, e nem a cobrança nem o resultado de uma solicitação chegam
  a alguém.
- Provedor real de e-mail: hoje só grava log, e nem o convite nem a recuperação de senha chegam.
- Auditoria de entrada, bloqueio, troca de senha, convites e mudanças de acesso, sem token nem senha
  em log.
- Guard em `/core/pessoas`, que hoje é público e expõe dados de membros. Este e os outros riscos de
  hoje estão no [§10](ibfc-server.md#10-riscos-e-pendências-conhecidas) do `ibfc-server.md`.

### Decisões que faltam antes do go-live

| Decisão                                                                           | Quem decide                           | Onde                                                                                                                            |
| --------------------------------------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| A regra de atraso nova vale também no app do líder?                               | Lucas com o Denis                     | [Início, P1](ibfc-server-painel-inicio.md#9-pendências-de-produto)                                                              |
| Limite de uma cobrança por GC por dia: recusar ou só avisar                       | Lucas com o Denis                     | [Início, P2](ibfc-server-painel-inicio.md#9-pendências-de-produto)                                                              |
| Definições dos indicadores do Panorama                                            | Lucas com o Denis                     | [Início, P4](ibfc-server-painel-inicio.md#9-pendências-de-produto)                                                              |
| Validação LGPD de aniversariantes                                                 | DPO / Jurídico                        | [Início, P7](ibfc-server-painel-inicio.md#9-pendências-de-produto)                                                              |
| Validação LGPD das solicitações: acesso por campo, retenção e motivo              | DPO / Jurídico                        | [Solicitações, P1](ibfc-server-solicitacoes.md#8-pendências)                                                                    |
| Campos do App que geram solicitação                                               | Produto e backend                     | [Solicitações, P2](ibfc-server-solicitacoes.md#8-pendências)                                                                    |
| Aceite de convite sem pessoa cadastrada e por Líder com conta ativa               | a definir                             | [Configurações, §9](ibfc-server-configuracoes.md#9-pendências)                                                                  |
| Bloqueio, prazos e retenção do acesso; troca do e-mail de login; gestão de acesso | Segurança da Informação, DPO/Jurídico | [Acesso, §6](ibfc-server-acesso.md#6-segurança-e-lgpd) e [Configurações, §10](ibfc-server-configuracoes.md#10-lgpd-e-segurança) |

As pendências que não bloqueiam ficam na seção de pendências de cada contrato.

### Membros

Ainda **sem proposta de contrato**: o que falta foi levantado em `docs/domain/members.md`, e o
formato precisa ser definido antes de implementar.

- Cadastro, leitura e edição de membro com guard de `admin`, no lugar de `/core/pessoas` (bloqueia o
  go-live).
- Filtro por nome em `GET /admin/membros` (bloqueia o go-live): até lá, o campo de busca fica
  desabilitado.
- GC e data de ingresso na lista: hoje as colunas mostram "a fazer".
- Erro de negócio para CPF ou e-mail duplicado, no lugar do 500.
- `PATCH` que aceite só os campos alterados e data de nascimento `YYYY-MM-DD`: hoje o parcial responde
  500, e a data com hífens grava `null`.

### Acesso

Contrato: `docs/backend/ibfc-server-acesso.md`. As telas já rodam sobre o mock, que responde este formato.

- `POST /auth/login` com tentativas restantes e hora do desbloqueio: [§1](ibfc-server-acesso.md#1-post-authlogin).
- `POST /auth/recuperacao-senha` sem o link na resposta: [§2](ibfc-server-acesso.md#2-post-authrecuperacao-senha).
- `GET /auth/convites/:token` com papéis e convite cancelado: [§4](ibfc-server-acesso.md#4-get-authconvitestoken).
- `POST /auth/ativar-conta` com o nome: [§5](ibfc-server-acesso.md#5-post-authativar-conta).

### Visitantes

Contrato: `docs/backend/ibfc-server-visitantes.md`. O backoffice já roda a tela inteira sobre o
mock, que responde este formato.

- `GET /admin/visitantes` como lista completa, no lugar da fila de revisão:
  [§2](ibfc-server-visitantes.md#2-get-adminvisitantes).
- `GET /admin/visitantes/:idPessoa`: [§3](ibfc-server-visitantes.md#3-get-adminvisitantesidpessoa).
- `GET /admin/visitantes/duplicatas`:
  [§4](ibfc-server-visitantes.md#4-get-adminvisitantesduplicatas).
- `POST /admin/visitantes` e `PATCH /admin/visitantes/:idPessoa`:
  [§5](ibfc-server-visitantes.md#5-post-adminvisitantes-e-patch-adminvisitantesidpessoa). O 409
  `PossivelDuplicataException` leva a mensagem
  "Já existe um cadastro com este telefone ou e-mail." Essa mensagem é **proposta do front**: o §5
  não fixa o texto do 409, e é ela que o mock responde (`apps/backoffice/mock/handlers/handlers.ts`).
- `GET /admin/grupos-crescimento`: [§6](ibfc-server-visitantes.md#6-get-admingrupos-crescimento).

### Início

Contrato: `docs/backend/ibfc-server-painel-inicio.md`. A regra de atraso nova
([§2](ibfc-server-painel-inicio.md#2-regra-de-atraso)) vem antes de tudo, e a ordem de entrega
sugerida está no [§11](ibfc-server-painel-inicio.md#11-ordem-sugerida-de-entrega).

- `GET /admin/inicio/atrasados`: [§3](ibfc-server-painel-inicio.md#3-atrasados-do-início). O Início já a
  consome: até ela existir, o card de atrasados fica em erro fora do mock.
- `GET /admin/inicio/aniversariantes` e
  `POST /admin/inicio/aniversariantes/:idPessoa/parabenizar`:
  [§5](ibfc-server-painel-inicio.md#5-aniversariantes).
- `GET /admin/inicio/panorama` e `GET /admin/inicio/panorama/:chave`:
  [§6](ibfc-server-painel-inicio.md#6-panorama).
- `GET /admin/inicio/solicitacoes/resumo`:
  [§7](ibfc-server-painel-inicio.md#7-solicitações-resumo-do-card).
- `GET /perfil` com `papeis` e `GET /admin/mentoria/carteira`:
  [§8](ibfc-server-painel-inicio.md#8-perfil-e-carteira-do-mentor).

### Solicitações

Contrato: `docs/backend/ibfc-server-solicitacoes.md`. O mock e as rotas do BFF
(`apps/backoffice/app/api/requests/`) já respondem este formato, e a tela, no drawer do Início
(`apps/backoffice/app/(panel)/home/requests/`), funciona só sobre o mock. Depende do papel `mentor` e da carteira
([§8](ibfc-server-painel-inicio.md#8-perfil-e-carteira-do-mentor) do contrato do Início) e de o App
passar a criar a solicitação ([§7](ibfc-server-solicitacoes.md#7-o-que-muda-no-app)).

- `GET /admin/solicitacoes`: [§3](ibfc-server-solicitacoes.md#3-get-adminsolicitacoes).
- `GET /admin/solicitacoes/:idSolicitacao`:
  [§4](ibfc-server-solicitacoes.md#4-get-adminsolicitacoesidsolicitacao).
- `POST /admin/solicitacoes/:idSolicitacao/decisao`:
  [§5](ibfc-server-solicitacoes.md#5-post-adminsolicitacoesidsolicitacaodecisao).
- `POST /admin/solicitacoes/aprovar`:
  [§6](ibfc-server-solicitacoes.md#6-post-adminsolicitacoesaprovar).

### Configurações

Contrato: `docs/backend/ibfc-server-configuracoes.md`. O backoffice roda o modal inteiro sobre o mock. Depende do papel
`mentor` e da carteira ([§8](ibfc-server-painel-inicio.md#8-perfil-e-carteira-do-mentor) do contrato
do Início) e do envio real de e-mail ([§9](ibfc-server-configuracoes.md#9-pendências)).

- `PATCH /admin/perfil`: [§3](ibfc-server-configuracoes.md#3-patch-adminperfil).
- `POST /admin/perfil/senha`: [§4](ibfc-server-configuracoes.md#4-post-adminperfilsenha).
- `GET /admin/usuarios`: [§5](ibfc-server-configuracoes.md#5-get-adminusuarios).
- `PUT /admin/usuarios/:idPessoa/acesso`: [§6](ibfc-server-configuracoes.md#6-put-adminusuariosidpessoaacesso).
- `DELETE /admin/usuarios/:idPessoa/acesso`: [§7](ibfc-server-configuracoes.md#7-delete-adminusuariosidpessoaacesso).
- `POST /admin/convites`, com validade de 7 dias (hoje são 3): [§8](ibfc-server-configuracoes.md#8-convites).
- `POST /admin/convites/:idConvite/reenviar`: [§8](ibfc-server-configuracoes.md#8-convites).
- `DELETE /admin/convites/:idConvite`: [§8](ibfc-server-configuracoes.md#8-convites).

### Cobrança de relatório

Contrato: `docs/backend/ibfc-server-painel-inicio.md`
[§4](ibfc-server-painel-inicio.md#4-cobranças). As três rotas já existem; a proposta muda o
comportamento delas.

- `GET /admin/cobrancas/template` com as variáveis novas.
- `POST /admin/cobrancas` por GC (`idGrupoCrescimento`), avisando todos os líderes do GC. O front já
  envia esse corpo, com `idsDestinatarios`.
- `POST /admin/cobrancas` com limite de repetição: o mesmo GC é recusado com 429 por 5 minutos depois
  de uma cobrança aceita. O mock já responde assim.
- `POST /admin/cobrancas/em-massa` só com GCs atrasados, com o resultado por GC.

## Ressalvas: o que o mock não prova

O mock segue os contratos acima, mas estas diferenças continuam até o backend existir:

- **Dados:** ficam em memória; reiniciar o mock volta aos dados fictícios, inclusive cobranças, senhas
  erradas e convites.
- **Senha:** qualquer e-mail e senha preenchidos entram; só a senha `errada` é recusada. O papel vem do
  e-mail usado (`apps/backoffice/README.md`).
- **Avisos:** nenhum push nem e-mail sai, embora a tela diga que a cobrança ou o convite foi enviado.
- **Membros:** o mock imita o `ibfc-server` de hoje, então busca, GC e data de ingresso também não
  funcionam nele.
- **Selo "Novo":** o mock usa 14 dias, valor provisório; o prazo real é a pendência P3 de Visitantes.
- **Concorrência:** o mock atende uma requisição por vez; ele não prova que o backend recusa duas
  cobranças ou decisões simultâneas.
- **Fora do mock:** aniversariantes, Panorama, carteira do mentor (`GET /admin/mentoria/carteira`),
  template e cobrança em massa. Nenhuma tela em uso os chama.
