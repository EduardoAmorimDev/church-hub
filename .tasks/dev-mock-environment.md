# Ambiente de desenvolvimento com json-server no lugar do ibfc-server

> Build this with **tlc-implement**.
> Every criterion below becomes a check with a proof, referenced by its number. Nothing under
> `Unresolved` gets settled while building.
>
> Tudo é feito e commitado na `main`, sem branch nem PR: o projeto ainda não está no ar.

## Intent

O backoffice só funciona com o `ibfc-server` de pé e saudável. Hoje o backend está com problemas
(dono, 2026-12-14: "por conta de problemas no backend"), e sem ele nada passa do login: o BFF
(`apps/backoffice/lib/server/backend.ts`) chama `API_URL` em toda rota, e cada falha vira 502
"Algo deu errado. Tente novamente em instantes." Quem constrói telas fica parado esperando o
backend, sem dados para ver login, Início ou Pessoas funcionando.

Com esta task pronta, `npm run dev` sobe junto um json-server que responde, com dados
sintéticos, os 12 endpoints do `ibfc-server` que o backoffice já consome, no mesmo contrato
(`docs/backend/ibfc-server.md`). O BFF descobre sozinho o ambiente: em desenvolvimento chama o
mock, em produção chama o backend real. Nenhum service, rota ou action muda por causa disso.

24 criteria in 4 slices · 6 one-way doors · 3 open, of which 0 block

## Criteria

### O ambiente se resolve sozinho

1. Quando o backoffice roda com `NODE_ENV=development` (`next dev`), toda chamada de
   `backendFetch` e `sessionFetch` vai para `http://localhost:3333<path>`, mesmo com `API_URL`
   definido.
2. Quando `NODE_ENV` não é `development` (`next start`, build, jest), a chamada vai para
   `API_URL`, ou `http://localhost:3000` quando ela não existe (comportamento atual mantido).
3. Sempre, a escolha do ambiente e da URL base acontece num único módulo em `lib/server/`;
   nenhum arquivo em `services/`, `app/api/`, `app/actions/` ou `lib/http.ts` lê `NODE_ENV` ou
   uma URL de backend.
4. Quando se roda `npm run dev` na raiz, o mock sobe na porta 3333 junto com o Next e o
   Storybook; `npm run mock -w web` sobe só o mock.

### Login e sessão no mock

5. Quando `POST /auth/login` recebe `email` e `senha` não vazios, responde 200
   `{ data: { accessToken, accessTokenExpiraEm, refreshToken } }`; `accessTokenExpiraEm` é ISO,
   15 minutos à frente; `accessToken` é um JWT de 3 segmentos cujo payload traz
   `roles: ['admin']`. No backoffice em dev, entrar com qualquer e-mail e senha leva a `/home`.
6. Se `email` ou `senha` falta ou é vazio, `POST /auth/login` responde 401
   `{ error: 'CredencialInvalidaException', message: 'E-mail ou senha inválidos.' }`, e a tela de
   login mostra essa mensagem.
7. Quando `POST /auth/refresh` recebe `refreshToken` não vazio, responde 200 com uma sessão no
   formato do login e tokens diferentes dos anteriores; sem `refreshToken`, responde 401
   `{ error: 'SessaoInvalidaException', message: 'Refresh token não informado' }`.
8. `POST /auth/logout` responde 200 `{}`.
9. Se uma rota de `/perfil` ou `/admin/*` chega sem `Authorization: Bearer <token>`, o mock
   responde 401 `{ message: 'Unauthorized', statusCode: 401 }`.
10. `GET /perfil` responde 200 `{ data: { id, nome: 'Admin Exemplo', email, telefone, gc: null } }`;
    no backoffice em dev, o shell mostra "Admin Exemplo" com o papel admin.

### Pessoas no mock

11. `GET /admin/membros` responde 200 `{ data: MemberItem[] }` ordenado por `nome`, com os
    cabeçalhos `pagination-total` (total filtrado) e `pagination-page` (página pedida); o padrão
    é `page=1`, `limit=20`, e `status=ativo|inativo` filtra.
12. Com o seed intacto, `/people` em dev mostra 30 membros: 24 ativos e 6 inativos.
13. `GET /admin/membros/exportar` responde `text/csv` sem envelope: a linha
    `nome,email,telefone,bairro,status,origem` e uma linha por membro que passa nos mesmos
    filtros da listagem.
14. Quando `POST /admin/membros/:id/inativar` recebe um id existente, responde 200
    `{ data: { idPessoa } }` e esse membro passa a vir com `status: 'inativo'` na listagem; id
    inexistente → 204 sem corpo.
15. `GET /core/pessoas/:id` responde 200 `{ data: <entidade> }` com todos os campos prefixados
    por `_` e `_dataNascimento: { _valor }` (contrato §8), que o BFF mapeia sem cair no 502;
    id inexistente → 204.
16. Quando `POST /core/pessoas` recebe uma pessoa válida, responde 201 com a entidade criada
    (`_status: 'ativo'`, `_origemCadastro: 'web'`), e ela aparece em `GET /admin/membros`; uma
    `dataNascimento` `yyyy/MM/dd` volta ao front como `yyyy-MM-dd`.
