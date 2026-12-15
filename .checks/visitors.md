# Visitantes no Painel: lista, detalhe, cadastro, edição e aviso de duplicata

Profile: `light` (nenhum `## tlc-implement` declarado em `AGENTS.md`) · handoff: on, dois lotes.

Sources:

- `.tasks/visitors.md`: critérios 1–59, Out of scope, Decided e Unresolved. Os defaults de
  "Until answered" dos Unresolved 2–14 valem como estão escritos; os que pedem comportamento
  viraram as checagens C60–C66.
- Dono, 2026-12-15 (conversa): responde o Unresolved 1. "Não há produção, só ambiente de dev":
  em dev a tela roda sobre o json-server; em prod o BFF aponta para o backend real. É o que
  `lib/server/environment.ts` já faz, então nada muda no código por isso, e o Unresolved 1 deixa
  de bloquear o go-live. Depois do build, o dono vai pedir a lista de contratos que o backend
  tem de implementar.
- `docs/backend/ibfc-server-visitantes.md` §2–§6: o contrato que o mock responde e o BFF lê.
  **Binding para a API.**
- Figma IBFC · Backoffice (`HQ5Vfbwug9vzIskrlSIXJW`), página **🟡 [PESSOAS] Visitantes**
  (736:20). **Binding para a interface**:
  - Lista 786:33132;
  - Detalhe 789:37519 e 789:40640;
  - Adicionar 791:5319, 791:6468 e 791:7341;
  - Editar 791:15030 e 791:16275;
  - Duplicata 791:17952 e 791:19001;
  - Busca sem resultado 791:22853;
  - Carregando e erro 791:24509 e 791:25248.

  A copy literal está nos critérios da task, transcrita em 2026-12-15. O builder não relê o
  Figma; com `light`, o passo 1 do Verifier não roda.

- `.tasks/dev-mock-environment.md`: toda rota nova ganha um handler no mock.

## Out of scope

O mesmo Out of scope da task:

- a visão do Mentor;
- mesclar duplicata, tornar membro e inativar visitante;
- o conteúdo de Observações e Arquivos;
- o menu "Mais" do drawer;
- o menu lateral e o título da página;
- mudanças no formulário de Membros (só o asterisco some, pela linha 1 de Landing).

Também fica fora o passo 1 do Verifier, que só roda com o profile `ui`. Espaçamento, cor e peso
de fonte também não são provados. Os breakpoints (C52, C53) são provados pelas classes
`mobile-only:` e `tablet-up:` do DS, porque o jsdom não aplica media query.

## Landing

Toca `apps/backoffice` e dois componentes de `packages/ui`.

- **Mock:** `mock/db.ts` ganha visitantes, histórico e a rede dos GCs. `mock/handlers.ts` ganha as
  6 rotas do contrato.
- **BFF:** `app/api/visitors/route.ts` (GET, POST), `app/api/visitors/[id]/route.ts` (GET, PATCH),
  `app/api/visitors/duplicates/route.ts` (GET) e `app/api/groups/route.ts` (GET). Todos usam
  `sessionFetch` e `relayError`.
- **Cliente:** `services/visitors.ts`, `services/groups.ts`, `types/visitors.ts`,
  `lib/visitorSchema.ts`, `lib/visitorsUrl.ts` e a pasta `app/(panel)/people/visitors/`.
- **DS:** `Label` (sem asterisco) e `Table` (linha clicável).

Reusa:

- `apiFetch` (com `toastErrors: false` onde a falha aparece inline);
- `Section` (estados), `Table`, `Paginator`, `SearchField`, `Filter`, `MenuDropdown`, `Drawer`
  (`navigation`), `Modal` `medium` (560), `Alert`, `Dialog`, `TextField`, `DateField`, `Select`,
  `EmptyState`, `Badge`/`Tag`, `TableCardList`, `FloatingButton` e `toast`.

