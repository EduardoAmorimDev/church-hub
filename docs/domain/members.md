# Membros

**Dono:** Eduardo Amorim · **Status:** rascunho, aguardando validação do dono

## Contexto

Membro é a pessoa com vínculo de membro da igreja, com a situação ativo ou inativo. O
Administrador gerencia os membros na aba Membros de `/people` no backoffice: lista paginada com os
totais por situação, detalhe em drawer, cadastro, edição e inativação.

A lista e a inativação usam as rotas `/admin/membros` do `ibfc-server`. O cadastro e a edição
usam `/core/pessoas` como solução provisória, decidida pelo dono para testar adição e edição
antes de existir uma rota de administração.

## Regras

- **RN-01.** Listar, exportar e inativar membros é do Administrador: as rotas `/admin/membros` exigem o papel `admin`. Fonte: .tasks/pessoas-lista-interceptores.md critério 13
- **RN-02.** A situação de um membro é ativo ou inativo. Fonte: .tasks/pessoas-gestao-iteracao.md critério 12
- **RN-03.** Os totais da tela são Total de membros, Ativos e Inativos, contados pela situação. Fonte: .tasks/pessoas-lista-interceptores.md critério 13a
- **RN-04.** Inativar muda a situação de um membro ativo para inativo e mantém o registro; não existe exclusão de membro. Fonte: .tasks/pessoas-gestao-iteracao.md critério 21
- **RN-05.** Inativar não pede confirmação: por decisão do dono, não é uma ação destrutiva. Fonte: .tasks/pessoas-gestao-iteracao.md critério 21
- **RN-06.** Um membro já inativo não pode ser inativado de novo. Fonte: .tasks/pessoas-gestao-iteracao.md critério 22
- **RN-07.** O cadastro e a edição exigem Nome, CPF, Data de nascimento, Gênero, E-mail, Telefone e o endereço (CEP, Rua, Número, Bairro, Cidade, Estado e País); Complemento, Profissão, Escolaridade e Estado civil são opcionais. Fonte: .tasks/pessoas-gestao-iteracao.md critério 24 e critério 25
- **RN-08.** O gênero é Masculino, Feminino ou Outro. Fonte: .tasks/pessoas-gestao-iteracao.md critério 24
- **RN-09.** O e-mail do membro precisa conter `@`. Fonte: .tasks/pessoas-gestao-iteracao.md critério 25
- **RN-10.** A busca de membro por nome não funciona enquanto o backend não filtrar por nome; o campo fica desabilitado. Fonte: .tasks/pessoas-gestao-iteracao.md critério 5

## Exceções e casos de borda

Os critérios citados aqui são de `.tasks/pessoas-gestao-iteracao.md`.

- Pessoa que deixou de existir ao abrir a edição (o backend responde 204): o modal fecha e a
  tabela recarrega (critério 27). Na inativação, o 204 também recarrega a tabela (critério 23).
- Data de nascimento incompleta ou que não existe bloqueia o envio com "Data inválida"; a data
  anterior nunca é salva no lugar dela.
- CPF ou e-mail duplicado: o backend responde 500 a qualquer erro de `/core/pessoas`, então o
  front não distingue o motivo; o formulário fica aberto com os dados digitados (critério 29).
- A edição sempre reenvia gênero e endereço completos, porque o `PATCH /core/pessoas/:id`
  responde 500 sem eles (critério 28).
- A data de nascimento vai ao backend como `yyyy/MM/dd`; com hífens o backend grava `null`
  (critério 26).
- O backend não devolve o GC nem a data de ingresso do membro: as colunas mostram "a fazer"
  (critérios 10 e 11).
- O cadastro e a edição passam por `/core/pessoas`, que não exige papel nenhum: hoje o papel
  `admin` não é conferido nessas duas ações (pergunta 1 da primeira task abaixo).
- Reativar um membro inativo não é possível: o backend não tem a rota.
- A exportação da base em CSV existe no BFF, mas a tela não tem mais o botão (pergunta 8 da
  primeira task abaixo).

