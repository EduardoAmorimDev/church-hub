# Solicitações no Início: aprovar e recusar alterações que chegam do App

> Build this with **tlc-implement**.
> Every criterion below becomes a check with a proof, referenced by its number. Nothing under
> `Unresolved` gets settled while building.
>
> Tudo é feito e commitado na `main`, sem branch nem PR. A tela roda sobre o mock; o backend real
> só a atende depois do contrato `docs/backend/ibfc-server-solicitacoes.md`, escrito no passo 5 de
> `apps/backoffice/docs/screen-workflow.md`, antes do código.

## Intent

Os pedidos de alteração de cadastro se acumulam porque decidir cada um é caro. Evidência, segundo
o Figma ("Comece por aqui", 803:1185): "O InChurch acumulou 961 alterações de perfil pendentes. Sem
ver o que mudou, cada pedido exigia abrir o cadastro e comparar à mão." No `ibfc-server` de hoje é o
oposto: `PATCH /perfil/contato` aplica telefone e e-mail direto, sem ninguém conferir. Quem paga é a
secretaria, que compara à mão ou descobre depois um cadastro errado.

Com esta task pronta, o Início mostra o card de solicitações, que abre um drawer com os pedidos
pendentes, o campo alterado em destaque (Atual → Novo), aprovação na linha com Desfazer, aprovação
em lote, revisão campo a campo, recusa com motivo e histórico, em desktop, tablet e mobile, como a
página Figma **🟡 [INÍCIO] Solicitações** (803:1167). Tudo consome um contrato proposto, que o mock
responde.

67 criteria in 10 slices · 7 one-way doors · 26 open, of which 0 block and 4 block go-live

## Criteria

### Card no Início (Figma 828:33744, 828:39799, 828:44286)

1. Dada uma sessão de admin com solicitações pendentes, `/home` mostra o card "Solicitações para
   aprovar" com o total, o contexto "{p} de perfil · {g} de GC · a mais antiga há {n} dias · {k}
   podem ser aprovadas em lote", o link "Ver as {N}" e a ação "Revisar".
2. Para secretaria o título é "Alterações de perfil para aprovar"; para mentor, "Edições de GC para
   aprovar"; nos dois o contexto é "A mais antiga há {n} dias · {k} podem ser aprovadas em lote".
3. Quando a mais antiga tem mais de 7 dias, o contexto do card usa `text-attention`.
4. Como card de apoio, o card mostra até 3 avatares e "+{resto}"; como card principal, até 3 chips
   "{nome} · {campo}" e "+{resto}".
5. Clicar no número, em "Ver as {N}" ou em "Revisar" abre o drawer, e a URL ganha
   `?drawer=requests`.
6. Com papel `secretaria` ou `mentor`, `/home` mostra o banner e só este card, sem chamar
   `/api/home/late-groups`; com `lider` ou sem papel, continua "Em construção".
7. Se o resumo falha, só este card mostra "Não foi possível carregar" e "Tentar novamente", que
   refaz só o resumo; se o resumo responde 403, o card não aparece.

### Lista de pendentes (Figma 828:33743, 828:39798, 828:44285)

8. O título do drawer é "Solicitações" para admin, "Alterações de perfil" para secretaria e
   "Edições de GC" para mentor; abrir `/home?drawer=requests` abre o drawer direto.
9. O corpo mostra, nesta ordem: a busca "Buscar por nome", "Pendentes · {N}", o checkbox
   "Selecionar os {K} pedidos de um campo", as linhas da mais antiga para a mais nova e
   "Histórico · {H}" recolhido.
10. A linha de um campo mostra o checkbox, o avatar com iniciais, o nome, a idade do pedido, a tag
    do campo com ícone, "Atual" e "Novo" rotulados e os botões "Recusar" (`transparent`) e
    "Aprovar" (`ghost`).
11. O avatar de uma pessoa é um círculo e o de um GC é um quadrado.
12. "pedido por {nome} · " aparece antes da idade em todo pedido de GC e, num pedido de perfil, só
    quando quem pediu é outra pessoa.
