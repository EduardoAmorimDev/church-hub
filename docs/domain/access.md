# Acesso: papéis e visibilidade

**Dono:** Eduardo Amorim · **Status:** rascunho, aguardando validação do dono

## Contexto

Uma pessoa pode ter mais de um papel no Painel (Administrador, Secretaria, Mentor e Líder). O que
cada papel vê e faz está na doc de cada fluxo; esta doc diz o que vale quando os papéis se
acumulam, em qualquer tela.

## Regras

- **RN-01.** Quem acumula papéis tem sempre a maior visibilidade: a soma do que cada papel vê e faz, em todas as telas. Fonte: .tasks/nudge-status-and-mentor.md critério 34

## Exceções e casos de borda

- A soma não amplia o limite de cada papel: quem é secretaria e mentor vê os atrasados só da
  carteira, porque é o papel de mentor que dá esse acesso.
- Administrador com qualquer outro papel vê o que o Administrador vê.

## Fora do escopo do front

- Aplicar o acesso: o backend autoriza cada chamada. O front só decide o que mostrar.

## Perguntas em aberto

Nenhuma.

## Arquivos

- `apps/backoffice/types/profile/profile.ts`: o perfil, com todos os papéis em `roles`.
- `apps/backoffice/lib/server/role/role.ts`: os papéis lidos do token.
- `docs/domain/growth_group_reports.md` (RN-26) e `docs/domain/change_requests.md` (RN-01): a regra
  aplicada a cada fluxo.
