# Início do Painel: verificação

**Verdict**: PASS
**Profile**: light. Por isso não rodaram o step 1 (comparação com o Figma), o recálculo do join de
`Coverage`, os veredictos de `Test policy` nem a injeção de falhas.
**Diff range**: 35e5c39..19a044e (checklist em 9663311, build em 451caa1..19a044e)
**Round**: 1 - full
**Verifier**: sub-agente independente (author != verifier), só leitura

> O orquestrador salvou o relatório, porque o ambiente recusa escrita a sub-agentes.

## Binding sources

Não rodou, porque o perfil é `light`. Nenhuma check foi comparada com o Figma 796:40475, então
três pontos seguem sem conferência contra o design:

- o ícone neutro de C15 (`inbox`);
- a origem do grafismo de C8;
- os desvios declarados no Handoff: `check` no lugar de `task_alt`, e 16 px no lugar dos 24 px
  entre o herói e os cards de apoio.

## Checklist integrity

`git diff 9663311 HEAD -- .checks/home.md` tem 9 linhas acrescentadas e nenhuma removida: uma
linha de Landing e três bullets de Handoff. O texto das checks não mudou.

## Proofs run

Uma invocação em `apps/backoffice`, sobre os 15 specs, com `-t "C([1-9]|[1-4][0-9]|5[0-8]) "`:
exit 0, 106 testes passaram e 52 ficaram fora do filtro. Cada check de C1 a C58 tem pelo menos um
teste `passed` no arquivo que a prova nomeia. Todos esses testes foram criados ou alterados no
range: 11 specs são novos, e os testes de C1 a C4 estão nos specs que já existiam.

## Checks

| Checks  | Result | Evidence (file:line)                                                                                                              |
| ------- | ------ | --------------------------------------------------------------------------------------------------------------------------------- |
| C1–C4   | PASS   | auth.spec.ts:48-49 · app/page.spec.tsx:13 · proxy.spec.ts:89-90 · navigation.spec.ts:107-112                                      |
| C5–C12  | PASS   | HomePage.spec.tsx:160-206 · greeting.spec.ts:5-20 · HomeBanner.spec.tsx:12-33                                                     |
| C13–C19 | PASS   | TaskCard.spec.tsx:50-191                                                                                                          |
| C20–C23 | PASS   | Indicator.spec.tsx:10-63 · Panorama.spec.tsx:20-30                                                                                |
| C24–C32 | PASS   | homeGrid.spec.ts:18-40 · TaskGrid.spec.tsx:77-202                                                                                 |
| C33–C36 | PASS   | `app/api/home/late-groups/route.spec.ts:100-254`. Passam pelo handler real; só o `fetch` do backend é mockado.                    |
| C37–C49 | PASS   | `HomePage.spec.tsx:217-434` · `lateGroups.spec.ts:7-16`. C46 e C49 passam pelo `apiFetch` real (só o `global.fetch` é espionado). |
| C50–C58 | PASS   | LateGroupsDrawer.spec.tsx:72-205 · HomePage.spec.tsx:443-456 (C51)                                                                |

## Existing specs changed in the range

A mudança de `/people` para `/home` é a única alteração de comportamento nos specs que já
existiam; nenhum foi enfraquecido além dela.

| Spec                                                 | O que mudou                                                  |
| ---------------------------------------------------- | ------------------------------------------------------------ |
| `auth.spec.ts`, `app/page.spec.tsx`, `proxy.spec.ts` | só o destino e os títulos                                    |
| `[section]/page.spec.tsx`                            | `home` saiu da lista de "em construção" e virou rota própria |
| `navigation.spec.ts`                                 | `/home` passou a ser C4                                      |
| `services/profile.spec.ts`                           | o config passa adiante                                       |
| `packages/ui/src/styles.spec.ts`                     | duas alturas novas                                           |

## Swept "existing"

Todos os pontos marcados como existentes foram confirmados no código:

- `verifySession` em `home/page.tsx:5`;
- o gate de sessão em `proxy.ts:12-26`, com matcher em `:30`;
- o `PapeisGuard` com papel `admin` em `/admin/conformidade`, documentado em
  `docs/backend/ibfc-server.md:192`;
- o BFF usa `sessionFetch`, em `route.ts:79`.

## Gate

`npm run verify -- --force`: exit 0 e 11/11 tasks, sem cache. O web passou 407 testes e o
@church/ui, 4216.

## Gaps (ranked; nenhum bloqueia)

1. **C52 e a ordem em C42:** as fixtures já chegam em ordem. Só o BFF ordena (`route.ts:73`,
   provado por C34), e o drawer apenas declara o invariante.
2. **C13:** o texto diz link "Ver os N", mas o teste verifica um `button` (TaskCard.spec.tsx:61).
3. **C15:** o ícone neutro não está fixado no checklist; o teste usa `inbox`
   (TaskCard.spec.tsx:99).
4. **C8:** nenhum teste prova que o grafismo "veio do Figma"; só o commit 4e89493 sustenta isso.
5. **C50:** não se verifica que a contagem fica no header (LateGroupsDrawer.spec.tsx:87).
6. **C24:** a ordem de entrada é testada num só caso (homeGrid.spec.ts:12).
7. **C51:** o teste cobre um só dos dois controles que abrem o drawer (HomePage.spec.tsx:443).
8. **C45:** no nível da página, não se verifica que "Tudo em dia" ocupa a célula do herói.
   Isso está coberto em C29 e no TaskGrid.
9. **C48:** não se verifica que o conteúdo fica "abaixo do banner".
10. **Títulos antigos C2, C3 e C6** em `navigation.spec.ts` colidem com os desta feature em um
    `-t` global.
