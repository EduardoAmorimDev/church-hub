# Início do Painel: banner, grade de tarefas e GCs com relatório atrasado

Profile: `light` (nenhum `## tlc-implement` declarado em `AGENTS.md`) · handoff: on, um lote.

Sources:

- `.tasks/home.md`: critérios 1–30, Out of scope e Unresolved. Os defaults 3–13 valem como estão
  escritos, e o 1 bloqueia o go-live.
- Figma IBFC · Backoffice, página **🟡 [INÍCIO] Início** (`HQ5Vfbwug9vzIskrlSIXJW`, 796:40475).
  **Binding para a interface**:
  - telas 829:161288 (desktop, admin), 831:92341 (drawer), 831:136206 (carregando),
    831:137655, 831:138316 e 831:138992 (erros), 831:144127 e 831:144830 (resolvidos),
    829:162012 (tablet) e 829:162946 (mobile);
  - componentes 796:40943 (`cardDeTarefa`), 796:40961 (`indicador`), 796:40962 (`panorama`) e
    796:40978 (`banner`).
- Notas para o dev do Figma, transcritas literalmente na seção Sources da task.
- Dono, 2026-12-14 (conversa): escopo "Front + contrato"; a cobrança é uma tarefa separada que
  entra antes (já feita: `.checks/report-nudge.md`); tudo na `main`.
- `docs/backend/ibfc-server.md` §7 `GET /admin/conformidade` e
  `ibfc-server/src/core/domain/services/PrazoRelatorio.service.ts`. Pelo código, `diasAtraso`
  vale 1 no primeiro dia de atraso, então o primeiro dia de atraso é hoje − (diasAtraso − 1).
  A semana vai de domingo a sábado, e a semana atual nunca tem item `atrasado`.

## Out of scope

Tudo o que está no Out of scope da task:

- Solicitações, Aniversariantes e Panorama na página (os componentes `Indicator` e `Panorama`
  são feitos, mas não renderizados);
- Mentor;
- "cobrado hoje";
- "Relatórios em dia" com "ainda vão se reunir";
- chips interativos;
- badge do menu;
- bloqueio do líder;
- WhatsApp.

Também ficam de fora as stories dos componentes locais (Unresolved 12): o backoffice não tem
Storybook.

## Landing

Toca `apps/backoffice`:

- **Entrada:** `app/actions/auth.ts`, `app/page.tsx`, `proxy.ts` e `lib/navigation.ts`.
- **Rota nova `app/(panel)/home/`:** página, banner, `TaskCard`, `Indicator`, `Panorama`, grade,
  card de atrasados e drawer.
- **BFF novo:** `app/api/home/late-groups`, com `services/home.ts` e `types/home.ts`.
- **Helpers puros em `lib/`:** saudação e data, sufixo de atraso e montagem da grade.
- **`services/profile.ts`:** ganha o `ApiFetchConfig` repassado ao `apiFetch`.
- **Tokens:** `packages/tokens` ganha as duas alturas de skeleton.

Reusa do DS:

- `Drawer`, `ListItem`, `SearchField`, `EmptyState`, `Chip`, `AvatarGroup`, `Button` e `Icon`;
- os utilitários `font-oswald`, `text-number-large` e `text-number-medium`, `gap-layout-gap-small`
  e `tablet-up:`;
- a duração padrão de transição (`--default-transition-duration` = `motion.duration.base`,
  200 ms).

Reusa do app:

- `openNudge` e `onNudgesSent` de `lib/nudgeStore.ts`;
- `apiFetch({ toastErrors: false })`;
- `sessionFetch` e `relayError`;
- `UnderConstruction`.

| One-way door                                                        | Literal shape                                                                                                                                                                                                           | Alternative rejected                                                                                                                                                   |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Duas alturas novas em `packages/tokens` (contrato de todos os apps) | `size.taskCardHero: 138` e `size.taskCardSupport: 186`, expostos em `packages/ui/src/styles.css` como `--height-task-card-hero` e `--height-task-card-support` (utilitários `h-task-card-hero` e `h-task-card-support`) | `h-34.5` e `h-46.5` da escala de spacing: dariam o valor certo sem token, mas a task (critério 7) pede o valor em `packages/tokens`                                    |
| Saída com fade sem biblioteca de animação                           | o card que sai continua montado com `opacity-0 transition-opacity motion-reduce:transition-none` e é removido 200 ms depois; com `matchMedia('(prefers-reduced-motion: reduce)')`, é removido na hora                   | `motion` (`AnimatePresence`), adotado no repo mas ausente no backoffice: seria uma dependência nova para um único fade, e a grade se reorganiza sem animação de layout |
| Abaixo do banner enquanto `/api/profile` não respondeu (builder)    | a mesma grade de skeletons de C39 (1 herói, 2 de apoio), sem nenhum número; o papel decide depois entre a grade (`admin`) e o "Em construção" (os demais)                                                                | nada abaixo do banner (a página pula quando o card chega) ou o "Em construção" (falso para o `admin` até o perfil chegar)                                              |

