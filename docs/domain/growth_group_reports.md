# Relatórios de GC: atrasados, conformidade e cobrança

**Dono:** Eduardo Amorim · **Status:** rascunho, aguardando validação do dono

## Contexto

Cada GC (grupo de crescimento) entrega um relatório por semana pelo App do líder. No Início do
Painel (`/home`), o Administrador vê os GCs com relatório atrasado, a conformidade da semana
(quantos GCs entregaram) e cobra o líder: a cobrança vai como notificação no app do líder, um GC
por vez ou em lote, com alguns segundos para desfazer.

A unidade é o GC, nunca o relatório. Hoje o front monta o conjunto de atrasados a partir de
`GET /admin/conformidade`, uma semana por chamada, e cobra por `POST /admin/cobrancas`. O
contrato que traz a regra do produto está proposto em `docs/backend/ibfc-server-painel-inicio.md`
e não foi implementado. Aniversariantes, Panorama, Solicitações e a visão do mentor não são
cobertos aqui.

## Regras

- **RN-01.** Só o Administrador (papel `admin`) vê os atrasados e cobra; com outro papel ou sem papel, a página não consulta a conformidade e não mostra o card. Fonte: .tasks/home.md critério 24
- **RN-02.** Um GC está atrasado quando tem pelo menos um relatório na situação `atrasado` do backend, nas últimas K semanas fechadas; cada GC conta uma vez. Fonte: .tasks/home.md critério 18
- **RN-03.** A regra de atraso em uso é a do backend (atrasado a partir da quinta-feira depois do sábado da semana), e não a do produto (dia seguinte à reunião sem relatório). Fonte: .tasks/home.md critério 18
- **RN-04.** O número de relatórios devidos de um GC é a quantidade dos seus relatórios atrasados, e o atraso do GC é o maior número de dias de atraso entre eles. Fonte: .tasks/home.md critério 18
- **RN-05.** Os GCs atrasados são ordenados do maior atraso para o menor. Fonte: .tasks/home.md critério 19 e critério 27
- **RN-06.** Atraso de mais de 14 dias é atraso longo e é destacado como crítico, sem mudar a ordem. Fonte: .tasks/home.md critério 20
- **RN-07.** A conformidade da semana é "{GCs que entregaram} de {total de GCs}", com os números da semana atual. Fonte: .tasks/home.md critério 19 e critério 22
- **RN-08.** Sem nenhum GC atrasado, o Administrador vê "Tudo em dia"; quando nenhum GC entregou ainda, a página diz que nenhum GC se reuniu nesta semana. Fonte: .tasks/home.md critério 22
- **RN-09.** O número do card e a lista dos atrasados são exatamente o mesmo conjunto. Fonte: .tasks/home.md critério 21
- **RN-10.** Os atrasados são carregados ao abrir a página e de novo depois de cada cobrança enviada; não há atualização automática. Fonte: .tasks/home.md critério 16
- **RN-11.** Só GC atrasado é cobrado; o front nunca usa a cobrança em massa do backend, porque ela também cobra GCs no prazo. Fonte: .tasks/report-nudge.md critério 14
- **RN-12.** Cada GC cobrado gera uma cobrança, para o relatório atrasado mais antigo dele. Fonte: .tasks/report-nudge.md critério 14
- **RN-13.** Um GC atrasado cujo relatório nunca foi gerado no backend é contado entre os atrasados, mas não pode ser cobrado nem entra no lote. Fonte: .tasks/home.md critério 29
- **RN-14.** A cobrança chega a um único líder por GC, o líder que a conformidade informa. Fonte: .tasks/report-nudge.md critério 2
- **RN-15.** A mensagem da cobrança tem no máximo 280 caracteres e não pode ser vazia, sem contar os espaços nas pontas. Fonte: .tasks/report-nudge.md critério 3 e critério 4
- **RN-16.** No lote, cada GC recebe a própria mensagem: "{primeiro nome do líder}" vira a primeira palavra do nome do líder e "{GC}" vira o nome do GC. Fonte: .tasks/report-nudge.md critério 11
- **RN-17.** A cobrança só é enviada 4 segundos depois da confirmação; "Desfazer" dentro desse prazo cancela tudo e nenhuma cobrança é registrada. Fonte: .tasks/report-nudge.md critério 12 e critério 13
- **RN-18.** Navegar para outra tela do backoffice durante os 4 segundos mantém o envio; fechar ou recarregar a aba cancela. Fonte: .tasks/report-nudge.md critério 15
- **RN-19.** Quando parte do lote falha, só os GCs que falharam voltam para reenvio; os que deram certo não são cobrados de novo. Fonte: .tasks/report-nudge.md critério 18
- **RN-20.** O BFF recusa uma cobrança sem relatório identificado ou com mensagem vazia ou acima de 280 caracteres, sem chamar o backend. Fonte: .tasks/report-nudge.md critério 24