| One-way door                                        | Literal shape                                                                                                                                                                                                                  | Alternative rejected                                                                                                                                  |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rótulo obrigatório sem asterisco no DS inteiro      | `Label` e a `legend` do `RadioGroup` (dono, 2026-12-15) com `optional={false}` renderizam só o texto, sem o `<span>*</span>`; o `aria-required` do input continua; `optional` continua mostrando "Opcional"                    | prop nova só para Visitantes: duas convenções de obrigatório no mesmo DS (task, Decided)                                                              |
| `Table` ganha a linha clicável                      | prop `onRowClick?: (id: string) => void`; com ela, cada `<tr>` de dados tem `tabIndex={0}`, abre no clique e no Enter, e um clique que nasce num controle da célula (botão, menu) não dispara                                  | um botão "Ver" na célula avatar: só parte da linha seria clicável, e o critério 13 pede "qualquer ponto da linha"                                     |
| Estado de tela na URL (primeira tela do backoffice) | `lib/visitorsUrl.ts` lê e escreve `search`, `group`, `first-visit` (`7d`, `30d` ou `90d`), `page`, `detail` e `modal=add-visitor` com `useSearchParams` e `router.replace(…, { scroll: false })`; um valor inválido é ignorado | o estado React de Membros: não abre por link, e o "Comece por aqui" pede a URL                                                                        |
| Rotas BFF de visitantes                             | `/api/visitors?search&group&firstVisitFrom&page&limit` → `{ data, total, page }`, `/api/visitors/:id`, `/api/visitors/duplicates?phone                                                                                         | email&ignoreId`, `/api/groups`; o BFF traduz para os nomes do contrato (`busca`, `idGc`, `primeiraVisitaDe`, `telefone`, `ignorarIdPessoa`)           | repassar a query do browser crua (como `/api/members`): os nomes em português do backend vazariam para o cliente, contra a regra de nomes em inglês |
| `Section` nomeia o carregando (lote 1, C15)         | prop `loadingLabel?: string` (padrão `'Carregando'`), repassada ao `label` do `Spinner` do estado `loading`; o `aria-busy="true"` continua                                                                                     | um `<span role="status">` à parte, fora da `Section`: dois status para a mesma espera, e o `Spinner` da `Section` continuaria dizendo só "Carregando" |
| `toast` do DS aceita a duração (lote 2, C37)        | `toast.success/info/warning/error({ …, autoClose?: number })`: o número, quando vem, substitui o `TOAST_AUTO_CLOSE` (5 s, ou 8 s com ação); sem ele nada muda                                                                  | baixar `TOAST_AUTO_CLOSE.plain` para 4000: mudaria todo toast do produto, contra a nota do Figma "Some em 5 s"                                        |

- Nada mais é difícil de reverter. O mock é em memória, e os componentes da tela ficam locais
  ao app.

## Checks

Todas as provas do backoffice rodam com `npm test -w web -- <caminho> -t "C<n> "`; o nome de cada
teste começa com `C<n> `. Os caminhos omitem `(panel)`, porque o padrão do jest é regex. As provas
do DS rodam com `npm test -w @church/ui -- <caminho> -t "C<n> "`.

### S8: Mock e BFF · ~14 arquivos · ~60 KB · ~15k

Este slice vem primeiro, porque a tela consome o contrato.

**C54**: O mock responde as 6 rotas com os formatos, códigos e mensagens do contrato:

- `GET /admin/visitantes` dá 200 com os cabeçalhos `pagination-*`;
- o detalhe dá 200, ou 204 quando o visitante não existe;
- duplicatas dá 200, 204 sem correspondência, e 400 "Informe telefone ou e-mail" sem
  parâmetro;
- o `POST` dá 201 e o `PATCH` dá 200;
- ambos dão 400 com cada uma das 5 mensagens, e 409 `PossivelDuplicataException` com
  `duplicata`;
- o `PATCH` de um id inexistente dá 204;
- grupos dá 200, ordenado por nome;
- sem bearer, cada rota dá 401.

Proof: `npm test -w web -- mock/handlers.spec.ts -t "C54 "`

**C55** (emendado pelo dono, 2026-12-15): O seed tem 60 visitantes `Visitante Exemplo NN`, com
e-mail `@example.test` quando há e-mail. 59 têm telefone `119800000NN`, e o `vis-12` tem o
telefone do membro `pessoa-12`. Pelo menos um não tem GC e um tem `possivelDuplicataDe`.
Proof: `npm test -w web -- mock/handlers.spec.ts -t "C55 "`

**C56**: Com o seed intacto, `GET /api/visitors` contra o mock dá `total: 60` e 10 itens. A aba
renderiza "1–10 de 60 itens" (prova da tela em C6).
Proof: `npm test -w web -- mock/contract.spec.ts -t "C56 "`

**C57**: As rotas BFF repassam a sessão via `sessionFetch`:

- `/api/visitors` traduz `search`, `group` e `firstVisitFrom` para `busca`, `idGc` e
  `primeiraVisitaDe`;
- um 403 do backend chega ao browser como 403;
- a tela mostra o toast "Sem permissão para realizar esta ação.".

Proof: `npm test -w web -- app/api/visitors/route.spec.ts -t "C57 "`
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C57 "`

**C58**: Nenhuma rota BFF de visitantes chama `console.*`. Depois de buscar, filtrar, abrir e
cadastrar, a URL só tem as chaves `tab`, `search`, `group`, `first-visit`, `page`, `detail` e
`modal`, e nenhum nome, telefone ou e-mail aparece em outro valor que não `search`.
Proof: `npm test -w web -- app/api/visitors/route.spec.ts -t "C58 "`
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C58 "`

**C59**: Cada rota do mock de visitantes e grupos, chamada pelo BFF real com o fetch roteado
para o mock, dá o formato que o cliente lê: lista, detalhe, duplicata 200 e 204, `POST` 201,
`POST` 409 com `duplicata`, `PATCH` 200 e grupos.
Proof: `npm test -w web -- mock/contract.spec.ts -t "C59 "`

**C66** (Unresolved 4): No seed, `novo` é `true` exatamente nos visitantes com `origem: 'app'` e
primeira visita nos últimos 14 dias da data de referência do mock. O 14 aparece literal na
asserção.
Proof: `npm test -w web -- mock/handlers.spec.ts -t "C66 "`

### S1: Lista desktop · ~12 arquivos · ~60 KB · ~15k