13. A idade é "há {n} h" abaixo de 24 horas, "há 1 dia" e "há {n} dias"; acima de 7 dias ela usa
    `text-attention`.
14. A linha de vários campos não tem checkbox, Atual/Novo, "Recusar" nem "Aprovar": mostra uma tag
    por campo e o botão "Revisar {N} campos".
15. No desktop, Atual e Novo ficam lado a lado, menos em Endereço, que fica empilhado na lista.

### Atual → Novo (Figma 827:32470)

16. Só as partes que mudaram recebem `bg-highlight`:

    | Campo      | Atual                                | Novo                                          | Destacado                     |
    | ---------- | ------------------------------------ | --------------------------------------------- | ----------------------------- |
    | telefone   | `(11) 90000-0001`                    | `(11) 98888-0002`                             | `98888-0002`                  |
    | telefone   | `(11) 90000-0001`                    | `(11) 90000-0002`                             | `0002`                        |
    | e-mail     | `pessoa.01@example.test`             | `exemplo.01@example.test`                     | `exemplo.01`                  |
    | nascimento | `18/06/1986`                         | `28/06/1986`                                  | `28`                          |
    | GC         | `Sábado, 17h`                        | `Sábado, 18h`                                 | `18h`                         |
    | endereço   | `Rua Exemplo, 480 · Centro · Cidade` | `Rua Exemplo, 1250, casa 2 · Centro · Cidade` | `1250, casa 2`                |
    | endereço   | `Rua Exemplo, 480 · Centro · Cidade` | `Av. Modelo, 1180 · Norte · Cidade`           | `Av. Modelo`, `1180`, `Norte` |

17. Quando nenhuma parte é igual, o Novo inteiro é destacado.
18. Quando o campo estava vazio, Atual mostra "Não informado" em `text-disabled`.
19. Quando o pedido remove o valor, Novo mostra "Remover {campo}" em `text-danger`, sem destaque.
20. Estado civil com cônjuge mostra "{estado} · com {nome do cônjuge}" e, abaixo, "Aprovar cria o
    vínculo nos dois cadastros.".
21. Quando o campo mudou no Painel depois do pedido, a linha mostra o alerta de atenção "O {campo}
    foi alterado no Painel em {dd/mm}, depois do pedido. Aprovar substitui o valor atual.", com o
    artigo do campo, e Atual mostra o valor de agora.
22. Dia e horário do GC é um campo só, no formato "{Dia}, {17h|19h30}", e conta como um campo para o
    lote.

### Aprovar um pedido (Figma 829:33980, 829:36100)

23. "Aprovar" troca a linha por um alerta positivo "{Campo} de {Nome} aprovado" com "Desfazer" por
    4 s, e "Pendentes", "Selecionar os" e o card do Início baixam 1 na hora.
24. "Desfazer" dentro dos 4 s não chama o backend, devolve a linha ao lugar e volta os contadores.
25. No fim dos 4 s a decisão é enviada; com sucesso, o pedido passa para o Histórico e o resumo do
    Início é recarregado.
26. Se o envio falha, o pedido volta para os pendentes, os contadores voltam e aparece o toast "Não
    foi possível aprovar. Tente de novo.".
27. Fechar o drawer ou ir para outra tela do backoffice durante os 4 s mantém o envio; fechar ou
    recarregar a aba cancela.

### Aprovar em lote (Figma 829:49062, 829:52137)

28. A linha selecionada fica com o checkbox marcado, fundo `bg-subtle`, borda um tom acima e sem
    "Recusar" e "Aprovar".
29. "Selecionar os {K} pedidos de um campo" marca todos, fica indeterminado com seleção parcial e,
    com todos marcados, desmarca todos.
30. Enquanto há seleção, uma barra escura mostra "{N} selecionadas" ("1 selecionada"), "Aprovar
    {N}" e × para limpar; sem seleção, a barra não existe.
