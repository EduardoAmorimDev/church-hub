# Estrutura de docs do monorepo, processo de tela e CI

> Build this with **tlc-implement**.
> Every criterion below becomes a check with a proof, referenced by its number. Nothing under
> `Unresolved` gets settled while building.
>
> Tudo é commitado direto na `main`. Push só com ordem do dono.

## Intent

Hoje as instruções do repositório se contradizem e apontam para arquivos que não existem mais.

**Referências quebradas e desatualizadas:**

- O `AGENTS.md` diz "Extends `~/Documents/AGENTS.md`". A `docs/constitution.md` diz que estende
  `~/Documents/docs/constitution.md`. Os dois arquivos foram arquivados em
  `~/Documents/docs/archive/2026-12-03/`, então o texto-base dos princípios I–XIV não é carregado
  por nenhuma sessão.
- As duas docs ainda chamam o backoffice de `apps/web` (hoje é `apps/backoffice`, workspace
  `web`) e o app nativo de `apps/native` (hoje é `apps/app`, workspace `native`).
- Dizem que só `packages/ui` tem testes; o backoffice tem cerca de 630.
- Exigem branch `feat/…` e PR para todo trabalho. O dono decidiu commitar direto na `main`, e a
  skill `commit-organizer` trata a `main` como protegida porque a convenção não diz o contrário.
- `docs/pending.md` fala de um protótipo antigo em `apps/web`.

**O que não está escrito em lugar nenhum:**

- O caminho que criou Início e Visitantes:

  ```
  Figma → .tasks → contrato em docs/backend → mock → BFF → serviço → tela → .checks → verificador
  ```

  Ele vive só em conversas e na memória do agente.

- As regras de negócio de Membros, Início e Visitantes, espalhadas em `.tasks/` e `.checks/`,
  sem um lugar onde o dono valide.

**O que não existe:**

- Não há CI: nada roda `npm run verify` num push.
- Nenhum `profile` do tlc-implement foi declarado, então Visitantes foi verificada em `light`,
  sem comparar com o Figma.

**Com esta task pronta:**

- Uma sessão em qualquer ponto do repo carrega, pelo mecanismo do Claude Code, o `AGENTS.md`, o
  mapa `docs/index.md` e a constituição autocontida.
- As regras de negócio vivem em `docs/domain/`, com status de validação do dono.
- Cada app tem o próprio mapa de docs.
- O backoffice documenta o processo de tela, e a skill temporária `create-screen` conduz esse
  processo a partir de um link do Figma.
- Um workflow do GitHub roda `npm run verify` em todo push na `main`.

**Fonte:**

- Pedido do dono (conversa, 2026-12-15), itens 1–8, a estrutura de `docs/` e as respostas sobre
  `principles/` e sobre os rascunhos de domínio.
- O guia `~/Documents/sugestao_estrutura_contexto_ai.md`, que serve de precedente: mapa por nível,
  caminhos em code span e protocolo de docs.

48 criteria in 8 slices · 9 one-way doors · 0 open; Unresolved 1–6 answered by the owner (2026-12-15)

## Criteria

### Mapa e princípios carregados em toda sessão

1. O `CLAUDE.md` da raiz contém só a linha `@AGENTS.md`.
2. O `AGENTS.md` da raiz tem a linha `@docs/index.md`. Para ferramentas que não expandem
   imports, também tem a frase "Antes de editar, leia `docs/index.md` e
   `docs/principles/constitution.md`".
3. `docs/index.md` tem exatamente um import, `@principles/constitution.md`, relativo ao próprio
   arquivo. Os demais caminhos aparecem em code span, sem `@`.
4. `docs/index.md` lista em code span, relativos à raiz:
   - `docs/principles/commit-convention.md`;
   - cada arquivo de `docs/domain/`;
   - cada arquivo de `docs/backend/`;
   - `docs/figma/links.md`;
   - os mapas `apps/backoffice/docs/index.md`, `apps/app/docs/index.md` e
     `packages/ui/docs/index.md`.

   Cada caminho listado existe.

