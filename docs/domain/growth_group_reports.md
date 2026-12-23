# Relatórios de GC: atrasados, conformidade e cobrança

**Dono:** Eduardo Amorim · **Status:** rascunho, aguardando validação do dono

## Contexto

Cada GC (grupo de crescimento) entrega um relatório por semana pelo App do líder. No Início do
Painel (`/home`), o Administrador e o mentor veem os GCs com relatório atrasado, a conformidade da
semana (quantos GCs entregaram) e cobram os líderes: a cobrança vai como notificação no app do
líder, um GC por vez ou em lote, com alguns segundos para desfazer.

A unidade é o GC, nunca o relatório. O front lê os atrasados de `GET /admin/inicio/atrasados` e
cobra por `POST /admin/cobrancas` com o GC e os destinatários. As duas formas estão propostas em
`docs/backend/ibfc-server-painel-inicio.md` e só o mock responde: contra o `ibfc-server` atual, o
card de atrasados fica em erro. Aniversariantes, Panorama e Solicitações não são cobertos aqui.

## Regras

- **RN-01.** O Administrador vê e cobra os atrasados de todos os GCs, e o mentor só os da própria carteira; com outro papel ou sem papel, a página não consulta os atrasados e não mostra o card. Fonte: .tasks/nudge-status-and-mentor.md critério 23, critério 24 e critério 26
- **RN-02.** Um GC está atrasado quando tem pelo menos um relatório atrasado, de qualquer semana; cada GC conta uma vez. Fonte: .tasks/nudge-status-and-mentor.md critério 2
- **RN-03.** Quem decide se um relatório está atrasado é o backend; o front só mostra o que recebe. Fonte: .tasks/nudge-status-and-mentor.md critério 2
- **RN-04.** O número de relatórios devidos de um GC é a quantidade dos seus relatórios atrasados, e o atraso do GC é o do relatório mais antigo. Fonte: .tasks/nudge-status-and-mentor.md critério 2
- **RN-05.** Os GCs atrasados são ordenados com os não cobrados hoje primeiro e, em cada grupo, do maior atraso para o menor. Fonte: .tasks/nudge-status-and-mentor.md critério 4
- **RN-06.** Atraso de mais de 14 dias é atraso longo e é destacado como crítico, sem mudar a ordem. Fonte: .tasks/home.md critério 20
- **RN-07.** A conformidade da semana é "{GCs que entregaram} de {total de GCs}", com os números da semana atual e do escopo de quem vê (todos ou carteira). Fonte: .tasks/nudge-status-and-mentor.md critério 23
- **RN-08.** Sem nenhum GC atrasado, o Administrador e o mentor veem "Tudo em dia"; enquanto nenhum GC chegou ao dia da reunião desta semana, a página diz que nenhum GC se reuniu ainda. Fonte: .tasks/home.md critério 22 e .tasks/nudge-status-and-mentor.md critério 33
- **RN-09.** O número do card e a lista dos atrasados são exatamente o mesmo conjunto. Fonte: .tasks/home.md critério 21
- **RN-10.** Os atrasados são carregados ao abrir a página e de novo depois de um envio em que ao menos uma cobrança deu certo; não há atualização automática. Fonte: .tasks/nudge-status-and-mentor.md critério 21
- **RN-11.** Só GC atrasado é cobrado; o front nunca usa a cobrança em massa do backend, porque ela também cobra GCs no prazo. Fonte: .tasks/report-nudge.md critério 14
- **RN-12.** Cada GC cobrado gera uma cobrança, que vale para todos os relatórios atrasados dele. Fonte: .tasks/nudge-status-and-mentor.md critério 9
- **RN-13.** Todo GC atrasado pode ser cobrado. Fonte: .tasks/nudge-status-and-mentor.md Decided
- **RN-14.** A cobrança de um GC chega a todos os líderes dele; na cobrança de um GC só, quem cobra pode desmarcar líderes, e pelo menos um fica. Fonte: .tasks/nudge-status-and-mentor.md critério 6 e critério 9
- **RN-15.** A mensagem da cobrança tem no máximo 280 caracteres e não pode ser vazia, sem contar os espaços nas pontas. Fonte: .tasks/report-nudge.md critério 3 e critério 4
- **RN-16.** Cada GC recebe a própria mensagem: "{primeiro nome do líder}" vira os primeiros nomes de todos os líderes, "{GC}" vira o nome do GC, e "{dia da reunião}" e "{data}" vêm do relatório atrasado mais antigo. Fonte: .tasks/nudge-status-and-mentor.md critério 7 e critério 14
- **RN-17.** A cobrança só é enviada 4 segundos depois de o aviso com "Desfazer" aparecer; "Desfazer" dentro desse prazo cancela tudo e nenhuma cobrança é registrada. Fonte: .tasks/review-fixes.md critério 4 e critério 23
- **RN-18.** Navegar para outra tela do backoffice durante os 4 segundos mantém o envio; clicar em "Sair" envia na hora o que está no prazo; fechar ou recarregar a aba cancela. Fonte: .tasks/report-nudge.md critério 15 e .tasks/review-fixes.md critério 6
- **RN-19.** Quando parte do lote falha, só os GCs que falharam voltam para reenvio; os que deram certo não são cobrados de novo. Fonte: .tasks/report-nudge.md critério 18
- **RN-20.** O BFF recusa uma cobrança sem GC, sem destinatário, com mensagem vazia ou acima de 280 caracteres, sem chamar o backend. Fonte: .tasks/nudge-status-and-mentor.md critério 10
- **RN-21.** Uma cobrança marca o GC como cobrado hoje para o Administrador e para todos os mentores, com o nome de quem cobrou, até a meia-noite de `America/Sao_Paulo`. Fonte: .tasks/nudge-status-and-mentor.md critério 22
- **RN-22.** "Cobrar todos" cobra só os GCs não cobrados hoje e sem cobrança em envio. Fonte: .tasks/nudge-status-and-mentor.md critério 17 e critério 32
- **RN-23.** Um GC cobrado hoje pode ser cobrado de novo, um por vez, com o aviso de quem cobrou e a hora. Fonte: .tasks/nudge-status-and-mentor.md critério 20
- **RN-24.** Com todos os GCs atrasados cobrados hoje, o card deixa de ser a tarefa principal do Início. Fonte: .tasks/nudge-status-and-mentor.md critério 18
- **RN-25.** O mentor sem GC na carteira vê "Sua carteira ainda não tem GCs". Fonte: .tasks/nudge-status-and-mentor.md critério 25
- **RN-26.** Quem acumula papéis tem a soma dos acessos deles: administrador e mentor vê e cobra todos os GCs, e secretaria e mentor vê e cobra os da carteira. Fonte: .tasks/nudge-status-and-mentor.md critério 34
- **RN-27.** Um GC com cobrança em envio não pode ser cobrado de novo até a lista ser lida de novo depois do envio, ou até o envio ser desfeito ou falhar. Fonte: .tasks/nudge-status-and-mentor.md critério 32 e critério 35
- **RN-28.** Depois de uma cobrança aceita, o mesmo GC não pode ser cobrado de novo por 5 minutos, seja quem for que cobre. Fonte: Decided (dono, 2026-12-23)