- Nada mais aqui é difícil de reverter. O BFF `GET /api/home/late-groups` e o formato
  `LateGroup` são internos ao app e somem quando o contrato C2 existir. Os componentes ficam
  locais (task, Decided).

## Checks

Todas as provas rodam com `npm test -w web -- <caminho> -t "C<n> "`. Os caminhos omitem
`(panel)`, porque o padrão do jest é regex.

### S1: Entrada e banner · ~10 arquivos · ~26 KB + Figma 796:40978 · ~12k

**C1**: Quando o login dá certo, a action redireciona para `/home`.
Proof: `npm test -w web -- app/actions/auth.spec.ts -t "C1 "`

**C2**: Quem está autenticado e abre `/` é redirecionado para `/home`.
Proof: `npm test -w web -- app/page.spec.tsx -t "C2 "`

**C3**: Uma requisição autenticada a `/login` recebe redirect do proxy para `/home`.
Proof: `npm test -w web -- proxy.spec.ts -t "C3 "`

**C4**: `buildNavigation('/home', null)` marca o item "Início" com `activated: true`, e nenhum
outro item ou subitem fica ativo.
Proof: `npm test -w web -- lib/navigation.spec.ts -t "C4 "`

**C5**: A página `/home` renderiza o banner (a data e a saudação) e não renderiza o `PageHeader`
nem o "Em construção" para o papel `admin`.
Proof: `npm test -w web -- home/HomePage.spec.tsx -t "C5 "`

**C6**: `formatBannerDate(new Date('2026-10-05T02:30:00Z'))` devolve `'domingo, 4 de outubro'`,
porque o fuso `America/Sao_Paulo` ainda está no dia 4, e o texto está em minúsculas.
Proof: `npm test -w web -- lib/greeting.spec.ts -t "C6 "`

**C7**: A linha da saudação tem o texto acessível "Boa noite, Denis" e usa os utilitários
`uppercase` e `font-oswald`.
Proof: `npm test -w web -- home/HomeBanner.spec.tsx -t "C7 "`

**C8**: O banner renderiza um `<img>` decorativo (`alt=""`) cujo `src` começa com
`/home/banner`. O arquivo correspondente existe em `apps/backoffice/public/` com mais de 0 bytes
e veio do Figma 796:40978.
Proof: `npm test -w web -- home/HomeBanner.spec.tsx -t "C8 "`

**C9**: Com `/api/profile` ainda sem resposta, o primeiro render já mostra a data e a saudação
("Boa noite" no relógio fixado às 21h de São Paulo).
Proof: `npm test -w web -- home/HomePage.spec.tsx -t "C9 "`

**C10**: Quando `/api/profile` responde `{ name: 'Denis Fictício Teste' }`, a saudação vira
"Boa noite, Denis".
Proof: `npm test -w web -- home/HomePage.spec.tsx -t "C10 "`

**C11**: Quando `/api/profile` responde 204 ou 500, a saudação fica só "Boa noite", e o banner não
tem `role="alert"` nem texto de erro.
Proof: `npm test -w web -- home/HomePage.spec.tsx -t "C11 "`

**C12**: `greetingFor` em `America/Sao_Paulo` dá:

| Hora  | Saudação  |
| ----- | --------- |
| 04:59 | Boa noite |
| 05:00 | Bom dia   |
| 11:59 | Bom dia   |
| 12:00 | Boa tarde |
| 17:59 | Boa tarde |
| 18:00 | Boa noite |

O teste usa instantes UTC.
Proof: `npm test -w web -- lib/greeting.spec.ts -t "C12 "`

### S2: Componentes locais · ~12 arquivos · ~54 KB + Figma 796:40943/40961/40962 · ~35k

