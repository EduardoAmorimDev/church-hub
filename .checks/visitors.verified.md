# Visitantes: verificação

**Veredito**: PASS (65 de 65 checagens provadas)
**Profile**: `light`
**Diff range**: `c67b28c..da4a8e1` (correção da rodada 2: `9e80f46..da4a8e1`)
**Round**: 2 - scoped
**Verifier**: sub-agente independente (autor ≠ verificador), somente leitura

## Passos que não rodaram (profile `light`)

- Passo 1 (checklist contra as fontes binding, Figma 736:20): não roda com `light`, nem para as
  checagens renegociadas (C30, C31, C55, C66 e a linha external-dependency do Swept). Nenhum nó do
  Figma foi aberto. As renegociadas foram comparadas só com `.tasks/visitors.md`, que é o registro
  de decisão e foi emendado no mesmo commit `9e80f46`: critério 30 ("só a ajuda do DS 'Use dia,
  mês e ano.'"), critério 55 (59 com `119800000NN` e um com o telefone de um membro), Unresolved 7
  `answered` (inclui o `RadioGroup`) e Unresolved 4 (14 dias). Não há contradição.
- Junção de `Coverage`, veredito das linhas de `Test policy` e injeção de falhas: não rodam com
  `light`. A checklist também não tem essas seções.
- Contrato `docs/backend/ibfc-server-visitantes.md`: `carried from 011d3f7`. A correção não muda
  formato de contrato. O 502 novo é do BFF e o contrato não o fixa.

## Numeração

65 checagens: C1–C62 e C64–C66. C63 não existe. A checklist agora diz isso
(`.checks/visitors.md`, seção "Unresolved 7 e 8").

## Provas rodadas no HEAD `da4a8e1` (verified at da4a8e1)

- `web`: uma invocação com os 9 arquivos de prova e `-t "C(1|…|66) "`, saída `--json`, exit 0.
  Resultado: 190 passaram, 0 falharam e 20 pularam. São 189 da rodada 1 mais o C16 novo de
  `route.spec.ts`.
- `@church/ui`: uma invocação com `Table.spec.tsx`, `Label.spec.tsx`, `TextField.spec.tsx` e
  `RadioGroup.spec.tsx` e `-t "C(13|31) "`, exit 0. Resultado: 12 passaram, 0 falharam. O C31 novo
  do `RadioGroup` está entre eles.
- Cada par (arquivo, checagem) das linhas `Proof:` aparece no JSON com pelo menos um teste
  `passed` cujo nome começa com `C<n> `. Nenhum filtro ficou vazio.
- Homônimos que não contam: em `mock/handlers.spec.ts`, o filtro também roda os C5–C23 do
  dev-mock-environment (por exemplo, o C5 de login e o C8 de logout). Em `mock/contract.spec.ts`
  roda os C10/C12/C16/C19/C20/C24 de outras tasks. Em `people/page.spec.tsx` roda os C2/C4/C7 das
  abas. Para esta checklist contam só os de visitantes: C5 em `H:773` e `H:790`, C8 em `H:808` e
  `H:831`, e C1 em `page.spec.tsx` ("?tab=visitors renders the visitors tab").

## Checagens re-julgadas nesta rodada (verified at da4a8e1)

Caminhos: `VP` = `app/(panel)/people/visitors/VisitorsPage.spec.tsx`, `AM` = `…/AddVisitorModal.spec.tsx`,
`H` = `mock/handlers.spec.ts`, `CT` = `mock/contract.spec.ts`, `R` = `app/api/visitors/route.spec.ts`
(todos em `apps/backoffice`), `RG` = `packages/ui/src/components/molecules/RadioGroup/RadioGroup.spec.tsx`.

| Check   | Evidência (arquivo:linha: asserção)                                                                                                                                                                                                                                                                                                                                                                                                                       | Resultado |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| C16     | Tela (sem mudança, 500): `VP:628-645`, como na rodada 1. BFF (prova nova): `R:171` `expect({ body, status: res.status }).toEqual({ body, status: 502 })` e `R:172-174` `.resolves.toEqual({ message: GENERIC_ERROR_MESSAGE })` para 6 corpos (`R:156-163`): a fila de revisão crua, `{ data: [fila] }`, um item com `primeiraVisita: null`, `data: null`, `data` objeto e `null`. Código: `route.ts:37-42` e `:50-55`                                           | PASS      |
| C30     | `AM:160-167` rótulos em ordem; `AM:171` "Opcional" em `[false,false,true,true,false,true]`; `AM:173-176` placeholders; `AM:177-179` `toHaveAccessibleDescription('Use dia, mês e ano.')` (string, então a comparação é exata); `AM:180-182` "Sem GC"; `AM:186-187` rodapé. Código: `VisitorFields.tsx:107-111` sem `helperText`, então `DateField.tsx:202` devolve só `FORMAT_HINT` (`data/index.ts:4` = `'Use dia, mês e ano.'`)                                  | PASS      |
| C31     | `AM:200` `not.toContain('*')` por rótulo; `AM:202` `modal()).not.toHaveTextContent('*')`; `AM:204` `aria-required` `'true'`. `RG:214` `legend` `toHaveTextContent(/^Tipo de visitante$/)`; `RG:215-216` sem "\*" na legend nem na tela; `RG:217` `aria-required` `'true'`. `Label.spec.tsx` e `TextField.spec.tsx` `carried from 011d3f7`. Código: `RadioGroup.tsx:159-163` sem o `<span>`                                                                     | PASS      |
| C55     | `H:722` `toHaveLength(60)`; `H:724-726` `vis-12`.telefone `.toBe(memberPhone)` de `pessoa-12`; `H:728` `others` `toHaveLength(59)`; `H:731` `.toBe(\`119800000${n}\`)`; `H:735-736` `vis-NN` e `Visitante Exemplo NN` em ordem; `H:739-740` há e-mail e todo e-mail casa `/@example\.test$/`; `H:741-743` sem GC e `possivelDuplicataDe`                                                                                                                  | PASS      |
| C58     | `R:280` `not.toMatch(/console\./)` (era `:245`). `VP:749-763` `expectCleanUrl`: `[...keys].filter(k => !allowed.includes(k))).toEqual([])` e `value: expect.not.stringMatching(/Visitante Exemplo\|1198000\|@example\.test/)` fora de `search`. A função roda depois da busca (`VP:772`), dos filtros (`VP:777`), com o drawer aberto (`VP:782-785`, `detail` `'vis-01'`, `group` `'gc-1'`, `first-visit` `'7d'`), depois de fechar (`VP:791-792`) e com o modal (`VP:798-799`) | PASS      |
| C59     | `CT:246-345` `carried from 011d3f7` (lista, detalhe, duplicata, POST, PATCH). Grupos: `CT:355-364` `expect(data).toEqual([{ id: 'gc-1', … }, …, { id: 'gc-8', … }])`, com a lista inteira e em ordem                                                                                                                                                                                                                                                       | PASS      |
| C66     | `H:749` `- 14 * 86_400_000` (o 14 é literal; `NEW_VISITOR_DAYS` saiu do import, `H:1`); `H:756-758` `novo` `.toBe(origem === 'app' && primeiraVisita >= from)`; `H:760-770` casos positivo, `painel` recente e `app` antigo. O seed tem o índice 28 (`app`, 14 dias) e o 29 (`app`, 15 dias) (`db.ts:173`, `:216`), então a fronteira é discriminada dos dois lados                                                                                       | PASS      |

### Spec existente alterada: `RadioGroup.spec.tsx`

`required by default (C34)` (`RG:194-207`) perdeu três asserções: o texto `' *'` do último filho,
o `aria-hidden` dele e `legend` terminando em `*`. As três afirmavam a presença do asterisco, que
o dono mandou remover. No lugar entraram `RG:199` `not.toHaveTextContent('*')` e `RG:200`
`legend?.children).toHaveLength(0)`. O `aria-required` (`RG:198`, `RG:204`) e o "Opcional"
(`RG:201`, `RG:206`) continuam. Nada foi enfraquecido além da mudança decidida.

As outras specs alteradas ficaram mais fortes: `AM:177-179` passou de `stringContaining` a valor
exato; `CT:355-364` passou de `length` 8 + `data[0]` à lista inteira; `H:717-744` fixa o `vis-12`;
`VP:739-800` lê a URL em cada passo. A asserção da rodada 1 que contava exatamente 1 telefone de
membro (`filter(memberPhones.has)).toHaveLength(1)`) saiu. Ela é coberta por `H:724-731`, porque
os 59 restantes têm `119800000NN` e os membros têm `119000000NN`.

## Swept

- **external-dependency failure** (renegociada, verified at da4a8e1): a linha agora se sustenta.
  `route.ts:22-33` exige `idPessoa`, `nome`, `telefone` e `primeiraVisita` como string em cada
  item, e `route.ts:37-42` exige `data` array. Qualquer outro corpo, ou um JSON ilegível
  (`route.ts:50` `.catch(() => null)`), responde 502 com `GENERIC_ERROR_MESSAGE` (`route.ts:51-55`).
  A fila de revisão atual do `ibfc-server` (`docs/backend/ibfc-server.md:735-749`, array cru sem
  `primeiraVisita`) está entre os corpos de `R:156-163`. Na tela, `services/visitors.ts:38-50` só
  trata o 403 à parte, e qualquer outra rejeição vira o estado de erro do C16 (`VP:628-645`).
- **authorization**: `carried from 011d3f7` e reconfirmado, porque `route.ts` foi tocado. O BFF
  continua sem filtrar papel: só `sessionFetch`, `relayError` e o 502 novo.
- data lifecycle n/a: política aprovada.

## Demais checagens (carried from 011d3f7)

C1–C15, C17–C29, C32–C54, C56, C57, C60–C62, C64 e C65 mantêm o veredito PASS e a evidência da
rodada 1 (`git show e274755:.checks/visitors.verified.md`). As provas rodaram de novo e passaram
no HEAD `da4a8e1`. As citações dos arquivos que a correção tocou mudaram de linha, mas as
asserções são as mesmas:

- `VP`, a partir da linha 737: +22. Exemplos: C19 `VP:840`, C21 `VP:873`, C26 `VP:938-959`, C27
  `VP:978`, `VP:993`, C28 `VP:1005`, C29 `VP:1036`, `VP:1050`, `VP:1058`, C37 `VP:1078-1084`, C39
  `VP:1095-1117`, C43 `VP:1135`, C49 `VP:1174-1180`, C52 `VP:1192-1220` e C53 `VP:1246-1281`. As
  linhas antes de 737 (C1–C18, C57, C60, C62 e C64) não mudam.
- `H` C54: −4 (`H:471-715`). `H` C5 e C8: −1 (`H:773-831`).
- `CT` C37 e C42: +4 (`CT:378`, `CT:383`, `CT:400-406`).
- `R` C57: sem mudança (`R:81-129`).
- `AM`: nenhuma linha mudou.

## Lacunas restantes, por gravidade (nenhuma bloqueia)

1. **C59 e C54, ordem dos grupos (baixa)**: os GCs do seed estão em ordem de id igual à ordem de
   nome (`db.ts:129-132`). Por isso nem `CT:355-364` nem `H:691-695` (a resposta comparada com uma
   cópia ordenada dela mesma) distinguem a ordenação de `handlers.ts:664` da ordem do seed:
   tirar o `.sort` não deixaria nenhuma das duas vermelha. Ao contrário do que diz o brief, o
   handler também não prova a ordenação. O comportamento observável continua garantido, porque
   nenhuma rota cria ou renomeia GC e o seed é a única entrada. Fechar isso pede um GC fora de
   ordem no seed ou no teste.
2. **C58, "cadastrar" (baixa)**: a prova abre o modal (`VP:795-799`), mas não envia o `POST`. O
   risco é contido: depois do 201, o código só faz `update({ modal: null })`
   (`VisitorsPage.tsx:179-180`, C37 em `VP:1078`), e `update` só escreve as chaves do estado tipado
   (`visitorsUrl.spec.ts`, C11 "writes the four values back").
3. **C16, 502 na tela (baixa)**: a tela é provada com 500 (`VP:628-645`) e o BFF com 502 (`R:171`).
   A ligação entre os dois é o código, não um teste: `services/visitors.ts:45-49` só separa o 403.
4. **Comentário desatualizado (baixa)**: `RadioGroup.tsx:75-76` ainda diz que `optional`
   "`true` drops the "*"". Não sobrou asterisco para tirar.
5. **Variantes do `Alert` por classe (baixa)**: `carried from 011d3f7`. "inline" (C26) e "stacked"
   (C40) são inferidos de `max-w-180` e `max-w-112`. O dono decidiu deixar assim.
6. **Ruído no gate (informativo)**: specs de `web` emitem `console.error` "not wrapped in
   act(...)" para `VisitorDrawer` e `VisitorFields` (30 ocorrências no log). Os testes passam. A
   correção não tocou `VisitorDrawer.spec.tsx`.

As lacunas 1 (C55), 4 (C66), 5 (Swept), 6 (C58), 7 (C59 por amostragem) e 9 (numeração) da rodada 1
foram fechadas. A lacuna 2 (`RadioGroup`) também foi fechada, com a decisão do dono e o C31. A
lacuna 1 da rodada 1 (C30) foi fechada com a emenda e a remoção do helper.

## Gate (verified at da4a8e1)

`npx turbo run typecheck lint test --force` na raiz: exit 0, 11 de 11 tarefas com sucesso, 0
vindas do cache. `web`: 630 testes passaram (55 suites). `@church/ui`: 4228 passaram (92 suites).
