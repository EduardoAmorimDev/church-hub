# Início do Painel: banner, grade de tarefas e GCs com relatório atrasado

> Build this with **tlc-implement**.
> Every criterion below becomes a check with a proof, referenced by its number. Nothing under
> `Unresolved` gets settled while building.
>
> **Ordem:** depende de `.tasks/report-nudge.md` (o modal de cobrança), que entra antes. Tudo é
> feito e commitado na `main`, sem branch nem PR: o projeto ainda não está no ar (dono, 2026-12-14).

## Intent

Quem administra a igreja abre o backoffice e não vê o que precisa de ação hoje. `/home` mostra
só "Em construção" (`apps/backoffice/app/(panel)/[section]/page.tsx`, `UnderConstruction`), e
tanto `/` quanto o login levam para `/people` (`app/page.tsx`, `app/actions/auth.ts:65`,
`proxy.ts`). Os relatórios de GC atrasados existem no backend (`GET /admin/conformidade`), mas
só aparecem pelo Swagger. Evidência da dor, segundo o Figma ("Comece por aqui", 796:40493): "No
InChurch os totalizadores não abriam nada e 961 alterações de perfil ficaram acumuladas. A
primeira home, com listas lado a lado, ficou verbosa, carregada e pouco escalável."

Com esta task pronta, `/home` reproduz a página Figma **🟡 [INÍCIO] Início** (796:40475) para o
**Administrador**, dentro do que o `ibfc-server` já oferece. A página tem:

- o banner com a data e a saudação;
- a grade herói/apoio;
- o card "GCs com relatório atrasado", com o drawer da lista e os CTAs que abrem o modal de
  cobrança;
- os quatro componentes locais (`banner`, `cardDeTarefa`, `indicador` e `panorama`) com todos os
  estados.