## Exceções e casos de borda

- Qualquer falha ao montar o conjunto (5xx, rede ou resposta inválida) deixa só o card em erro,
  com "Tentar novamente"; o resto da página funciona (`.tasks/home.md` critério 23).
- Se o backend recusar o conjunto com 403, o card não aparece, como para quem não é
  Administrador (`.tasks/home.md` critério 25).
- Um GC que deve dois ou mais relatórios é descrito por "N relatórios"; com um só, pelo tempo de
  atraso (pergunta 4 de `.tasks/home.md` abaixo).
- Atrasos anteriores às K semanas olhadas não são contados (pergunta 3 de `.tasks/home.md`).
- O código lê a semana atual além das K fechadas (`apps/backoffice/app/api/home/late-groups/route.ts`),
  porque os números da conformidade vêm dela; pela regra do backend, a semana atual ainda não tem
  relatório atrasado, então a contagem não muda.
- Duas cobranças do mesmo GC no mesmo dia são aceitas e geram duas notificações (pergunta 3 de
  `.tasks/report-nudge.md`).
- Se a cobrança de um GC falha, o modal reabre com a mensagem digitada preservada
  (`.tasks/report-nudge.md` critério 17).

## Fora do escopo do front

Hoje no `ibfc-server` (`docs/backend/ibfc-server.md` §6 e §7):

- a regra de atraso e o cálculo de `situacao` e `diasAtraso` (`PrazoRelatorio`);
- o guard `admin` de `/admin/conformidade` e de `/admin/cobrancas`;
- o registro de cada cobrança, com autor e data;
- a notificação do líder: hoje o push só grava log, e nenhuma notificação chega (bloqueia o
  go-live).

Proposto, ainda não implementado (`docs/backend/ibfc-server-painel-inicio.md` §2 a §4 e
`.tasks/ibfc-server-home-contracts.md` critérios 4 a 11):

- atrasado a partir do dia seguinte ao dia da reunião do GC, no fuso `America/Sao_Paulo`;
- uma consulta de atrasados de todas as semanas, por GC, com os números da semana atual;
- "cobrado hoje" visível para todos, com quem cobrou e a hora, zerado à meia-noite;
- a cobrança chega a todos os líderes do GC, inclusive o líder em treinamento;
- a cobrança em lote cobra só GCs atrasados e devolve o resultado por GC;
- o mentor vê e cobra só os GCs da própria carteira.

## Perguntas em aberto

Linhas abertas do Unresolved das tasks de origem, com a resposta provisória em uso. As marcadas
"bloqueia" ou "bloqueia go-live" também estão sem resposta.

`.tasks/home.md`:

- **1 (bloqueia go-live).** A regra do produto (atrasado no dia seguinte à reunião) não existe no
  backend. Em uso: a situação `atrasado` do backend (RN-03); a contagem difere do que o design
  promete. Decide: produto com o backend.
- **2.** Perfil acumulado (administrador que também é mentor). Em uso: vale a visão de
  Administrador; o papel mentor só existe no mock.
- **3.** Quantas semanas fechadas olhar para trás (K)? Em uso: K = 4.
- **4.** Regra do sufixo do GC atrasado. Em uso: dois ou mais relatórios devidos dão "N
  relatórios"; senão, 7 ou mais dias dão "há N semana(s)"; senão, "desde {dia da semana do
  primeiro dia de atraso}".
- **5.** Faixas da saudação do banner. Em uso: 05:00–11:59 "Bom dia", 12:00–17:59 "Boa tarde",
  o resto "Boa noite".
- **6 (respondida em parte).** O que `/home` mostra para secretaria, líder ou sem papel? Em uso:
  secretaria e mentor veem o card de solicitações (`docs/domain/change_requests.md`) e, sem nenhuma
  pendente, "Em construção"; líder e sem papel veem "Em construção". Nenhum deles vê "Tudo em dia".
- **7.** Contagem no header do drawer de atrasados. Em uso: aparece no desktop e no tablet.
- **8.** GC atrasado cujo relatório nunca foi gerado. Em uso: sem "Cobrar", contado e fora do
  lote (RN-13).
- **9.** Texto do "Tudo em dia" quando nem todos entregaram, e o critério de "nenhum GC se
  reuniu". Em uso: "{entregues} de {total} relatórios entregues nesta semana"; zero entregues dá
  "Nenhum GC se reuniu ainda nesta semana".
