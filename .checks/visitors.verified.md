# Visitantes: verificação

**Veredito**: FAIL (64 de 65 checagens provadas; C30 não fecha no valor literal)
**Profile**: `light`
**Diff range**: `c67b28c..011d3f7`
**Round**: 1, completa
**Verifier**: sub-agente independente (autor ≠ verificador), somente leitura

## Passos que não rodaram (profile `light`)

- Passo 1 (checklist contra as fontes binding, Figma 736:20): não roda com `light`. Nenhum nó do
  Figma foi aberto. As checagens de interface foram medidas só contra a checklist.
- Junção de `Coverage`, veredito das linhas de `Test policy` e injeção de falhas: não rodam com
  `light`. A checklist também não tem essas seções.
- O contrato `docs/backend/ibfc-server-visitantes.md` §2–§6 (binding para a API) foi lido por
  inteiro e comparado com C54, C57 e C59. Não há contradição. O contrato não fixa o texto da
  `message` do 409, então `expect.any(String)` basta.

## Numeração

A checklist define **65** checagens: C1–C62 e C64–C66. **C63 não existe** (`grep -c C63` dá 0 na
checklist e na task). O "66" é a maior numeração, não a contagem.

## Provas rodadas no HEAD `011d3f7`

- `web`: uma invocação com os 9 arquivos de prova e `-t "C(1|…|66) "`, saída `--json`, exit 0.
  Resultado: 189 passaram, 0 falharam e 20 pularam.
- `@church/ui`: uma invocação com `Table.spec.tsx`, `Label.spec.tsx` e `TextField.spec.tsx` e
  `-t "C(13|31) "`, exit 0. Resultado: 11 passaram, 0 falharam.
- Cada teste nomeado na checklist aparece individualmente como `passed` no JSON. Nenhum filtro
  ficou vazio.
- Homônimos: `-t "C5 "` e `-t "C8 "` em `mock/handlers.spec.ts` também rodam os C5/C8 do
  dev-mock-environment (login em `:84`, logout em `:145`), e `contract.spec.ts` roda os seus
  C10/C12/C16/C19/C20/C24. Para esta checklist contam só os de visitantes: `handlers.spec.ts:774`,
  `:791`, `:809` e `:832`.
- Diff: todos os arquivos de prova são novos ou foram alterados em `c67b28c..HEAD`, inclusive
  `page.spec.tsx` (+20) e `handlers.spec.ts` (+420). Nenhuma prova depende só de um teste antigo.

## Checagens

Caminhos: `VP` = `app/(panel)/people/visitors/VisitorsPage.spec.tsx`, `VD` = `…/VisitorDrawer.spec.tsx`,
`AM` = `…/AddVisitorModal.spec.tsx`, `H` = `mock/handlers.spec.ts`, `CT` = `mock/contract.spec.ts`,
`R` = `app/api/visitors/route.spec.ts` (todos em `apps/backoffice`).

