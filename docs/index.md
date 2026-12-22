# Mapa de documentação: church-hub

Este mapa carrega com o `AGENTS.md` em toda sessão, e com ele só a constituição:

@principles/constitution.md

Todo o resto é lido sob demanda. Os caminhos abaixo são relativos à raiz e ficam em code span,
nunca com arroba: um caminho com arroba neste arquivo vira import e passa a carregar em toda
sessão. Antes de alterar um arquivo ou pasta coberto por uma doc, leia a doc. Cada app tem o
próprio mapa, com caminhos relativos à app.

## Princípios

| Doc                                    | Quando ler                                                       |
| -------------------------------------- | ---------------------------------------------------------------- |
| `docs/principles/constitution.md`      | sempre; já carregada acima                                       |
| `docs/principles/commit-convention.md` | antes de commitar: formato, escopos, branches protegidas, hotfix |

## Domínio

Regras de negócio por fluxo, em `docs/domain/` (nome do arquivo em inglês, `snake_case`; texto
em pt-BR). Cada doc tem dono e status de validação; o protocolo está no `AGENTS.md`.

| Fluxo                                                       | Doc                                   |
| ----------------------------------------------------------- | ------------------------------------- |
| Acesso: papéis e perfis acumulados, em todas as telas       | `docs/domain/access.md`               |
| Membros: lista, cadastro, edição e inativação               | `docs/domain/members.md`              |
| Início: relatórios de GC atrasados, conformidade e cobrança | `docs/domain/growth_group_reports.md` |
| Visitantes: lista, cadastro, edição e duplicata             | `docs/domain/visitors.md`             |
| Solicitações: aprovar, recusar, lote e histórico            | `docs/domain/change_requests.md`      |
| Configurações: meu perfil, usuários, convites e carteira    | `docs/domain/settings.md`             |
| Acesso ao Painel: login, senha e criação por convite        | `docs/domain/sign_in.md`              |

## Backend

| Doc                                         | Conteúdo                                                                             |
| ------------------------------------------- | ------------------------------------------------------------------------------------ |
| `docs/backend/contracts.md`                 | índice das rotas: estado, contrato, tela e mock; o que o backend precisa implementar |
| `docs/backend/ibfc-server.md`               | a fonte de verdade do `ibfc-server`: rotas, auth, envelope, status, riscos           |
| `docs/backend/ibfc-server-painel-inicio.md` | proposta de contrato do Início do painel e da cobrança (não implementada)            |
| `docs/backend/ibfc-server-visitantes.md`    | proposta de contrato de Visitantes do painel (não implementada)                      |
| `docs/backend/ibfc-server-solicitacoes.md`  | proposta de contrato de Solicitações do painel (não implementada)                    |
| `docs/backend/ibfc-server-configuracoes.md` | proposta de contrato de Configurações do painel (não implementada)                   |
| `docs/backend/ibfc-server-acesso.md`        | proposta de contrato de login, senha e convite do painel (não implementada)          |

## Figma

| Doc                   | Conteúdo                                                 |
| --------------------- | -------------------------------------------------------- |
| `docs/figma/links.md` | arquivo Lamb Design System: páginas, componentes e nodes |

## Apps e pacotes

| Mapa                            | Escopo                                                     |
| ------------------------------- | ---------------------------------------------------------- |
| `apps/backoffice/docs/index.md` | backoffice (Next.js, workspace `web`) e o processo de tela |
| `apps/app/docs/index.md`        | app nativo (Expo, workspace `native`)                      |
| `packages/ui/docs/index.md`     | design system: sistema de cores e mapa Figma → código      |