**C13**: O `TaskCard` em `size="hero"` com 5 chips mostra:

- o número;
- o título e o contexto;
- exatamente 3 chips e um "+2";
- o link "Ver os N";
- o CTA primário com o rótulo dado.

O número usa `text-number-large` e `font-oswald`.
Proof: `npm test -w web -- home/TaskCard.spec.tsx -t "C13 "`

**C14**: O `TaskCard` em `size="support"` mostra o número em `text-number-medium`, um
`AvatarGroup` com "+N" para o excedente, o link "Ver as N" e o CTA na variante ghost do `Button`.
Proof: `npm test -w web -- home/TaskCard.spec.tsx -t "C14 "`

**C15**: O ícone e o fundo dependem do `tone`:

| `tone`   | Ícone                             | Fundo do quadrado |
| -------- | --------------------------------- | ----------------- |
| danger   | `warning`                         | danger            |
| neutral  | o ícone neutro do Figma 796:40653 | neutro            |
| positive | `check`                           | positive          |

O teste é table-driven sobre os 3 tons.
Proof: `npm test -w web -- home/TaskCard.spec.tsx -t "C15 "`

**C16**: Em `state="error"`, o `TaskCard` mostra o título, "Não foi possível carregar" e o botão
"Tentar novamente" com o ícone `refresh`. Não mostra número nem chips.
Proof: `npm test -w web -- home/TaskCard.spec.tsx -t "C16 "`

**C17**: O clique em "Tentar novamente" chama `onRetry` exatamente uma vez.
Proof: `npm test -w web -- home/TaskCard.spec.tsx -t "C17 "`

**C18**: Em `state="loading"`, o hero tem a classe `h-task-card-hero` e o apoio tem
`h-task-card-support`, e `packages/tokens/src/size.ts` contém `taskCardHero: 138` e
`taskCardSupport: 186`.
Proof: `npm test -w web -- home/TaskCard.spec.tsx -t "C18 "`

**C19**: Em `state="loading"`, o `TaskCard` não renderiza nenhum número (nem "0"), título nem
texto de conteúdo.
Proof: `npm test -w web -- home/TaskCard.spec.tsx -t "C19 "`

**C20**: O `Indicator` no estado padrão mostra "37" e "Membros sem GC" e é um `button`. O clique
chama `onOpen` uma vez.
Proof: `npm test -w web -- home/Indicator.spec.tsx -t "C20 "`

**C21**: O `Indicator` em `state="collecting"` mostra "—", o rótulo e "Coletando dados · 3 de 8
semanas", sem "Tentar novamente" e sem `button`.
Proof: `npm test -w web -- home/Indicator.spec.tsx -t "C21 "`

**C22**: O `Indicator` em `state="error"` mostra "Indisponível" e "Tentar novamente", que chama
`onRetry`.
Proof: `npm test -w web -- home/Indicator.spec.tsx -t "C22 "`

**C23**: O `Panorama` tem um heading "Panorama" e 4 indicadores numa grade `grid-cols-2`. Com o
segundo em erro, os outros três continuam mostrando o número.
Proof: `npm test -w web -- home/Panorama.spec.tsx -t "C23 "`

### S3: Grade herói/apoio · ~4 arquivos · ~10 KB · ~5k

**C24**: `arrangeCards` ordena os cards em grupos:

1. o grupo 1 na ordem `late` → `requests` → `birthdays`, qualquer que seja a ordem de entrada;
2. o grupo 2 (feitos e resolvidos);
3. o `panorama` por último.

Proof: `npm test -w web -- lib/homeGrid.spec.ts -t "C24 "`

**C25**: O herói é o primeiro card do grupo 1 e fica numa célula `col-span-2` de largura total.
Proof: `npm test -w web -- home/TaskGrid.spec.tsx -t "C25 "`

**C26**: Os cards de apoio ficam numa grade com `gap-layout-gap-small` (16 px). Com um número
ímpar de cards, o último tem `col-span-2`; com um número par, nenhum tem.
Proof: `npm test -w web -- home/TaskGrid.spec.tsx -t "C26 "`

**C27**: A grade não sobrescreve o `align-items` padrão (`stretch`), e o `Panorama` renderizado
na grade tem `h-full`.
Proof: `npm test -w web -- home/TaskGrid.spec.tsx -t "C27 "`