Os cards que ainda não têm endpoint não são renderizados: Solicitações, Aniversariantes e o
Panorama na página. O perfil Mentor também fica de fora. Os contratos que faltam estão em
`.tasks/ibfc-server-home-contracts.md`. Escopo decidido pelo dono em 2026-12-14 ("Front +
contrato").

30 critérios em 5 slices · 0 one-way doors · 13 open, dos quais 0 bloqueiam e 1 bloqueia go-live

## Criteria

### Slice 1: Entrada e banner

1. Quando o login dá certo, quando alguém autenticado abre `/` ou quando alguém autenticado abre
   `/login`, o destino é `/home`, e não mais `/people`. Em `/home`, o item "Início" do SideMenu
   está ativo (`activated`).
2. Em `/home`, o banner local `inicio/banner` (Figma 796:40978) ocupa o lugar do `PageHeader`. A
   linha 1 traz a data por extenso, em pt-BR e minúsculas, no fuso `America/Sao_Paulo`, no
   formato "domingo, 4 de outubro". A linha 2 traz a saudação em caixa alta, na fonte display
   (Oswald), no formato "BOA NOITE, DENIS": saudação, vírgula e primeiro nome do perfil. O
   grafismo de fundo do frame é o asset baixado do Figma, na posição do design.
3. O banner não depende da API. A data e a saudação estão no primeiro render, antes de qualquer
   resposta. O primeiro nome entra quando `/api/profile` responde. Se `/api/profile` devolver
   204 ou falhar, a linha 2 mostra só a saudação ("BOA NOITE") e nenhum erro aparece no banner.
4. A saudação segue a hora em `America/Sao_Paulo`: "Bom dia", "Boa tarde" ou "Boa noite", nas
   faixas do Unresolved 5.

### Slice 2: Componentes locais (`apps/backoffice`, cada um com spec)

5. O `TaskCard` (Figma `inicio/cardDeTarefa`, 796:40943) tem `size` hero ou apoio e `tone`
   danger, neutral ou positive.
   - **Hero:** ícone em quadrado com a cor do tom, número grande no canto superior direito (32,
     display), título, contexto, até 3 chips e "+N", rodapé com o link "Ver os N" à esquerda e
     um CTA primário à direita.
   - **Apoio:** número 24, avatares com "+N", link "Ver as N" e CTA secundário (Ghost), como em
     796:40807, 796:40845 e 796:40881.
   - **Tons:** danger usa o ícone `warning` sobre fundo danger, neutral usa o ícone neutro e
     positive usa o `check` sobre fundo positive (796:40594, 796:40653 e 796:40700).
6. O `TaskCard` em estado de erro (796:40758 e 796:40917) mostra o ícone do estado, o título, o
   texto "Não foi possível carregar" e o botão "Tentar novamente" com ícone de recarregar. Não
   mostra número nem chips. O clique em "Tentar novamente" chama o callback de retry uma vez.
7. O `TaskCard` em skeleton (796:40798 e 796:40934) tem altura fixa: 138 px no hero e 186 px no
   apoio, com os valores levados para `packages/tokens` se faltarem. Não renderiza número, "0"
   nem texto de conteúdo.
8. O `Indicator` (Figma `inicio/indicador`, 796:40961) tem três estados:
   - **Default:** número (20) e rótulo, por exemplo "37" e "Membros sem GC".
   - **Coletando:** "—", o rótulo e a meta, por exemplo "Coletando dados · 3 de 8 semanas", sem
     "Tentar novamente".
   - **Erro:** "Indisponível" com "Tentar novamente".

   No estado default, o indicador é um botão que chama o callback de abrir a lista.

9. O `Panorama` (Figma `inicio/panorama`, 796:40962) tem o título "Panorama" e uma grade 2×2 de
   `Indicator`. Cada indicador mantém o próprio estado: um em erro não muda os outros três.
   Nesta task o `Panorama` não é renderizado em `/home` (Out of scope).

### Slice 3: Grade herói/apoio

10. A função que monta a grade recebe os cards e os ordena em três grupos:
    - grupo 1, pendentes de ação, na ordem GCs atrasados → Solicitações → Aniversariantes;
    - grupo 2, feitos hoje e resolvidos;
    - Panorama sempre por último.

    Herói é o primeiro card do grupo 1 e ocupa a largura total.

11. Os cards de apoio ficam em 2 colunas com gap de 16 px (`layout.gapSmall`). Com um número
    ímpar de cards, o último ocupa as 2 colunas. Cards da mesma linha têm a mesma altura, e o
    Panorama preenche a altura da linha.
12. Com mais de 4 cards de tarefa, a grade mostra os 4 primeiros e depois a linha
    "Mais N tarefas", com N igual aos cards omitidos.
13. Com o grupo 1 vazio, o herói é o card "Tudo em dia" no tom positive (critério 22).
14. Abaixo de 768 px a grade tem uma coluna, com o herói primeiro. De 768 px para cima, o apoio
    fica em 2 colunas. O menu (trilho no tablet, MenuDrawer pela direita no mobile) e o drawer em
    página cheia abaixo de 768 px seguem o comportamento existente do `Page` e do `Drawer`.
15. Quando um card sai da grade, ele some com fade de 200 ms e a grade se reorganiza. Com
    `prefers-reduced-motion: reduce`, nada anima.

### Slice 4: Card "GCs com relatório atrasado" (Administrador)

16. Com o perfil de papel `admin`, `/home` carrega o conjunto de atrasados uma vez ao montar. Não
    há atualização automática. A página recarrega o card depois que o modal de cobrança
    (`report-nudge`) informa que enviou.
17. Enquanto os dados não chegam, a grade mostra o skeleton do herói (critério 7) e dois
    skeletons de apoio, como no frame MISC 1.1 (831:136206). Em nenhum momento aparece "0"
    antes da resposta.
18. O conjunto de atrasados reúne os GCs com pelo menos um item `situacao: 'atrasado'` nas
    respostas de `GET /admin/conformidade?semana=<domingo>`, nas últimas K semanas fechadas
    (Unresolved 3). Cada GC aparece uma vez. O total de itens atrasados do GC é o número de
    relatórios devidos, e o maior `diasAtraso` é o atraso do GC. A regra de atraso é a do backend
    (Unresolved 1).
19. Com N ≥ 1 GCs atrasados, o herói fica no tom danger e mostra:
    - o número N;
    - o título "GCs com relatório atrasado";
    - o contexto "Esta semana: {gcsEntregues} de {totalGcs} entregaram", com os `kpis` da semana
      atual;
    - chips dos 3 primeiros GCs, do maior atraso para o menor, no formato "{nome do GC} ·
      {sufixo}" (Unresolved 4), e "+{N−3}" quando N > 3;
    - o link "Ver os N";
    - o CTA primário "Cobrar todos".
20. O chip de um GC com mais de 14 dias de atraso tem o texto em `text/danger`. A ordem dos
    chips não muda por isso.
21. O clique no número ou em "Ver os N" abre o drawer "GCs com relatório atrasado" (slice 5) com
    exatamente os N GCs contados. "Cobrar todos" abre o modal em lote de `report-nudge` com esses
    mesmos N GCs.
22. Com N = 0, o herói é "Tudo em dia", no tom positive e sem CTA. O contexto é "{gcsEntregues}
    de {totalGcs} relatórios entregues nesta semana". Quando `gcsEntregues` é 0, o contexto é
    "Nenhum GC se reuniu ainda nesta semana" (Unresolved 9).
23. Se qualquer chamada do conjunto falhar (5xx, rede ou corpo inválido), o card fica no estado
    de erro (critério 6) na posição dele e o resto da página continua funcionando. Nenhum toast
    aparece. "Tentar novamente" refaz só as chamadas desse card.
24. Com papel diferente de `admin` (`secretaria`, `lider` ou `null`), `/home` não chama
    `/admin/conformidade` e não renderiza o card. Abaixo do banner aparece o conteúdo do
    Unresolved 6.
25. Se o backend responder 403 ao conjunto (papel no token diferente do decodificado), o card
    não é renderizado e nenhum toast aparece. O resultado é o mesmo do critério 24.

### Slice 5: Drawer "GCs com relatório atrasado"

26. O drawer abre pela direita, com o `Drawer` do DS em `mode="modal"`. O título é "GCs com
    relatório atrasado" e a contagem N fica no header no desktop e no tablet, mas não no mobile
    (Unresolved 7). Fechar devolve o foco ao controle que abriu o drawer.
27. Cada linha é um `ListItem` com:
    - o ícone `diversity_3`;
    - o nome do GC;
    - o subtítulo "{nomeLider} · {sufixo}", com a mesma regra de sufixo e de `text/danger` dos
      chips;
    - o botão "Cobrar", sem ícone, que abre o modal de um GC de `report-nudge`.

    A ordem é do maior atraso para o menor. O rodapé do drawer tem o botão "Cobrar todos", que
    abre o modal em lote com todas as linhas.

28. O campo "Buscar por nome", no topo do corpo do drawer, filtra as linhas cujo nome do GC ou
    do líder contém o texto digitado, sem diferenciar maiúsculas de minúsculas. Apagar o texto
    devolve todas as N linhas.
29. Uma linha cujo GC não tem `idRelatorio` em nenhum dos itens atrasados não tem o botão
    "Cobrar", mas continua contada (Unresolved 8). Quando o GC tem mais de um item atrasado
    com `idRelatorio`, o `reportId` passado ao modal de cobrança é o do item mais antigo
    (`.tasks/report-nudge.md`, critério 14; o modal envia o `reportId` que recebe).
30. Se a busca não encontrar nada, o corpo do drawer mostra o `EmptyState` do DS (Unresolved 11)
    e o rodapé continua visível.

## States

```mermaid
stateDiagram-v2
    [*] --> Carregando: /home montada com papel admin (16, 17)
    Carregando --> ComAtrasados: N ≥ 1 (19)
    Carregando --> TudoEmDia: N = 0 (22)
    Carregando --> Erro: alguma chamada falha (23)
    Carregando --> Oculto: 403 (25)
    Erro --> Carregando: Tentar novamente (23)
    ComAtrasados --> Carregando: modal de cobrança enviou (16)
    TudoEmDia --> TudoEmDia: existing - sem ação no card
```

## Out of scope

- **Card "Solicitações para aprovar", drawer de solicitações e página [INÍCIO] Solicitações.**
  O `ibfc-server` não tem solicitações de perfil nem de GC (contrato C4).
- **Card "Aniversariantes hoje", WhatsApp e "parabenizado".** Não há endpoint (contrato C3).
- **Panorama na página e os drawers dos indicadores** (Presença média, Muitas faltas,
  Participantes, Novos membros, Membros sem GC, Visitantes na semana). Não há endpoint (contrato
  C5). O componente fica pronto (critérios 8 e 9).
- **Perfil Mentor e "Mentor sem carteira".** O backend não tem papel `mentor` nem carteira
  (contrato C1).
- **"Cobrado hoje por {nome}", "Todos cobrados hoje", co-mentoria e "· 1 cobrado hoje".** O
  backend não expõe a leitura de cobranças (contrato C2). Depois de cobrar, o card volta ao
  estado padrão quando é recarregado.
- **Card "Relatórios em dia" com "· 2 ainda vão se reunir" e o link "Ver GCs".** O backend não
  diz quem ainda vai se reunir, e a lista de GCs está "Em construção".
- **Chip ou avatar abrindo "o item".** Não existe página ou drawer de detalhe do GC; nesta task
  os chips não são interativos.
- **Badge "10" no item Início do SideMenu e os itens do menu do Figma** (sem Ensino, Gestão e
  Ministérios). Isso pertence à navegação do shell e a semântica do número não está definida.
- **Bloquear o papel `lider` no Painel** ("Líder não acessa o Painel"). Isso pertence à feature
  [ACESSO] Login, senha e convite.
- **Resumo por WhatsApp.** Está fora no próprio Figma ("Escopo").

## Observable

| Surface                       | Decision                         | Landing                                                                                 |
| ----------------------------- | -------------------------------- | --------------------------------------------------------------------------------------- |
| screen `/home` (admin)        | loading                          | 17                                                                                      |
| screen `/home` (admin)        | empty (0 atrasados)              | 22                                                                                      |
| screen `/home` (admin)        | error                            | 23                                                                                      |
| screen `/home`                | unauthorised (papel ≠ admin)     | 24, 25; Unresolved 6                                                                    |
| screen `/home`                | density and ordering             | 10, 11, 12, 14                                                                          |
| screen `/home`                | destructive action confirms      | n/a: nada destrutivo; a cobrança é confirmada no modal de `report-nudge`                |
| screen `/home`                | banner sem perfil                | 3                                                                                       |
| drawer atrasados              | empty (busca sem resultado)      | 30; Unresolved 11                                                                       |
| drawer atrasados              | loading                          | n/a: abre com o conjunto já carregado pelo card                                         |
| drawer atrasados              | error                            | n/a: não faz requisição própria                                                         |
| drawer atrasados              | ordering                         | 27                                                                                      |
| drawer atrasados              | unauthorised                     | n/a: só abre a partir do card, que só existe para admin                                 |
| componentes locais            | estados default, erro e skeleton | 5, 6, 7, 8, 9                                                                           |
| route handler BFF do conjunto | error shape and codes            | existing: `relayError` em `lib/server/backend.ts` (401 sessão expirada, demais relayed) |
| route handler BFF do conjunto | who may call it                  | existing: sessão (`sessionFetch`) + guard `admin` do backend                            |

## Swept

- validation: 28 (a busca é a única entrada; texto livre, sem formato a validar)
- failure modes: 23
- idempotency and retry: 23 (o retry só repete GETs; a idempotência da cobrança está em `report-nudge`)
- authorization: 24, 25; existing: `verifySession` na página, `proxy.ts` e `PapeisGuard` `admin` no backend
- concurrency and ordering: n/a: página só de leitura, com uma carga por card por vez ("Tentar
  novamente" só existe no estado de erro, sem requisição em voo)
- data lifecycle: n/a: nada é gravado pelo Início
- external-dependency failure: 23 (falha em qualquer uma das K+1 chamadas semanais leva o card
  inteiro ao erro)
- state transitions: 16, 17, 19, 22, 23, 25 (diagrama em States)
- observability: n/a: o backoffice não tem telemetria; a falha é visível no card (23) e o
  `apiFetch` hoje registra só via toast, que aqui fica suprimido

## Impact

| Front       | What changes                                                                                                                                                                                                |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| domain      | novo termo: `LateGroup`, um GC com ≥ 1 relatório `atrasado` nas últimas K semanas, com contagem e maior atraso. Vive no BFF do Início.                                                                      |
| domain      | termo existente: `UNDER_CONSTRUCTION_SECTIONS` perde `home`. `buildNavigation` e `[section]/page.tsx` ramificam nele; o leaf "Início" continua apontando para `/home`.                                      |
| domain      | termo existente: destino pós-login era `/people` e passa a ser `/home`. Quem ramifica hoje: `app/actions/auth.ts`, `app/page.tsx`, `proxy.ts` e os specs `auth.spec.ts`, `page.spec.tsx` e `proxy.spec.ts`. |
| HTTP client | `apiFetch` sempre faz toast de erro (`lib/http.ts`). O card precisa de erro só inline (23 e 25), então o cliente ganha uma forma de não fazer toast nessa chamada, mantendo o redirect no 401.              |
| stored data | nada a migrar                                                                                                                                                                                               |

## Decided

| Decision                                   | Shape                                                                                                                                                                                            | Alternative rejected                                                                                            |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| None: tudo aqui é reversível dentro do app | os componentes ficam locais em `apps/backoffice`, como pede o Figma ("Componentes locais … Candidatos ao Lamb"); o BFF e a janela de K semanas são internos e somem quando o contrato C2 existir | levar os componentes para `@church/ui`, o que publicaria em todos os apps componentes que ainda não são do Lamb |

## Sources

- Figma IBFC · Backoffice, página **🟡 [INÍCIO] Início** (`HQ5Vfbwug9vzIskrlSIXJW`, 796:40475).
  **Binding para a interface.** Telas:
  - desktop 829:161288 (admin, dia comum);
  - drawer 831:92341;
  - MISC 831:136206 (carregando), 831:137655, 831:138316 e 831:138992 (erros), 831:144127 e
    831:144830 (resolvidos);
  - tablet 829:162012 e mobile 829:162946;
  - componentes 796:40943, 796:40961, 796:40962 e 796:40978.

  A transcrição literal das notas para o dev está em
  `/tmp/claude-1000/s/835271692465/scratchpad/home-notes.md` (efêmera). As linhas que decidem
  estão copiadas abaixo.

- "Comece por aqui" (796:40493), literal:
  - "Card = tipo de tarefa, nunca módulo; só existe quando há algo a fazer ou está 'feito hoje'
    ou 'resolvido'. Ordem: pendentes (atrasados → solicitações → aniversariantes), resolvidos,
    Panorama."
  - "Herói = primeira tarefa pendente, largura total. Apoio em 2 colunas, gap 16; ímpar, o último
    ocupa as 2. Até 4 cards de tarefa; o resto vira 'Mais N tarefas'. Grupo 1 vazio: herói 'Tudo
    em dia'."
  - "Número, 'Ver os N' e indicador abrem o drawer em modo lista com exatamente o conjunto
    contado."
  - "Carregando com esqueleto (nunca '0'); erro por card ou por indicador, com 'Tentar
    novamente'; Panorama em 'Coletando dados' sem histórico."
  - "Banner no lugar do page header (template sem ◆ Type=Hero)."
- Notas para o dev, literal:
  - 829:161991: "Atraso longo (> 14 dias): chip em text/danger." / "Atualiza ao carregar e depois
    de cada ação. Sem atualização automática."
  - 831:95300: "Lista = exatamente o conjunto contado no card; o número do header é o total (no
    mobile o header não mostra a contagem)." / "Busca: placeholder 'Buscar por nome', filtra GC e
    líder."
  - 831:136829: "Banner (data e saudação) aparece na hora; não depende da API."
  - 831:139702: "Erro geral: cada card mostra o próprio erro (não há tela de erro única)."
  - 831:146857: "Tudo em dia (admin e mentor): '64 de 64 relatórios entregues nesta semana'."
  - 831:100046 e 831:135185: "Transição: fade de 200 ms e a grade se reorganiza; com reduced
    motion, nada anima."
- Escopo: dono, 2026-12-14 (chat, sem endereço), resposta "Front + contrato (Recommended)" e
  "Tarefa separada, antes (Recommended)" para a cobrança.
- `docs/backend/ibfc-server.md` §7 (`GET /admin/conformidade`) e
  `ibfc-server/src/core/domain/services/PrazoRelatorio.service.ts:23-38` (regra de atraso
  real).

This task is the record of decision. If a linked document diverges, ask before building.

## Unresolved

| #   | Kind           | Question                                                                                                                                                                                                                                                       | Until answered                                                                                                                                                    |
| --- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | blocks go-live | A regra do produto ("atrasado começa no dia seguinte à reunião sem relatório") não existe no backend. No backend, o relatório só fica atrasado a partir da quinta depois do sábado da semana. Decide: Lucas com o Denis, e o backend implementa (contrato C2). | Critério 18 usa `situacao: 'atrasado'` do backend; a contagem difere do que o design promete.                                                                     |
| 2   | open           | Perfil acumulado (administrador que também é mentor). Está "❓" no Figma.                                                                                                                                                                                      | Sem papel mentor, não se aplica nesta task.                                                                                                                       |
| 3   | open           | Quantas semanas fechadas olhar para trás (K) enquanto o contrato C2 não existe?                                                                                                                                                                                | K = 4 (da semana −1 à −4); atrasos mais antigos não são contados.                                                                                                 |
| 4   | open           | Regra do sufixo do chip ("há 3 semanas", "2 relatórios" ou "desde ter").                                                                                                                                                                                       | ≥ 2 relatórios devidos dá "N relatórios"; senão, `diasAtraso` ≥ 7 dá "há ⌊dias/7⌋ semana(s)"; senão, "desde {dia da semana abreviado do primeiro dia de atraso}". |
| 5   | open           | Faixas da saudação.                                                                                                                                                                                                                                            | 05:00–11:59 "Bom dia", 12:00–17:59 "Boa tarde" e o resto "Boa noite".                                                                                             |
| 6   | open           | O que `/home` mostra abaixo do banner para secretaria, líder ou sem papel enquanto os cards deles não têm endpoint?                                                                                                                                            | O `UnderConstruction` existente ("Em construção"), e nunca "Tudo em dia", que seria falso.                                                                        |
| 7   | open           | Contagem no header do drawer: a nota 831:95300 pede, mas o frame 831:92341 não tem a camada.                                                                                                                                                                   | Mostra N no header no desktop e no tablet.                                                                                                                        |
| 8   | open           | GC atrasado sem `idRelatorio` (o relatório nunca foi gerado) não pode ser cobrado pelo backend.                                                                                                                                                                | Linha sem "Cobrar", contada no N e fora do lote.                                                                                                                  |
| 9   | open           | Copy do "Tudo em dia" quando nem todos entregaram (por exemplo 61 de 64) e o critério de "nenhum GC se reuniu".                                                                                                                                                | Critério 22: "{entregues} de {total} relatórios entregues nesta semana"; `gcsEntregues = 0` dá "Nenhum GC se reuniu ainda nesta semana".                          |
| 10  | open           | Largura do drawer no tablet: o Figma do Início diz 514 e o `Drawer` do DS usa 620 (`size.drawerTablet`).                                                                                                                                                       | Fica a do DS (620).                                                                                                                                               |
| 11  | open           | Copy do estado vazio da busca no drawer.                                                                                                                                                                                                                       | `EmptyState` com "Nenhum GC encontrado".                                                                                                                          |
| 12  | open           | Stories para os componentes locais: o backoffice não tem Storybook.                                                                                                                                                                                            | Só specs; as stories entram quando o componente for para o Lamb.                                                                                                  |
| 13  | open           | Destino de "Mais N tarefas" (link, expansão ou drawer).                                                                                                                                                                                                        | Linha de texto sem interação; com o escopo atual nunca há mais de 1 card de tarefa.                                                                               |
