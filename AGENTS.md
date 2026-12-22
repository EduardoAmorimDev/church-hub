# AGENTS.md

Church Hub monorepo: a church-management product with one shared design system. Personal
project: no organization layer applies.

@docs/index.md

Antes de editar, leia `docs/index.md` e `docs/principles/constitution.md`. For tools that do not
expand `@` imports, that sentence is the whole loading chain; when the change is inside an app,
also read that app's `AGENTS.md` (when it has one) and `docs/index.md`.

`docs/principles/constitution.md` governs every change made to this repository by an AI agent,
not only work started from a spec: read it before any code edit, refactor or fix, even for small
ad-hoc requests. It is the normative version of this file and wins over it on any conflict. If
the constitution and a more specific instruction conflict, flag the conflict instead of silently
picking one.

Today: `packages/ui` (`@church/ui`, the design system: components, theme and Storybook 10),
`apps/backoffice` (workspace `web`: Next.js 16 App Router, a BFF over the `ibfc-server` backend
with a json-server mock for development) and `apps/app` (workspace `native`: Expo 55 +
expo-router + nativewind). Planned: a member app and a landing page (inside `apps/backoffice` or
in its own app, not decided yet), all consuming `@church/ui`. npm workspaces + Turborepo,
React 19, TypeScript, Tailwind v4 + tailwind-variants, Jest 30 + Testing Library.

## Commands

```bash
npm install                             # npm only — never yarn/pnpm; also wires the pre-push hook
npm run dev                             # turbo: backoffice (Next), Storybook and the json-server mock
npm run verify                          # turbo run typecheck lint test — the full gate
npm run typecheck                       # tsc --noEmit in every workspace
npm run lint                            # eslint in every workspace
npm run test                            # jest in packages/ui and apps/backoffice
npm test -w @church/ui -- <path>        # one spec, e.g. src/components/atoms/Cell/Cell.spec.tsx
npm test -w web -- <path>               # one backoffice spec, e.g. lib/http/http.spec.ts
npm run storybook -w @church/ui         # Storybook alone on :6006
npm run chromatic -w @church/ui         # needs CHROMATIC_PROJECT_TOKEN in the environment
npm run format                          # prettier --write (npx prettier --check <files> to check)
npm install <pkg>@<version> -w <workspace>   # add a dependency where it is used
```

`npm run verify` is owed before calling work done. The versioned `pre-push` hook
(`.githooks/pre-push`) runs it and aborts a red push, and `.github/workflows/verify.yml` runs it
on every push to `main` and on pull requests.

Lint fails on errors. Besides Prettier and the recommended rules, `@repo/eslint-config`
rejects `console.log` and its siblings (`console.warn` / `console.error` are
allowed; `packages/tokens/src/scripts` is exempt), arbitrary Tailwind values
(`bg-[#fff]`, `text-[13px]`) and inline `style` colours.

## Layout

```
packages/ui/       @church/ui — the design system; docs/ (color system, Figma → code map)
                   src/components/{atoms,molecules,organisms}  src/components/utils/
                   src/lib/ (tailwind-variants, tailwind-merge)  src/models/{enums,types}
                   src/styles.css (maps @church/tokens into @theme)  .storybook/
apps/backoffice/   the backoffice (workspace web) — app/ (routes, app/api/ = the BFF),
                   lib/ lib/server/ services/ mock/ (json-server mock) test/ docs/
apps/app/          the native app (workspace native) — app/ (expo-router)
packages/tokens/            @church/tokens — colors, typography, generated CSS
packages/eslint-config/     @repo/eslint-config (base, next-js, expo)
packages/typescript-config/ @repo/typescript-config (base, nextjs, react-library, react-native-library)
docs/              map (index.md), principles/, domain/, backend/, figma/
.tasks/ .checks/   plans (/tlc-plan) and checklists + verifications (/tlc-implement)
```

A component is a PascalCase folder with `Component.tsx`, a barrel `index.ts`,
`Component.stories.tsx` (with the Figma link in `parameters.design`) and
`Component.spec.tsx`; add `Component.styles.ts` / `.types.ts` / `.context.ts`
and `components/` `data/` `hooks/` subfolders only when needed. Every other
module follows the same shape, never loose files: `lib/churchDate/` holds
`churchDate.ts`, `churchDate.spec.ts` and `index.ts` (constitution, II). Inside an app,
import via the `~` alias (= the app root), never `../../..`. Inside `packages/ui`,
reach another component, `lib`, `utils` or `models` through the package's own
exports (`@church/ui/atoms/Icon`, `@church/ui/lib/tailwind-variants`); a single
`../` to a sibling component is fine. Apps import the same paths.

