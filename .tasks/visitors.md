# Visitantes no Painel: lista, detalhe, cadastro, edição e aviso de duplicata

> Build this with **tlc-implement**.
> Every criterion below becomes a check with a proof, referenced by its number. Nothing under
> `Unresolved` gets settled while building.
>
> Tudo é feito e commitado na `main`, sem branch nem PR: o projeto ainda não está no ar. A tela
> roda sobre o mock (`.tasks/dev-mock-environment.md`); o backend real só a atende depois do
> contrato `docs/backend/ibfc-server-visitantes.md`.

## Intent

O App do líder registra visitantes nos GCs, mas no Painel ninguém os vê: a aba Visitantes de
`/people?tab=visitors` mostra só "Em construção" (`app/(panel)/people/page.tsx`,
`UnderConstruction`). A secretaria não tem onde ver todos os visitantes, cadastrar quem chega pelo
culto nem perceber que está criando um cadastro duplicado. Evidência, segundo o Figma ("Comece por
aqui", 736:34): "O App do líder registra visitantes nos GCs; a secretaria precisa ver todos num
lugar, cadastrar quem chega pelo culto e não criar cadastros duplicados." O `ibfc-server` não
oferece nada disso: o único `GET /admin/visitantes` é uma fila de revisão que o produto decidiu
não ter no Painel.

Com esta task pronta, Administrador e Secretaria abrem a aba Visitantes e veem a lista paginada,
com busca e filtros na URL, o drawer de detalhe, o cadastro em modal com aviso de possível
duplicata por telefone ou e-mail e a edição no próprio drawer, em desktop, tablet e mobile, como a
página Figma **🟡 [PESSOAS] Visitantes** (736:20). Tudo consome o contrato proposto, que o mock
responde.

59 criteria in 8 slices · 6 one-way doors · 13 open, of which 0 block; Unresolved 1 answered

## Criteria

### Lista de visitantes (desktop, Figma 786:33132)

1. Dada uma sessão de admin ou secretaria, quando o usuário abre `/people?tab=visitors`, a aba
   mostra uma `Section` "Lista de visitantes" com uma tabela de colunas, nesta ordem, "Visitante",
   "Telefone", "Primeira visita", "GC" e "Ações", 10 linhas por página.
2. Cada linha mostra: em Visitante, o avatar com as iniciais e o nome; em Telefone, o número no
   formato `(51) 98930-9158`; em Primeira visita, a data `dd/mm/aaaa`; em GC, o nome do GC com a
   rede na segunda linha.
3. Quando o visitante não tem GC, a coluna GC mostra a tag neutra "Sem GC".
4. Quando o visitante tem `possivelDuplicata: true`, a célula Visitante mostra a sublinha
   "Possível duplicata" sob o nome.
5. A lista vem ordenada pela primeira visita, a mais recente primeiro (ordem do contrato §2).
6. O rodapé mostra o paginador completo do DS: "Linhas:", a contagem no formato
   "1–10 de 60 itens", as páginas e "Ir para página:".
7. A barra da section mostra, da esquerda para a direita, a busca com placeholder
   "Nome ou telefone", os filtros "GC: Todos" e "Data: Qualquer data" e, no fim, o botão
   "Adicionar visitante" com o ícone `person_add`.
8. Quando o usuário digita na busca, a lista é refeita com `busca` = o texto, e a URL ganha
   `?search=<texto>`; um nome ou parte dos dígitos do telefone encontra o visitante.
9. Quando o usuário escolhe um GC no filtro, a lista é refeita com `idGc` e a URL ganha
   `?group=<id>`; "Todos" tira o parâmetro.
10. Quando o usuário escolhe uma opção do filtro Data, a lista é refeita com
    `primeiraVisitaDe` e a URL ganha `?first-visit=<opção>`; "Qualquer data" tira o parâmetro.
11. Quando o usuário troca de página, a URL ganha `?page=<n>`; abrir a URL com `search`, `group`,
    `first-visit` e `page` mostra a lista já buscada, filtrada e na página.
12. Mudar busca ou filtro volta para a página 1.
13. Clicar em qualquer ponto da linha, ou Enter com a linha em foco, abre o drawer de detalhe
    daquele visitante.
14. O botão ⋮ de Ações abre um menu com "Ver detalhes" e "Editar"; "Ver detalhes" abre o drawer
    em leitura e "Editar" abre o drawer já em edição.

### Estados da lista (Figma 791:24509, 791:25248, 791:22853)

15. Enquanto a lista carrega, a section mostra o spinner centralizado com o rótulo acessível
    "Carregando visitantes…", e busca, filtros e "Adicionar visitante" continuam à mostra.
16. Se a lista falha, a section mostra o estado de erro com o título
    "Não foi possível carregar os visitantes.", a descrição
    "Não foi possível conectar. Verifique sua internet." e o botão "Tentar de novo", que refaz só
    a lista. Nenhum toast aparece.
17. Quando a busca não encontra ninguém, a section mostra o estado vazio com o ícone `search_off`,
    o título "Nenhum visitante encontrado para '<termo>'." e os botões "Limpar busca", que limpa a
    busca, e "Cadastrar pessoa", que abre o modal Adicionar visitante. Tabela e paginador somem.
18. Quando um filtro, sem busca, não encontra ninguém, a section mostra o estado vazio com o ícone
    `filter_alt_off`, o título "Nenhum visitante com esses filtros.", a descrição
    "Remova o filtro para ver todos os visitantes." e o botão "Limpar filtros", que tira GC e Data.

### Drawer de detalhe (Figma 789:37519, 789:40640)

19. Quando o drawer abre, a URL ganha `?detail=<idPessoa>`; abrir a URL com `detail` abre o
    drawer daquele visitante sobre a lista.
20. O header mostra ‹ ›, o título "Detalhes do visitante", a posição "N de total" do visitante na
    lista filtrada (ex.: "17 de 60") e, à direita, "Editar" e o × de fechar.
21. ‹ e › abrem o visitante anterior e o seguinte na ordem da lista filtrada, inclusive passando
    para a página vizinha; a posição acompanha e ‹ fica desabilitado no primeiro, › no último.
22. A identidade mostra o avatar com as iniciais, o nome, o selo azul "Novo" quando `novo` é
    `true`, a linha "<bairro> · <cidade>" (só o que existir) e o botão "WhatsApp", que abre
    `whatsappUrl` em nova aba e não aparece quando ele é `null`.
23. Os atributos mostram "Primeira visita" (`dd/mm/aaaa`), "Visitas" (`totalVisitas`),
    "Chegou por" ("Registro pelo App" quando `origem` é `app`, senão "Sem registro") e
    "GC de interesse" (o nome do GC, ou "Sem GC" em texto secundário).
24. A seção "Histórico de visitas" mostra o contador e uma tabela "Data", "Onde", "Registrado por";
    Onde é o nome do GC para `local: 'gc'`, "Culto" para `culto` e "Registrada pelo App" para
    `app`. "Recolher" fecha e reabre a seção.
25. As seções "Observações" e "Arquivos" aparecem com contador "0" e os textos "Sem observações."
    e "Nenhum arquivo anexado.".
26. Quando `possivelDuplicataDe` existe, um alerta de atenção Inline logo abaixo da identidade
    diz "Possível duplicata de <nome>" com a ação "Abrir cadastro", que troca o drawer para o
    cadastro do outro visitante sem fechar.
27. Esc ou × fecha o drawer, tira `detail` da URL e devolve o foco à linha que o abriu.
28. Se o visitante do `detail` não existe (204), o drawer não abre, `detail` sai da URL e o toast
    "Visitante não encontrado." aparece.

### Adicionar visitante (Figma 791:5319, 791:6468, 791:7341)

29. "Adicionar visitante" (e "Cadastrar pessoa") abre o modal "Adicionar visitante" de 560 px sobre
    a lista, e a URL ganha `?modal=add-visitor`; abrir a URL com `modal=add-visitor` abre o modal.
30. O modal tem, nesta ordem: "Nome" (placeholder "Nome e sobrenome"), "Telefone"
    ("(51) 99999-9999"), "E-mail" com "Opcional" ("nome@email.com"), "Bairro" com "Opcional"
    ("Ex.: Centro"), "Primeira visita" (data, só a ajuda do DS "Use dia, mês e ano.", dono
    2026-12-15) e "GC" com "Opcional"
    (select, placeholder "Sem GC"); rodapé "Cancelar" e "Cadastrar visitante".
31. Os rótulos de Nome, Telefone e Primeira visita aparecem sem asterisco.
32. Primeira visita abre preenchida com a data de hoje no fuso da igreja.
33. O select GC lista os GCs ativos de `GET /admin/grupos-crescimento`, cada um com a rede na
    descrição da opção, e a opção "Sem GC" no topo.
34. Se o usuário clica "Cadastrar visitante" com Nome, Telefone ou Primeira visita vazios, cada
    campo vazio mostra o erro ("Informe o nome.", "Informe DDD e número.",
    "Informe a data da primeira visita.") e o foco vai para o primeiro campo com erro; o botão
    nunca fica desabilitado por campo vazio.
35. Se Primeira visita é uma data futura, o envio não acontece e o campo mostra
    "A primeira visita não pode ser no futuro.".
36. Durante o envio, o botão mostra "Cadastrando…" e fica bloqueado.
37. Quando o cadastro dá certo, o modal fecha, `modal` sai da URL, o toast positivo
    "Visitante cadastrado." aparece por 4 s só com o título e a lista é recarregada, com a
    contagem do paginador somando 1.
38. Se o envio falha, o modal continua aberto com os dados, e um alerta negativo no topo diz
    "Não foi possível cadastrar. Tente de novo.".
39. Cancelar, × ou Esc fecham o modal e tiram `modal` da URL.

### Possível duplicata no cadastro (Figma 791:17952, 791:19001)

40. Quando o usuário sai do campo Telefone ou E-mail com valor, o modal consulta
    `GET /admin/visitantes/duplicatas`; se há correspondência, um alerta de atenção Stacked no
    topo do corpo diz "Já existe um visitante com este telefone: <nome> (<GC>, primeira visita
    <dd/mm/aaaa>)." com as ações "Abrir cadastro" e "Cadastrar mesmo assim".
