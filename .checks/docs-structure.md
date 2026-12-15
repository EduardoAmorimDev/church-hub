# Estrutura de docs do monorepo, processo de tela e CI

Profile: `light`. No início do build nenhum `## tlc-implement` está declarado; esta task declara
`profile: ui` (C32), que passa a valer para as próximas. Handoff: on, dois lotes. Não há
interface, então o profile `ui` não mudaria nada aqui.

Sources:

- `.tasks/docs-structure.md`: critérios 1–48 (o 13 foi removido pelo dono), Decided, Out of
  scope e Unresolved 1–6, todos respondidos.
- Dono, 2026-12-15 (conversa):
  - nada é alterado fora do monorepo;
  - a skill fica no repo;
  - o push no fim está autorizado (prova de C35);
  - o hook pre-push também valida;
  - o dono das regras de negócio é Eduardo Amorim.
- `~/Documents/docs/archive/2026-12-03/documents-docs-constitution.md`: o texto dos princípios
  I–XIV, só para leitura.
- `~/Documents/sugestao_estrutura_contexto_ai.md` §5.3, §5.5 e §6: modelo de mapa, de doc de
  domínio e de protocolo, só para leitura.
- Para os rascunhos de domínio:
  - Membros: `.tasks/pessoas-gestao-iteracao.md` e `.tasks/pessoas-lista-interceptores.md`;
  - Início: `.tasks/home.md`, `.tasks/report-nudge.md` e `.tasks/ibfc-server-home-contracts.md`;
  - Visitantes: `.tasks/visitors.md`.
- Para `contracts.md`: `docs/backend/ibfc-server.md`, `ibfc-server-painel-inicio.md`,
  `ibfc-server-visitantes.md` e `apps/backoffice/mock/handlers.ts` (`MOCKED_ROUTES`).

## Out of scope

O mesmo da task, mais:

- qualquer arquivo fora de `/home/joao-eduardo/Documents/personal/church-hub` (C13 removido);
- reescrever `.tasks/` e `.checks/` antigos que citam caminhos velhos, porque são registro
  histórico.

## Landing

Toca a raiz e as docs de `apps/backoffice`, `apps/app` e `packages/ui`. Também toca
`.github/workflows/`, `.githooks/`, `.claude/skills/create-screen/` e o `package.json` da raiz
(`engines`, `prepare`). Não muda código de produção.

| One-way door                   | Literal shape                                                                                                             | Alternative rejected                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Layout de `docs/`              | `docs/index.md`, `docs/principles/`, `docs/domain/`; `docs/backend/` e `docs/figma/` sob demanda; `docs/index.md` por app | `guidelines/` + `patterns/` do piloto (o dono escolheu `principles/`) |
| Cadeia de carga                | `CLAUDE.md` → `@AGENTS.md` → `@docs/index.md` → `@principles/constitution.md`                                             | a convenção também com `@` (cerca de 10 mil tokens fixos)             |
| Constituição 3.0.0 autocontida | princípios I–XIV com texto próprio; precedência lei > constituição > `AGENTS.md`                                          | continuar estendendo um arquivo arquivado                             |
| Commit na `main`               | sem branch nem PR até segunda ordem; `master` protegida; force-push proibido                                              | `feat/…` + PR                                                         |
| Status de regra de negócio     | "rascunho, aguardando validação do dono" → "validado em AAAA-MM-DD", escrito só pelo dono                                 | `CODEOWNERS`                                                          |
| Skill no repo                  | `.claude/skills/create-screen/SKILL.md`                                                                                   | `~/.agents/skills/` (fora do monorepo)                                |
| CI                             | `.github/workflows/verify.yml`, Node 24, `npm ci` + `npm run verify`                                                      | só o hook local                                                       |
| Hook pre-push                  | `.githooks/pre-push` com `npm run verify`, ligado por `"prepare": "git config core.hooksPath .githooks"`                  | husky (dependência nova); `.git/hooks` (não é versionado)             |