**C28**: Com 6 cards de tarefa, a grade renderiza 4 e o texto "Mais 2 tarefas", que não é um
link nem um botão.
Proof: `npm test -w web -- home/TaskGrid.spec.tsx -t "C28 "`

**C29**: Sem nenhum card no grupo 1, o herói é o card "Tudo em dia" no `tone="positive"`.
Proof: `npm test -w web -- lib/homeGrid.spec.ts -t "C29 "`

**C30**: A grade é `grid-cols-1` e `tablet-up:grid-cols-2`, e o herói vem primeiro na ordem do
DOM.
Proof: `npm test -w web -- home/TaskGrid.spec.tsx -t "C30 "`

**C31**: Um card retirado da grade fica no DOM com `opacity-0` e `transition-opacity` até 200 ms
e depois some. O teste usa timers falsos: o card está presente aos 199 ms e ausente aos 200 ms.
Proof: `npm test -w web -- home/TaskGrid.spec.tsx -t "C31 "`

**C32**: Com `prefers-reduced-motion: reduce`, um card retirado some no mesmo render, sem
espera.
Proof: `npm test -w web -- home/TaskGrid.spec.tsx -t "C32 "`

### S4: Card "GCs com relatório atrasado" · ~10 arquivos · ~40 KB · ~15k

**C33**: Às 2026-10-07T15:00Z (quarta-feira, 7 de outubro, em São Paulo),
`GET /api/home/late-groups` chama `GET /admin/conformidade` 5 vezes, com o bearer da sessão e
estes valores de `semana`:

- `2026-10-04` (semana atual);
- `2026-09-27`;
- `2026-09-20`;
- `2026-09-13`;
- `2026-09-06`.

Proof: `npm test -w web -- app/api/home/late-groups/route.spec.ts -t "C33 "`

**C34**: A resposta 200 é `{ data: { kpis, groups } }`, com os `kpis` da semana atual. Em
`groups`:

- entra só GC com pelo menos um item `atrasado`;
- cada GC aparece uma vez;
- `reportCount` é o número de itens `atrasado` do GC;
- `lateDays` é o maior `diasAtraso`;
- itens `pendente` são ignorados;
- a ordem é `lateDays` decrescente.

Proof: `npm test -w web -- app/api/home/late-groups/route.spec.ts -t "C34 "`

**C35**: O `reportId` de um GC é o `idRelatorio` não nulo da semana mais antiga em que ele está
atrasado. Quando nenhum item tem `idRelatorio`, o `reportId` é `null`.
Proof: `npm test -w web -- app/api/home/late-groups/route.spec.ts -t "C35 "`

**C36**: Se uma das 5 chamadas responde 500, a rota responde 500. Se responde 403, a rota
responde 403. Se uma resposta 200 vem sem `pendentes` ou sem `kpis`, a rota responde 502.
Proof: `npm test -w web -- app/api/home/late-groups/route.spec.ts -t "C36 "`

**C37**: Com o papel `admin`, `/home` faz 1 chamada a `/api/home/late-groups` ao montar. Depois
de 10 min de timers falsos, continuam sendo 1.
Proof: `npm test -w web -- home/HomePage.spec.tsx -t "C37 "`

**C38**: Um evento de `onNudgesSent` faz a página chamar `/api/home/late-groups` mais uma vez.
Proof: `npm test -w web -- home/HomePage.spec.tsx -t "C38 "`

**C39**: Antes da resposta, a grade mostra 1 skeleton de hero e 2 de apoio, e nenhum texto "0".
Proof: `npm test -w web -- home/HomePage.spec.tsx -t "C39 "`

**C40**: Com 5 GCs atrasados e os `kpis` `{ gcsEntregues: 12, totalGcs: 15 }`, o herói tem
`tone="danger"` e mostra:

- "5" e "GCs com relatório atrasado";
- "Esta semana: 12 de 15 entregaram";
- 3 chips dos maiores atrasos, em ordem, no formato "{nome} · {sufixo}", e "+2";
- "Ver os 5";
- o CTA "Cobrar todos".

Proof: `npm test -w web -- home/HomePage.spec.tsx -t "C40 "`

**C41**: Com `today` = quarta-feira, 2026-10-07, em São Paulo, `lateSuffix` dá:

| `reportCount` | `lateDays` | Sufixo         |
| ------------- | ---------- | -------------- |
| 2             | 20         | "2 relatórios" |
| 1             | 7          | "há 1 semana"  |
| 1             | 15         | "há 2 semanas" |
| 1             | 2          | "desde ter"    |
| 1             | 1          | "desde qua"    |