**C1**: Em `/people?tab=visitors`, a aba renderiza a `Section` "Lista de visitantes" com as
colunas, nesta ordem, "Visitante", "Telefone", "Primeira visita", "GC" e "Ações", e pede
`limit=10`. A página não renderiza mais o `UnderConstruction`.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C1 "`
Proof: `npm test -w web -- people/page.spec.tsx -t "C1 "`

**C2**: Uma linha mostra:

- o avatar com o nome;
- o telefone `51989309158` como `(51) 98930-9158`;
- `2026-12-13` como `13/12/2026`;
- o nome do GC com a rede como segunda linha.

Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C2 "`

**C3**: Um visitante com `grupoCrescimento: null` mostra a tag neutra "Sem GC" na coluna GC.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C3 "`

**C4**: Com `possivelDuplicata: true`, a célula Visitante tem a segunda linha "Possível
duplicata". Com `false`, não tem.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C4 "`

**C5**: O mock ordena por `primeiraVisita` desc e depois por `nome` asc, e a tela mantém a ordem
que recebe.
Proof: `npm test -w web -- mock/handlers.spec.ts -t "C5 "`
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C5 "`

**C6**: Com `total: 60`, o rodapé mostra "Linhas:", "1–10 de 60 itens" e "Ir para página:".
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C6 "`

**C7**: A barra mostra, nesta ordem no DOM:

1. a busca com o placeholder "Nome ou telefone";
2. o filtro "GC: Todos";
3. o filtro "Data: Qualquer data";
4. o botão "Adicionar visitante", com o ícone `person_add`.

Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C7 "`

**C8**: Digitar "Exemplo 07" na busca refaz a lista com `search=Exemplo 07` e põe
`?search=Exemplo+07` na URL. O mock encontra um visitante pelo nome sem acento e sem diferenciar
maiúsculas, e também por parte dos dígitos do telefone.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C8 "`
Proof: `npm test -w web -- mock/handlers.spec.ts -t "C8 "`

**C9**: Escolher um GC no filtro refaz a lista com `group=<id>` e põe `?group=<id>` na URL.
"Todos" tira o parâmetro.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C9 "`

**C10**: Escolher "Últimos 30 dias" refaz a lista com `firstVisitFrom` igual a hoje − 30 dias
(`YYYY-MM-DD`, no fuso `America/Sao_Paulo`) e põe `?first-visit=30d` na URL. "Qualquer data"
tira o parâmetro.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C10 "`

**C11**: Ir para a página 3 põe `?page=3`. Montar a tela com
`?search=x&group=gc-1&first-visit=7d&page=2` pede a lista já com os quatro valores, e os
controles mostram esses valores.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C11 "`
Proof: `npm test -w web -- lib/visitorsUrl.spec.ts -t "C11 "`

**C12**: Na página 3, mudar a busca ou um filtro pede `page=1` e tira `page` da URL.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C12 "`

**C13**: Clicar numa célula da linha ou apertar Enter com a linha em foco abre o drawer daquele
visitante. No DS, um clique no botão de ação da célula não dispara `onRowClick`.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C13 "`
Proof: `npm test -w @church/ui -- src/components/organisms/Table/Table.spec.tsx -t "C13 "`

**C14**: O ⋮ da linha abre um menu com "Ver detalhes" e "Editar". "Ver detalhes" abre o drawer em
leitura, com o título "Detalhes do visitante". "Editar" abre o drawer em edição, com o título
"Editar visitante".
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C14 "`

**C64** (Unresolved 6 e 12): O filtro Data oferece exatamente "Qualquer data", "Últimos 7 dias",
"Últimos 30 dias" e "Últimos 90 dias". O filtro GC oferece "Todos" e os GCs de `/api/groups`,
sem a opção "Sem GC".
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C64 "`

**C62** (Unresolved 11): Digitar "a", "ab" e "abc" em menos de 300 ms dispara uma só requisição,
com `search=abc`. Se a resposta de uma busca anterior chega depois da mais recente, a tabela
mostra a mais recente.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C62 "`

### S2: Estados da lista · ~2 arquivos · ~10 KB · ~3k

**C15**: Enquanto a lista não responde, a section tem `aria-busy="true"` e um status
"Carregando visitantes…". A busca, os dois filtros e "Adicionar visitante" continuam
renderizados.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C15 "`

**C16**: Uma lista que responde 500 mostra:

- o título "Não foi possível carregar os visitantes.";
- a descrição "Não foi possível conectar. Verifique sua internet.";
- o botão "Tentar de novo", que refaz só `GET /api/visitors` e não chama `/api/groups`.

Nenhum toast é chamado.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C16 "`
Proof: `npm test -w web -- app/api/visitors/route.spec.ts -t "C16 "`

**C17**: Uma busca "zzz" com `total: 0` mostra o ícone `search_off` e o título "Nenhum visitante
encontrado para 'zzz'.", e a tabela e o paginador somem. "Limpar busca" tira `search` da URL.
"Cadastrar pessoa" põe `modal=add-visitor`.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C17 "`

**C18**: Um filtro sem busca e com `total: 0` mostra o ícone `filter_alt_off`, o título "Nenhum
visitante com esses filtros." e a descrição "Remova o filtro para ver todos os visitantes.".
"Limpar filtros" tira `group` e `first-visit` da URL.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C18 "`

