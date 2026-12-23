# Visitantes

**Dono:** Eduardo Amorim · **Status:** validado em 2026-12-23

## Contexto

Visitante é a pessoa que esteve na igreja (num GC ou no culto) e ainda não tem vínculo de membro.
O App do líder registra os visitantes dos GCs; no Painel, a secretaria vê todos num lugar,
cadastra quem chega pelo culto e evita cadastro duplicado. A tela é a aba Visitantes de
`/people?tab=visitors` no backoffice: lista, detalhe, cadastro e edição.

A tela roda sobre o mock: o contrato `docs/backend/ibfc-server-visitantes.md` é uma proposta que
o `ibfc-server` ainda não implementa. Mesclar duplicata, tornar membro e inativar visitante estão
fora da V1.

## Regras

- **RN-01.** Administrador e Secretaria veem todos os visitantes, cadastram e editam; os outros papéis recebem "Sem permissão para realizar esta ação.". Fonte: .tasks/visitors.md critério 1 e critério 57
- **RN-02.** No Painel não existe fila de revisão de visitante: a lista mostra todos os visitantes, e a duplicata se resolve no App. Fonte: .tasks/visitors.md Decided
- **RN-03.** Nome, Telefone e Primeira visita são obrigatórios; E-mail, Bairro e GC são opcionais. Fonte: .tasks/visitors.md critério 30 e critério 34
- **RN-04.** O telefone precisa ter DDD e número. Fonte: .tasks/visitors.md critério 34
- **RN-05.** A primeira visita não pode ser uma data futura no fuso da igreja (`America/Sao_Paulo`). Fonte: .tasks/visitors.md critério 32 e critério 35
- **RN-06.** O cadastro sugere a data de hoje, no fuso da igreja, como primeira visita. Fonte: .tasks/visitors.md critério 32
- **RN-07.** O GC de interesse é opcional e só pode ser um GC ativo. Fonte: .tasks/visitors.md critério 33
- **RN-08.** O cadastro procura telefone e e-mail iguais entre visitantes e membros e avisa a possível duplicata antes do envio. Fonte: .tasks/visitors.md critério 40
- **RN-09.** Com uma possível duplicata à vista, o cadastro só sai quando a pessoa escolhe "Cadastrar mesmo assim", e o visitante salvo fica marcado como possível duplicata do cadastro encontrado. Fonte: .tasks/visitors.md critério 41 e critério 42
- **RN-10.** O backend confere a duplicata de novo no envio: sem o aceite, o cadastro é recusado (409) e o mesmo aviso aparece; na edição, só o telefone ou o e-mail que mudou é conferido. Fonte: .tasks/visitors.md critério 44 e pergunta 15 abaixo
- **RN-11.** A edição segue os mesmos obrigatórios e a mesma regra de data futura do cadastro. Fonte: .tasks/visitors.md critério 47
- **RN-12.** A data mostrada na lista é a da primeira visita, e a lista vem da primeira visita mais recente para a mais antiga. Fonte: .tasks/visitors.md critério 2 e critério 5
- **RN-13.** A busca encontra o visitante por parte do nome ou por parte dos dígitos do telefone. Fonte: .tasks/visitors.md critério 8
- **RN-14.** O selo "Novo" aparece só quando o backend marca o visitante como novo; o front não calcula. Fonte: .tasks/visitors.md critério 22
- **RN-15.** Os dados de visitante só passam pelo BFF e nunca vão a log, a fixture real ou à URL, além do identificador da pessoa e do texto de busca digitado pelo próprio usuário. Fonte: .tasks/visitors.md critério 58
- **RN-16.** Na edição, o visitante cujo GC foi desativado só é salvo depois de trocado para um GC ativo ou para "Sem GC". Fonte: Decided (dono, 2026-12-23)

## Exceções e casos de borda

- Visitante inexistente (o backend responde 204): o detalhe não abre e aparece "Visitante não
  encontrado." (critério 28).
- Primeira visita incompleta ou que não existe bloqueia o cadastro e a edição com "Data inválida.";
  a data anterior nunca é salva no lugar dela.
- A duplicata pode ser de um membro: o aviso aparece, mas "Abrir cadastro" só existe quando a
  duplicata é um visitante (pergunta 13 abaixo).
- Mudar o telefone ou o e-mail tira o aviso de duplicata até a próxima saída do campo
  (critério 45); sair de um campo sem duplicata não apaga a que o outro campo encontrou.
- O GC do visitante que deixou de ser ativo aparece na edição com o próprio nome, e não "Sem GC", e
  salvar com ele mostra "GC inexistente ou inativo" no campo (RN-16). Se a lista de GCs não carregar, só
  o backend o recusa (RN-07).