| Check | Evidência (arquivo:linha: asserção)                                                                                                                                                                                                                     | Resultado                  |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| C1    | `VP:211-215` `thead th` `.toEqual(['Visitante','Telefone','Primeira visita','GC','Ações'])`; `VP:219` `get('limit')).toBe('10')`; `page.spec.tsx:141` `queryByText('Em construção')).not…`                                                              | PASS                       |
| C2    | `VP:237-243` `cellsOf(...)).toEqual(['V0Visitante Exemplo 01','(51) 98930-9158','13/12/2026','GC Exemplo 1Rede Exemplo',…])`                                                                                                                            | PASS                       |
| C3    | `VP:252-258` "Sem GC" `.toHaveClass('border','border-default','bg-surface','text-secondary')`, `cellsOf(...)[3]).toBe('Sem GC')`                                                                                                                        | PASS                       |
| C4    | `VP:266-269` `.toBe('V0Visitante Exemplo 01Possível duplicata')` / `.toBe('V0Visitante Exemplo 02')`                                                                                                                                                    | PASS                       |
| C5    | `H:783` ids `.toEqual(expected…)` (data desc, nome asc), `H:785-788`; `VP:288-292` a ordem recebida é mantida                                                                                                                                           | PASS                       |
| C6    | `VP:303-305` `'Linhas:'`, `'1–10 de 60 itens'`, `'Ir para página:'`                                                                                                                                                                                     | PASS                       |
| C7    | `VP:317-321` "GC:"/"Todos", "Data:"/"Qualquer data", `person_add`; `VP:322-325` `compareDocumentPosition` em ordem                                                                                                                                      | PASS                       |
| C8    | `VP:335` `get('search')).toBe('Exemplo 07')`, `VP:337` `toContain('search=Exemplo+07')`; `H:814-828` sem acento, sem caixa e por dígitos                                                                                                                | PASS                       |
| C9    | `VP:349-350` `group` = `'gc-2'` na requisição e na URL; `VP:356-357` "Todos" tira o parâmetro                                                                                                                                                           | PASS                       |
| C10   | `VP:369` `firstVisitFrom` `.toBe('2026-11-15')`, `VP:371` `first-visit` `'30d'`, `VP:376-378` removido; `VP:388` fuso SP `'2026-11-14'`                                                                                                                 | PASS                       |
| C11   | `VP:401` `page` `'3'`; `VP:412-415` os quatro valores; `VP:417-422` controles; `visitorsUrl.spec.ts:21-27`, `:59-61`                                                                                                                                    | PASS                       |
| C12   | `VP:435-436` e `VP:451-452` `page` `.toBe('1')` e `currentSearch().has('page')).toBe(false)`                                                                                                                                                            | PASS                       |
| C13   | `VP:460-462` (clique) e `VP:472-474` (Enter) abrem `detail`; `Table.spec.tsx:1345` `[['r1'],['r2']]`, `:1365`, `:1385`, `:1403` (controle da célula não dispara)                                                                                        | PASS                       |
| C14   | `VP:487-491` `['Ver detalhes','Editar']`; `VP:496-499` dialog "Detalhes do visitante"; `VP:513-516` dialog "Editar visitante"                                                                                                                           | PASS                       |
| C15   | `VP:611` `aria-busy` `'true'`; `VP:613` status "Carregando visitantes…"; `VP:615-620` a barra continua                                                                                                                                                  | PASS                       |
| C16   | `VP:628-634` título e descrição; `VP:642-643` uma requisição de lista a mais e grupos continua em 1; `VP:644-645` sem toast                                                                                                                             | PASS                       |
| C17   | `VP:653-661` título, `search_off`, sem tabela nem paginador; `VP:673` `modal` `'add-visitor'`; `VP:678` `search` removido                                                                                                                               | PASS                       |
| C18   | `VP:687-693` título, descrição e `filter_alt_off`; `VP:699-700` `group` e `first-visit` removidos                                                                                                                                                       | PASS                       |
| C19   | `VP:818` `detail` `'vis-02'`; `VP:831-836` montagem com `vis-07` abre o drawer com uma só requisição de detalhe                                                                                                                                         | PASS                       |
| C20   | `VD:183` `getByText('17 de 60')`; `VD:187-196` ‹ › título posição Editar Fechar, em ordem                                                                                                                                                               | PASS                       |
| C21   | `VP:851-853` "11 de 60", `page` `'2'`, `detail` `'vis-11'`; `VP:874-879` ‹ desabilitado em "1 de 60"; `VP:889-894` › desabilitado em "60 de 60"                                                                                                         | PASS                       |
| C22   | `VD:220-222` nome, "V0" e "Novo"; `VD:229` sem "Novo"; `VD:235`, `VD:241-247` bairro/cidade; `VD:254-255` `href` e `target`; `VD:260-262` some com `null`                                                                                               | PASS                       |
| C23   | `VD:269-272` `'13/12/2026'`, `'4'`, `'Registro pelo App'`, `'GC Exemplo 1'`; `VD:281-283` `'Sem registro'`, `'Sem GC'`                                                                                                                                  | PASS                       |
| C24   | `VD:290` contador `'3'`; `VD:293-294` `['Data','Onde','Registrado por']`; `VD:298` `['GC Exemplo 1','Culto','Registrada pelo App']`; `VD:308`, `VD:313` recolhe e expande                                                                               | PASS                       |
| C25   | `VD:321-326` "0" e "Sem observações.", "0" e "Nenhum arquivo anexado."                                                                                                                                                                                  | PASS                       |
| C26   | `VP:916-921` "Atenção: Possível duplicata de Visitante Exemplo 05" (o prefixo é o do `Alert` do DS); `VP:924-928` `bg-attention-subtle`, `max-w-180`; `VP:929-931` irmão anterior = identidade; `VP:937` `detail` `'vis-05'`; `VP:943-945` mesmo drawer | PASS                       |
| C27   | `VP:956`, `VP:960` Esc: `detail` sai e a linha tem o foco; `VP:971`, `VP:975` com "Fechar"                                                                                                                                                              | PASS                       |
| C28   | `VP:983-992` `detail` sai, sem dialog, `toast.error` "Visitante não encontrado."                                                                                                                                                                        | PASS                       |
| C29   | `VP:1014-1015` `modal` e `toHaveClass('max-w-140')`; `VP:1028-1029` "Cadastrar pessoa"; `VP:1036` montagem                                                                                                                                              | PASS                       |
| C30   | `AM:160-167` rótulos em ordem; `AM:171` "Opcional"; `AM:173-176` placeholders; `AM:182` "Sem GC"; `AM:186-187` rodapé. **Ajuda:** `AM:177-179` `toHaveAccessibleDescription(expect.stringContaining('Formato dd/mm/aaaa.'))`                            | **FAIL** (ver Lacuna 1)    |
| C31   | `AM:199-205` nenhum "\*" no modal e `aria-required` `'true'`; `Label.spec.tsx:46-47`; `TextField.spec.tsx:97-100`, `:108-110`                                                                                                                           | PASS                       |
| C32   | `AM:213` `toHaveValue('14/12/2026')` com o relógio em `2026-12-15T02:30:00Z`                                                                                                                                                                            | PASS                       |
| C33   | `AM:226-230` `['Sem GC','GC Exemplo 1Rede Exemplo','GC Exemplo 2']`; `AM:231-233` rede em `text-secondary`                                                                                                                                              | PASS                       |
| C34   | `AM:241` o botão não tem `disabled`; `AM:244-248` três mensagens; `AM:249` foco em Nome; `AM:250` `posts()).toHaveLength(0)`; `visitorSchema.spec.ts:32-36`                                                                                             | PASS                       |
| C35   | `AM:263-266` mensagem e nenhum POST; `visitorSchema.spec.ts:46-48`                                                                                                                                                                                      | PASS                       |
| C36   | `AM:278` "Cadastrando…"; `AM:280` desabilitado; `AM:282` um só POST depois do segundo clique                                                                                                                                                            | PASS                       |
| C37   | `VP:1056` `modal` removido; `VP:1058-1061` `toHaveBeenCalledWith({ title: 'Visitante cadastrado.', autoClose: 4000 })`; `VP:1062` a lista é pedida de novo; `CT:374`, `CT:379` total 60 → 61                                                            | PASS                       |
| C38   | `AM:306-309` texto e `bg-danger-subtle`; `AM:311-315` antes do form; `AM:316-317` valores mantidos; `AM:319-320` sem toast                                                                                                                              | PASS                       |
| C39   | `VP:1073-1078` (`closed`) aplicado em `VP:1084` (Cancelar), `VP:1090` (Fechar) e `VP:1095` (Esc)                                                                                                                                                        | PASS                       |
| C40   | `AM:333-335` `phone` `'11980000003'`; `AM:336-338` texto literal; `AM:339` `bg-attention-subtle`, `max-w-112`; `AM:344` as duas ações; `AM:374-376` membro/e-mail; `AM:387-389` sem GC                                                                  | PASS                       |
| C41   | `AM:395` habilitado antes; `AM:401` `toBeDisabled()` com o alerta                                                                                                                                                                                       | PASS                       |
| C42   | `AM:415-418` `aceitarDuplicata: true`; `CT:396-402` listado com `possivelDuplicata: true`                                                                                                                                                               | PASS                       |
| C43   | `VP:1113-1114` `modal` removido e `detail` `'vis-03'`                                                                                                                                                                                                   | PASS                       |
| C44   | `AM:430-432` mesmo texto de C40; `AM:437-438` sem toast e sem alerta de erro                                                                                                                                                                            | PASS                       |
| C45   | `AM:452-454` o alerta sai; `AM:464-466` não volta sem correspondência; `AM:471` volta na próxima saída com correspondência                                                                                                                              | PASS                       |
| C46   | `VD:375` um só dialog; `VD:376-382` sem ‹ › e sem posição; `VD:384-407` grupos Contato/Visita com os valores atuais                                                                                                                                     | PASS                       |
| C47   | `VD:418-421` rótulos sem "\*"; `VD:429-434` mensagens do C34 e nenhum PATCH; `VD:448-451` mensagem do C35 e nenhum PATCH                                                                                                                                | PASS                       |
| C48   | `VD:463` Cancelar antes de Salvar; `VD:468-471` desabilitado e um só PATCH                                                                                                                                                                              | PASS                       |
| C49   | `VP:1152-1156` nome novo na leitura; `VP:1157` `toHaveBeenCalledWith({ title: 'Alterações salvas.' })`; `VP:1158` a lista é pedida de novo                                                                                                              | PASS                       |
| C50   | `VD:516-520` toast do `apiFetch`; `VD:522-527` continua em edição com o valor digitado                                                                                                                                                                  | PASS                       |
| C51   | `VD:540-545` sem diálogo; `VD:559-577` "Continuar editando" mantém; `VD:586-593` "Descartar" restaura sem PATCH                                                                                                                                         | PASS                       |
| C52   | `VP:1170-1174` 5 colunas sem `hidden`; `VP:1171` sem `priority: 2`; `VP:1176`, `VP:1182-1186` classes de breakpoint; `VP:1190-1195` "Adicionar" por último; `VP:1198` `max-w-140`                                                                       | PASS                       |
| C53   | `VP:1224` `hidden mobile-only:flex`; `VP:1228` `.mobile-only:hidden`; `VP:1234` iconOnly; `VP:1240-1243` FAB; `VP:1251` `mobile-only:inset-0`; `VP:1259` `mobile-only:h-full`                                                                           | PASS                       |
| C54   | `H:475-480` 200 e `pagination-*`; `H:496`, `H:514-516` 200 e 204; `H:524-572` duplicatas 200, 204 e 400; `H:581` 201; `H:611`, `H:616-621` 200 e 204; `H:640-645` as 5 mensagens 400; `H:663-668` 409; `H:693-705` grupos; `H:716-719` 401 por rota     | PASS                       |
| C55   | `H:729` 60; `H:732` nome `Visitante Exemplo NN`; `H:733-736` padrão de e-mail e telefone; `H:738-744` sem GC, `possivelDuplicataDe` e exatamente 1 com telefone de membro                                                                               | PASS com lacuna (Lacuna 3) |
| C56   | `CT:232-235` 200, `total` 60, `page` 1, 10 itens                                                                                                                                                                                                        | PASS                       |
| C57   | `R:81-87` tradução para `busca`, `idGc` e `primeiraVisitaDe`; `R:88-90` Bearer do `sessionFetch`; `R:104`, `R:129` 403 → 403; `VP:729-735` toast "Sem permissão para realizar esta ação."                                                               | PASS                       |
| C58   | `R:245` `not.toMatch(/console\./)` nas 5 fontes; `VP:772` chaves permitidas; `VP:774-777` nenhum dado pessoal fora de `search`                                                                                                                          | PASS (Lacuna 6)            |
| C59   | `CT:246-255` lista; `CT:266-275` detalhe; `CT:292-298` 200 e 204; `CT:309-325` 201 e 409; `CT:340-345` PATCH; `CT:354-360` grupos                                                                                                                       | PASS                       |
| C60   | `VP:708-716` "Nenhum visitante cadastrado." e `modal` `'add-visitor'`                                                                                                                                                                                   | PASS                       |
| C61   | `VD:334-336` status "Carregando visitante…" no corpo; `VD:347-350` erro sem toast; `VD:358-359` só o detalhe é pedido de novo                                                                                                                           | PASS                       |
| C62   | `VP:566-567` nenhuma requisição em 299 ms; `VP:573-577` só `['abc']`; `VP:600-601` a mais recente vence                                                                                                                                                 | PASS                       |
| C64   | `VP:528-533` as quatro opções de data; `VP:540-541` `['Todos','GC Exemplo 1','GC Exemplo 2']`, sem "Sem GC"                                                                                                                                             | PASS                       |
| C65   | `AM:491-498` só `['Cadastrar mesmo assim']`, sem "Abrir cadastro"                                                                                                                                                                                       | PASS                       |
| C66   | `H:756-760` `novo` = `origem === 'app' && primeiraVisita >= from`; `H:761-771` casos positivos e negativos                                                                                                                                              | PASS com lacuna (Lacuna 4) |