41. Enquanto o alerta de duplicata está à mostra, "Cadastrar visitante" fica desabilitado.
42. "Cadastrar mesmo assim" envia com `aceitarDuplicata: true`; o novo visitante aparece na lista
    com a sublinha "Possível duplicata".
43. "Abrir cadastro" de uma duplicata visitante fecha o modal e abre o drawer do cadastro
    existente (URL com `detail`, sem `modal`).
44. Se o `POST` responde 409 `PossivelDuplicataException`, o modal mostra o mesmo alerta com a
    `duplicata` da resposta.
45. Mudar o valor de Telefone ou E-mail tira o alerta até a próxima saída do campo.

### Editar visitante (Figma 791:15030, 791:16275)

46. "Editar" no drawer troca o conteúdo do drawer pelo formulário, sem modal: header
    "Editar visitante" sem ‹ › nem posição, grupo "Contato" (Nome, Telefone, E-mail, Bairro) e
    grupo "Visita" (Primeira visita, GC), com os valores atuais.
47. Os campos seguem os rótulos, placeholders, mensagens de erro e regra de data futura do
    cadastro (30, 31, 34, 35).
48. O rodapé mostra "Cancelar" e "Salvar alterações"; durante o envio, "Salvar alterações" fica
    bloqueado.
49. Quando salva, o drawer volta para a leitura com os dados novos, o toast positivo
    "Alterações salvas." aparece só com o título e a linha da lista reflete a mudança.