## Exceções e casos de borda

- Qualquer falha ao montar o conjunto (5xx, rede ou resposta inválida) deixa só o card em erro,
  com "Tentar novamente"; o resto da página funciona (`.tasks/home.md` critério 23).
- Se a falha for no recarregamento depois de uma cobrança, a lista anterior continua na tela, com o
  aviso para recarregar a página (pergunta 14 de `.tasks/nudge-status-and-mentor.md` abaixo).
- Se o backend recusar o conjunto com 403, o card não aparece, como para quem não tem acesso
  (`.tasks/home.md` critério 25).
- Um GC que deve dois ou mais relatórios é descrito por "N relatórios"; com um só, pelo tempo de
  atraso (pergunta 4 de `.tasks/home.md` abaixo).
- Duas cobranças do mesmo GC no mesmo dia são aceitas e geram duas notificações; a marca de
  cobrado hoje mostra a última (RN-23).
- Se a falha chega com o modal de outra cobrança aberto, ele não é trocado: um toast avisa e oferece
  "Tentar novamente" (`.tasks/nudge-status-and-mentor.md` critério 37).
- Com todos os GCs a cobrar em envio, "Cobrar todos" fica desabilitado no card e no drawer (RN-27);
  desfazer ou falhar o habilita de novo.
- Se o backend aceita a cobrança e responde fora do contrato, a tela mostra falha (502) e deixa
  reenviar. Quem impede a cobrança dupla é o limite de 5 minutos do backend (RN-28).