## Specs existentes alteradas

- **Asterisco no DS** (`Label`, `TextField`, `Select`, `DateField`): cada asserção removida
  afirmava a presença, a cor ou o `aria-hidden` do `<span>*</span>`. Agora cada uma afirma que o
  "\*" não existe. O resto continua: o `aria-required` (`TextField.spec.tsx:100`, `:110`, e
  `Select.spec.tsx`, que ganhou a afirmação) e o `flex gap-1` da linha do `Label`
  (`Label.spec.tsx`, C31 com tooltip). Nada foi enfraquecido além da mudança decidida.
- **`VisitorsPage.spec.tsx` do lote 1** (`279958e..HEAD`): as linhas removidas só trocam
  `screen.getByText` por `inTable()`/`findInTable` e reescrevem o roteador de `fetch`. A única
  negativa removida, `queryByText('Visitante Exemplo 03')).not…`, volta como
  `queryAllByText(...)).toHaveLength(0)` na tela inteira (`VP:601`), que é equivalente. Nenhuma
  asserção saiu.

## Swept (as linhas que dizem "existente")

- **authorization**: o BFF não filtra papel. Confirmado: `app/api/visitors/route.ts` só chama
  `sessionFetch` e `relayError`.
- **external-dependency failure**: "Em prod, o backend sem o contrato cai em C16" **não se
  sustenta** (Lacuna 5).