Os 2 dias dão "desde ter" porque o primeiro dia de atraso é hoje − (lateDays − 1).
Proof: `npm test -w web -- lib/lateGroups.spec.ts -t "C41 "`

**C42**: O chip de um GC com `lateDays` 15 tem `text-danger`, e o de um GC com 14 não tem. A
ordem dos chips continua por `lateDays`.
Proof: `npm test -w web -- home/HomePage.spec.tsx -t "C42 "`

**C43**: O clique no número abre o drawer com exatamente as 5 linhas contadas, e o clique em
"Ver os 5" também.
Proof: `npm test -w web -- home/HomePage.spec.tsx -t "C43 "`

**C44**: O clique em "Cobrar todos" chama `openNudge` com `mode: 'batch'` e os 5 alvos
`{ groupId, groupName, leaderName, reportId, lateDays }`, iguais aos de `groups`.
Proof: `npm test -w web -- home/HomePage.spec.tsx -t "C44 "`

**C45**: Com `groups` vazio e `{ gcsEntregues: 15, totalGcs: 15 }`, o herói é "Tudo em dia" em
`tone="positive"`, sem CTA, com "15 de 15 relatórios entregues nesta semana". Com
`gcsEntregues: 0`, o texto é "Nenhum GC se reuniu ainda nesta semana".
Proof: `npm test -w web -- home/HomePage.spec.tsx -t "C45 "`

**C46**: Com 500, falha de rede ou corpo inválido no BFF, o card fica no estado de erro
("Não foi possível carregar") e nenhum toast é chamado.
Proof: `npm test -w web -- home/HomePage.spec.tsx -t "C46 "`

**C47**: "Tentar novamente" faz exatamente mais 1 chamada a `/api/home/late-groups` e nenhuma
nova a `/api/profile`.
Proof: `npm test -w web -- home/HomePage.spec.tsx -t "C47 "`

**C48**: Com os papéis `secretaria`, `lider` e `null`, `/home` não chama
`/api/home/late-groups` e mostra "Em construção" abaixo do banner, nunca "Tudo em dia". O teste
é table-driven sobre os 3 casos.
Proof: `npm test -w web -- home/HomePage.spec.tsx -t "C48 "`

**C49**: Quando o BFF responde 403, o card não é renderizado, nenhum toast é chamado e
"Em construção" aparece.
Proof: `npm test -w web -- home/HomePage.spec.tsx -t "C49 "`

### S5: Drawer "GCs com relatório atrasado" · ~6 arquivos · ~42 KB · ~12k

**C50**: O drawer é um `dialog` com o nome "GCs com relatório atrasado". A contagem "5" fica no
header, num elemento `hidden tablet-up:inline-flex` (ou com as mesmas regras de visibilidade).
Proof: `npm test -w web -- home/LateGroupsDrawer.spec.tsx -t "C50 "`

**C51**: Fechar o drawer devolve o foco ao controle que o abriu.
Proof: `npm test -w web -- home/HomePage.spec.tsx -t "C51 "`

**C52**: Cada linha tem:

- o ícone `diversity_3`;
- o nome do GC como título;
- o subtítulo "{líder} · {sufixo}";
- um botão "Cobrar" sem ícone.

As linhas seguem `lateDays` decrescente.
Proof: `npm test -w web -- home/LateGroupsDrawer.spec.tsx -t "C52 "`

**C53**: O subtítulo de uma linha com `lateDays` 15 tem `text-danger`, e o de uma linha com 14
não tem.
Proof: `npm test -w web -- home/LateGroupsDrawer.spec.tsx -t "C53 "`

**C54**: O "Cobrar" de uma linha chama `openNudge` com `mode: 'single'` e o alvo daquele GC,
incluindo o `reportId` recebido.
Proof: `npm test -w web -- home/LateGroupsDrawer.spec.tsx -t "C54 "`

**C55**: O "Cobrar todos" do rodapé chama `openNudge` com `mode: 'batch'` e todas as linhas.
Proof: `npm test -w web -- home/LateGroupsDrawer.spec.tsx -t "C55 "`

**C56**: Digitar "fARol" no campo "Buscar por nome" deixa só o GC Farol. Digitar parte do nome
de um líder deixa só o GC dele. Limpar o campo devolve as 5 linhas.
Proof: `npm test -w web -- home/LateGroupsDrawer.spec.tsx -t "C56 "`