- **10.** Largura do drawer no tablet. Em uso: a do DS.
- **11.** Texto do vazio da busca no drawer. Em uso: "Nenhum GC encontrado".
- **12.** Stories dos componentes locais. Em uso: só specs.
- **13.** Destino de "Mais N tarefas". Em uso: texto sem interação.

`.tasks/report-nudge.md`:

- **1 (bloqueia go-live).** A regra de atraso do produto não é a do backend. Em uso: só GCs na
  situação `atrasado` do backend entram na cobrança.
- **2 (bloqueia go-live).** O push do backend só grava log. Em uso: a cobrança é registrada, mas
  não chega a ninguém.
- **3.** Limite de uma cobrança por GC por dia, e retry depois de resposta perdida. Em uso: sem
  trava; dois envios no mesmo dia geram duas cobranças.
- **4.** Texto padrão da mensagem. Em uso: o texto do Figma sem o trecho do dia e da data da
  reunião; o template do backend não é lido.
- **5.** Os chips de variável inserem a variável? Em uso: inserem na posição do cursor.
- **6.** Faltam as variáveis do dia e da data da reunião. Em uso: só "{primeiro nome do líder}" e
  "{GC}".
- **7.** Mensagem vazia (o backend usaria o template padrão). Em uso: o envio fica desabilitado
  (RN-15).
- **8.** GC que deve mais de um relatório: cobrar só o mais antigo ou um por relatório? Em uso: um
  por GC, para o mais antigo (RN-12).
- **9.** A navegação interna durante os 4 segundos mantém o envio? Em uso: mantém (RN-18).
- **10.** Prefixo "GC" no título e nos rótulos. Em uso: acrescenta "GC " só quando o nome não
  começa com "GC".
- **11.** Texto do erro parcial do lote. Em uso: "Não foi possível enviar {f} cobranças. Tente de
  novo.".
- **12.** O toast com ação fecha sozinho em 8 segundos, mas o Desfazer vale 4. Em uso: o toast é
  fechado no fim dos 4 segundos.

`.tasks/ibfc-server-home-contracts.md`:

- **1 (bloqueia).** A regra de atraso do produto vale também no app do líder? Em uso: nenhuma; o
  critério 4 daquela task espera a decisão.
- **2.** Rotas, nomes e formato do contrato. Em uso: a proposta de
  `docs/backend/ibfc-server-painel-inicio.md`, sem o aceite de quem implementa o backend.
- **3 (bloqueia).** Limite de uma cobrança por GC por dia: recusar a segunda ou só avisar? Em uso:
  nenhuma trava.
- **4 (bloqueia).** A marca "parabenizado" é compartilhada entre as secretarias e zera à
  meia-noite? Em uso: leitura ainda não confirmada.
- **5 (bloqueia go-live).** Expor nascimento, idade e telefone para a secretaria exige validação
  LGPD com DPO e Jurídico. Em uso: aniversariantes não vão ao ar.
- **6.** Que registro manter de quem leu indicadores e listas? Em uso: só os logs atuais.
- **7.** Perfil acumulado (administrador e mentor): qual visão prevalece? Em uso: `admin` primeiro.
- **8.** Como alguém recebe o papel mentor? Em uso: pela rota de papéis que já existe; ter
  carteira não concede o papel.
- **9.** "Ainda vão se reunir" conta os GCs cujo dia de reunião ainda não chegou? Em uso: sim.
- **10.** O perfil deve devolver os papéis? Em uso: o backoffice continua decodificando o JWT.

## Arquivos

- `apps/backoffice/app/(panel)/home/`: a página Início, a grade, o card e o drawer de atrasados.
- `apps/backoffice/app/(panel)/nudge/NudgeModal.tsx` e
  `apps/backoffice/app/(panel)/NudgeHost.tsx`: o modal de cobrança.
- `apps/backoffice/app/api/home/late-groups/route.ts`: a janela de K semanas sobre a
  conformidade.
- `apps/backoffice/app/api/nudges/route.ts`: o BFF da cobrança e a validação do corpo.
- `apps/backoffice/lib/lateGroups.ts`, `apps/backoffice/lib/homeGrid.ts`,
  `apps/backoffice/lib/nudgeMessage.ts` e `apps/backoffice/lib/nudgeStore.ts`: atraso longo,
  sufixo, ordem da grade, variáveis e o prazo de Desfazer.
- `apps/backoffice/services/home.ts`, `apps/backoffice/services/nudges.ts`,
  `apps/backoffice/types/home.ts` e `apps/backoffice/types/nudge.ts`.
- `apps/backoffice/mock/handlers.ts`: conformidade e cobrança no mock.
- `docs/backend/ibfc-server.md` §7 (em uso) e `docs/backend/ibfc-server-painel-inicio.md`
  (proposta).