- data lifecycle n/a: é política aprovada; não há o que conferir.

## Lacunas, por gravidade

1. **C30 (FAIL)**: a ajuda de Primeira visita não é o valor da checklist. A checklist e o
   critério 30 fixam o helper "Formato dd/mm/aaaa.". O que aparece na tela é
   "Formato dd/mm/aaaa. Use dia, mês e ano.", porque `DateField.tsx:202-206` acrescenta
   `FORMAT_HINT` (`data/index.ts:4`) a qualquer `helperText`. A prova (`AM:177-179`) só afirma
   `stringContaining`. Ela fica verde justamente porque a cópia diverge. Precisa de decisão do
   dono: tirar o helper da task (fica só o do DS) ou mudar o `DateField`. Depois, ajustar a
   checklist ou o código e afirmar a descrição exata.
2. **Unresolved 7 e Landing linha 1 (escopo)**: `RadioGroup.tsx:163-167` ainda desenha " \*"
   na `legend`. O Unresolved 7 e o título da porta de mão única dizem "no DS inteiro", mas a forma
   literal da linha 1 cita só o `Label`, e nenhuma checagem cobre o `RadioGroup`. Hoje o
   backoffice não usa `RadioGroup` (sem ocorrências em `apps/backoffice`). Precisa de decisão:
   estender a remoção ao `RadioGroup` ou registrar a exceção na checklist.