5. A constituição está em `docs/principles/constitution.md` e a convenção em
   `docs/principles/commit-convention.md`. Os arquivos `docs/constitution.md` e
   `docs/commit-convention.md` deixam de existir.
6. Numa sessão nova do Claude Code na raiz, `/memory` (ou o evento `InstructionsLoaded`) lista
   `CLAUDE.md`, `AGENTS.md`, `docs/index.md` e `docs/principles/constitution.md`, e não lista
   `docs/principles/commit-convention.md`.

### Constituição autocontida e fluxo na `main`

7. A `docs/principles/constitution.md` está na versão 3.0.0, com um Sync Impact Report que
   registra a mudança. Cada princípio I–XIV traz o texto do fundamento, portado de
   `~/Documents/docs/archive/2026-12-03/documents-docs-constitution.md`, seguido da ligação ao
   repo.
8. A precedência escrita na constituição é: lei (LGPD acima de tudo) > esta constituição >
   `AGENTS.md`/`CLAUDE.md` > docs de app. Nenhuma camada fora do repositório entra nela.
9. Nenhuma doc viva cita `~/Documents/AGENTS.md`, `~/Documents/docs/constitution.md` ou
   `~/Documents/docs/commit-convention.md`. Docs vivas são:
   - `AGENTS.md`, `CLAUDE.md` e `README.md`;
   - `docs/**`, `apps/*/AGENTS.md` e `apps/*/docs/**`;
   - `packages/ui/docs/**`.
10. A constituição e a convenção dizem: "Commit direto na `main`, sem branch nem PR, até segunda
    ordem do dono (2026-12-15). Push só quando o dono pede. Force-push e remoção da `main` e da
    `master` são proibidos."
11. (Reescrito pelo dono, 2026-12-15.) A convenção tem a seção `## Protected branches`, que
    permite commit direto na `main` e mantém a `master` protegida. A seção `## Hotfix branches`
    deixa de mandar abrir `feat/…` ou `hotfix/…`. A skill global `commit-organizer` continua
    tratando a `main` como protegida, porque não lê `docs/principles/`; isso não é exigido aqui.
12. As docs vivas descrevem o repo real:
    - `apps/backoffice` (workspace `web`) e `apps/app` (workspace `native`);
    - os testes de `apps/backoffice`;
    - `npm run dev` subindo Next, Storybook e o mock;
    - o arquivo gerado `apps/backoffice/next-env.d.ts` no lugar de `apps/web/next-env.d.ts`.

    Nenhuma doc viva cita `apps/web/` ou `apps/native/` como caminho.

13. (Removido pelo dono, 2026-12-15: nada muda fora do monorepo.) As skills globais
    `commit-organizer` e `open-pr` não são alteradas; ver Impact.

### Regras de negócio em `docs/domain/`

14. O `AGENTS.md` tem a seção "Regras de negócio", com estas instruções:
    - toda regra de negócio criada ou mudada por uma entrega é escrita em
      `docs/domain/<fluxo>.md` no mesmo commit;
    - o nome do arquivo é em inglês, `snake_case`, e o texto é pt-BR;
    - o status volta para "rascunho, aguardando validação do dono";
    - a resposta final avisa o dono de que há regra a validar.
15. O protocolo diz que só o dono muda o status para "validado em AAAA-MM-DD"; um agente nunca
    escreve esse status.
16. O protocolo diz que, quando a doc de domínio contradiz o código, o agente aponta a
    divergência e pergunta qual dos dois está certo, sem corrigir em silêncio.
17. Existem `docs/domain/members.md`, `docs/domain/growth_group_reports.md` (Início: relatórios
    atrasados e cobrança) e `docs/domain/visitors.md`. Os três têm o cabeçalho
    `**Dono:** Eduardo Amorim · **Status:** rascunho, aguardando validação do dono` e as seções,
    nesta ordem:
    1. "Contexto";
    2. "Regras" (`RN-01`, `RN-02`, …);
    3. "Exceções e casos de borda";
    4. "Fora do escopo do front";
    5. "Perguntas em aberto";
    6. "Arquivos".
18. Cada `RN-NN` dos três docs cita a fonte no formato `Fonte: .tasks/<task>.md critério <n>`
    (ou `Decided`). Nenhuma regra fica sem fonte.