**C60** (Unresolved 9): Sem busca, sem filtro e com `total: 0`, a tela mostra "Nenhum visitante
cadastrado." e o botão "Adicionar visitante", que põe `modal=add-visitor`.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C60 "`

### S3: Drawer de detalhe · ~6 arquivos · ~30 KB · ~8k

**C19**: Abrir uma linha põe `?detail=<idPessoa>`. Montar a tela com `?detail=vis-07` abre o
drawer do `vis-07` sobre a lista.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C19 "`

**C20**: O header do drawer mostra:

- ‹ e ›;
- o título "Detalhes do visitante";
- a posição "17 de 60" para o 7º item da página 2;
- os botões "Editar" e "Fechar".

Proof: `npm test -w web -- people/visitors/VisitorDrawer.spec.tsx -t "C20 "`

**C21**: › no 10º item da página 1 abre o 1º da página 2 e a posição passa a "11 de 60". ‹ fica
desabilitado em "1 de 60", e › fica desabilitado em "60 de 60".
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C21 "`

**C22**: A identidade mostra o nome e as iniciais.

- Com `novo: true`, aparece o selo "Novo". Com `false`, não aparece.
- A linha mostra "Bairro Exemplo · Cidade Exemplo", ou só o que existir.
- O link "WhatsApp" tem `href` = `whatsappUrl` e `target="_blank"`, e some quando
  `whatsappUrl` é `null`.

Proof: `npm test -w web -- people/visitors/VisitorDrawer.spec.tsx -t "C22 "`

**C23**: Os atributos mostram:

- "Primeira visita": `13/12/2026`;
- "Visitas": o valor de `totalVisitas`;
- "Chegou por": "Registro pelo App" para `app`, e "Sem registro" para `painel`;
- "GC de interesse": o nome do GC, ou "Sem GC".

Proof: `npm test -w web -- people/visitors/VisitorDrawer.spec.tsx -t "C23 "`

**C24**: "Histórico de visitas" mostra o contador e as colunas "Data", "Onde" e "Registrado
por". Onde mostra o nome do GC para `gc`, "Culto" para `culto` e "Registrada pelo App" para
`app`. "Recolher" esconde a tabela, e um novo clique a mostra.
Proof: `npm test -w web -- people/visitors/VisitorDrawer.spec.tsx -t "C24 "`

**C25**: "Observações" mostra o contador "0" e o texto "Sem observações.". "Arquivos" mostra "0"
e "Nenhum arquivo anexado.".
Proof: `npm test -w web -- people/visitors/VisitorDrawer.spec.tsx -t "C25 "`

**C26**: Com `possivelDuplicataDe`, um `Alert` `warning` `inline` logo depois da identidade diz
"Possível duplicata de <nome>". A ação "Abrir cadastro" troca `detail` para o outro id sem
fechar o drawer.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C26 "`

**C27**: Esc ou "Fechar" tiram `detail` da URL, e o foco volta para a linha que abriu o drawer.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C27 "`

**C28**: Com `?detail=inexistente` e o detalhe respondendo 204, o drawer não fica aberto,
`detail` sai da URL e aparece o toast "Visitante não encontrado.".
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C28 "`

**C61** (Unresolved 10): Enquanto o detalhe carrega, o corpo do drawer tem um status de
carregamento. Se o detalhe falha com 500, o corpo mostra "Não foi possível carregar o
visitante." e "Tentar de novo", que refaz só o detalhe.
Proof: `npm test -w web -- people/visitors/VisitorDrawer.spec.tsx -t "C61 "`

### S4: Adicionar visitante · ~10 arquivos · ~50 KB · ~13k

**C29**: "Adicionar visitante" e "Cadastrar pessoa" põem `?modal=add-visitor`. Montar a tela com
esse parâmetro abre o diálogo "Adicionar visitante", e o painel tem `max-w-140` (560 px, `Modal`
`medium`).
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C29 "`

**C30**: Os campos aparecem nesta ordem, com estes rótulos e placeholders:

| Campo           | Placeholder        | Detalhe                                                                             |
| --------------- | ------------------ | ----------------------------------------------------------------------------------- |
| Nome            | "Nome e sobrenome" |                                                                                     |
| Telefone        | "(51) 99999-9999"  |                                                                                     |
| E-mail          | "nome@email.com"   | "Opcional"                                                                          |
| Bairro          | "Ex.: Centro"      | "Opcional"                                                                          |
| Primeira visita |                    | só a ajuda do DS, exatamente "Use dia, mês e ano." (emendado pelo dono, 2026-12-15) |
| GC              | "Sem GC"           | "Opcional"                                                                          |

O rodapé tem "Cancelar" e depois "Cadastrar visitante".
Proof: `npm test -w web -- people/visitors/AddVisitorModal.spec.tsx -t "C30 "`