31. Sempre, a barra não oferece recusa.
32. "Aprovar {N}" abre o dialog "Aprovar {N} alterações?" com "As pessoas recebem um aviso no app.",
    o resumo por campo ("1 telefone · 1 profissão"), "Cancelar" e "Aprovar {N}".
33. Confirmar tira as linhas, baixa os contadores e mostra um toast com "Desfazer" por 4 s; no fim,
    sai uma única chamada com todos os pedidos, e "Desfazer" antes disso não chama o backend.
34. Se parte do lote falha, só os pedidos que falharam voltam para os pendentes.

### Detalhe da solicitação (Figma 829:66371, 829:117333)

35. "Revisar {N} campos" troca o conteúdo do mesmo drawer por "Detalhes da solicitação", com
    "Voltar", ‹ ›, a posição "{i} de {N}" entre os pendentes e ×; a URL ganha `&detail=<id>`, e
    "Voltar" tira `detail` e volta à lista.
36. A identidade mostra o avatar, o nome, o selo "Pendente", a linha "Membro · {GC}" (só o que
    existir) e os atributos "Tipo" ("Alteração de perfil" ou "Edição de GC"), "Enviada em"
    ("dd/mm/aaaa às 21h14") e "Origem" ("App IBFC").
37. "Alterações" mostra o contador e um chip por campo; clicar num chip rola até o bloco e o destaca
    com borda de acento por 1 s, sem mudar a marcação.
38. Num pedido de vários campos, cada campo é um bloco com checkbox, todos marcados ao abrir; o
    desmarcado fica com opacidade de 55% e "· não será aprovado".
39. O botão primário do rodapé diz "Aprovar {N} alterações" com todos marcados, "Aprovar {X} de {N}"
    com parte e "Marque um campo", desabilitado, com nenhum; o secundário diz "Recusar tudo".
40. Com algum campo desmarcado, o primário pede o motivo antes de decidir; a decisão aprova os
    marcados e recusa os outros com esse motivo, numa chamada só.
41. "Recusar tudo" pede um motivo só, para o pedido inteiro.
42. Num pedido de um campo, o bloco não tem checkbox, o rodapé mostra "Recusar" e "Aprovar" e acima
    dele aparece "A pessoa recebe um aviso no app com o resultado.".
43. Depois de decidir no detalhe, o drawer avança para o próximo pendente e mostra o toast "{Nome}:
    {X} aprovados, {Y} recusados" com "Desfazer" por 4 s.
44. ‹ e › percorrem os pendentes na ordem da lista e ficam desabilitados nas pontas.
45. Se a solicitação do `detail` não existe (204), `detail` sai da URL, a lista aparece e o toast
    diz "Solicitação não encontrada.".

### Recusar (Figma 829:76448, 829:121761)

46. "Recusar" abre o modal "Recusar alteração de {campo}?" com "{primeiro nome} vê o motivo no
    app.", o campo "Motivo" sem asterisco (placeholder "Escreva o motivo"), "Cancelar" e "Recusar".
47. O modal mostra os chips "O dado informado não existe", "Pedido duplicado" e "Precisa falar com
    a secretaria"; clicar num deles preenche o campo com o texto do chip.
48. Se o motivo está vazio ou só tem espaços, o envio não acontece, o campo mostra "Escreva o
    motivo" e recebe o foco.
49. No mobile a recusa é uma folha inferior, com "Confirmar" e "Voltar" empilhados.
50. A recusa confirmada sai dos pendentes, pode ser desfeita por 4 s e, depois do envio, aparece no
    Histórico como recusada.
51. Se o envio da recusa falha, o pedido volta para os pendentes e aparece o toast "Não foi possível
    recusar. Tente de novo.".

### Histórico, busca, carregando e erro (Figma 829:125935, 829:128772, 829:131375, 829:132462)

52. "Histórico · {H}" abre e recolhe a lista agrupada por data ("Hoje", depois a data); cada item
    mostra o ícone do campo, "{nome} · {campos}", "{atual} → {novo}" e "Aprovada por {primeiro
    nome} · {hora}" em `text-positive` ou "Recusada por …" em `text-danger`.