50. Se o salvar falha, o drawer continua em edição com os dados e o toast de erro do `apiFetch`.
51. Cancelar sem alteração volta para a leitura; com alteração, pede confirmação antes de
    descartar.

### Tablet e mobile (Figma "Padrão por breakpoint", 736:34 regra 7)

52. No tablet, a barra fica numa linha (busca, "Filtros", "Adicionar visitante") e a tabela mostra
    5 colunas; o drawer usa a largura de tablet do DS e o modal, 560.
53. No mobile, a lista é a card list do DS (`TableCardList`), a busca vem com o filtro só ícone,
    "Adicionar visitante" vira o FAB só ícone, o detalhe abre em página cheia e o modal, em tela
    cheia.

### Mock e BFF

54. Em dev, o mock responde as 6 rotas do contrato (`GET /admin/visitantes`,
    `GET /admin/visitantes/:idPessoa`, `GET /admin/visitantes/duplicatas`,
    `POST /admin/visitantes`, `PATCH /admin/visitantes/:idPessoa`,
    `GET /admin/grupos-crescimento`) com os formatos, códigos e mensagens da proposta.
55. O seed do mock tem 60 visitantes sintéticos (`Visitante Exemplo NN`, e-mails
    `@example.test`), 59 com telefone `119800000NN` e um com o telefone de um membro do seed
    (dono, 2026-12-15), ao menos um sem GC e um com `possivelDuplicataDe`.