3. **C55 (precisão)**: o critério se contradiz ("todos `119800000NN`" e "um com o telefone de um
   membro", que é `119000000NN`). A prova afirma a leitura do builder: em `H:735-736`, quem tem
   telefone de membro fica fora do padrão, e `H:742-744` exige exatamente 1. Não fixa qual
   visitante (`vis-12`/`pessoa-12`). E o e-mail `@example.test` só é checado quando não é `null`
   (`H:733-734`), então "com e-mail `@example.test`" não vale para os 60. A checklist pede emenda.
4. **C66 (asserção fraca)**: a janela de 14 dias vem de `NEW_VISITOR_DAYS`, importado de
   `mock/db.ts:90` (`H:748-751`). O valor esperado não aparece na asserção: com a constante em 30
   o teste continuaria verde.
5. **Swept external-dependency**: o `GET /admin/visitantes` atual do `ibfc-server` responde 200
   com a forma da fila de revisão (`docs/backend/ibfc-server.md:726-749`).
   `app/api/visitors/route.ts:24` faz `as { data: VisitorItem[] }` sem validar, então um backend
   sem o contrato daria uma lista mal formada, não o erro de C16. A gravidade é baixa, porque o
   Unresolved 1 diz que só existe dev. Mesmo assim a linha do Swept afirma algo que o código não
   garante.
6. **C58 (amostragem)**: a URL é inspecionada uma vez, no fim (`VP:771-777`), depois que o
   drawer fechou. Os estados intermediários, com `detail` e os filtros na URL, não são lidos a
   cada passo.
7. **C59 grupos (amostragem, baixa)**: pelo BFF, a prova afirma só `length` 8 e `data[0]`
   (`CT:355-360`). A ordem por nome está provada só no mock (`H:696-700`).
8. **Variantes por classe (baixa)**: "inline" (C26) e "stacked" (C40) são inferidos das classes
   `max-w-180` e `max-w-112` do `Alert`. Não há um atributo de variante.
9. **Numeração**: C63 não existe. A checklist tem 65 checagens, não 66.

## Gate

`npm run verify` (`turbo run typecheck lint test`), exit 0, mas com 11 de 11 tarefas vindas do
cache. Rodado de novo sem cache: `npx turbo run typecheck lint test --force`, exit 0, 11 de 11
com sucesso e 0 do cache. `web` 629 testes passaram (55 suites); `@church/ui` 4227 passaram (92
suites).