**Workspace boundaries (rule R1):** an app never imports from another app; shared
code goes to a package under `packages/` and is consumed through its `exports`. A
new workspace extends `@repo/typescript-config` and `@repo/eslint-config` and
exposes `lint` / `typecheck` (and `test` if it has specs) so turbo picks it up.

## Docs protocol

1. There is one map per level: `docs/index.md` (the whole repo) and `docs/index.md` inside
   `apps/backoffice`, `apps/app` and `packages/ui` (paths relative to that folder).
2. Before changing a file, or a file inside a folder, covered by a mapped doc, read that doc.
3. When done, check whether the change altered a rule or invariant a doc describes; if it did,
   update the doc in the same commit. A new flow or module with non-obvious rules gets its doc
   and its line in the nearest map.
4. When a doc contradicts the code, do not fix either silently: point out the divergence and ask
   the owner which one is right.

## Regras de negócio

Business rules live in `docs/domain/<flow>.md`, one file per flow, each with an owner and a
validation status. The file name is English `snake_case` (`growth_group_reports.md`); the text is
pt-BR. Each file has the header `**Dono:** … · **Status:** …` and the sections "Contexto",
"Regras", "Exceções e casos de borda", "Fora do escopo do front", "Perguntas em aberto" and
"Arquivos", in that order.

1. Every business rule a delivery creates or changes is written in `docs/domain/<flow>.md` in the
   same commit as the change. A new flow gets its file and its row in the `docs/index.md` table.
2. A rule is one line:
   `- **RN-NN.** <one verifiable sentence>. Fonte: .tasks/<task>.md critério <n>` (or `Decided`
   in place of the criterion). Business rules only (who may do what, what counts as late,
   duplicates, required fields), not copy or layout. Synthetic data only.
3. Whenever a rule is created or changed, the status goes back to
   "rascunho, aguardando validação do dono", and the final answer tells the owner there is a rule
   to validate (file and `RN-NN`).
4. Só o dono muda o status para "validado em AAAA-MM-DD": an agent never writes that status, not
   even when copying it from another file.
5. When a domain doc contradicts the code, do not fix either silently: point out the divergence
   (the rule and the code line) and ask the owner which one is right.

## tlc-implement

profile: ui
handoff: on

## Workflow

Commit direto na `main`, sem branch nem PR, até segunda ordem do dono (2026-12-15). Push só
quando o dono pede. Force-push e remoção da `main` e da `master` são proibidos.

Commits follow `docs/principles/commit-convention.md` (Gitmoji + Conventional Commits, monorepo
scopes); read it before committing. Tracker: GitHub issues only (`Closes #N` / `Refs #N`), no
Jira.

## Rules lint does not catch — here

The constitution's principles apply in full; these are their concrete form in church-hub:

- Type mocks as the real interface (or `Partial<T>` / `jest.mocked`), never as
  `never`/`unknown`; no `as unknown as T`, `as never` or `!` to silence an error.
- No hardcoded spacing or sizes outside the token-backed utilities, and no
  CSS-in-JS (lint catches arbitrary values and inline colours, not inline
  spacing). A missing value goes into `packages/tokens` first. Variants via
  `tv` from `@church/ui/lib/tailwind-variants`.
- Adopted dependencies to reuse: forms react-hook-form + zod; state: zustand;
  tables: @tanstack/react-table; DnD: @dnd-kit; motion: motion; toasts:
  react-toastify.

## Testing

Jest 30 with `@swc/jest`; `packages/ui` runs jsdom (setup `packages/ui/jest.setup.ts`),
`apps/backoffice` runs a jsdom and a node project (`apps/backoffice/jest.config.mjs`).

- Every component created or modified ships a passing colocated spec, and a
  design-system component also ships its story.
- Mock `fetch` / the service module with `jest.mock`, `jest.fn()` or
  `jest.spyOn` — there is no MSW layer.
- Partial `jest.mock` must spread `jest.requireActual` and override only what it
  mocks.
- Synthetic fixtures only, with obviously fake values.

## Sensitive data

The product holds church members' data, and religious affiliation is sensitive
personal data under LGPD (Lei 13.709/2018, art. 5º, II). Never hardcode, commit,
fixture, log, or paste into a prompt: real member data, names, documents,
addresses, contacts, family relations, donations/tithes, attendance, pastoral
notes, credentials, tokens. Secrets come from environment variables.

## Tooling

The Claude Code configuration (settings, hooks) and the shared skills are global
(`~/.claude/`, `~/.agents/skills`). The one repository-local exception is the temporary skill
`.claude/skills/create-screen/` (`/create-screen`, a backoffice screen from a Figma link);
deleting that folder discards it.
