# Acesso ao Painel: login, senha e convite

**Dono:** Eduardo Amorim · **Status:** rascunho, aguardando validação do dono

## Contexto

Como uma pessoa entra no Painel: login com e-mail e senha, link para criar outra senha e criação do
acesso por convite. Quem convida, reenvia e revoga está em `docs/domain/settings.md`.

O plano está em `.tasks/sign-in.md`. As telas rodam sobre o mock, que responde o contrato proposto em
`docs/backend/ibfc-server-acesso.md`.

## Regras

- **RN-01.** Só se entra no Painel por convite; não existe autocadastro, e o papel vem do convite. Fonte: .tasks/sign-in.md critério 26 e critério 27
- **RN-02.** O login nunca diz se o errado foi o e-mail ou a senha. Fonte: .tasks/sign-in.md critério 7
- **RN-03.** Na 4ª tentativa errada com o mesmo e-mail o login avisa, e na 5ª bloqueia esse e-mail por 15 minutos, tenha ele cadastro ou não. Fonte: .tasks/sign-in.md critério 8 e critério 9
- **RN-04.** Redefinir a senha libera o e-mail bloqueado. Fonte: .tasks/sign-in.md Unresolved 6
- **RN-05.** O pedido de link de senha tem a mesma resposta para e-mail com e sem cadastro. Fonte: .tasks/sign-in.md critério 16
- **RN-06.** O link de senha vale 1 hora e um único uso. Fonte: .tasks/sign-in.md critério 16 e critério 22
- **RN-07.** Outro link de senha só pode ser pedido na tela depois de 60 segundos. Fonte: .tasks/sign-in.md critério 18
- **RN-08.** Criar uma senha nova pelo link encerra todas as sessões da pessoa, e ela entra de novo. Fonte: .tasks/sign-in.md critério 21
- **RN-09.** A senha criada pelo link ou pelo convite segue a política de `docs/domain/settings.md` RN-05. Fonte: .tasks/sign-in.md critério 37
- **RN-10.** O convite vale só para o e-mail convidado, que não pode ser trocado. Fonte: .tasks/sign-in.md critério 26
- **RN-11.** Quem aceita um convite com mais de um papel entra com a soma deles. Fonte: .tasks/sign-in.md critério 27 e critério 30
- **RN-12.** O nome é obrigatório para criar o acesso; o de quem já tem cadastro vem preenchido e pode ser corrigido. Fonte: .tasks/sign-in.md critério 28 e critério 29
- **RN-13.** Quem cria o acesso entra direto no Painel, sem passar pelo login. Fonte: .tasks/sign-in.md critério 30
- **RN-14.** A sessão termina ao fechar o navegador; não há "Lembrar de mim". Fonte: .tasks/sign-in.md critério 6
- **RN-15.** Depois de entrar, a pessoa volta para a página em que estava, sem a busca nem os filtros. Fonte: .tasks/sign-in.md critério 23

## Exceções e casos de borda

- Convite expirado, usado, cancelado e inválido têm cada um a sua tela (critérios 31 a 34).
- Link de senha usado ou inválido usa a tela de link expirado, com outra frase (critério 22).
- Quem já tem conta ativa e abre um convite vê a mensagem do backend (critério 36).
- Endereço de volta fora do Painel é ignorado: a pessoa vai para o Início (critério 25).

## Fora do escopo do front

Garantias que o contrato pede ao backend:

- contar as tentativas por e-mail, inclusive sem cadastro, e informar quando falta uma;
- não devolver o link de senha na resposta e enviá-lo só por e-mail;
- vencer e invalidar os links, e limitar os pedidos de link por e-mail;
- registrar entrada, bloqueio, troca de senha e convite aceito.

## Perguntas em aberto

Linhas do Unresolved de `.tasks/sign-in.md` que tocam regra de negócio, com a resposta provisória.

- **1 (bloqueia go-live).** O `ibfc-server` devolve o link de senha na resposta pública. Em uso: a tela ignora.
- **2 (bloqueia go-live).** Validação de Segurança da Informação e DPO/Jurídico. Em uso: nenhum dado real.
- **3 (bloqueia go-live).** Quem entrega os e-mails? Em uso: ninguém recebe.
- **4 (bloqueia go-live).** Auditoria dos acessos? Em uso: só proposta no contrato.
- **5 (bloqueia go-live).** O `ibfc-server` implementa o contrato? Em uso: só o mock.
- **6.** Redefinir a senha desbloqueia? Em uso: sim (RN-04).
- **7.** Link antigo de convite reenviado? Em uso: "Convite expirado".
- **13.** Nome exige sobrenome? Em uso: não.

## Arquivos

- `.tasks/sign-in.md`: o plano, com os critérios e as decisões.
- `docs/backend/ibfc-server-acesso.md`: o contrato (proposta).
- `apps/backoffice/app/(access)/`: login, esqueci a senha, nova senha e convite.
- `apps/backoffice/app/actions/auth/` e `apps/backoffice/app/actions/access/`: as ações no servidor.
- `apps/backoffice/proxy.ts` e `apps/backoffice/lib/returnPath/`: páginas públicas e a volta à página.
- `apps/backoffice/lib/passwordPolicy/` e `apps/backoffice/lib/panelRoles/`: senha e papéis, também de Configurações.
- `apps/backoffice/mock/handlers/` e `apps/backoffice/mock/db/`: as rotas e os links fictícios.