## Checks

Os números seguem os critérios da task. O C13 foi removido pelo dono. Cada prova é um comando
rodado na raiz, e passa quando sai com 0.

### S1: Mapa e princípios · ~6 arquivos · ~60 KB · ~15k

**C1**: `CLAUDE.md` contém só `@AGENTS.md`.
Proof: `test "$(cat CLAUDE.md)" = "@AGENTS.md"`

**C2**: `AGENTS.md` tem a linha `@docs/index.md` e a frase de fallback.
Proof:

```sh
grep -qx '@docs/index.md' AGENTS.md && grep -qF 'Antes de editar, leia `docs/index.md` e `docs/principles/constitution.md`' AGENTS.md
```

**C3**: `docs/index.md` tem exatamente um `@`, e é `@principles/constitution.md`. Os outros
caminhos ficam em code span.
Proof: `test "$(grep -o '@[A-Za-z0-9_./-]*' docs/index.md | sort -u)" = "@principles/constitution.md"`

**C4**: `docs/index.md` lista os caminhos pedidos, e cada caminho em code span existe.
Proof:

```sh
for p in docs/principles/commit-convention.md docs/figma/links.md apps/backoffice/docs/index.md apps/app/docs/index.md packages/ui/docs/index.md $(ls docs/domain/*.md docs/backend/*.md); do grep -qF "\`$p\`" docs/index.md || { echo MISSING $p; exit 1; }; done; n=0; for p in $(grep -oE '`[^`]+\.md`' docs/index.md | tr -d '`'); do n=$((n+1)); test -f "$p" || { echo BROKEN $p; exit 1; }; done; test $n -gt 0
```

**C5**: Os princípios foram movidos, e os arquivos antigos não existem mais.
Proof: `test -f docs/principles/constitution.md && test -f docs/principles/commit-convention.md && test ! -e docs/constitution.md && test ! -e docs/commit-convention.md`

**C6**: Uma sessão nova carrega `CLAUDE.md`, `AGENTS.md`, `docs/index.md` e a constituição, e não
carrega a convenção.
Proof: o Verifier roda `claude -p` com um hook `InstructionsLoaded` que grava `file_path` (piloto
§5.7). Sem isso, a checagem fica registrada como não verificada (Unresolved 6, aceito pelo dono).

### S2: Constituição autocontida e fluxo na `main` · ~4 arquivos · ~50 KB · ~13k

**C7**: A constituição está na versão 3.0.0, tem um Sync Impact Report, e cada princípio I–XIV
tem o texto do fundamento antes da ligação ao repo.
Proof: `grep -q '\*\*Version\*\*: 3.0.0' docs/principles/constitution.md && grep -q '3.0.0' <(sed -n 1,15p docs/principles/constitution.md) && test $(grep -cE '^### (I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII|XIII|XIV)\. ' docs/principles/constitution.md) -eq 14`
Proof: o Verifier lê os 14 princípios e confirma que cada um tem um parágrafo de fundamento,
conferido contra o arquivo arquivado.

**C8**: A precedência é lei (LGPD) > constituição > `AGENTS.md`/`CLAUDE.md` > docs de app, e não
cita nenhuma camada fora do repo.
Proof: `grep -n -i 'precedên\|precedence' docs/principles/constitution.md` mostra a ordem. O
Verifier cita a linha.

**C9**: Nenhuma doc viva cita os arquivos arquivados.
Proof: `! grep -rn '~/Documents/AGENTS.md\|~/Documents/docs/constitution.md\|~/Documents/docs/commit-convention.md' AGENTS.md CLAUDE.md README.md docs apps/*/AGENTS.md apps/*/docs packages/ui/docs`

**C10**: A constituição e a convenção trazem a frase do fluxo na `main`.
Proof: `grep -q 'Commit direto na `main`, sem branch nem PR, até segunda ordem do dono (2026-12-15)' docs/principles/constitution.md && grep -q 'Commit direto na `main`, sem branch nem PR, até segunda ordem do dono (2026-12-15)' docs/principles/commit-convention.md`

**C11** (reescrito pelo dono, 2026-12-15): A convenção tem `## Protected branches`, que permite
commit direto na `main` e mantém a `master` protegida. `## Hotfix branches` não manda mais abrir
`feat/…`. A skill global `commit-organizer` não lê `docs/principles/` e continua tratando a `main`
como protegida; isso fica registrado e não é exigido, porque nada muda fora do monorepo.
Proof:

```sh
grep -q '^## Protected branches' docs/principles/commit-convention.md && sed -n '/^## Protected branches/,/^## /p' docs/principles/commit-convention.md | grep -q 'main' && sed -n '/^## Protected branches/,/^## /p' docs/principles/commit-convention.md | grep -q 'master' && ! grep -n 'Regular work uses `feat/' docs/principles/commit-convention.md
```

O Verifier cita as linhas da seção que liberam a `main` e protegem a `master`.

**C12**: Nenhuma doc viva cita `apps/web/` ou `apps/native/` como caminho, e as docs dizem
`apps/backoffice` (`web`), `apps/app` (`native`), os testes do backoffice e o mock no
`npm run dev`.
Proof: `! grep -rn 'apps/web\b\|apps/native\b' AGENTS.md CLAUDE.md README.md docs/principles docs/index.md apps/*/AGENTS.md apps/*/docs packages/ui/docs && grep -q 'apps/backoffice' AGENTS.md && grep -q 'mock' AGENTS.md`

### S3: Regras de negócio · ~10 arquivos · ~190 KB · ~48k

**C14**: `AGENTS.md` tem a seção "Regras de negócio", com o protocolo: o caminho
`docs/domain/<fluxo>.md`, o mesmo commit, o nome em inglês `snake_case`, o texto em pt-BR, o
status de volta a rascunho e o aviso ao dono.
Proof: `grep -q '^## Regras de negócio' AGENTS.md && grep -q 'docs/domain/' AGENTS.md && grep -q 'rascunho, aguardando validação do dono' AGENTS.md`

**C15**: O protocolo diz que só o dono escreve "validado em AAAA-MM-DD".
Proof: `grep -q 'validado em AAAA-MM-DD' AGENTS.md`. O Verifier cita a frase "só o dono".

**C16**: O protocolo manda apontar a divergência entre doc e código e perguntar.
Proof: o Verifier cita a linha de `AGENTS.md` que contém "diverg".

**C17**: Os três docs existem, com o cabeçalho e as seções nesta ordem.
Proof: `for f in members growth_group_reports visitors; do d=docs/domain/$f.md; grep -q '\*\*Dono:\*\* Eduardo Amorim · \*\*Status:\*\* rascunho, aguardando validação do dono' $d && test "$(grep '^## ' $d | tr '\n' '|')" = "## Contexto|## Regras|## Exceções e casos de borda|## Fora do escopo do front|## Perguntas em aberto|## Arquivos|" || { echo $d; exit 1; }; done`

**C18**: Toda linha `RN-NN` cita a fonte.
Proof: `! grep -h '^- \*\*RN-[0-9]' docs/domain/*.md | grep -v 'Fonte: \.tasks/'`

**C19**: As "Perguntas em aberto" de `visitors.md` têm as 12 linhas `open` de
`.tasks/visitors.md` (2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, sem a 7), e os outros dois docs
têm as `open` das tasks de origem.
Proof: `test $(sed -n '/^## Perguntas em aberto/,/^## Arquivos/p' docs/domain/visitors.md | grep -c '^- ') -ge 12`. O
Verifier confere cada uma contra o Unresolved da task.

**C20**: Os docs têm só dados fictícios.
Proof: `! grep -nE '[0-9]{10,11}|@(gmail|hotmail|outlook)\.' docs/domain/*.md | grep -v 'Exemplo\|example.test\|11980000\|11900000'`

### S4: Docs de cada app · ~8 arquivos · ~30 KB · ~8k

**C21**: O bloco do Next em `apps/backoffice/AGENTS.md` está intacto, e fora dele há
`@docs/index.md` e as convenções do backoffice.
Proof: `f=apps/backoffice/AGENTS.md; grep -q '<!-- BEGIN:nextjs-agent-rules -->' $f && grep -q '<!-- END:nextjs-agent-rules -->' $f && grep -qx '@docs/index.md' $f && grep -q 'mock/handlers.ts' $f && grep -q 'mock/contract.spec.ts' $f && grep -q 'toastErrors: false' $f && grep -q '502' $f`

**C22**: Rodar `next dev` não suja os arquivos de agente.
Proof: `(timeout 40 npm run dev -w web >/dev/null 2>&1; true); test -z "$(git status --porcelain apps/backoffice/AGENTS.md apps/backoffice/CLAUDE.md)"`

**C23**: `apps/backoffice/CLAUDE.md` contém `@AGENTS.md`.
Proof: `grep -qx '@AGENTS.md' apps/backoffice/CLAUDE.md`

**C24**: O mapa do backoffice lista o processo de tela.
Proof: `grep -q '`docs/screen-workflow.md`' apps/backoffice/docs/index.md && test -f apps/backoffice/docs/screen-workflow.md`

**C25**: `screen-workflow.md` tem os 7 passos na ordem da task.
Proof: `grep -n 'Figma\|docs/domain/\|tlc-plan\|docs/backend/contracts.md\|tlc-implement\|profile: ui\|main' apps/backoffice/docs/screen-workflow.md`. O
Verifier confere a ordem.

**C26**: `apps/app/docs/index.md` existe e diz que ainda não há doc própria.
Proof: `grep -qi 'ainda não' apps/app/docs/index.md`

**C27**: As docs do DS foram movidas, e as referências apontam para o caminho novo.
Proof: `test -f packages/ui/docs/color-system.md && test -f packages/ui/docs/figma-components.md && grep -q 'color-system.md' packages/ui/docs/index.md && grep -q 'figma-components.md' packages/ui/docs/index.md && test ! -e packages/docs && ! grep -rn 'packages/docs/' README.md AGENTS.md docs/principles`

### S5: Contratos do backend · ~5 arquivos · ~95 KB · ~24k

**C28**: A tabela de `contracts.md` tem as 5 colunas.
Proof: `grep -q '| Rota *| Estado *| Contrato *| Tela que consome *| No mock *|' docs/backend/contracts.md`

**C29**: Cada caminho de `MOCKED_ROUTES` aparece em `contracts.md`.
Proof: o Verifier extrai as 18 rotas de `apps/backoffice/mock/handlers.ts` e roda um
`grep -F` por caminho em `docs/backend/contracts.md`. Todas aparecem.

**C30**: Cada rota com título de seção nas duas propostas aparece como `proposto`.
Proof: `for r in $(grep -ohE '^#+ [0-9.]* *`?(GET|POST|PATCH|PUT|DELETE) /[^` ]+' docs/backend/ibfc-server-visitantes.md docs/backend/ibfc-server-painel-inicio.md | grep -oE '/[^` ]+'); do grep -F "$r" docs/backend/contracts.md | grep -q proposto || { echo $r; exit 1; }; done`

**C31**: "O que o backend precisa implementar" lista só as rotas propostas, com link ao § e a
mensagem do 409.
Proof: `grep -q '^## O que o backend precisa implementar' docs/backend/contracts.md && grep -q 'Já existe um cadastro com este telefone ou e-mail.' docs/backend/contracts.md`

### S6: Perfil, CI, hook e skill · ~6 arquivos · ~20 KB · ~5k

**C32**: Proof: `sed -n '/^## tlc-implement/,/^## /p' AGENTS.md | grep -qx 'profile: ui' && sed -n '/^## tlc-implement/,/^## /p' AGENTS.md | grep -qx 'handoff: on'`

**C33**: O workflow tem os gatilhos e os passos pedidos.
Proof: `f=.github/workflows/verify.yml; grep -q 'pull_request' $f && grep -q 'branches: \[main\]' $f && grep -q 'ubuntu-latest' $f && grep -q 'actions/checkout' $f && grep -q "node-version: 24" $f && grep -q "cache: npm" $f && grep -q 'npm ci' $f && grep -q 'npm run verify' $f`

**C34**: O workflow não lê secret.
Proof: `! grep -n 'secrets\.' .github/workflows/verify.yml`

**C35**: Depois do push, o run do workflow termina com `success`.
Proof: `gh run list --workflow verify.yml --limit 1 --json conclusion,headSha` mostra
`"conclusion":"success"` e `headSha` igual a `git rev-parse HEAD`. O orquestrador faz o push
autorizado antes do Verifier.

**C36**: Proof: `node -e "process.exit(require('./package.json').engines.node==='>=20.9.0'?0:1)"`

**C37–C44**: a skill `create-screen`.
Proof: `f=.claude/skills/create-screen/SKILL.md; test -f $f && grep -q '^name: create-screen' $f && grep -q 'criar tela' $f && grep -q 'link do Figma' $f && grep -q 'nodes selecionados' $f` (C37)
Proof: `grep -q 'node-id' $f && grep -q 'fileKey' $f && grep -q 'create_session' $f` (C38)
Proof: `grep -q 'Currently selected nodes:' $f && grep -q 'get_metadata' $f` (C39)
Proof: `grep -q 'figma-design-to-code' $f` (C40)
Proof: `grep -q 'o que já existe' $f && grep -q 'o que falta' $f` (C41)
Proof: `grep -q 'apps/backoffice/docs/screen-workflow.md' $f`; o Verifier confirma que a skill não
copia os passos (C42)
Proof: `grep -q 'temporária' $f && grep -q '.claude/skills/create-screen/' $f` (C43)
Proof: o Verifier roda `claude -p "/create-screen"` ou lista as skills numa sessão nova. Sem
isso, a checagem fica registrada como não verificada (C44).

### S7: Limpeza, versionamento e gate · ~4 arquivos · ~5 KB · ~2k

**C45**: Proof: `test ! -e docs/pending.md && ! grep -rn 'pending.md' AGENTS.md CLAUDE.md README.md docs apps/*/docs packages/ui/docs`

**C46**: Proof: `git ls-files --error-unmatch apps/backoffice/AGENTS.md apps/backoffice/CLAUDE.md`

**C47**: Proof: `npx turbo run typecheck lint test --force` sai com 0.

**C48**: O hook `pre-push` roda o verify e o `prepare` liga o hook.
Proof: `test -x .githooks/pre-push && grep -q 'npm run verify' .githooks/pre-push && node -e "process.exit(require('./package.json').scripts.prepare==='git config core.hooksPath .githooks'?0:1)" && npm run prepare >/dev/null && test "$(git config core.hooksPath)" = .githooks`

## Swept

- validation: C39 (sem seleção, a skill pergunta).
- failure modes: C35 e C48 (verify vermelho bloqueia o push ou fica visível no GitHub).
- idempotency and retry: C22.
- authorization: C34, C48 e C15.
- concurrency and ordering: n/a, porque os commits são sequenciais.
- data lifecycle: C43 e C45.
- external-dependency failure: C35. Figma sem leitura: a skill para (Unresolved 5 da task, texto
  na skill).
- state transitions: C14 e C15.
- observability: C6 e C35.

## Handoff

- **Corte:** dois lotes, em sequência.
  - **Lote A:** S1 + S2 + S4 + S6 + S7 (estrutura, princípios, docs de app, CI, hook e skill).
    São ~43k de leitura mínima, quase toda nas docs de princípios e no arquivo arquivado.
  - **Lote B:** S3 + S5 (rascunhos de domínio e índice de contratos). São ~72k, quase toda nas
    tasks de origem e nas docs de contrato.

  A soma (~115k) caberia em um lote. Dividi onde a superfície muda: o B lê `.tasks/` e
  `docs/backend/`, que o A não toca. O B só começa com o A verde, porque edita o `AGENTS.md` e o
  `docs/index.md` que o A cria.

- **Decidido pelo dono antes do build:**
  - nada é alterado fora do monorepo;
  - a skill fica no repo;
  - o push no fim está autorizado;
  - o dono das regras de negócio é Eduardo Amorim;
  - os commits vão na `main`.

- **Fronteira (lote A):** fechados C1–C5, C7–C12, C21–C27, C32–C34, C36–C43 e C45–C48, com
  as provas rodadas na raiz. C6 e C44 ficam com o Verifier; C35 depende do push. Último commit
  do lote antes deste handoff: `5ea43b7`.
  - C2: a prova impressa aqui perdeu os espaços em volta do "e" (artefato do markdown). O
    `AGENTS.md` segue o texto do critério 2, com espaços; a prova com espaços passa e a literal
    falha. O planner precisa corrigir a prova.
  - C47: `npx turbo run typecheck lint test --force` falhou duas vezes nesta máquina com 5–9
    testes por `Exceeded timeout`, sempre em specs pesadas de tela (Select, Table, DateField,
    PeoplePage, MemberFormDialog, Visitors\*), um conjunto diferente a cada rodada, com load
    average ~75 em 20 núcleos: as suítes de `@church/ui` e `web` rodam juntas. Com
    `--concurrency=1` passa tudo (4228 + 630 testes). O lote não muda código exercitado por
    essas specs. O hook `pre-push` roda o mesmo `npm run verify` em paralelo, então o push
    pode ser barrado localmente pelo mesmo motivo. Decisão do dono: limitar a concorrência ou
    os workers do jest. Não foi tomada aqui.
  - `packages/ui/src/figma-links.spec.ts` lia as docs do DS em `packages/docs/`; o caminho foi
    corrigido em `20882a0`. Entre `825cb96` e `ced2e6d` essa spec fica vermelha.
- **Decidido durante o lote A:**
  - `docs/index.md` tem as seções "Princípios", "Domínio", "Backend", "Figma" e "Apps e
    pacotes". O lote B troca a linha "Ainda não há doc de domínio." por uma tabela
    `| Fluxo | Doc |`, uma linha por arquivo de `docs/domain/`. Também acrescenta
    `docs/backend/contracts.md` à tabela "Backend": o C4 exige cada `docs/backend/*.md`.
  - Em `docs/index.md`:
    - não escrever nenhuma palavra com arroba além do import da constituição: o C3 pega até
      `@church/ui` em code span;
    - não escrever caminho com placeholder terminado em `.md` em code span: o C4 roda `test -f`
      em cada um. Use `docs/domain/`, não um nome de fluxo genérico.
  - `AGENTS.md`: a seção `## Regras de negócio` entra logo depois de `## Docs protocol` e
    antes de `## tlc-implement`. O passo 3 de `apps/backoffice/docs/screen-workflow.md` cita
    essa seção por esse nome. O corpo do `AGENTS.md`, da constituição e da convenção continua
    em inglês, e as frases exigidas em pt-BR entram literais. Os mapas novos, o
    `screen-workflow.md` e a skill estão em pt-BR.
  - Nos docs de domínio, "Arquivos" usa caminhos relativos à raiz
    (`apps/backoffice/app/(panel)/...`). O mapa do backoffice já aponta para `docs/domain/` e
    `docs/backend/` da raiz.
  - A constituição IX já cita `docs/domain/` e `docs/backend/`; o lote B não precisa mudá-la.
  - `docs/backend/ibfc-server.md` teve só 3 caminhos corrigidos (`apps/app`,
    `apps/backoffice`, `docs/principles/constitution.md`).
- **Abandonado:** nada. Ficou fora, por estar fora do monorepo ou do escopo:
  - a `commit-organizer` lê `docs/patterns/commit-convention.md` ou
    `docs/commit-convention.md`, não `docs/principles/`, e a lista padrão dela sempre inclui a
    `main`. Sem mudar a skill (C13 removido), ela continua tratando a `main` como protegida;
  - o comentário em `packages/ui/jest.config.mjs` ainda cita `apps/native`. É código, não doc
    viva, e ficou como está.
- **Orquestrador, entre os lotes A e B:**
  - O gate falhava por timeout de specs jsdom quando turbo rodava as duas suítes juntas. Os
    dois `jest.config.mjs` ganharam `maxWorkers: '50%'` (commits `2961963` e `f136b6e`), e o
    gate passou duas vezes seguidas com `--force`. A alternativa rejeitada foi aumentar o
    `testTimeout`, que esconderia a sobrecarga em vez de tirá-la.
  - A prova de C2 perdeu os espaços na formatação e foi corrigida (`2f80566`).
- **Fronteira (lote B):** fechados C14–C20 e C28–C31, com as provas rodadas na raiz; C15 e C16
  ficam com o Verifier citar "Só o dono" e "divergence" na seção `## Regras de negócio` do
  `AGENTS.md`, e C19 com a conferência linha a linha. As provas do lote A (C1–C5, C7–C12,
  C21–C27, C32–C34, C36–C43, C45, C46, C48) continuam verdes, C3 e C4 inclusive, e
  `npx turbo run typecheck lint test --force` passou (4228 + 630 testes). Commits `ba596ee`
  (`contracts.md`) e `975b130` (protocolo e os três rascunhos).
  - C19: o critério e a prova dizem "11 linhas", mas a lista tem 12 (da 2 à 14, sem a 7).
    `visitors.md` traz as 12, e a prova (`-ge 11`) passa. O planner precisa trocar o "11" por
    "12" na task e no checklist.
- **Decidido durante o lote B:**
  - `contracts.md`: uma rota que existe e que uma proposta muda (`GET /perfil`,
    `GET /admin/cobrancas/template`, `POST /admin/cobrancas`, `POST /admin/cobrancas/em-massa` e
    `GET /admin/visitantes`) tem duas linhas, a de hoje e a mudança. Assim a coluna "Estado" fica
    só com os dois valores do critério 28. O índice lista só as rotas do escopo (mock e
    propostas); as rotas do app do líder ficam em `ibfc-server.md` §5.
  - Os links do `contracts.md` apontam para a seção numerada do contrato (`#4-cobranças`), não
    para o título de cada rota, que é longo e frágil.
  - Cada `RN-NN` fica numa linha só, porque a prova do C18 lê linha a linha. "Perguntas em
    aberto" traz também as linhas "bloqueia" e "bloqueia go-live", marcadas, e as linhas de
    interface das tasks de origem, porque o critério 19 pede todas as abertas.
  - `members.md` usa só as duas tasks de Pessoas do checklist; as abertas de
    `navigation-popup-english-naming.md` são de nomes e URLs, não de regra.
  - Os nomes de pessoas reais das tasks (designer, backend e o exemplo do banner) viraram papéis
    ("produto com o backend").
  - Divergências entre doc e código, apontadas nos rascunhos para o dono decidir:
    - o cadastro e a edição de membro passam por `/core/pessoas`, que não confere papel; o
      RN-01 de `members.md` cobre só listar, exportar e inativar;
    - o formulário de visitante aceita telefone com 10 ou 11 dígitos, e a task só diz "DDD e
      número";
    - o BFF do Início lê a semana atual além das K fechadas; o critério 18 de `home.md` fala só
      das K fechadas, e pela regra do backend a contagem não muda;
    - a mensagem do 409 de visitantes está só no mock; o §5 do contrato não fixa o texto.
- **Abandonado:** nada.