53. Sem pendentes, o drawer mostra "Pendentes · 0" e "Nenhuma solicitação pendente", sem o checkbox
    de seleção, e o Histórico abre sozinho.
54. Clicar num item do Histórico abre o detalhe daquela solicitação sem checkbox nem rodapé.
55. A busca filtra pendentes e histórico pelo nome da pessoa ou do GC, e a URL ganha
    `&search=<texto>`.
56. Quando a busca não encontra nada, o drawer mostra o ícone `search_off`, "Nada encontrado para
    "{termo}"" e o botão "Limpar busca", que volta à lista completa.
57. Enquanto carrega, o drawer mostra a busca e 3 linhas em esqueleto.
58. Se a lista falha, o drawer continua aberto com "Não foi possível carregar" e "Tentar
    novamente", sem toast.

### Tablet e mobile

59. No tablet, o drawer usa a largura de tablet do DS (620), Atual e Novo ficam empilhados, a recusa
    é um modal de 560 e o alerta de aprovação usa o layout `stacked`.
60. No mobile, o drawer é a página inteira; na linha e no rodapé, "Aprovar" fica acima de "Recusar",
    em largura total; a barra de seleção ocupa a largura do grid e respeita a safe area.

### Mock e BFF

61. Em dev, o mock responde as 5 rotas da seção Surface com os formatos, códigos e mensagens da
    proposta, e elas aparecem em `MOCKED_ROUTES`.
62. O seed tem 10 pendentes sintéticos (8 de perfil e 2 de GC; 9 de um campo e 1 de três; um com
    mais de 7 dias, um com conflito, um com campo vazio, um com remoção e um com cônjuge) e 17
    decididos, com datas relativas a hoje.
63. No mock, entrar com `secretaria@example.test` ou `mentor@example.test` dá esse papel, inclusive
    depois de renovar a sessão; qualquer outro e-mail continua `admin`.
64. Secretaria recebe só pedidos de perfil, mentor só os de GCs da própria carteira e admin os
    dois; `lider` recebe 403, que chega à tela como "Sem permissão para realizar esta ação.".
65. O BFF recusa com 400, sem chamar o backend, uma decisão que deixa campo sem aprovar e não traz
    motivo.
66. Sempre, os dados das solicitações só passam pelo BFF; nenhum vai a log, a fixture real ou à URL,
    além do id da solicitação e do texto de busca digitado.
67. Sempre, cada resposta do mock passa nos leitores do BFF, e um corpo fora do contrato vira 502
    com a mensagem genérica.

## States

```mermaid
stateDiagram-v2
    [*] --> Pendente: pedido do App (fora desta task)
    Pendente --> AguardandoEnvio: Aprovar (23) / lote (33) / decidir no detalhe (43) / recusar (50)
    AguardandoEnvio --> Pendente: Desfazer em 4 s (24, 33, 50) / envio falhou (26, 34, 51)
    AguardandoEnvio --> Decidida: envio aceito (25, 33, 40, 50)
    Decidida --> Decidida: só leitura no Histórico (52, 54)
```

`AguardandoEnvio` existe só no navegador; para o backend a solicitação ainda é pendente.

## Out of scope

- Página própria de Solicitações, recusa em lote e foto - fora no próprio Figma (Escopo, regra 1).
- O App criar a solicitação e `PATCH /perfil/contato` deixar de aplicar direto - backend e app do
  líder; vai para o contrato.
- Migração das 961 pendências do InChurch - em aberto no Figma, decide Lucas com o Denis.
- Card de GCs atrasados para o mentor e de aniversariantes para a secretaria - continuam sem
  endpoint (`.tasks/home.md`, Out of scope).
- Badge "10" no item Início do menu lateral - já fora em `.tasks/home.md`.
- Reverter uma solicitação já decidida - não desenhado no Figma.

## Observable