17. `PATCH /core/pessoas/:id` responde 200 com a entidade atualizada; id inexistente → 204.

### Início no mock

18. `GET /admin/conformidade?semana=YYYY-MM-DD` responde 200
    `{ data: { semanaInicio, semanaFim, rotuloSemana, kpis, pendentes } }` (contrato §7), com
    `semana` normalizada para o domingo e `pendentes` ordenado por `diasAtraso` desc; sem
    `semana`, vale a semana atual.
19. Com o seed intacto, o card "GCs com relatório atrasado" em `/home` (dev) mostra 5 de 8 GCs
    entregues e 4 GCs atrasados, nesta ordem: o de 24 dias (sem relatório gerado), o de 17 dias
    (3 relatórios), o de 9 dias e o de 1 dia.
20. Quando `POST /admin/cobrancas` recebe o `idRelatorio` de um relatório pendente ou atrasado,
    responde 201 `{ data: { idCobranca, deepLink: 'ibfcapp://relatorios/<idRelatorio>/chamada',
notificacao: { destinatarios: 1, entregues: 1, falhas: 0, mentorSemDispositivo: false } } }`.
21. Se o `idRelatorio` não existe, `POST /admin/cobrancas` responde 204; se o relatório já foi
    entregue, responde 400
    `{ error: 'BusinessException', message: 'Relatório já entregue não pode ser cobrado' }`.

### Invariantes do mock

22. Sempre, os dados do seed são obviamente falsos: nomes `Pessoa Exemplo NN`, `GC Exemplo N`,
    `Líder Exemplo N`, e-mails `@example.test`, telefones `119000000NN`, CPF `000000000NN`.
23. Sempre, o estado do mock vive em memória: reiniciar o mock devolve exatamente o seed
    (pessoas criadas e inativações somem).
24. Sempre, cada resposta do mock passa nos leitores que o BFF já tem
    (`readBackendSession`, `fromBackendPerson`, a leitura de semana da rota late-groups): um
    mock fora do contrato quebra um spec, não a tela.

## Out of scope

- Os outros 30 endpoints do `ibfc-server` (app do líder, convites, visitantes, papéis) - o
  backoffice não os consome; entram quando uma tela os usar.
- O app nativo (`apps/native`) - não chama backend hoje.
- Reproduzir bloqueio de login (423), revogação por reuso de refresh e os 500 de validação do
  backend - são comportamento do backend real; o BFF já os trata e tem specs para isso.
- Filtros `bairro` e `idGc` de `/admin/membros` - o front não os envia.
- axios - o navegador nunca fala com o backend (só com `/api/*`), e o BFF usa `fetch` com specs
  que o mockam; trocar reescreveria todos esses specs sem mudar comportamento.

## Observable

| Surface                                       | Decision                   | Landing                                                                        |
| --------------------------------------------- | -------------------------- | ------------------------------------------------------------------------------ |
| API mock `POST /auth/login`                   | response shape             | 5                                                                              |
| API mock `POST /auth/login`                   | error shape and codes      | 6                                                                              |
| API mock `POST /auth/refresh`                 | response and error shape   | 7                                                                              |
| API mock `POST /auth/logout`                  | response shape             | 8                                                                              |
| API mock (rotas autenticadas)                 | who may call it            | 9                                                                              |
| API mock `GET /perfil`                        | response shape             | 10                                                                             |
| API mock `GET /admin/membros`                 | response shape, pagination | 11                                                                             |
| API mock `GET /admin/membros/exportar`        | response shape             | 13                                                                             |
| API mock `POST /admin/membros/:id/inativar`   | response shape, not found  | 14                                                                             |
| API mock `/core/pessoas`                      | response shape, not found  | 15, 16, 17                                                                     |
| API mock `GET /admin/conformidade`            | response shape             | 18                                                                             |
| API mock `POST /admin/cobrancas`              | response and error shape   | 20, 21                                                                         |
| API mock                                      | rota inexistente           | existing - 404 do json-server, como o 404 do roteador do backend (contrato §3) |
| API mock                                      | versioning, rate limit     | n/a - ferramenta local de dev, sem consumidor externo                          |
| command `npm run dev` / `npm run mock -w web` | output                     | existing - logger de requisições do json-server (`defaults()`)                 |
| command `npm run mock -w web`                 | flags                      | n/a - sem flags; porta fixa (Decided)                                          |
| command `npm run mock -w web`                 | falha no meio              | existing - processo sai com o erro do Node (ex.: porta 3333 em uso)            |
| screens do backoffice                         | empty, loading, error      | existing - nenhuma tela muda; 12 e 19 observam as telas com o seed             |

## Swept

- validation: 6, 7, 9
- failure modes: 14, 15, 17, 21
- idempotency and retry: n/a - `inativar` repetido devolve 200 de novo, como o backend; nenhum endpoint do mock cria efeito externo
- authorization: 9
- concurrency and ordering: n/a - um processo local de um desenvolvedor; a serialização do refresh continua no BFF (`refreshOnce`), sem mudança
- data lifecycle: 23
- external-dependency failure: existing - mock desligado em dev cai no mesmo caminho do backend fora do ar: 502 em `sendWithToken` e `GENERIC_ERROR_MESSAGE` no login
- state transitions: 14
- observability: existing - logger do json-server no terminal do mock