## Fora do escopo do front

- O guard de papel: as rotas `/admin/*` exigem `admin` no backend.
- A inativação é idempotente no backend: inativar de novo só regrava a situação.
- A ordem da lista, por nome, vem do backend.
- A unicidade de CPF e de e-mail, se existir, é do backend; o front não a conhece.
- `/core/pessoas` não tem autenticação no backend; protegê-la é trabalho do backend (pergunta 1
  da primeira task abaixo).

## Perguntas em aberto

Linhas abertas do Unresolved das tasks de origem, com a resposta provisória em uso.

`.tasks/pessoas-gestao-iteracao.md`:

- **1 (bloqueia go-live).** `/core/pessoas` é público e expõe CPF, nascimento e endereço de
  membros (dado sensível, LGPD art. 5º, II). Em uso: o cadastro funciona localmente para teste e
  não vai para usuários reais sem guard no backend e validação de Segurança da Informação e DPO.
- **2.** O card da tabela sem o título "Membros" e sem os chips Ativo/Inativo? Em uso: os chips
  saem, e "Membros" fica só como nome acessível.
- **3.** A descrição e o bloco do usuário no header do Figma? Em uso: nenhum dos dois.
- **4.** Rótulo da aba: "Grupos de Crescimento" (Figma) ou "GCs" (SideMenu)? Em uso: abas como no
  Figma, SideMenu inalterado.
- **5.** Seções do drawer sem dado no backend (Relações Familiares, Grupo na Igreja,
  Ministérios), WhatsApp e o menu do cabeçalho? Em uso: omitidos; "Endereço" mostra o bairro da
  linha.
- **6.** O que é a segunda linha da célula Membro no Figma? Em uso: omitida.
- **7.** Os totais do Figma são Total, Homens e Mulheres, mas o backend não filtra por gênero. Em
  uso: Total, Ativos e Inativos.
- **8.** Sem o botão "Exportar base", a exportação fica sem chamador? Em uso: a rota e o serviço
  ficam, para quando o design posicionar a exportação.
- **9.** Fechar o modal com o formulário alterado pede confirmação? Em uso: fecha e descarta, sem
  confirmação.
- **10.** Formato do telefone? Em uso: 11 dígitos aparecem como `(11) 9 0000-0000`; outros
  comprimentos, como vieram.
- **11.** "Inativar" num membro já inativo? Em uso: o item fica desabilitado (RN-06).
- **12.** Ícone de "Inativar"? Em uso: `person_off`.

`.tasks/pessoas-lista-interceptores.md`:

- **1 (bloqueia go-live).** A busca por nome não tem equivalente no backend. Em uso: o campo não
  funciona (RN-10); a recomendação é o backend aceitar um filtro de nome antes da produção.
- **2.** Estado de carregamento do botão "Entrar" do login (é da tela de login, não de Membros).
  Em uso: botão do DS desabilitado e com ícone de carregamento.

## Arquivos

- `apps/backoffice/app/(panel)/people/PeoplePage/PeoplePage.tsx`, `MemberDrawer.tsx` e
  `MemberFormDialog.tsx`, na mesma pasta: lista, drawer e modal de membro.
- `apps/backoffice/app/api/members/`: o BFF (lista, detalhe, cadastro, edição, inativação e
  exportação).
- `apps/backoffice/lib/personSchema/personSchema.ts`: obrigatórios e formato do e-mail.
- `apps/backoffice/lib/server/person/person.ts` e `apps/backoffice/lib/server/personRoute/personRoute.ts`: o
  mapeamento de `/core/pessoas`.
- `apps/backoffice/services/members/members.ts` e `apps/backoffice/types/members/members.ts`.
- `apps/backoffice/mock/handlers/handlers.ts`: as rotas de membros e de `/core/pessoas` no mock.
- `docs/backend/ibfc-server.md` §7 e §8: o contrato em uso.