| Surface                     | Decision                          | Landing                                                  |
| --------------------------- | --------------------------------- | -------------------------------------------------------- |
| screen card do Início       | default, por papel                | 1, 2, 4, 6                                               |
| screen card do Início       | empty (nenhum pendente)           | Unresolved 5                                             |
| screen card do Início       | loading                           | existing - esqueletos do `TaskGrid`                      |
| screen card do Início       | error, unauthorised               | 7, 6                                                     |
| screen drawer lista         | density, ordering                 | 9, 15                                                    |
| screen drawer lista         | empty, busca vazia                | 53, 56                                                   |
| screen drawer lista         | loading, error                    | 57, 58                                                   |
| screen drawer lista         | unauthorised                      | 64                                                       |
| screen drawer lista         | muitos pendentes                  | Unresolved 6                                             |
| screen detalhe              | default, vários campos, um campo  | 36–39, 42                                                |
| screen detalhe              | not found                         | 45                                                       |
| screen detalhe              | loading, error                    | Unresolved 7                                             |
| screen detalhe do histórico | conteúdo                          | 54; Unresolved 8                                         |
| screen recusar              | validation                        | 48                                                       |
| screen aprovar em lote      | confirms                          | 32                                                       |
| screen aprovar um           | confirms                          | n/a - o Figma troca a confirmação pelo Desfazer (23, 24) |
| screen todas                | breakpoints                       | 49, 59, 60                                               |
| API BFF `/api/requests…`    | response and error shape          | existing - `relayError` / `{ message }`; 65, 67          |
| API contrato (backend)      | response, error shape, quem chama | 61, 64; Surface                                          |
| API contrato (backend)      | versioning, rate limit            | n/a - contrato interno entre BFF e backend               |
| copy                        | textos que o Figma não escreve    | Unresolved 9, 10, 11                                     |

## Swept

- validation: 48, 65
- failure modes: 26, 34, 51
- idempotency and retry: Unresolved 12 (repetir uma decisão cuja resposta se perdeu)
- authorization: 64
- concurrency and ordering: Unresolved 12 (duas pessoas decidem o mesmo pedido), Unresolved 13
  (resposta de busca antiga)
- data lifecycle: Unresolved 2 (quanto tempo o histórico guarda valores antigos e novos)
- external-dependency failure: 7, 58
- state transitions: 23–25, 33, 40, 43, 50
- observability: n/a no front - quem decidiu e quando é dado do contrato (52); dado pessoal não vai
  a log (66)

## Impact

| Front         | What changes                                                                                                                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| domain        | new term: solicitação (`ChangeRequest` no código) - pedido de alteração de um ou mais campos de uma pessoa ou GC, decidido uma vez só                                                             |
| domain        | new term: decisão (`RequestDecision`) - os campos aprovados e o motivo dos recusados                                                                                                              |
| domain        | existing term: `Role` era `admin \| secretaria \| lider` e ganha `mentor` - dependem dele `app/api/profile/route.ts`, `AppShell.tsx` (`ROLE_LABEL`) e `HomePage.tsx`                              |
| UI            | `/home` deixa de ser só do admin: muda o critério 24 de `.tasks/home.md` e responde em parte a pergunta 6                                                                                         |
| UI            | `/home` ganha estado na URL (`drawer`, `search`, `detail`); o drawer de atrasados continua em estado React                                                                                        |
| UI            | o prazo de Desfazer de `lib/nudgeStore.ts` passa a ter um segundo uso                                                                                                                             |
| design system | `Avatar` ganha a forma quadrada, com story e spec; `AvatarGroup` não muda                                                                                                                         |
| mock          | 5 rotas e o seed de solicitações; o login passa a escolher o papel pelo e-mail                                                                                                                    |
| docs          | `docs/domain/change_requests.md` (novo); `docs/backend/ibfc-server-solicitacoes.md` (novo) e `contracts.md`; a pergunta 6 de `docs/domain/growth_group_reports.md` muda no mesmo commit do código |
| stored data   | nothing to migrate - o mock é em memória; no backend é uma entidade nova, descrita no contrato                                                                                                    |

## Decided