56. Com o seed intacto, a aba em dev mostra "1–10 de 60 itens".
57. O backoffice expõe essas rotas pelo BFF (`/api/visitors…`, `/api/groups`), com a sessão do
    `sessionFetch`; um 403 do backend chega à tela como o toast "Sem permissão para realizar
    esta ação.".
58. Sempre, os dados de visitante só passam pelo BFF; nenhum chega ao log, a um fixture real ou à
    URL além do `idPessoa` e do texto de busca que o próprio usuário digitou.
59. Sempre, cada resposta do mock passa nos leitores do BFF de visitantes (spec de contrato, como
    `mock/contract.spec.ts`).

## States

```mermaid
stateDiagram-v2
    [*] --> Lista
    Lista --> Leitura: clique na linha / ?detail (13, 19)
    Lista --> Cadastro: Adicionar visitante / ?modal (29)
    Leitura --> Leitura: ‹ › (21) / Abrir cadastro (26)
    Leitura --> Edicao: Editar (46)
    Lista --> Edicao: ⋮ Editar (14)
    Edicao --> Leitura: salvo (49) / Cancelar (51)
    Leitura --> Lista: Esc ou × (27)
    Cadastro --> Lista: cadastrado (37) / Cancelar (39)
    Cadastro --> Leitura: Abrir cadastro da duplicata (43)
```

## Out of scope

- Visão do Mentor (Figma 789:35013) - o backend não tem o papel `mentor`; vai para o contrato
  (decisão do dono, 2026-12-15).
- Mesclar duplicata (Questão 9), tornar membro (Questão 10) e inativar visitante - fora da V1 no
  próprio Figma (736:34, Escopo).
- Conteúdo de Observações e Arquivos - o Figma só desenha o vazio e não há formato de item.
- Menu "Mais" do header do drawer - não desenhado; não é renderizado.
- Itens do menu lateral (o Figma lista Membros, Visitantes e GCs, sem Ministérios) e título da
  página - continuam os de `.tasks/backoffice-shell-navegacao.md`.
- Mudança no formulário de Membros.

## Observable

| Surface                  | Decision                                | Landing                                                            |
| ------------------------ | --------------------------------------- | ------------------------------------------------------------------ |
| screen lista             | default state, density, ordering        | 1, 2, 5, 6                                                         |
| screen lista             | empty state (busca, filtro)             | 17, 18                                                             |
| screen lista             | empty state sem nenhum visitante        | Unresolved 9                                                       |
| screen lista             | loading                                 | 15                                                                 |
| screen lista             | error                                   | 16                                                                 |
| screen lista             | unauthorised (lider)                    | 57                                                                 |
| screen drawer            | default                                 | 20, 22–25                                                          |
| screen drawer            | not found                               | 28                                                                 |
| screen drawer            | loading e erro do detalhe               | Unresolved 10                                                      |
| screen modal Adicionar   | validation, submitting, error, success  | 34–38                                                              |
| screen drawer edição     | destructive action confirms (descartar) | 51; texto em Unresolved 8                                          |
| screen todas             | breakpoints                             | 52, 53                                                             |
| API BFF `/api/visitors…` | response and error shape                | existing - `relayError` / `{ message }` do BFF, `apiFetch`         |
| API contrato (backend)   | response, error shape, quem chama       | 54; `docs/backend/ibfc-server-visitantes.md`                       |
| API contrato             | versioning, rate limit                  | n/a - contrato interno entre BFF e backend, sem consumidor externo |
| copy                     | duplicata de e-mail ou de membro        | Unresolved 5                                                       |