- Uma cobrança recusada pelo limite (429) não é uma falha: a tela avisa "O {GC} acabou de ser
  cobrado.", lê a lista de novo e não oferece reenvio. A recusa não reinicia os 5 minutos.
- A tela mostra no máximo 2 avisos com "Desfazer"; a cobrança seguinte espera uma vaga, e o prazo dela só
  começa quando o aviso aparece.
- Se um envio falha ao clicar em "Sair", a pessoa continua no Painel e vê o erro. Enquanto
  o envio não termina, "Saindo…" cobre a tela e nada mais pode ser feito
  (`.tasks/review-fixes.md` critérios 24 e 25).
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
- a repetição da cobrança do mesmo GC recusada por 5 minutos (RN-28);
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
- **2 (respondida em 2026-12-22).** Perfil acumulado: vale a maior visibilidade (RN-26). O papel
  mentor só existe no mock.
- **3 (superada).** Quantas semanas fechadas olhar para trás? A rota nova traz todas (RN-02).
- **4.** Regra do sufixo do GC atrasado. Em uso: dois ou mais relatórios devidos dão "N
  relatórios"; senão, 7 ou mais dias dão "há N semana(s)"; senão, "desde {dia da semana do
  primeiro dia de atraso}".
- **5.** Faixas da saudação do banner. Em uso: 05:00–11:59 "Bom dia", 12:00–17:59 "Boa tarde",
  o resto "Boa noite".
- **6 (respondida em parte).** O que `/home` mostra para secretaria, líder ou sem papel? Em uso:
  secretaria vê o card de solicitações (`docs/domain/change_requests.md`) e, sem nenhuma pendente,
  "Em construção"; líder e sem papel veem "Em construção". Nenhum deles vê "Tudo em dia". O mentor
  passou a ver os atrasados da carteira (RN-01).
- **7.** Contagem no header do drawer de atrasados. Em uso: aparece no desktop e no tablet.
- **8 (superada).** GC atrasado cujo relatório nunca foi gerado. O contrato garante um relatório
  para todo GC atrasado (RN-13).
- **9 (respondida em parte).** Texto do "Tudo em dia" quando nem todos entregaram. Em uso:
  "{entregues} de {total} relatórios entregues nesta semana". O critério de "nenhum GC se reuniu" foi
  decidido em 2026-12-22 (RN-08).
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
  trava por dia, com aviso (RN-23); a repetição em menos de 5 minutos é recusada (RN-28).
- **4 (superada).** Texto padrão da mensagem. Em uso: o texto do Figma, com o dia e a data da
  reunião; o template do backend não é lido.
- **5.** Os chips de variável inserem a variável? Em uso: inserem na posição do cursor.
- **6 (superada).** Faltavam as variáveis do dia e da data da reunião. Em uso: as quatro (RN-16).
- **7.** Mensagem vazia (o backend usaria o template padrão). Em uso: o envio fica desabilitado
  (RN-15).
- **8 (superada).** GC que deve mais de um relatório: uma cobrança por GC, que vale para todos os
  atrasados (RN-12).
- **9.** A navegação interna durante os 4 segundos mantém o envio? Em uso: mantém (RN-18).
- **10.** Prefixo "GC" no título e nos rótulos. Em uso: acrescenta "GC " só quando o nome não
  começa com "GC".