19. Cada "Perguntas em aberto" lista as linhas `open` do Unresolved das tasks de origem, com a
    resposta provisória em uso. Em `visitors.md`, isso inclui as 12 perguntas abertas de
    `.tasks/visitors.md`.
20. Os três docs usam só dados fictícios (`Exemplo NN`, `@example.test`). Nenhum nome, telefone
    ou e-mail real aparece.

### Docs de cada app

21. `apps/backoffice/AGENTS.md` mantém intacto o bloco entre `<!-- BEGIN:nextjs-agent-rules -->`
    e `<!-- END:nextjs-agent-rules -->`. Fora do bloco, tem a linha `@docs/index.md` e as
    convenções do backoffice:
    - o browser chama só o BFF;
    - a escolha de ambiente fica em `lib/server/environment.ts`;
    - toda rota nova do backend ganha um handler em `mock/handlers.ts` e um teste em
      `mock/contract.spec.ts`;
    - o BFF traduz parâmetros em inglês para os nomes do contrato e responde 502 a corpo fora do
      formato;
    - `apiFetch` com `toastErrors: false` quando o erro aparece inline;
    - estado de tela na URL;
    - seeds fictícios.
22. Depois de `npm run dev -w web` rodar, `git status` não mostra mudança em
    `apps/backoffice/AGENTS.md` nem em `apps/backoffice/CLAUDE.md`.
23. `apps/backoffice/CLAUDE.md` contém `@AGENTS.md` e está versionado.
24. `apps/backoffice/docs/index.md` lista `docs/screen-workflow.md` com caminho relativo à app.
25. `apps/backoffice/docs/screen-workflow.md` descreve, nesta ordem:
    1. ler o Figma;
    2. listar diferenças e o que falta;
    3. rascunhar `docs/domain/<fluxo>.md`;
    4. `/tlc-plan` → `.tasks/<tela>.md`;
    5. contrato proposto em `docs/backend/ibfc-server-<área>.md` e a linha em
       `docs/backend/contracts.md`;
    6. `/tlc-implement` com `profile: ui`: mock e teste de contrato → BFF → serviço → tela →
       `.checks/` → verificador independente;
    7. commit na `main`.
26. `apps/app/docs/index.md` existe e diz que o app ainda não tem doc própria.
27. `packages/docs/color-system.md` e `packages/docs/figma-components.md` foram movidos para
    `packages/ui/docs/`, que tem um `index.md` listando os dois. `packages/docs/` deixa de
    existir, e o `README.md`, a constituição e o `AGENTS.md` apontam para os caminhos novos.

### Contratos do backend

28. `docs/backend/contracts.md` tem uma tabela com uma linha por rota e as colunas:
    - "Rota";
    - "Estado" (`implementado no ibfc-server` ou `proposto`);
    - "Contrato" (arquivo e §);
    - "Tela que consome";
    - "No mock" (`sim` ou `não`).
29. Cada caminho de `MOCKED_ROUTES` (`apps/backoffice/mock/handlers.ts`, 18 rotas) aparece numa
    linha de `docs/backend/contracts.md`.
30. Cada rota com título de seção em `docs/backend/ibfc-server-visitantes.md` e em
    `docs/backend/ibfc-server-painel-inicio.md` aparece com o estado `proposto`.
31. A seção "O que o backend precisa implementar" lista só as rotas `proposto`, agrupadas por
    tela, cada uma com o link para o § do contrato. Ela inclui a mensagem do 409 de visitantes,
    "Já existe um cadastro com este telefone ou e-mail.", marcada como proposta do front.

### Perfil de verificação

32. O `AGENTS.md` da raiz tem a seção `## tlc-implement`, com as linhas `profile: ui` e
    `handoff: on`.

### CI

33. `.github/workflows/verify.yml` roda em `push` para `main` e em `pull_request`, em
    `ubuntu-latest`. Os passos, nesta ordem:
    1. `actions/checkout`;
    2. `actions/setup-node` com Node 24 e cache `npm`;
    3. `npm ci`;
    4. `npm run verify`.