**C31**: Nenhum rótulo do modal tem "\*". No DS, `Label` com `optional={false}` não renderiza
"\*", e o input continua com `aria-required="true"`. A `legend` do `RadioGroup` obrigatório também
não renderiza "\*" (dono, 2026-12-15).
Proof: `npm test -w web -- people/visitors/AddVisitorModal.spec.tsx -t "C31 "`
Proof: `npm test -w @church/ui -- src/components/atoms/Label/Label.spec.tsx -t "C31 "`
Proof: `npm test -w @church/ui -- src/components/molecules/TextField/TextField.spec.tsx -t "C31 "`
Proof: `npm test -w @church/ui -- src/components/molecules/RadioGroup/RadioGroup.spec.tsx -t "C31 "`

**C32**: Com o relógio em `2026-12-15T02:30:00Z` (ainda 14/12 em São Paulo), Primeira visita
abre com `2026-12-14`.
Proof: `npm test -w web -- people/visitors/AddVisitorModal.spec.tsx -t "C32 "`

**C33**: O select GC lista primeiro "Sem GC" e depois os GCs de `/api/groups`, cada um com a rede
como descrição da opção.
Proof: `npm test -w web -- people/visitors/AddVisitorModal.spec.tsx -t "C33 "`

**C34**: Cadastrar com Nome, Telefone e Primeira visita vazios:

- mostra "Informe o nome.", "Informe DDD e número." e "Informe a data da primeira visita.";
- põe o foco em Nome;
- não faz nenhum `POST`.

Antes do clique, o botão não tem `disabled`.
Proof: `npm test -w web -- people/visitors/AddVisitorModal.spec.tsx -t "C34 "`
Proof: `npm test -w web -- lib/visitorSchema.spec.ts -t "C34 "`

**C35**: Primeira visita = amanhã mostra "A primeira visita não pode ser no futuro." e não faz
nenhum `POST`.
Proof: `npm test -w web -- people/visitors/AddVisitorModal.spec.tsx -t "C35 "`
Proof: `npm test -w web -- lib/visitorSchema.spec.ts -t "C35 "`

**C36**: Com o `POST` pendente, o botão diz "Cadastrando…" e está bloqueado, e um segundo clique
não faz um segundo `POST`.
Proof: `npm test -w web -- people/visitors/AddVisitorModal.spec.tsx -t "C36 "`

**C37**: Um `POST` 201 tem estes efeitos:

- o modal fecha e `modal` sai da URL;
- `toast.success` é chamado com `{ title: 'Visitante cadastrado.', autoClose: 4000 }`, sem
  descrição;
- a lista é pedida de novo.

Contra o mock, o `total` passa de 60 para 61.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C37 "`
Proof: `npm test -w web -- mock/contract.spec.ts -t "C37 "`

**C38**: Um `POST` 500 deixa o modal aberto com os valores digitados e mostra um `Alert` `error`
no topo, "Não foi possível cadastrar. Tente de novo.", sem toast.
Proof: `npm test -w web -- people/visitors/AddVisitorModal.spec.tsx -t "C38 "`

**C39**: "Cancelar", "Fechar" e Esc fecham o modal e tiram `modal` da URL.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C39 "`

### S5: Possível duplicata no cadastro · ~3 arquivos · ~15 KB · ~5k

**C40**: Sair do Telefone com `11980000003` chama
`/api/visitors/duplicates?phone=11980000003`. Com uma resposta 200, aparece um `Alert`
`warning` `stacked` no topo do corpo com:

- o texto "Já existe um visitante com este telefone: Visitante Exemplo 03 (GC Exemplo 1,
  primeira visita 13/12/2026).";
- as ações "Abrir cadastro" e "Cadastrar mesmo assim".

Com a duplicata por e-mail e do tipo membro, o texto segue o Unresolved 5 e mostra só as partes
que existem.
Proof: `npm test -w web -- people/visitors/AddVisitorModal.spec.tsx -t "C40 "`

**C41**: Com o alerta de duplicata à mostra, "Cadastrar visitante" fica `disabled`.
Proof: `npm test -w web -- people/visitors/AddVisitorModal.spec.tsx -t "C41 "`

**C42**: "Cadastrar mesmo assim" envia o `POST` com `aceitarDuplicata: true`. Contra o mock, o
visitante criado sai na lista com `possivelDuplicata: true`.
Proof: `npm test -w web -- people/visitors/AddVisitorModal.spec.tsx -t "C42 "`
Proof: `npm test -w web -- mock/contract.spec.ts -t "C42 "`

**C43**: "Abrir cadastro" de uma duplicata `visitante` tira `modal` da URL e põe
`detail=<idPessoa>`.
Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C43 "`

**C44**: Um `POST` 409 `PossivelDuplicataException` mostra o mesmo alerta de C40 com a
`duplicata` da resposta, sem toast.
Proof: `npm test -w web -- people/visitors/AddVisitorModal.spec.tsx -t "C44 "`

**C45**: Mudar o Telefone depois do alerta tira o alerta. Ele só volta na próxima saída do campo
com correspondência.
Proof: `npm test -w web -- people/visitors/AddVisitorModal.spec.tsx -t "C45 "`

**C65** (Unresolved 13): Com uma duplicata `membro`, o alerta não tem "Abrir cadastro", mas
mantém "Cadastrar mesmo assim".
Proof: `npm test -w web -- people/visitors/AddVisitorModal.spec.tsx -t "C65 "`