**C57**: Uma linha com `reportId: null` não tem "Cobrar", mas continua na lista e na contagem.
Proof: `npm test -w web -- home/LateGroupsDrawer.spec.tsx -t "C57 "`

**C58**: Uma busca sem resultado mostra o `EmptyState` "Nenhum GC encontrado", e o botão
"Cobrar todos" do rodapé continua visível.
Proof: `npm test -w web -- home/LateGroupsDrawer.spec.tsx -t "C58 "`

## Swept

- validation: C56 (a busca é a única entrada) e C36 (um corpo inválido do backend dá 502).
- failure modes: C36, C46 e C11.
- idempotency and retry: C47; o retry repete só GETs.
- authorization: C48 e C49. Já existem `verifySession` na página, `proxy.ts` e o `PapeisGuard`
  `admin` em `/admin/conformidade` (`docs/backend/ibfc-server.md:192`).
- concurrency and ordering: não se aplica. A página é só de leitura, com uma carga por vez, e o
  retry só existe no estado de erro.
- data lifecycle: não se aplica, porque nada é gravado.
- external-dependency failure: C36 (qualquer uma das 5 chamadas) e C46.
- state transitions: C37, C38, C39, C40, C45, C46, C47 e C49.
- observability: não se aplica. O backoffice não tem telemetria, e a falha fica visível no card
  (C46).

## Coverage

| Set (size)                              | Member → proof                                                   | Unproven |
| --------------------------------------- | ---------------------------------------------------------------- | -------- |
| destinos da entrada autenticada (3)     | login C1 · `/` C2 · `/login` C3                                  | -        |
| faixas da saudação (3 faixas, 6 bordas) | C12 table-driven sobre as 6 bordas                               | -        |
| `TaskCard` size × estado                | hero C13 · apoio C14 · erro C16 · loading hero/apoio C18         | -        |
| `TaskCard` tone (3)                     | C15 table-driven                                                 | -        |
| `Indicator` estados (3)                 | default C20 · collecting C21 · erro C22                          | -        |
| regra do sufixo (3 ramos)               | relatórios, semanas e desde: C41 table-driven                    | -        |
| resultado do BFF para o cliente (5)     | ≥ 1 C40 · 0 C45 · 5xx/rede/inválido C46 · 403 C49 · pendente C39 | -        |
| papéis (4)                              | `admin` C37 · `secretaria`/`lider`/`null` C48                    | -        |
| status do backend no BFF (4)            | 200 C34 · 500 C36 · 403 C36 · corpo inválido C36                 | -        |

- **Checks que nomeiam rota, status ou formato de resposta:** C33, C34, C35 e C36. Todas usam
  `route.spec.ts`, que chama o handler com `fetch` do backend mockado. C46 e C49 cruzam o
  `apiFetch` com `fetch` mockado.
- **Nenhuma outra check afirma mais do que o caso que a prova exercita.**

## Handoff

- **Corte:** um lote. A soma é S1 12k + S2 35k + S3 5k + S4 15k + S5 12k ≈ 79k de leitura
  mínima, abaixo dos 150k. Não há fronteira forçada. O builder é um agente novo, porque a sessão
  orquestradora já carrega a feature `report-nudge` inteira.
- **Decidido pelo dono durante a cobrança:** tudo vai na `main`, sem branch, e push só com
  ordem explícita. O modal de cobrança se abre com
  `openNudge({ mode, targets: NudgeTarget[] })`, e quem chama escolhe o `reportId` do item
  atrasado mais antigo (C35).
- **Fronteira (build):** um lote, C1–C58 todas provadas; último commit de código `9fa052d`.
- **Decidido durante o build:** a linha de Landing "Abaixo do banner enquanto `/api/profile` não
  respondeu" (grade de skeletons). Também: o 403 é lido da mensagem `HTTP 403` do `apiFetch`; a
  rota repassa o status da primeira semana que falha; "Mais N tarefas" fica depois dos cards de
  apoio, com o Panorama ainda dentro da grade.
- **Abandonado:** nada. Desvios do Figma que ficaram: o ícone do tom positive é `check` (o Figma
  usa `task_alt`; C15 pede `check`), e o espaço entre herói e apoio é 16 (`gap-layout-gap-small`,
  C26), não os 24 do frame 829:161288.