- **11.** Texto do erro parcial do lote. Em uso: "Não foi possível enviar {f} cobranças. Tente de
  novo.".
- **12.** O toast com ação fecha sozinho em 8 segundos, mas o Desfazer vale 4. Em uso: o toast é
  fechado no fim dos 4 segundos.

`.tasks/nudge-status-and-mentor.md`:

- **1 (bloqueia go-live).** O `ibfc-server` não implementa a rota de atrasados, a cobrança por GC, o
  papel `mentor` nem a carteira. Em uso: só o mock responde.
- **2 (bloqueia go-live).** Limite de uma cobrança por GC por dia (P2 do contrato). Em uso: decisão
  provisória do dono, a nova cobrança passa com aviso (RN-23). Decide: Lucas com o Denis.
- **3 (bloqueia go-live).** Regra de atraso do produto e provedor real de push (P1 e P6 do
  contrato). Em uso: o atraso que o backend calcular; nenhuma notificação chega.
- **5 (respondida em parte em 2026-12-23).** Dois mentores cobram o mesmo GC antes de recarregar a
  página. Em uso: a segunda é recusada nos primeiros 5 minutos (RN-28); depois disso, as duas saem, e
  a marca mostra a última.
- **7.** "desde {dia}" é o dia da reunião ou o primeiro dia de atraso? Em uso: o primeiro dia de
  atraso, como no contrato §3.
- **8.** Desmarcar um líder tira o nome dele da saudação já preenchida? Em uso: não; a pessoa edita.
- **9.** Mensagem que passa de 280 caracteres só depois da troca das variáveis. Em uso: o BFF recusa
  e o modal reabre com o erro.
- **10.** Texto de apoio de "Sua carteira ainda não tem GCs". Em uso: nenhum.
- **11.** "5 líderes cobrados" conta GCs ou pessoas? Em uso: GCs.
- **12.** O toast fica acima do rodapé do drawer? Em uso: no canto da tela, como no DS.
- **14 (respondida em 2026-12-22).** O que mostrar quando a lista não recarrega depois do envio? A
  lista anterior, com um toast que informa o erro.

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
- **7 (respondida em 2026-12-22).** Perfil acumulado: vale a maior visibilidade (RN-26).
- **8.** Como alguém recebe o papel mentor? Em uso: pela rota de papéis que já existe; ter
  carteira não concede o papel.
- **9.** "Ainda vão se reunir" conta os GCs cujo dia de reunião ainda não chegou? Em uso: sim.
- **10.** O perfil deve devolver os papéis? Em uso: o backoffice continua decodificando o JWT.

## Arquivos

- `apps/backoffice/app/(panel)/home/`: a página Início, a grade, o card e o drawer de atrasados.
- `apps/backoffice/app/(panel)/nudge/NudgeModal/NudgeModal.tsx` e
  `apps/backoffice/app/(panel)/NudgeHost/NudgeHost.tsx`: o modal de cobrança.
- `apps/backoffice/app/api/home/late-groups/route.ts`: a leitura dos atrasados e a checagem do
  formato.
- `apps/backoffice/app/api/nudges/route.ts`: o BFF da cobrança e a validação do corpo.
- `apps/backoffice/lib/lateGroups/lateGroups.ts`, `apps/backoffice/lib/homeGrid/homeGrid.ts`,
  `apps/backoffice/lib/nudgeMessage/nudgeMessage.ts` e `apps/backoffice/lib/nudgeStore/nudgeStore.ts`: atraso longo,
  sufixo, ordem da grade, variáveis e o prazo de Desfazer.
- `apps/backoffice/services/home/home.ts`, `apps/backoffice/services/nudges/nudges.ts`,
  `apps/backoffice/types/home/home.ts` e `apps/backoffice/types/nudge/nudge.ts`.
- `apps/backoffice/mock/handlers/handlers.ts`: atrasados, carteira do mentor e cobrança no mock.
- `docs/backend/ibfc-server-painel-inicio.md` §3 e §4 (proposta, em uso no mock) e
  `docs/backend/ibfc-server.md` §7 (o que existe hoje).