### S6: Editar visitante · ~3 arquivos · ~20 KB · ~5k

**C46**: "Editar" no drawer troca o conteúdo do drawer, sem abrir modal:

- o título passa a "Editar visitante", sem ‹ ›, sem posição e sem `navigation`;
- aparecem os grupos "Contato" (Nome, Telefone, E-mail, Bairro) e "Visita" (Primeira visita,
  GC);
- os campos vêm com os valores atuais.

Proof: `npm test -w web -- people/visitors/VisitorDrawer.spec.tsx -t "C46 "`

**C47**: Na edição, os rótulos não têm "\*". Os erros de vazio e de data futura são os mesmos de
C34 e C35, e não há `PATCH`.
Proof: `npm test -w web -- people/visitors/VisitorDrawer.spec.tsx -t "C47 "`

**C48**: O rodapé tem "Cancelar" e depois "Salvar alterações". Com o `PATCH` pendente, "Salvar
alterações" fica bloqueado.
Proof: `npm test -w web -- people/visitors/VisitorDrawer.spec.tsx -t "C48 "`

**C49**: Um `PATCH` 200 tem estes efeitos:

- o drawer volta à leitura com o nome novo;
- `toast.success` é chamado com `{ title: 'Alterações salvas.' }`;
- a lista é pedida de novo.

Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C49 "`

**C50**: Um `PATCH` 500 mantém a edição com os valores digitados, e o `apiFetch` mostra o toast
de erro.
Proof: `npm test -w web -- people/visitors/VisitorDrawer.spec.tsx -t "C50 "`

**C51**: "Cancelar" sem alteração volta à leitura sem diálogo. Com alteração, abre o diálogo
"Descartar alterações?", com "Continuar editando" e "Descartar":

- "Continuar editando" mantém a edição;
- "Descartar" volta à leitura com os valores originais.

Proof: `npm test -w web -- people/visitors/VisitorDrawer.spec.tsx -t "C51 "`

### S7: Tablet e mobile · ~6 arquivos · ~25 KB · ~6k

**C52**: Tablet:

- a tabela continua com as 5 colunas, sem nenhuma coluna de `priority: 2`;
- os dois `Filter` de rótulo ficam visíveis só em `desktop-up:`;
- um `Filter` `variant="icon"` "Filtros" fica visível só de tablet a desktop;
- "Adicionar visitante" fica no fim da barra;
- o modal usa `medium`.

Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C52 "`

**C53**: Mobile:

- a lista renderiza um `TableCardList` "Lista de visitantes" visível só em `mobile-only:`, e a
  `Table` fica escondida nele;