| Decision                             | Shape                                                                                                                                                                                        | Alternative rejected                                                                                                                               |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rotas do contrato                    | as 5 da seção Surface, sob `/admin/solicitacoes` e `/admin/inicio/solicitacoes/resumo`                                                                                                       | Rotas separadas para perfil e GC: o admin vê os dois numa lista só, ordenada pela idade, e duas fontes não dão uma ordem única                     |
| Uma decisão fecha o pedido inteiro   | `POST …/:idSolicitacao/decisao` com `{ camposAprovados: Campo[], motivo: string \| null }`; o que não está em `camposAprovados` é recusado com o `motivo`                                    | `/aprovar` e `/recusar` separados: a decisão parcial (40) viraria duas chamadas, e a falha da segunda deixa o pedido pela metade                   |
| Lote em rota própria                 | `POST /admin/solicitacoes/aprovar` com `{ idsSolicitacao: string[] }` → `200 { aprovadas: string[], falhas: Array<{ idSolicitacao, mensagem }> }`                                            | Um POST por pedido, como nas cobranças: o acúmulo citado é de centenas, e viraria centenas de chamadas de uma vez                                  |
| Valores tipados, formatados no front | `campo: 'telefone' \| 'email' \| 'profissao' \| 'endereco' \| 'dataNascimento' \| 'estadoCivil' \| 'diaHorario'`; `atual` e `novo` no tipo do campo, com `null` = vazio (em `novo`, remoção) | Texto pronto do backend: o destaque por parte (16) precisa saber o que é DDD, rua ou dia, e teria de adivinhar a partir do texto                   |
| Desfazer no navegador                | a decisão só é enviada 4 s depois; mesmo mecanismo de `lib/nudgeStore.ts`                                                                                                                    | Enviar na hora e reverter: exige uma rota de reversão e o aviso no app já teria saído; a nota pede o aviso só "quando o prazo de Desfazer termina" |
| Estado na URL                        | `/home?drawer=requests&search=<texto>&detail=<idSolicitacao>`; `search` e `detail` sem `drawer=requests` são ignorados                                                                       | Estado React, como o drawer de atrasados: a convenção do app põe drawer e busca na URL, e o link para um pedido não existiria                      |
| Papel `mentor` no front              | `Role = 'admin' \| 'secretaria' \| 'mentor' \| 'lider'`, com precedência admin → secretaria → mentor → lider                                                                                 | Deixar o mentor fora, como em Visitantes: o dono incluiu os três papéis (2026-12-15); só o mock emite `mentor` até o backend criar o papel         |

## Surface

| Route                                             | In                                   | Out                                                                                                                                                        | Status                  | Criteria               |
| ------------------------------------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ---------------------- |
| `GET /admin/inicio/solicitacoes/resumo`           | —                                    | o da §7 de `ibfc-server-painel-inicio.md`, sem mudança                                                                                                     | 200, 401, 403           | 1–4, 7                 |
| `GET /admin/solicitacoes`                         | `situacao`, `busca`, `page`, `limit` | `idSolicitacao`, `tipo`, `titulo`, `solicitante`, `enviadaEm`, `alteracoes[]` (`campo`, `atual`, `novo`, `alteradoNoPainelEm`), `decisao` + `pagination-*` | 200, 401, 403           | 8–22, 52, 53, 55       |
| `GET /admin/solicitacoes/:idSolicitacao`          | `idSolicitacao`                      | o item da lista mais `subtitulo` e `origem`                                                                                                                | 200, 204, 403           | 35–38, 42, 45, 54      |
| `POST /admin/solicitacoes/:idSolicitacao/decisao` | `camposAprovados`, `motivo`          | o item decidido                                                                                                                                            | 200, 204, 400, 403, 409 | 25, 26, 40, 41, 50, 51 |
| `POST /admin/solicitacoes/aprovar`                | `idsSolicitacao`                     | `aprovadas`, `falhas`                                                                                                                                      | 200, 400, 403           | 33, 34                 |

## Sources