- Na edição, o front não procura duplicata ao sair do campo; o `PATCH` pode responder 409, que
  aparece como toast de erro (pergunta 14 abaixo).
- O código aceita telefone com 10 ou 11 dígitos (`apps/backoffice/lib/visitorSchema/visitorSchema.ts`); a task
  só diz "DDD e número", sem fixar a quantidade de dígitos.
- O mock marca como "Novo" os visitantes do App com primeira visita nos últimos 14 dias
  (pergunta 4 abaixo); é a regra provisória do mock, não do backend.

## Fora do escopo do front

Garantias que o contrato proposto põe no backend (`docs/backend/ibfc-server-visitantes.md`), que
o front não reimplementa:

- a busca ignora maiúsculas e acentos, e a ordem empata pelo nome (§2);
- o valor de `novo` e de `whatsappUrl` (§3);
- a procura de duplicata entre visitantes e membros e o 409 sem `aceitarDuplicata` (§4 e §5);
- o cadastro manual nasce revisado, com origem Painel e uma visita no culto registrada por quem
  cadastrou (§5);
- "GC inexistente ou inativo" é recusado com 400 (§5);
- o escopo por papel: admin e secretaria veem todos; a visão do mentor fica para depois (§1);
- logs sem corpo de requisição nem resposta (§8).

## Perguntas em aberto

Linhas `open` do Unresolved de `.tasks/visitors.md`, com a resposta provisória em uso.

- **2.** Os obrigatórios são Nome, Telefone e Primeira visita? Em uso: sim (critério 34).
- **3.** A data da lista é sempre a da primeira visita? Em uso: sim (critérios 2 e 5).
- **4.** Quantos dias definem a "primeira visita recente" do selo "Novo"? Em uso: o front mostra o
  que o backend mandar; o mock marca os visitantes do App com primeira visita nos últimos 14 dias.
- **5.** Qual o texto da duplicata de e-mail e de membro? Em uso: "Já existe um
  {visitante|membro} com este {telefone|e-mail}: <nome>", com "(<GC>, primeira visita <data>)"
  só com o que existir.
- **6.** Quais as opções do filtro Data? Em uso: "Qualquer data", "Últimos 7 dias", "Últimos 30
  dias" e "Últimos 90 dias".
- **8.** Qual o texto da confirmação de descarte na edição? Em uso: "Descartar alterações?", com
  "Continuar editando" e "Descartar".
- **9.** O que mostrar quando não há nenhum visitante cadastrado? Em uso: "Nenhum visitante
  cadastrado." com o botão "Adicionar visitante".
- **10.** Como ficam o carregando e o erro dentro do detalhe? Em uso: spinner no corpo; erro
  "Não foi possível carregar o visitante." com "Tentar de novo".
- **11.** A busca roda a cada tecla ou com espera? Em uso: espera de 300 ms após a última tecla,
  e só a resposta da busca mais recente é aplicada.
- **12.** O filtro GC deve ter a opção "Sem GC"? Em uso: não; só "Todos" e os GCs ativos.
- **13.** "Abrir cadastro" quando a duplicata é um membro abre o quê? Em uso: a ação só aparece
  quando a duplicata é visitante; para membro, só o texto.
- **14.** A edição também procura duplicata ao sair de Telefone ou E-mail? Em uso: não na V1; o
  `PATCH` pode responder 409, mostrado como toast de erro.
- **15.** Um visitante salvo com "Cadastrar mesmo assim" pode ser editado sem mudar o contato repetido? Em
  uso: sim; o `PATCH` só confere o contato que mudou.

## Arquivos

- `apps/backoffice/app/(panel)/people/visitors/`: lista, detalhe, cadastro e edição.
- `apps/backoffice/app/api/visitors/` e `apps/backoffice/app/api/groups/route.ts`: o BFF.
- `apps/backoffice/lib/server/visitorRoute/visitorRoute.ts`: leitura das respostas do backend.
- `apps/backoffice/lib/visitorSchema/visitorSchema.ts`: obrigatórios, telefone e data futura.
- `apps/backoffice/lib/visitorsUrl/visitorsUrl.ts`: estado da tela na URL.
- `apps/backoffice/services/visitors/visitors.ts`, `apps/backoffice/services/groups/groups.ts` e
  `apps/backoffice/types/visitors/visitors.ts`.
- `apps/backoffice/mock/handlers/handlers.ts`: as 6 rotas de visitantes e GCs no mock.
- `docs/backend/ibfc-server-visitantes.md`: o contrato proposto.