34. O workflow não lê nenhum secret. Se algum teste precisar de `SESSION_SECRET` ou `API_URL`,
    o valor é sintético e fica no próprio passo, e a task o registra.
35. Depois do push autorizado (Unresolved 1),
    `gh run list --workflow verify.yml --limit 1 --json conclusion,headSha` mostra
    `conclusion: success` para o sha enviado.
36. O `engines.node` do `package.json` da raiz passa de `>=18` para `>=20.9.0`, o mínimo do
    Next 16 (`node_modules/next/package.json`).

### Skill temporária `create-screen`

37. `.claude/skills/create-screen/SKILL.md` existe no repo. O frontmatter tem
    `name: create-screen` e uma `description` que cita "criar tela", "link do Figma" e "nodes
    selecionados".
38. A skill aceita uma URL `figma.com/design/<fileKey>/…?node-id=<a-b>`, extrai `fileKey` e
    `nodeId` (`a:b`) e abre a sessão do Figma MCP com esse `fileKey`.
39. A skill chama `get_metadata` no `nodeId` e usa o bloco "Currently selected nodes:" da
    resposta como a lista de telas que valem. Sem esse bloco, lista os frames filhos do node e
    pergunta ao dono quais valem.
40. A skill manda carregar a skill `figma-design-to-code` antes de qualquer `get_design_context`.
41. Antes de planejar, a skill entrega ao dono a lista "o que já existe · o que é diferente · o
    que falta".
42. A skill segue os passos de `apps/backoffice/docs/screen-workflow.md` apontando para essa doc,
    sem copiar o texto.
43. A skill diz que é temporária e que é descartada apagando `.claude/skills/create-screen/`,
    sem outro arquivo a desfazer.
44. Numa sessão nova na raiz, `/create-screen` aparece entre as skills disponíveis.

### Limpeza e versionamento

45. `docs/pending.md` deixa de existir, e nenhuma doc viva o cita.
46. `apps/backoffice/AGENTS.md` e `apps/backoffice/CLAUDE.md` estão versionados (`git ls-files`
    lista os dois).
47. `npm run verify` passa com tudo o que esta task mudou.
48. Um hook `pre-push` versionado em `.githooks/pre-push` roda `npm run verify` e aborta o push
    com saída ≠ 0 quando o verify falha. O script `prepare` do `package.json` da raiz roda
    `git config core.hooksPath .githooks`, então `npm install` liga o hook. Depois de
    `npm install`, `git config core.hooksPath` responde `.githooks`.

## Out of scope

- `.claude/rules/*.md` com `paths:` para carregar a doc de domínio ao tocar os arquivos do fluxo
  (piloto, seção 5.7). É uma sugestão que o dono pode pedir depois.
- Script `check-agent-docs` no CI, para validar os caminhos dos `index.md`. Também é sugestão.
  Os critérios 4 e 29 são verificados nesta entrega, não por máquina.
- Template de PR: não há PR enquanto vale o fluxo na `main`.
- Validar o conteúdo dos três docs de domínio: é o trabalho do dono que esta task prepara.
- Responder as perguntas abertas de Visitantes, Início e Membros: elas só são copiadas para os
  docs de domínio (19).
- `AGENTS.md` próprio de `apps/app` e de `packages/ui`: não há regra específica que justifique.
- Mudar as skills `tlc-plan` e `tlc-implement`.

## Observable

| Surface                         | Decision                                        | Landing                                                                    |
| ------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------- |
| doc `AGENTS.md`/`docs/index.md` | structure, depth, o que o leitor faz em seguida | 1–4, 14–16                                                                 |
| doc constituição                | structure, tom                                  | 7, 8                                                                       |
| doc de domínio                  | structure, tom, o que o dono faz                | 17–19; Unresolved 2 (campo Dono)                                           |
| doc `screen-workflow.md`        | structure, o que o leitor faz                   | 25                                                                         |
| doc `contracts.md`              | structure, o que o backend faz                  | 28, 31                                                                     |
| collection `docs/`              | agrupamento, nomes, duplicatas, exceção         | 3–5, 27; exceções `backend/` e `figma/` em 4; Unresolved 3                 |
| collection `docs/domain/`       | naming, ordering                                | 14, 17                                                                     |
| command workflow CI             | output, falha no meio, exit code                | 33; falha = job vermelho e exit ≠ 0 do `npm run verify` (existing - turbo) |
| command skill `create-screen`   | entrada, falha no meio                          | 38, 39; Figma sem acesso → Unresolved 5                                    |
| screen                          | —                                               | n/a - nenhuma tela muda                                                    |