## Swept

- validation: 34, 35
- failure modes: 16, 38, 50
- idempotency and retry: 36, 48 (envio bloqueado enquanto em voo); "Tentar de novo" 16
- authorization: 57; admin e secretaria pelo contrato §1
- concurrency and ordering: Unresolved 11 (resposta de busca antiga chegando depois da nova)
- data lifecycle: n/a - o Painel não apaga nem inativa visitante (Out of scope)
- external-dependency failure: 16, 38, 50; backend sem o contrato em prod cai em 16 (Unresolved 1 respondido: só há dev)
- state transitions: 13, 14, 19, 29, 37, 43, 46, 49, 51
- observability: n/a - nada além do log do mock em dev; dado sensível não vai a log (58)

## Impact

| Front         | What changes                                                                                                                                               |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| domain        | new term: visitante (`Visitor` no código), pessoa com primeira visita e sem vínculo de membro; vive em `types/visitors`                                    |
| domain        | existing term: aba `visitors` de `/people` deixa de mostrar `UnderConstruction`                                                                            |
| domain        | existing term: `GET /admin/visitantes` muda de fila de revisão para a lista completa (contrato §1); nada no front consome a fila                           |
| UI            | primeira tela do backoffice com estado na URL (`search`, `group`, `first-visit`, `page`, `detail`, `modal`); Membros guarda drawer e modal em estado React |
| design system | rótulo obrigatório sem asterisco (31): o `TextField` hoje põe "\*" por padrão (`optional=false`, `Label.tsx:94`) - ver Decided e Unresolved 7              |
| mock          | seed e handlers ganham visitantes e GCs; `MOCKED_ROUTES` passa de 12 para 18                                                                               |
| docs          | `docs/backend/ibfc-server-visitantes.md` (novo); `docs/backend/ibfc-server.md` §7 ganha um aviso de que a fila será substituída                            |
| stored data   | nothing to migrate - o mock é em memória                                                                                                                   |

## Decided

| Decision                                                        | Shape                                                                                                                                                                                  | Alternative rejected                                                                                                                                                                                                |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Tela inteira sobre o mock + contrato proposto                   | `docs/backend/ibfc-server-visitantes.md` §2–§6                                                                                                                                         | Ligar só o que o `ibfc-server` tem (padrão do Início): a fila de revisão contradiz o Figma ("Não existe fila de revisão de visitante no Painel") e nada mais existe; a aba ficaria vazia (dono, 2026-12-15)         |
| Contrato de visitantes                                          | `GET /admin/visitantes` (substitui a fila), `GET /admin/visitantes/:idPessoa`, `GET /admin/visitantes/duplicatas`, `POST` e `PATCH /admin/visitantes`, `GET /admin/grupos-crescimento` | Rotas novas ao lado da fila (`/admin/visitantes/todos`): duas listas de visitantes com nomes parecidos, uma delas sem consumidor                                                                                    |
| Checagem de duplicata em rota própria e de novo no `POST` (409) | `GET /admin/visitantes/duplicatas?telefone=                                                                                                                                            | email=`+`aceitarDuplicata` no body                                                                                                                                                                                  | Só no `POST`: o Figma pede o aviso ao sair do campo, antes de enviar |
| Estado da tela na URL, em inglês                                | `?search=`, `?group=`, `?first-visit=`, `?page=`, `?detail=<idPessoa>`, `?modal=add-visitor`                                                                                           | Os nomes do Figma (`?busca=`, `?gc=`, `?primeira-visita=`, `?detalhe=`, `?modal=adicionar-visitante`): a regra do repo põe rotas e identificadores em inglês, só o texto lido em pt-BR                              |
| Rótulo obrigatório sem asterisco no DS                          | `TextField`/`Label`: obrigatório = rótulo puro; opcional = "Opcional"                                                                                                                  | Uma prop nova só para Visitantes: duas convenções de obrigatório no mesmo DS; a regra do Figma (Lucas, 15/11/2026) é geral                                                                                          |
| Visitante abre em `/people?tab=visitors`                        | aba de "Gestão de pessoas", CTA no fim da barra da section                                                                                                                             | Página própria "Visitantes" com o CTA no cabeçalho (como a tela desenha): as notas do Figma (789:32147, regra 7) põem o CTA no fim da barra, e a navegação por abas já foi decidida em `backoffice-shell-navegacao` |

