# Cobrança de relatório (report nudge) Verification

**Verdict**: FAIL
**Profile**: light (o repo não declara profile; step 1, o join de `Coverage`, os veredictos de `Test policy` e a injeção de falhas não rodaram por regra do profile)
**Diff range**: 63ddff5..98202d0
**Round**: 1 - full
**Verifier**: independent sub-agent (author != verifier)

> Salvo pelo orquestrador: o ambiente recusou a escrita ao sub-agente, que devolveu este conteúdo em texto.

## Binding sources

Não rodou, porque o step 1 só existe no profile `ui`. O Figma IBFC 808:164 está marcado como binding, mas não foi aberto, e nenhuma check foi comparada contra ele.

## Proofs run

Uma invocação só, em `apps/backoffice`, sobre 98202d0, com o filtro `-t "C([1-9]|1[0-9]|2[0-7]) "`.
Exit 0: 6 suites, 43 testes passaram, 0 falharam e 14 ficaram fora do filtro. Cada check tem pelo menos um teste nomeado que aparece como passed.

## Checks

| Check                                    | Result                                                                                                     |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| C1, C3–C7, C9–C14, C17, C19–C22, C24–C27 | PASS                                                                                                       |
| C2                                       | PASS: o nome visível não é afirmado (imprecisão)                                                           |
| C8                                       | PASS: o rótulo é afirmado pelo `aria-label`, não pelo texto visível (imprecisão)                           |
| C15                                      | PASS: a saída do toast é provada pelo `toast.dismiss`, não pelo DOM                                        |
| C16                                      | PASS: o método POST não é afirmado; "relatório mais antigo" não é decidido neste diff (`types/nudge.ts:5`) |
| C18                                      | **FAIL**: "nenhum outro toast aparece" não tem asserção (`lib/nudgeStore.spec.tsx:83-92`)                  |
| C23                                      | PASS: o caso "empty reportId" usa `' '` (`route.spec.ts:74`)                                               |

## Swept rows marked existing

As três estão confirmadas:

- `docs/backend/ibfc-server.md:192`;
- `apps/backoffice/app/api/nudges/route.ts:21`;
- `packages/ui/src/components/organisms/Modal/Modal.tsx:67`, com `packages/ui/src/styles.css:526-527,329`.

## Gate

`npm run verify -- --force`: exit 0, 11/11 tasks; web com 310 testes passando e @church/ui com 4216.

## Gaps (ranked)

1. C18: "nenhum outro toast" não tem asserção. Resultado: FAIL.
2. C16: o método POST não é afirmado; "relatório mais antigo" fica fora deste diff.
3. C2 e C8: o texto visível não é afirmado.
4. C15 e C16: a saída do toast é provada via `toast.dismiss` (limite do jsdom).
5. Menores: C23 usa `' '` em vez de `''`; C25 chama `focus()` por código, sem navegar com Tab.

---

# Round 2 - scoped

**Verdict**: PASS
**Profile**: light
**Diff range**: 63ddff5..32f3b95. A correção está em 98202d0..32f3b95 e mexe só em specs e em `.checks/`.
**Verifier**: independent sub-agent (author != verifier). O orquestrador salvou o relatório porque o ambiente recusa escrita de sub-agentes.

## Proofs run (verified at 32f3b95)

Os 6 specs rodaram numa invocação só, com `-t "C([1-9]|1[0-9]|2[0-7]) "`. Exit 0: 44 testes passaram e 0 falharam. Cada uma das checks C1–C27 tem pelo menos um teste nomeado que passou.

O texto das checks não mudou. O diff de `.checks/report-nudge.md` só acrescenta linhas depois de `## Checks`, sem nenhuma remoção.

## Checks

| Check                                    | Result                                                                                                                                     | Proveniência                                        |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| C1, C3–C7, C9–C15, C17, C19–C22, C24–C27 | PASS                                                                                                                                       | carried from 98202d0, prova re-executada em 32f3b95 |
| C2                                       | PASS. `within(group).getByText('Fulano de Teste')).toBeVisible()` (`NudgeModal.spec.tsx:60`)                                               | verified at 32f3b95                                 |
| C8                                       | PASS. O texto `GC {nome}` dentro do `label` é igual a `['GC Vida Nova','GC Semear','GC Farol']` (`NudgeModal.spec.tsx:158-163`)            | verified at 32f3b95                                 |
| C16                                      | PASS. `expect(init?.method).toBe('POST')` (`NudgeHost.spec.tsx:143`). O "mais antigo" é responsabilidade de quem chama o modal; ver a nota | verified at 32f3b95                                 |
| C18                                      | PASS. Os spies de `success/error/info/warning` registram 1 `success` e nenhum outro tipo (`lib/nudgeStore.spec.tsx:86-97`)                 | verified at 32f3b95                                 |
| C23                                      | PASS. O `reportId` `''` e o `' '` dão 400, sem chamada ao backend (`route.spec.ts:74-90`)                                                  | verified at 32f3b95                                 |

**Nota sobre o C16.** A nota de escopo é legítima, mas a obrigação passada à Home não tinha critério em `.tasks/home.md`. O orquestrador acrescentou isso ao critério 29 de `.tasks/home.md`: usar o `reportId` do item atrasado mais antigo.

## Gate (verified at 32f3b95)

`npm run verify -- --force`:

- 1ª execução: exit 1. O Watchman atingiu o limite de inotify em `@church/ui#test` antes de rodar os testes.
- 2ª execução: exit 0, 11/11 tasks. web com 311/311 e @church/ui com 4216/4216.

## Gaps restantes (não bloqueiam)

1. C15/C16: a saída do toast é provada pelo `toast.dismiss`, não pelo DOM, por limite do jsdom.
2. C8: o rótulo é afirmado por `textContent`, sem `toBeVisible()`.
3. C25: o foco é dado com `focus()` no código, sem navegação por Tab.
4. Gate: fica instável neste ambiente por causa do limite de inotify do Watchman.