## Swept

- validation: 38 (URL sem `node-id` → 39 pergunta).
- failure modes: 35 (CI vermelho fica visível no GitHub); Unresolved 5 (Figma sem leitura).
- idempotency and retry: 22 (o `next dev` não suja o tree de novo).
- authorization: 34 (o workflow não lê secret); 48 (o push só sai com verify verde); 15 (só o dono valida regra de negócio).
- concurrency and ordering: n/a. Os commits são sequenciais na `main`, e o workflow roda por
  push.
- data lifecycle: 43 (descarte da skill); 45 (`pending.md` removido).
- external-dependency failure: 35 (GitHub Actions); Unresolved 5 (cota do Figma MCP).
- state transitions: 14, 15 (rascunho → validado, e de volta a rascunho quando a regra muda).
- observability: 6 (o que carrega é conferido por `/memory`); 35 (`gh run list`).

## Impact

| Front          | What changes                                                                                                                                                                                                                                  |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| contexto fixo  | toda sessão passa a carregar `docs/index.md` e a constituição, cerca de 4 mil tokens a mais que hoje; antes a constituição era só pedida, não importada                                                                                       |
| caminhos       | `docs/constitution.md`, `docs/commit-convention.md`, `docs/pending.md` e `packages/docs/` mudam de lugar ou somem; `.tasks/` e `.checks/` antigos citam os caminhos velhos e ficam como estão (são registro histórico)                        |
| skills globais | nada muda fora do monorepo (dono, 2026-12-15): `commit-organizer` e `open-pr` não acham `docs/principles/` e caem nos padrões delas, que tratam a `main` como protegida; o `AGENTS.md` e a convenção dizem que o commit na `main` é permitido |
| workflow       | a regra de branch e PR muda para commit na `main`; a memória do agente (`feedback_work_on_main`) já segue isso                                                                                                                                |
| GitHub         | primeiro workflow do repo; todo push na `main` passa a gastar minutos de Actions                                                                                                                                                              |
| stored data    | nothing to migrate                                                                                                                                                                                                                            |

## Decided

| Decision                       | Shape                                                                                                                                                                                           | Alternative rejected                                                                                                                            |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Layout de `docs/` na raiz      | `docs/index.md`, `docs/principles/{constitution,commit-convention}.md`, `docs/domain/*.md`, e `docs/backend/` e `docs/figma/` sob demanda; cada app e `packages/ui` com `docs/index.md` próprio | `docs/guidelines/` + `docs/patterns/` do piloto VIACERTA: o dono escolheu `principles/` (2026-12-15)                                            |
| O que carrega sempre           | cadeia `CLAUDE.md` → `@AGENTS.md` → `@docs/index.md` → `@principles/constitution.md`; a convenção é lida sob demanda                                                                            | as duas docs de princípios com `@`: cerca de 10 mil tokens fixos para uma regra que só vale em commit (dono, 2026-12-15)                        |
| Constituição autocontida 3.0.0 | princípios I–XIV com texto próprio; precedência lei > constituição > `AGENTS.md`                                                                                                                | continuar estendendo a constituição geral: ela foi arquivada em 2026-12-03 e não carrega mais                                                   |
| Commit direto na `main`        | sem branch nem PR até segunda ordem; `master` protegida; force-push proibido                                                                                                                    | `feat/…` + PR, regra de hoje: o dono suspendeu (2026-12-15)                                                                                     |
| Validação de regra de negócio  | status "rascunho, aguardando validação do dono" → "validado em AAAA-MM-DD", escrito só pelo dono                                                                                                | `CODEOWNERS`: sem PR não há revisão para disparar                                                                                               |
| Nome dos docs de domínio       | inglês, `snake_case` (`growth_group_reports.md`), texto pt-BR                                                                                                                                   | nome em português (`regra_de_negocio_de_algum_fluxo.md`, o exemplo do dono): a regra de nomes do repo põe arquivos em inglês; segue o piloto    |
| Skill do repo, não global      | `.claude/skills/create-screen/SKILL.md` versionado no church-hub                                                                                                                                | `~/.agents/skills/`: o processo é deste repo e vazaria para os outros; o `CLAUDE.md` hoje diz "skills são globais" e passa a citar esta exceção |
| CI no GitHub Actions           | `.github/workflows/verify.yml`, `npm ci` + `npm run verify`, Node 24                                                                                                                            | só o hook local: contornável com `--no-verify`, e não roda em quem clona sem `npm install`; os dois juntos (48)                                 |
| Hook pre-push versionado       | `.githooks/pre-push` (`npm run verify`) ligado por `"prepare": "git config core.hooksPath .githooks"`                                                                                           | husky: dependência nova para um hook de uma linha; hook só em `.git/hooks`: não é versionado e some em cada clone                               |