## Surface

| Route                               | In                                                                                  | Out                                                                                                        | Status             | Criteria      |
| ----------------------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------ | ------------- |
| `GET /admin/visitantes`             | `busca`, `idGc`, `primeiraVisitaDe`, `primeiraVisitaAte`, `page`, `limit`           | `idPessoa`, `nome`, `telefone`, `primeiraVisita`, `grupoCrescimento`, `possivelDuplicata` + `pagination-*` | 200, 401, 403      | 1–12, 54      |
| `GET /admin/visitantes/:idPessoa`   | `idPessoa`                                                                          | detalhe §3                                                                                                 | 200, 204           | 19–26, 28     |
| `GET /admin/visitantes/duplicatas`  | `telefone` ou `email`, `ignorarIdPessoa`                                            | `idPessoa`, `nome`, `tipo`, `campo`, `nomeGrupoCrescimento`, `primeiraVisita`                              | 200, 204, 400      | 40, 45        |
| `POST /admin/visitantes`            | `nome`, `telefone`, `email`, `bairro`, `primeiraVisita`, `idGc`, `aceitarDuplicata` | detalhe §3                                                                                                 | 201, 400, 409      | 34–38, 42, 44 |
| `PATCH /admin/visitantes/:idPessoa` | os mesmos do POST                                                                   | detalhe §3                                                                                                 | 200, 204, 400, 409 | 46–50         |
| `GET /admin/grupos-crescimento`     | —                                                                                   | `id`, `nome`, `rede`                                                                                       | 200                | 9, 33         |

## Sources

- Figma IBFC · Backoffice (`HQ5Vfbwug9vzIskrlSIXJW`), página **🟡 [PESSOAS] Visitantes**
  (736:20) - **binding for the interface**. Desktop: Lista 786:33132; Detalhe 789:37519 e
  789:40640; Adicionar 791:5319, 791:6468, 791:7341; Ver detalhes 791:12110; Editar 791:15030 e
  791:16275; Duplicata 791:17952, 791:19001, 791:21181, 791:21938; Busca sem resultado 791:22853;
  Carregando e erro 791:24509, 791:25248; Campos obrigatórios 791:26050. Tablet: containers 792:_
  (seção 736:62, 736:110, 736:134); Mobile: 793:_ (736:63, 736:111, 736:135). A copy está nas
  telas e nas notas "Nota para o dev" de cada container; a transcrição literal desta task foi
  feita em 2026-12-15.
- "Comece por aqui" (736:34), linhas que decidem: Escopo "Lista, detalhe, cadastro manual e edição
  de visitantes. Fora da V1: mesclar duplicata (Questão 9), tornar membro (atrás de flag, Questão 10) e inativar visitante." · Quem faz o quê "Administrador e Secretaria veem todos, cadastram e
  editam." · Duplicata "O cadastro checa telefone e e-mail contra visitantes e membros." · Estado na
  URL "Busca, filtros, página, drawer (?detalhe=) e modal (?modal=adicionar-visitante) ficam na
  URL e abrem por link." · Padrão por breakpoint (regra 7) · Estados da lista (regra 8).
- Decisões do dono nesta conversa (2026-12-15), sem endereço: escopo "Front no mock + contrato";
  Mentor "Fora, vai para o contrato".