- Figma IBFC · Backoffice (`HQ5Vfbwug9vzIskrlSIXJW`), página **🟡 [INÍCIO] Solicitações**
  (803:1167) - **binding for the interface**. Desktop: Administrador 828:33743; Secretaria
  828:39798; Mentor 828:44285; Desfazer 829:36100; Lote 829:49062 e 829:52137; Vários campos
  829:66371; Recusar 829:76448; Conflito 829:117333; Motivo vazio 829:121761; Sem pendentes
  829:125935; Busca 829:128772; Carregando 829:131375; Erro 829:132462. Componente local
  `solicitacoes/linha` 827:32470. Tablet e mobile: só os textos e as notas foram lidos
  (seções 803:1176 a 803:1178 e 803:1181 a 803:1183). Transcrição de 2026-12-15.
- "Comece por aqui" (803:1185), linhas que decidem: Lote "Só pedidos de um campo têm checkbox. […]
  Não existe recusa em lote." · Recusar "Sempre com motivo, que a pessoa vê no app. Desktop e
  tablet: modal. Mobile: folha inferior." · Permissões "Secretaria vê perfil; mentor vê os GCs da
  carteira; administrador vê ambos e também aprova." · Estados "aprovada vira faixa com Desfazer por
  4 s" · Tipos de campo "dia e horário do GC é um campo só".
- Decisões do dono nesta conversa (2026-12-15), sem endereço: card do Início entra; os três papéis;
  a nota vence o frame; os três itens 🟡 entram; tablet fica em 620; "A pessoa recebe um aviso no app
  com o resultado."; avatar quadrado no DS e identidade local na tela.
- `docs/backend/ibfc-server-painel-inicio.md` §1, §7 e §8 - papel `mentor`, carteira e resumo.
- `docs/backend/ibfc-server.md` §8 - `PATCH /perfil/contato` aplica direto.

**Divergências do Figma com esta task, para as notas do designer:** busca vazia e erro desenhados com
"Nenhum membro encontrado" e "Cadastrar pessoa" (56, 58 seguem a nota); o alerta de aprovação desenhado
com "Ação" (23: "Desfazer"); a barra de lote sem × (30 segue a nota); o detalhe no desktop sem
"Voltar" (35 segue a nota); o estado civil destacado só em "Casada · com", sem o nome do cônjuge (17 destaca
tudo); ícones de telefone, e-mail e bolo em Tipo, Enviada em e Origem (pendência do Lamb); "Ele recebe
um aviso" (42); drawer de 514 no tablet (59).

This task is the record of decision. If a linked document diverges, ask before building.

## Unresolved

