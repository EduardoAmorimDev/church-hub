# Configurações: meu perfil, usuários e acessos

**Dono:** Eduardo Amorim · **Status:** rascunho, aguardando validação do dono

## Contexto

"Configurações" é um modal que abre sobre qualquer página do Painel. Todos editam o próprio perfil e
trocam a própria senha. O Administrador também controla quem entra no Painel: convida, define papéis,
monta a carteira de GCs do mentor, desativa acessos e reenvia ou revoga convites.

O plano está em `.tasks/settings.md`. A tela roda só sobre o mock, que responde um contrato proposto; o
`ibfc-server` ainda não tem essas rotas.

## Regras

- **RN-01.** Só o Administrador vê e gerencia usuários, convites e carteiras; os outros papéis veem só o próprio perfil. Fonte: .tasks/settings.md critério 3 e critério 60
- **RN-02.** A pessoa altera o próprio nome, telefone e e-mail no Painel na hora, sem aprovação. Fonte: .tasks/settings.md critério 12
- **RN-03.** O e-mail do perfil é o de entrada no Painel e não pode ser o de outra pessoa. Fonte: .tasks/settings.md critério 8 e critério 13
- **RN-04.** Nome, telefone com DDD e e-mail são obrigatórios no próprio perfil. Fonte: .tasks/settings.md critério 11
- **RN-05.** A senha tem 8 caracteres ou mais, com letra e número e sem espaços, e trocá-la exige a senha atual. Fonte: .tasks/settings.md critério 17 e critério 18
- **RN-06.** Trocar a senha encerra as outras sessões da pessoa e mantém a atual. Fonte: .tasks/settings.md critério 19
- **RN-07.** Uma pessoa pode ter mais de um papel no Painel e precisa de pelo menos um. Fonte: .tasks/settings.md critério 34, critério 33 e critério 49
- **RN-08.** O papel Líder não é dado nem retirado em Configurações, e é preservado quando o acesso muda. Fonte: .tasks/settings.md critério 34 e critério 48
- **RN-09.** Um e-mail sem cadastro na igreja pode ser convidado; um que já tem acesso ao Painel, não. Fonte: .tasks/settings.md critério 36 e critério 37
- **RN-10.** O convite vale 7 dias e uma única ativação. Fonte: .tasks/settings.md critério 40
- **RN-11.** Reenviar um convite dá um prazo novo de 7 dias e invalida o link anterior. Fonte: .tasks/settings.md critério 55
- **RN-12.** Convite pendente pode ser reenviado ou revogado; expirado, só reenviado. Fonte: .tasks/settings.md critério 26
- **RN-13.** Cada e-mail tem no máximo um convite em aberto; convidar de novo substitui o anterior. Fonte: .tasks/settings.md critério 38
- **RN-14.** Só mentor tem carteira; ela é opcional, começa vazia e é esvaziada quando a pessoa deixa de ser mentor. Fonte: .tasks/settings.md critério 35, critério 43 e critério 47
- **RN-15.** Um GC pode estar na carteira de mais de um mentor. Fonte: .tasks/settings.md critério 52
- **RN-16.** Desativar retira só o acesso ao Painel: o cadastro continua e quem é Líder continua no App. Fonte: .tasks/settings.md critério 54
- **RN-17.** Quem foi desativado sai da lista e só volta com um convite novo. Fonte: .tasks/settings.md critério 54
- **RN-18.** Ninguém muda nem desativa o próprio acesso. Fonte: .tasks/settings.md critério 26 e critério 62
- **RN-19.** Desativar e revogar pedem confirmação; reenviar, não. Fonte: .tasks/settings.md critério 53, critério 55 e critério 56
- **RN-20.** Dados pessoais, senha e link de convite nunca vão para a URL nem para log, e o link do convite não chega ao navegador de quem convida; a exceção é o endereço que a pessoa abre pelo e-mail, que leva o código do link. Fonte: .tasks/settings.md critério 6, critério 21 e critério 41; .tasks/sign-in.md critério 43
- **RN-21.** O login do Painel só exige a senha preenchida; a política de senha vale para quem define ou troca a senha. Fonte: .tasks/settings.md Decided

## Exceções e casos de borda

- Usuário ou convite que outro administrador já retirou: a tela avisa e relê a lista (critério 58).
- A ação deu certo e a lista não recarregou: a lista anterior fica e um toast avisa (critério 31).
- Quem não é Administrador e abre o endereço da lista vê o próprio perfil (critério 4).

## Fora do escopo do front

Garantias que o contrato pede ao backend:

- autorizar cada chamada e recusar a próxima chamada ao Painel de quem foi desativado;
- encerrar as outras sessões quando a senha muda;
- invalidar o link anterior, contar os 7 dias e entregar o e-mail;
- manter sempre pelo menos um Administrador;
- registrar quem deu, mudou ou retirou cada acesso.

## Perguntas em aberto

Linhas do Unresolved de `.tasks/settings.md` que tocam regra de negócio, com a resposta provisória.

- **1 (bloqueia go-live).** O `ibfc-server` implementa o contrato? Em uso: só o mock.
- **2 (bloqueia go-live).** Validação de Segurança da Informação e DPO/Jurídico. Em uso: nenhum dado real.
- **3 (bloqueia go-live).** Quem entrega o e-mail do convite? Em uso: ninguém recebe.
- **4 (bloqueia go-live).** Auditoria de acessos? Em uso: só proposta no contrato.
- **5.** Limite de tentativas da senha atual? Em uso: o do login.
- **6.** Convidar de novo um e-mail com convite em aberto? Em uso: substitui (RN-13).
- **7.** Trocar o e-mail de login exige confirmação? Em uso: não.
- **8.** Telefone obrigatório? Em uso: sim (RN-04).
- **13.** Como um Líder com conta ativa aceita o convite? Em uso: os papéis somam à conta existente.

## Arquivos

- `.tasks/settings.md`: o plano, com os critérios e as decisões.
- `docs/backend/ibfc-server-configuracoes.md`: o contrato (proposta).
- `apps/backoffice/app/(access)/login/LoginPage/`: a validação do login (RN-21).
- `apps/backoffice/app/(panel)/settings/`: o modal, os passos e o redirecionamento de `/settings`.
- `apps/backoffice/lib/settingsUrl/` e `apps/backoffice/lib/settingsSchema/`: o estado na URL e as validações.
- `apps/backoffice/app/api/settings/` e `apps/backoffice/lib/server/settingsRoute/`: o BFF.
- `apps/backoffice/services/settings/` e `apps/backoffice/types/settings/`.
- `apps/backoffice/mock/handlers/` e `apps/backoffice/mock/db/`: as rotas e os usuários fictícios.