- o filtro aparece como `Filter` `variant="iconOnly"`;
- "Adicionar visitante" aparece como `FloatingButton` só ícone (rótulo acessível "Adicionar
  visitante"), escondido em `tablet-up:`;
- o `Drawer` (DS) ocupa a tela inteira em `mobile-only:inset-0`, e o `Modal` `medium` ocupa
  `mobile-only:h-full`.

Proof: `npm test -w web -- people/visitors/VisitorsPage.spec.tsx -t "C53 "`

### Unresolved 7 e 8 (sem checagem própria)

O Unresolved 7 (asterisco no DS inteiro, respondido pelo dono em 2026-12-15: inclui o
`RadioGroup`) é a linha 1 de Landing, provada em C31. O número C63 não é usado: o checklist tem 65
checagens. O Unresolved 8
(o texto do diálogo de descarte) é provado em C51.

## Swept

- validation: C34, C35, C47 (tela), C54 (as 5 mensagens 400 no mock).
- failure modes: C16, C38, C50, C61.
- idempotency and retry: C36 e C48 bloqueiam o envio em voo. "Tentar de novo" está em C16 e C61.
- authorization: C57 (403 → toast). O mock exige bearer em C54. Admin e secretaria são decididos
  pelo backend (contrato §1); o BFF não filtra papel.
- concurrency and ordering: C62 (debounce de 300 ms; a última busca vence).
- data lifecycle: n/a. O Painel não apaga nem inativa visitante.
- external-dependency failure: C16 e C38. Em prod, o backend sem o contrato cai em C16: o BFF de
  `/api/visitors` responde 502 quando o corpo não tem o formato da lista (`idPessoa`, `nome`,
  `telefone`, `primeiraVisita` em cada item), e a tela mostra o erro de C16. O
  Unresolved 1 foi respondido: só há dev.
- state transitions: C13, C14, C19, C29, C37, C43, C46, C49, C51.
- observability: C58 (nada de dado pessoal em log ou na URL).

## Handoff

- **Corte:** dois lotes.
  - **Lote 1:** S8 + S1 + S2 = 15k + 15k + 3k ≈ 33k de leitura mínima. Cobre o mock, o BFF, a
    lista e os estados.
  - **Lote 2:** S3 + S4 + S5 + S6 + S7 = 8k + 13k + 5k + 5k + 6k ≈ 37k. Cobre o drawer, o
    modal, a edição e os breakpoints.

  A soma (~70k) caberia em um lote só. Dividi porque a iteração sobre 66 checagens com ~15
  arquivos novos é a metade maior e menos previsível. A fronteira cai onde a superfície muda,
  da lista para as camadas sobrepostas, e o lote 2 lê `Drawer`, `Modal` e os campos, que o
  lote 1 não toca.

- **Decidido pelo dono antes do build:** só existe o ambiente de dev (Unresolved 1). Tudo vai
  na `main`, e push só com ordem explícita. Ao fim, o dono pede a lista de contratos do backend.

- **Fronteira (lote 1):** fechadas C1–C18, C54–C60, C62, C64 e C66 (provas verdes; `npm run verify`
  verde), último commit de código `279958e`. Ressalva C55: "telefone `119800000NN`" e "um com o
  mesmo telefone de um membro" (`119000000NN`, fixado pelo C22 do mock) não valem para o mesmo
  número; o `vis-12` tem o telefone do `pessoa-12` e a prova exige o padrão em todos os outros 59.
  Colisão de nomes: em `mock/handlers.spec.ts`, `-t "C5 "` e `-t "C8 "` também rodam os C5/C8 do
  `dev-mock-environment` (login, logout), que continuam verdes.
- **Decidido durante o lote 1:**
  - URL: `lib/visitorsUrl.ts` exporta `useVisitorsUrl()` → `{ state, update(patch) }` (`state` =
    `search`, `group`, `firstVisit` (`'7d'|'30d'|'90d'|null`), `page`, `detail`, `modal`
    (`'add-visitor'|null`)), `readVisitorsUrl`, `visitorsQuery`, `firstVisitFrom(range, now)` e
    `ADD_VISITOR_MODAL`. `update` volta à página 1 quando muda `search`, `group` ou `firstVisit`,
    e preserva `tab`. Para abrir/fechar: `update({ detail: id })`, `update({ detail: null })`,
    `update({ modal: ADD_VISITOR_MODAL })`, `update({ modal: null })`.
  - Testes de tela: `test/navigation.ts` (`fakeNavigation`, `setUrl`, `currentSearch`,
    `currentHref`, `replaceSpy`) entra por `jest.mock('next/navigation', …requireActual(…)
.fakeNavigation)`; o `fetch` global é espiado e o `apiFetch` real roda (veja
    `VisitorsPage.spec.tsx`).
  - Drawer: `app/(panel)/people/visitors/VisitorDrawer.tsx` é só a casca:
    `{ visitorId: string | null, mode: 'view' | 'edit', onClose }`, `open` = `visitorId !== null`,
    título "Detalhes do visitante"/"Editar visitante". A intenção de edição do ⋮ "Editar" fica em
    estado React (`drawerMode` no `VisitorsPage`), não na URL (C58 limita as chaves). O lote 2
    troca o corpo, a navegação ‹ › e o `onEdit` interno.
  - Modal: "Adicionar visitante", "Cadastrar pessoa" e o vazio de C60 só põem
    `modal=add-visitor`; nenhum modal é renderizado ainda.
  - Linhas: `visitors/visitorRows.tsx` (`VISITOR_COLUMNS`, `visitorRows(items, { onView, onEdit })`);
    a tabela usa `onRowClick` do DS. Recarregar a lista: `setVersion(v => v + 1)` no
    `VisitorsPage` (C37/C49 podem reusar).
  - Serviços: `services/visitors.ts` (`visitorsService.list`, `toastErrors: false`, mas chama
    `notifyForbidden()` de `lib/http.ts` num 403) e `services/groups.ts` (`groupsService.list`).
    Ainda não há `get`, `create`, `update` nem `duplicates` no cliente; as rotas BFF já existem.
  - BFF: as respostas mantêm os nomes do contrato (`idPessoa`, `nome`, `grupoCrescimento`…);
    só a query é traduzida. `lib/server/visitorRoute.ts` tem `backendQuery`, `readVisitorInput`
    (escolhe os 7 campos do §5, sem validar) e `relayData` (204 → 204, erro relayado).
    Mensagem do 409 do mock: "Já existe um cadastro com este telefone ou e-mail.".
  - Formatos: `formatMobilePhone` (`(51) 98930-9158`) e `formatIsoDate` (`13/12/2026`) em
    `lib/format.ts`; `churchToday`/`daysBefore` em `lib/churchDate.ts` (o mock também usa).
  - Mock: `SEED_REFERENCE_DAY = '2026-12-15'`; vis-03 = GC Exemplo 1 em 2026-12-13; vis-06 tem
    `possivelDuplicataDe` vis-05; vis-12 tem o telefone (e a duplicata `membro`) do pessoa-12;
    sem GC em vis-10, 20…; `novo` é gravado no seed; `POST` cria `vis-<uuid>`.
  - DS: `Section` ganhou `loadingLabel` (linha nova em Landing); `Table` ganhou `onRowClick`.
- **Abandonado:** ler os cabeçalhos da tabela por `role="columnheader"`: o `th` do DS carrega o
  papel de arrastar da coluna, então a prova lê `thead th`. Testar o debounce com o relógio falso
  em `advanceTimers: true`: o tempo real somava milissegundos e furava os 300 ms; o C62 usa relógio
  manual.
- **Fronteira (lote 2):** fechadas C19–C53, C61 e C65; C1–C18, C54–C60, C62, C64 e C66
  continuam verdes. Último commit de código `5dbf83a`. Provas em duas invocações com
  `-t "C(1|…|66) "`: `web` 189 passaram, 0 falharam (inclui os C-homônimos de outras tasks em
  `mock/handlers.spec.ts` e `mock/contract.spec.ts`); `@church/ui` 11 passaram (C13, C31).
  `npm run verify` verde (web 629 testes, ui 4227).
  - Ressalva C30: o `DateField` do DS acrescenta o próprio "Use dia, mês e ano." (M030,
    `figma-audit-molecules`) a qualquer `helperText`; a ajuda renderizada é
    "Formato dd/mm/aaaa. Use dia, mês e ano.". A prova lê a descrição do campo contendo
    "Formato dd/mm/aaaa.". Tirar a duplicação pede decisão do dono: tirar o helper da task (fica
    só o do DS) ou mudar o `DateField`.
  - Ressalva Unresolved 7: o `RadioGroup` desenha o próprio " \*" na `legend`, fora do `Label`;
    a linha 1 de Landing fala só do `Label`, então ele continua com asterisco.
- **Decidido durante o lote 2:**
  - DS: `toast.*` aceita `autoClose` (linha nova em Landing). `Label` sem asterisco; os specs de
    `Select` (C5), `DateField` (C24), `TextField` (M010, M019) e `Label` (M015, M019) passaram a
    afirmar a ausência do "\*" (mudança decidida); comentários e stories de `TextField`,
    `TextArea`, `Select`, `DateField` e `Toast` acompanham.
  - HTTP: `lib/http.ts` rejeita com `HttpError` (`status`, `body`; a mensagem continua
    `HTTP <status>`). `services/visitors.ts` ganhou `get` (sem toast; 403 ainda avisa), `create`
    (`{ status: 'created' | 'duplicate' }`; 409 vira a duplicata, outra falha rejeita sem toast),
    `update` (toast do `apiFetch`; 409 incluído, Unresolved 14) e `findDuplicate` (falha = sem
    correspondência).
  - Formulário: `lib/visitorSchema.ts` (`visitorSchema(today)`, `visitorResolver`, que lê o
    "hoje" da igreja a cada validação, e `emptyVisitorForm(now)`). Telefone exige 10 ou 11
    dígitos (mesma mensagem); e-mail e bairro vazios viram `null`. `visitors/VisitorFields.tsx`
    desenha os seis campos e busca `/api/groups`; "Sem GC" é a opção de valor `''`.
  - Drawer: `VisitorDrawer` busca o próprio detalhe e guarda o modo (`mode` só é o inicial; outro
    visitante ou outro modo pedido reinicia). Props novas: `list` (`ids`, `page`, `pageSize`,
    `total`), `onStep(±1)`, `onOpenVisitor`, `onNotFound`, `onSaved`. Rótulos de ‹ ›: "Visitante
    anterior" e "Próximo visitante". O `VisitorsPage` atravessa a página com `pendingStep` (abre o
    1º ou o último da página vizinha quando ela carrega). Não encontrado: `toast.error` "Visitante
    não encontrado." (id `visitor-not-found`). A edição salva com `aceitarDuplicata: false` e
    mostra o telefone formatado. O diálogo de descarte é `Dialog` `destructive`, irmão do drawer.
  - Modal: `AddVisitorModal` só é montado com `modal=add-visitor` (cada abertura começa vazia).
    A checagem de duplicata roda ao sair de Telefone (com dígitos) ou E-mail (com texto); só a
    última checagem acende o alerta, e editar qualquer dos dois apaga. "Cadastrar visitante" fica
    `disabled` enquanto envia ou com o alerta à mostra.
  - Breakpoints: os `Filter` de rótulo levam `hidden desktop-up:inline-flex`; o "Filtros"
    (`icon`) `hidden tablet-up:inline-flex desktop-up:hidden`; o `iconOnly` `tablet-up:hidden`.
    Os dois abrem um `Drawer` "Filtros" com os `Select` GC e Data, que aplicam na hora. A `Table`
    leva `mobile-only:hidden`, o `TableCardList` `hidden mobile-only:flex` (cards de
    `visitorCards` em `visitorRows.tsx`), e o `FloatingButton` fica fora da `Section`.
  - Specs do lote 1: como o `TableCardList` repete os nomes no DOM (o jsdom não aplica media
    query), as consultas de nome em `VisitorsPage.spec.tsx` passaram a ler dentro da tabela
    (`inTable`, `findInTable`); nenhuma asserção saiu. O roteador de `fetch` do spec ganhou
    `detailRoute` (por padrão nunca responde), `createRoute` e `duplicatesRoute`, e
    `visitorRequests()` conta só os `GET`.
- **Abandonado:** ler `formState.isDirty` dentro do handler de "Cancelar" (o proxy do
  react-hook-form só acompanha o que o render lê; o C51 não abria o diálogo). Passar a
  `navigation` do drawer com o `visitorId` atual: ao fechar, ela virava `undefined`, a posição
  mudava durante a saída e o `Drawer` do DS devolvia o foco ao próprio corpo, tirando-o da linha
  (C27); o drawer agora guarda o último visitante mostrado (`shownId`).