## Sources

- Respostas do dono, 2026-12-15, ao Unresolved: 1 ok, push no fim, e "podemos fazer um hook pre
  push que valida também" (48); 2 o dono é Eduardo Amorim; 3, 4, 5 e 6 como proposto. "A skill deve
  ser local, dentro do repo" e "tudo deve ser modificado apenas dentro dos limites do monorepo"
  (critério 13 removido).

- Pedido do dono, conversa de 2026-12-15:
  - itens 1–8, a regra de domínio e a estrutura de `docs/`;
  - "commitar direto na main (até segunda ordem)";
  - "o que serve para o app e para o backoffice fica na raiz do monorepo … o que entra em cada
    repo é mais específico de cada projeto".
- Respostas do dono, 2026-12-15:
  - "Só constituição com @": a convenção fica em `principles/`, sob demanda, e as skills globais
    são atualizadas;
  - "Sim, os três": os rascunhos de domínio de Membros, Início e Visitantes.
- `~/Documents/sugestao_estrutura_contexto_ai.md`, o guia do próprio dono: seções 2, 5.3
  (caminhos em code span), 5.5 (modelo de doc de domínio) e 6 (protocolo).
- `~/Documents/docs/archive/2026-12-03/documents-docs-constitution.md`: o texto dos princípios
  que volta para a constituição do repo.
- `node_modules/next/dist/server/lib/generate-agent-files.js`: o `next dev` só reescreve o bloco
  entre os marcadores do `AGENTS.md` e pula o `CLAUDE.md` quando o `AGENTS.md` já tem o bloco.
- Descrição da ferramenta `get_metadata` do Figma MCP: a resposta começa com "Currently selected
  nodes:" quando há seleção.

## Unresolved

| #   | Kind     | Question                                                                                  | Until answered                                                                                                         |
| --- | -------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 1   | answered | Push ao fim do build, para o critério 35 rodar no GitHub?                                 | Dono: push no fim do build; prova 35 depois do push. E um hook pre-push que valida (48)                                |
| 2   | answered | Quem aparece no campo "Dono" dos docs de domínio?                                         | Eduardo Amorim (dono, 2026-12-15)                                                                                      |
| 3   | answered | `packages/docs/` vai para `packages/ui/docs/`?                                            | Sim (27): as docs são do design system, e "o que é específico fica no projeto"                                         |
| 4   | answered | Node do CI: 24 (LTS) ou 26 (a versão local)?                                              | 24, com `engines` `>=20.9.0`                                                                                           |
| 5   | answered | A skill, quando o Figma MCP recusa leitura (cota de 20 leituras por mês no assento View)  | A skill para, avisa o dono e não planeja sem a transcrição                                                             |
| 6   | answered | O critério 6 precisa de uma sessão nova do Claude Code; o verificador consegue abrir uma? | Prova por `claude -p` com hook `InstructionsLoaded` (piloto, seção 5.7); sem isso, fica registrado como não verificado |