## Impact

| Front       | What changes                                                                                                                                                |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| domain      | new term: ambiente (`development` → mock, `production` → backend real), resolvido de `NODE_ENV` em `lib/server/`                                            |
| domain      | existing term: `BACKEND_URL` era uma constante exportada de `lib/server/backend.ts`; vira valor resolvido por chamada - só `backend.ts` a usa hoje          |
| tooling     | `apps/backoffice/package.json` ganha o script `mock`; `turbo.json` ganha a task `mock`; o `dev` da raiz passa a rodar `dev storybook mock`                  |
| tests       | o projeto `server` do jest passa a incluir `mock/**/*.spec.ts`                                                                                              |
| docs        | `apps/backoffice/README.md` (como rodar) e `docs/backend/ibfc-server.md` §11 (a URL do mock em dev é a exceção à regra "URL base por variável de ambiente") |
| stored data | nothing to migrate - o mock é em memória                                                                                                                    |

## Decided

| Decision                                                                                  | Shape                                                                                | Alternative rejected                                                                                                                                                                                                                                         |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| O mock substitui o `ibfc-server` atrás do BFF, com os mesmos caminhos e o mesmo contrato  | `http://localhost:3333` + `/auth/login`, `/admin/membros`, ... (contrato §5)         | Mockar o `/api/*` do BFF direto no navegador: o login é server action e a sessão é um cookie httpOnly selado pelo BFF; em dev, sessão, mapeamento de envelope e a agregação de late-groups não rodariam, e dev divergiria de prod justo no código que existe |
| Ambiente detectado por `NODE_ENV`                                                         | `NODE_ENV === 'development'` → mock; qualquer outro → `API_URL`                      | Variável nova (`APP_ENV`): teria de ser definida em cada máquina e na Vercel; `next dev`/`next start` já definem `NODE_ENV`                                                                                                                                  |
| Dependência `json-server@0.17.4` (devDependency do `web`)                                 | API programática `create()` / `router()` / `defaults()` / `bodyParser` sobre Express | `1.0.0-beta.15` (tag `latest`): beta e sem middleware nem rotas customizadas, não expressa envelope, cabeçalhos de paginação, CSV nem a entidade `_`                                                                                                         |
| Dependência `tsx@4.23.15` (devDependency do `web`, a versão que `packages/tokens` já usa) | `tsx mock/server.ts`                                                                 | JS puro: os handlers não compartilhariam `~/types` nem passariam pelo `typecheck`                                                                                                                                                                            |
| Porta fixa do mock                                                                        | `3333`                                                                               | Variável de ambiente: mais uma variável para configurar, sem caso de uso hoje                                                                                                                                                                                |
| Pasta `mock/` na raiz do app, com handlers puros separados do servidor                    | `apps/backoffice/mock/` (seed, handlers, server)                                     | Dentro de `lib/`: `lib/` é código que vai para o bundle do Next; o mock nunca vai                                                                                                                                                                            |

## Sources

- Pedido do dono nesta conversa (2026-12-14), sem endereço; linhas que decidem: "precisamos
  implementar um ambiente de desenvolvimento, este, contará com o json server (lib para mockar
  chamadas de api) e prod, que dai sim, vamos chamar o backend, o sistema deve identificar qual
  ambiente está rodando e definir." · "quero que você já implemente os endpoints mockados para
  o que já existe." · "um consumo de um método service não deve se preocupar com o ambiente,
  podemos criar um 'montador' da api, se precisar usar axios pode instalar".
- `docs/backend/ibfc-server.md` - **binding for the mock contract**: §3 (envelope, 204, paginação),
  §4 (JWT com `roles`), §7 (`/admin/conformidade`, `/admin/cobrancas`, `/admin/membros*`), §8
  (`/auth/*`, `/perfil`, `/core/pessoas`).
- Consumidores atuais (o que "já existe"): `app/actions/auth.ts`, `app/api/profile`,
  `app/api/members/**`, `app/api/home/late-groups`, `app/api/nudges`.

This task is the record of decision. If a linked document diverges, ask before building.

## Unresolved

| #   | Kind | Question                                                                                                    | Until answered                                                                             |
| --- | ---- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 1   | open | Quando o backend voltar, `next dev` deve poder apontar para ele (ex.: uma variável que força `production`)? | Sem override: em dev é sempre o mock; contra o backend real, `next build && next start`    |
| 2   | open | O login do mock aceita qualquer e-mail e senha não vazios. Basta, ou quer uma conta fixa?                   | Qualquer e-mail/senha não vazios entram como admin; nenhuma credencial fica no repositório |
| 3   | open | O seed (30 pessoas, 8 GCs, 5 semanas) cobre o que você quer ver nas telas?                                  | Seed dos critérios 12 e 19                                                                 |