| #   | Kind           | Question                                                                                                                          | Until answered                                                                                                                                      |
| --- | -------------- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | blocks go-live | O `ibfc-server` implementa o contrato, o papel `mentor` e a carteira?                                                             | A tela só funciona no mock                                                                                                                          |
| 2   | blocks go-live | Validação LGPD com DPO e Jurídico: quem vê cada campo, retenção do histórico e o motivo em texto livre                            | Nenhum dado real; nada de prazo de retenção foi escrito                                                                                             |
| 3   | blocks go-live | O App passa a criar solicitação em vez de aplicar a mudança, e para quais campos?                                                 | Os 7 campos desenhados (6 de perfil e dia e horário do GC); sem isso a lista real fica vazia                                                        |
| 4   | blocks go-live | O push do backend só grava log; quem avisa a pessoa do resultado e do motivo?                                                     | Os textos prometem o aviso, que não chega a ninguém                                                                                                 |
| 5   | open           | Sem nenhum pendente, o que o Início mostra e como se chega ao Histórico?                                                          | O card some; admin segue a regra atual da grade, secretaria e mentor veem "Em construção"; o Histórico abre só pela URL ou com o drawer já aberto   |
| 6   | open           | Quantos pendentes e quantos decididos carregar? O Figma não desenha paginação                                                     | Os 100 mais antigos pendentes e os 100 decididos mais recentes; os contadores usam o total real, e "Selecionar os {K}" conta os carregados          |
| 7   | open           | Carregando e erro dentro do detalhe, aberto direto pela URL                                                                       | Spinner no corpo; erro "Não foi possível carregar" com "Tentar novamente"                                                                           |
| 8   | open           | O que o detalhe de uma solicitação decidida mostra?                                                                               | O mesmo detalhe, com o selo "Aprovada", "Recusada" ou "Aprovada em parte", quem decidiu e quando, e o motivo quando houver                          |
| 9   | open           | Textos dos toasts de lote e de recusa na linha                                                                                    | "{N} alterações aprovadas", "Alteração de {campo} recusada" e, na falha parcial, "Não foi possível aprovar {f} alterações. Tente de novo."          |
| 10  | open           | Título do modal de recusa para vários campos, e quem "vê o motivo" num pedido de GC                                               | "Recusar {N} alterações?"; num pedido de GC, o primeiro nome de quem pediu                                                                          |
| 11  | open           | Concordância em "{Campo} de {Nome} aprovado" ("Profissão … aprovado")                                                             | Concorda com o campo: "Profissão de … aprovada"                                                                                                     |
| 12  | open           | Duas pessoas decidem o mesmo pedido, ou uma decisão é repetida depois de a resposta se perder                                     | O contrato propõe 409 `SolicitacaoJaDecididaException` ("Esta solicitação já foi decidida."); a tela mostra essa mensagem e recarrega a lista       |
| 13  | open           | A busca roda a cada tecla ou com espera?                                                                                          | Espera de 300 ms, como em Visitantes; só a resposta da busca mais recente é aplicada                                                                |
| 14  | open           | A busca também encontra quem pediu ("pedido por {nome}")?                                                                         | Não; só a pessoa ou o GC do pedido                                                                                                                  |
| 15  | open           | Rótulo do campo do GC: o Figma usa "Horário da reunião" e "Dia e horário" para um campo que é um só                               | "Horário da reunião" quando só a hora muda, senão "Dia e horário"                                                                                   |
| 16  | open           | Limite de caracteres do motivo                                                                                                    | 280, como a mensagem de cobrança                                                                                                                    |
| 17  | open           | Depois da última decisão no detalhe, para onde o drawer vai? E se o pedido é o último da fila, mas ainda há pendentes antes dele? | Volta para a lista, nos dois casos                                                                                                                  |
| 18  | open           | Desfazer uma decisão do detalhe volta para aquele pedido?                                                                         | O pedido volta para a lista e a posição é recalculada; o drawer fica onde está                                                                      |
| 19  | open           | Com uma aprovação em andamento, abrir o detalhe ou o lote inclui esse pedido?                                                     | Não; o pedido que espera o prazo fica fora da lista, do lote e de ‹ ›                                                                               |
| 20  | open           | Ícone do chip de um campo desmarcado                                                                                              | `close`; marcado usa `check`                                                                                                                        |
| 21  | open           | Idade abaixo de uma hora                                                                                                          | "há menos de 1 h"                                                                                                                                   |
| 22  | open           | Perfil acumulado (administrador e mentor)                                                                                         | `admin` prevalece, como na P5 de `ibfc-server-painel-inicio.md`                                                                                     |
| 23  | open           | Pedido de um campo no detalhe: o frame tem checkbox, e "Diferenças do código" trata isso como pendência                           | Sem checkbox (42)                                                                                                                                   |
| 24  | open           | O mentor aprova edição do próprio GC, ou um pedido que a própria pessoa fez?                                                      | Sem trava no front; o backend decide                                                                                                                |
| 25  | open           | Aprovar um e-mail que já está em uso (409), ou remover o e-mail de quem o usa como login                                          | A tela mostra a mensagem do backend e o pedido volta para os pendentes; a remoção é a P3 do contrato                                                |
| 26  | open           | O formato do endereço (16) omite CEP, estado e país: se um deles muda, quem aprova não vê o que está aprovando                    | Um desses três que mudou aparece no fim dos dois lados ("· CEP 00000-000", "· SP", "· Brasil") e é destacado no Novo; sem mudança, continua omitido |