- `docs/backend/ibfc-server-visitantes.md` - o contrato que o mock responde.
- `docs/backend/ibfc-server.md` §7 - a fila de revisão atual (`GET /admin/visitantes`).

**Divergências do Figma com esta task, para as notas do designer:** parâmetros da URL em inglês
(Decided); o CTA desenhado no cabeçalho da página contra a nota que o põe no fim da barra (segue a
nota); a tela Mentor mostra "Adicionar visitante" contra a nota que o tira; o header de edição não
mostra o nome contra a nota (segue o desenho, 46); o rodapé de edição desenhado como "Salvar,
Cancelar" contra a nota "Cancelar · Salvar alterações" (segue a nota, 48); o selo "Novo" num
cadastro manual na V1 (segue a regra, 22); "Opcional" desenhado sem parênteses contra a nota
"(Opcional)" (segue o DS, sem parênteses); paginação com 1 2 3 para 7 e 3 itens (segue o DS);
"Abrir cadastro" fecha o modal no MISC 1.1 e troca o drawer no MISC 2.2 (as duas, 26 e 43).

This task is the record of decision. If a linked document diverges, ask before building.

## Unresolved

| #   | Kind     | Question                                                                         | Until answered                                                                                                                     |
| --- | -------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 1   | answered | O `ibfc-server` implementa `docs/backend/ibfc-server-visitantes.md`?             | Dono, 2026-12-15: não há produção, só dev; dev roda sobre o json-server e prod aponta para o backend (`lib/server/environment.ts`) |
| 2   | open     | Obrigatórios: Nome, Telefone e Primeira visita (Figma "[A VALIDAR]", Questão 26) | Escrito assim (34)                                                                                                                 |
| 3   | open     | A data da lista é sempre a da primeira visita (Figma "[A VALIDAR]")              | Escrito assim (2, 5)                                                                                                               |
| 4   | open     | Selo "Novo": quantos dias é "primeira visita recente"?                           | O front mostra o que o backend mandar em `novo`; o mock marca os visitantes do App com primeira visita nos últimos 14 dias         |
| 5   | open     | Texto da duplicata para e-mail e para membro ("troca … conforme o caso")         | "Já existe um {visitante\|membro} com este {telefone\|e-mail}: <nome>", com "(<GC>, primeira visita <data>)" só com o que existir  |
| 6   | open     | Opções do filtro Data (só "Qualquer data" está desenhado)                        | "Qualquer data", "Últimos 7 dias", "Últimos 30 dias", "Últimos 90 dias" (`first-visit=7d\|30d\|90d`)                               |
| 7   | answered | Tirar o asterisco vale para todo o DS (Membros e login incluídos)?               | Dono, 2026-12-15: sim, no DS inteiro, `RadioGroup` incluído                                                                        |
| 8   | open     | Texto da confirmação de descarte na edição (51)                                  | Dialog do DS "Descartar alterações?" com "Continuar editando" e "Descartar"                                                        |
| 9   | open     | Estado vazio sem nenhum visitante cadastrado, sem busca nem filtro               | Estado vazio do DS com o título "Nenhum visitante cadastrado." e o botão "Adicionar visitante"                                     |
| 10  | open     | Carregando e erro dentro do drawer de detalhe                                    | Spinner no corpo do drawer; erro com "Não foi possível carregar o visitante." e "Tentar de novo"                                   |
| 11  | open     | Busca a cada tecla ou com espera? Uma resposta antiga pode chegar depois da nova | Espera de 300 ms após a última tecla; só a resposta da busca mais recente é aplicada                                               |
| 12  | open     | Filtro GC deve ter a opção "Sem GC"? O contrato não tem esse parâmetro           | Só "Todos" e os GCs ativos                                                                                                         |
| 13  | open     | "Abrir cadastro" quando a duplicata é um membro: abre o quê?                     | A ação só aparece quando a duplicata é visitante; para membro, só o texto                                                          |
| 14  | open     | Edição também checa duplicata ao sair de Telefone ou E-mail?                     | Não na V1; o `PATCH` pode responder 409, mostrado como o toast de erro                                                             |
