<!--
Sync Impact Report - Version: 3.1.0 -> 3.1.1 (PATCH: wording)
- Principle IX: names the `figma-design-to-code` skill, the one `create-screen` and
  `apps/backoffice/docs/screen-workflow.md` already use, instead of `figma` /
  `figma-implement-design` (owner, 2026-12-23). No rule changed.

Previous reports:

Sync Impact Report - Version: 3.0.0 -> 3.1.0 (MINOR: principle II expanded)
- One folder per module everywhere, not only for components (owner, 2026-12-22): the module, its
  spec and a barrel `index.ts`. Applied to the backoffice, `packages/tokens` and the design
  system's `lib` and `models`; `AGENTS.md` updated with it.

Sync Impact Report - Version: 2.0.1 -> 3.0.0 (MAJOR: self-contained; precedence redefined;
work on `main`)
- Self-contained: the general constitution this file extended was archived on 2026-12-03 and no
  session loads it any more. Each principle I-XIV now states its fundament (ported from the
  archived text, version 2.0.1) followed by its binding here. No obligation was relaxed.
- Precedence redefined: law (LGPD above all) > this constitution > `AGENTS.md` / `CLAUDE.md` >
  app docs. No layer outside the repository takes part any more.
- Workflow: commit directly on `main`, no branch and no PR, until the owner says otherwise
  (2026-12-15); `master` stays protected; force-push and deletion of either are forbidden.
- Location: moved from `docs/constitution.md` to `docs/principles/constitution.md`, loaded at
  session start through `CLAUDE.md` -> `@AGENTS.md` -> `@docs/index.md`. The commit convention
  moved to `docs/principles/commit-convention.md` and is read on demand.
- Gates: a versioned `pre-push` hook (`.githooks/pre-push`) and a GitHub Actions workflow
  (`.github/workflows/verify.yml`) now run `npm run verify` (the open follow-up of 1.1.0).
- Stale facts fixed: the backoffice is `apps/backoffice` (workspace `web`) and has its own test
  suite; the native app is `apps/app` (workspace `native`); `npm run dev` also starts the mock;
  the design-system docs moved to `packages/ui/docs/`; specifications live in `.tasks/` and
  `.checks/`, business rules in `docs/domain/`, backend contracts in `docs/backend/`.
- Templates/docs updated: `AGENTS.md`, `CLAUDE.md`, `README.md`, `docs/index.md`,
  `docs/principles/commit-convention.md`, `docs/backend/ibfc-server.md` (paths).

Sync Impact Report - Version: 2.0.0 -> 2.0.1 (PATCH: wording)
- Principle XIII: the grandfathered `Field.tsx` moved from `atoms/` to `molecules/` (Figma audit,
  stage 3); the path is updated. No rule changed.
- Templates/docs updated: none.

Sync Impact Report - Version: 1.1.1 -> 2.0.0 (MAJOR: principles' fundamentals moved out)
- Split: the stack-independent fundament of every principle moved to the general constitution
  (now archived; see 3.0.0). This file kept only how each principle binds in church-hub.
- Numbering: Principles I-XIV keep their numbers. Former Principle XV (Workspace Boundaries) has
  no general counterpart, so it is repository rule `R1`; its text is unchanged.
- Agent tooling: `.claude/` and `.agents/` were removed from this repository on 2026-10-07 and
  the skills became global; the church-hub facts those copies carried moved into "Development
  Workflow".
- Templates/docs updated: `AGENTS.md`, `CLAUDE.md`.

Sync Impact Report - Version: 1.1.0 -> 1.1.1 (PATCH: wording)
- Principle XV: the web app is the backoffice, not a separate planned app; the landing page may
  live inside it or get its own app (undecided). No rule changed.
- Templates/docs updated: `AGENTS.md`.

Sync Impact Report - Version: 1.0.0 -> 1.1.0 (MINOR: the design system becomes a package; lint
now enforces two rules that were review-only)
- Principle II: design-system components, theme, lib, models, Storybook and specs moved from the
  web app to `packages/ui` (`@church/ui`).
- Principle III and Testing Requirements: `eslint-plugin-only-warn` removed, so `npm run lint`
  fails on errors. Jest runs on `@swc/jest`.
- Principles IV and XIV: `@repo/eslint-config` rejects arbitrary Tailwind values, inline style
  colours and `console.*` other than `warn`/`error` (build scripts in `packages/tokens` exempt).
- Still open then (owner decisions): no git hook or CI ran any gate before push (closed in
  3.0.0); the 2 `as unknown as` casts in `packages/ui/jest.setup.ts`.
-->

# Church Hub — Constitution

This file binds every change an AI agent makes to this repository, not only work started from a
spec. It is self-contained: each principle states its fundament, then how it binds here —
commands, paths, libraries and conventions.

Church Hub is a personal church-management product (not a VIACERTA repository): an npm-workspaces
and Turborepo monorepo with one shared design system (`packages/ui`, `@church/ui`), the
backoffice (`apps/backoffice`, workspace `web`, Next.js 16) and a native app (`apps/app`,
workspace `native`, Expo 55).

## Precedence

Precedence, highest first: law (LGPD above all) > this constitution > `AGENTS.md` / `CLAUDE.md` > app docs.

1. **Law** — LGPD (Lei 13.709/2018) above all. Anything with legal or privacy impact is
   validated with whoever answers for it before being treated as settled.
2. **This constitution** (`docs/principles/constitution.md`).
3. **`AGENTS.md` / `CLAUDE.md`** at the root.
4. **App docs**: `apps/<app>/AGENTS.md`, `apps/<app>/docs/`, `packages/ui/docs/`.

A lower layer MAY make a principle stricter, never looser. A conflict this order does not settle
is flagged to the owner, never resolved silently. Principles keep the numbers I–XIV; a rule with
no principle behind it gets an `R` id (`R1`, `R2`, …).

## Principles

### I. Tests ship with the change

**Fundament.** Every behaviour created or modified ships with an automated test, placed where the
repository keeps tests, and passes before delivery.

**Here.** The unit of delivery is the component: every component created or modified ships a
colocated unit test (`Component.spec.tsx` next to `Component.tsx`) written with Jest and Testing
Library, and a design-system component also ships its `Component.stories.tsx`. Backoffice logic
outside components (route handlers, services, `lib/`, the mock) ships its colocated `*.spec.ts`.
Before delivering, run the spec(s) covering it (see Testing Requirements). A component with no
spec today gets one the first time it is changed.
**Rationale (repo)**: the design system is the one layer every app consumes; a regression in an
atom reaches the member app, the backoffice and the landing page at once.

### II. Follow the existing architecture

**Fundament.** New code follows the structure, naming and layering the repository already uses;
never start a parallel structure.

**Here.** UI code follows the atomic-design layout (`atoms`, `molecules`, `organisms`, and
`templates` when needed). Each component lives in its own PascalCase folder holding
`Component.tsx`, a barrel `index.ts`, `Component.stories.tsx` and `Component.spec.tsx`, plus —
only when needed — `Component.styles.ts`, `Component.types.ts`, `Component.context.ts` and
`components/`, `data/`, `hooks/` subfolders. The same shape binds every other module (`lib`,
`services`, `types`, `mock`, `test`, server actions, tokens): `lib/churchDate/` holds
`churchDate.ts`, `churchDate.spec.ts` and `index.ts`, and is imported as `~/lib/churchDate`. Only
files whose name or path a tool fixes stay loose: Next and Expo routes, configs, entry points and
specs of no single module. Design-system types and enums belong under
`packages/ui/src/models` (`enums`, `types`); an app's own go under its `~/types` or `~/models`.
Inside an app, import through the `~` alias (the app root) instead of `../../..` chains; inside
`packages/ui`, import another component, `lib`, `utils` or `models` through the package's own
exports (`@church/ui/atoms/Icon`, `@church/ui/lib/tailwind-variants`). A single `../` to a
sibling component is acceptable in both. Design-system components live in
`packages/ui/src/components`; app-specific UI stays in its app (rule R1). The backoffice's own
layering (browser → BFF → ibfc-server, mock, URL state) is in `apps/backoffice/AGENTS.md`.
**Rationale (repo)**: a predictable folder shape lets a component move into a shared package
without a rewrite and keeps Storybook and the specs discoverable.

### III. Static checks are never silenced

**Fundament.** Type checker, linter and compiler pass with no new errors. No suppression
comments, no casts or assertions that only quiet a checker; a value that can be absent is
handled, not asserted present.

**Here.** TypeScript with `strict` respected; widening to `any` to get past an error is
forbidden. Code passes `npm run typecheck` and `npm run lint`; lint fails on errors, and the
files a change touches carry no warnings either. Forbidden: `as unknown as T`, `as never`,
`as Partial<T> as T`, and the non-null assertion `!` on a value that may be undefined or null;
`as` is a last resort. In tests, a mocked value is typed as the real interface (optionally
`Partial<T>`, or via `jest.mocked(...)`), never as `never` or `unknown`.
**Rationale (repo)**: the `pre-push` hook and CI catch a red gate only after the work is done;
the cheapest fix is the one made while writing.

### IV. Reuse before adding

**Fundament.** Reuse the repository's tokens, utilities and adopted dependencies; no hardcoded
one-off values, no new library for what an adopted one does.

**Here.** Styling uses Tailwind v4 utility classes backed by `@church/tokens` (mapped to Tailwind
in `packages/ui/src/styles.css` under `@theme`), with variants through `tv` from
`@church/ui/lib/tailwind-variants` and class merging through `@church/ui/lib/tailwind-merge`.
Forbidden: hardcoded colors, font sizes or spacing — arbitrary values such as `bg-[#fff]`,
`text-[13px]`, `p-[7px]`, inline `style` colors — and any new styling approach (CSS-in-JS, CSS
modules, a second utility library). A value the tokens lack is added to `packages/tokens` first.
Adopted dependencies to reuse: forms `react-hook-form` + `zod`; state `zustand`; tables
`@tanstack/react-table`; drag and drop `@dnd-kit`; motion `motion`; toasts `react-toastify`.
**Rationale (repo)**: the tokens package is how the member app, the backoffice, the landing page
and the native app share one visual language.

### V. No sensitive data anywhere

**Fundament.** Real personal or financial data, credentials and tokens never go into code,
tests, fixtures, logs, prompts, commit messages or pull requests. Use synthetic data; anonymize
before reproducing a bug with production data. Secret files (`.env*`, keys, certificates,
credential files) are not read.

**Here.** The product holds church members' data: names, contacts, addresses, documents, family
relations, donations and tithes, attendance, pastoral notes — and religious affiliation itself,
which LGPD classifies as sensitive personal data (Lei 13.709/2018, art. 5º, II). None of it goes
into a fixture, seed, story arg or doc; synthetic values must be obviously fake (`Exemplo NN`,
`@example.test`). Secrets (`SESSION_SECRET`, `API_URL` of a deployed backend,
`CHROMATIC_PROJECT_TOKEN`) come from environment variables, never a committed file.
**Rationale (repo)**: a leaked record here discloses a person's faith.

### VI. No real network calls in tests

**Fundament.** Mock every external call at the test boundary; a test that reaches a real
endpoint is a defect.

**Here.** Every network or service call (`fetch`, a service module, a server action, an SDK
client) is mocked with `jest.mock`, `jest.fn()` or `jest.spyOn`. There is no MSW or other
interception layer. The backoffice's contract specs route a mocked `fetch` into the in-memory
mock handlers (`apps/backoffice/test/mockApi/mockApi.ts`); no test opens a socket, and the json-server
mock on `:3333` is for `next dev` only.

### VII. Handle failure before signalling success

**Fundament.** Await every fallible call and handle its failure before any success signal
(message, navigation, `2xx`, acknowledgement); test the failure path.

**Here.** A Promise-returning call (a `fetch`, a service function, a server action, a mutation)
is awaited and its rejection handled — `try/catch`, `.catch()` or an explicit error state —
before any UI signal implying success (closing a dialog, a success toast, navigation). Its spec
includes a rejection-path case.

### VIII. Guard assumed data shapes

**Fundament.** No index or nested access on an assumed shape without a guard; test the boundary
case.

**Here.** The canonical violation is `list[1]` or a nested access without a length check,
optional chaining or an early return; the spec carries the boundary case. A backend body is an
assumed shape: the BFF checks it and answers `502` when it is off contract.

### IX. Specification first

**Fundament.** Non-trivial work starts from a written specification (PRD, spec, ticket with
acceptance criteria, plan). When it is missing or stale, flag it and help write it before
implementing. Keep code AI-friendly: documented interfaces, explained business rules.

**Here.** Plans live in `.tasks/` (`/tlc-plan`) and their checklists and verifications in
`.checks/` (`/tlc-implement`); business rules in `docs/domain/`; backend contracts in
`docs/backend/`. A backoffice screen follows `apps/backoffice/docs/screen-workflow.md`. For a
design-system component the Figma node is part of the specification, and its story links its
Figma source (`parameters.design`); use the `figma-design-to-code` skill with the
Figma MCP server, reading `packages/ui/docs/figma-components.md` first (it maps Lamb Figma
components, text styles and variables to `@church/ui` components and tokens).

### X. A human has the final word

**Fundament.** An agent implements, refactors, reviews and drafts; a human approves merge,
release and deploy, and every push, pull request or other outward-facing action in the session.
An agent's own checklist is not a sign-off.

**Here.** The repository owner approves every push, release and deploy and every decision
affecting members' data or privacy, and is the only one who marks a business rule in
`docs/domain/` as validated. Commit directly on `main` (see Development Workflow); a push leaves
only when the owner asks.

### XI. Approved tools only

**Fundament.** Use only the AI tools, SDKs and MCP servers approved by the organization that
owns the code; adding one goes through that organization's approval.

**Here.** The owner approves AI tools for this codebase. Approved today: Claude Code (configured
globally, shared skills in `~/.agents/skills`; the only repository skill is the temporary
`.claude/skills/create-screen/`) and the Figma MCP server (`.vscode/mcp.json`).
**Rationale (repo)**: every AI integration is another path for member data to leave.

### XII. Controlled parallelism

**Fundament.** Prefer the current context. Subagents only for independent, bounded work that
saves real time; at most 3 concurrent unless the specification authorizes more.

**Here.** No repository-specific binding: the fundament applies in full.

### XIII. Comments: English, five lines, declared purpose

**Fundament.** A comment block has at most five lines including markers, is in English, and
opens with `why:`, `hazard:` or `invariant:`. Never narrate what the code does; quoted literals
(UI labels, keys) stay verbatim. What does not fit goes to the spec or the pull request body.

**Here.** While work goes directly on `main` there is no pull request, so what does not fit goes
to the spec or the commit body. The five lines count the `/**`, `*/`, `//` and `#` markers.
Literal content such as a Portuguese UI label stays verbatim. Binds comments added or modified
from version 1.0.0 onward (the long blocks in
`packages/ui/src/components/molecules/Field/Field.tsx` are conforming until edited).

### XIV. No debug output in delivered code

**Fundament.** No print/console debug calls or their siblings; shipped diagnostics use the
channel the repository permits. To observe behaviour, write a test that asserts it.

**Here.** Forbidden: `console.log`, `console.debug`, `.info`, `.table`, `.dir`, `.trace`,
`.time`/`.timeEnd`. `console.warn` and `console.error` remain permitted for a deliberate
diagnostic meant to ship. Build-time scripts that report to a terminal
(`packages/tokens/src/scripts/`) are exempt. `@repo/eslint-config` enforces this through
`no-console` (`warn`/`error` allowed), run by `npm run lint`.

## Repository Rules

### R1. Workspace Boundaries

An app MUST NOT import from another app (`apps/backoffice` ↛ `apps/app`, and likewise for the
planned member app and for the landing page if it gets its own app). Code needed by more than
one app moves to a package under `packages/` and is consumed through its declared `exports`
(`@church/*` for product packages, `@repo/*` for tooling configs); a package MUST NOT import
from an app. A new package declares its own `package.json`, `tsconfig.json` extending
`@repo/typescript-config`, and `eslint.config.mjs` from `@repo/eslint-config`, and exposes
`lint`, `typecheck` and — when it has code under test — `test`, so that `turbo` picks it up.
Dependencies are declared in the workspace that uses them.
**Rationale**: the monorepo exists to share one design system across several apps; an
app-to-app import couples their release cycles and turns the shared layer into an accident.

## Testing Requirements

- Runner: Jest 30 with `@swc/jest` and Testing Library (`@testing-library/react`, `user-event`,
  `jest-dom`). `packages/ui` runs jsdom (setup `packages/ui/jest.setup.ts`); `apps/backoffice`
  runs a jsdom project and a node project for server code (`apps/backoffice/jest.config.mjs`,
  setup `apps/backoffice/jest.setup.ts`). A new workspace with code under test adds its own
  `test`.
- Full suite: `npm run test` (`turbo run test`).
- One spec: `npm test -w @church/ui -- <path relative to packages/ui>` or
  `npm test -w web -- <path relative to apps/backoffice>`.
- Full gate: `npm run verify` (`turbo run typecheck lint test`).
- Type check: `npm run typecheck`. Lint: `npm run lint`.
- Design-system components are also verified visually in Storybook
  (`npm run storybook -w @church/ui`), including the a11y addon; behaviour that depends on real
  layout (drag and drop) is verified there, not in jsdom.
- Pre-delivery lint loop: run `npm run lint`; fix every warning in the files you touched — never
  with a suppression comment, a rule override or by deleting the file; re-run until clean.
- Module mocking: when `jest.mock('~/module', () => ({...}))` replaces part of a module, it MUST
  spread `jest.requireActual('~/module')` and override only what it mocks, unless the test
  deliberately replaces the whole module — in which case a `why:` comment says so.
- Gates: `npm run verify` is owed before calling work done. The versioned `pre-push` hook
  (`.githooks/pre-push`, wired by `npm install` through the `prepare` script) runs it and aborts
  a red push, and `.github/workflows/verify.yml` runs it on every push to `main` and on pull
  requests.

## Development Workflow

- Package manager: npm only (`package-lock.json`); never yarn or pnpm. Add a dependency to the
  workspace that uses it (`npm install <pkg>@<version> -w <workspace>`) and commit the lockfile
  with it.
- Orchestration: Turborepo (`turbo.json`). `npm run dev` starts the backoffice (Next),
  Storybook and the backoffice's json-server mock.
- Formatting belongs to Prettier (`.prettierrc`: no semicolons, single quotes, no trailing
  commas, 80-char print width, `arrowParens: avoid`, Tailwind class sorting via
  `prettier-plugin-tailwindcss`). Check with `npx prettier --check <files>` or rewrite with
  `npm run format`; code files are also checked by the `prettier/prettier` rule in
  `npm run lint`. Never hand-format against it.
- **Branches** (the owner's words):
  Commit direto na `main`, sem branch nem PR, até segunda ordem do dono (2026-12-15).
  Push só quando o dono pede. Force-push e remoção da `main` e da `master` são proibidos.
  `master` is protected and takes no commits; the convention's "Protected branches" section
  defines the set.
- **Commits** follow `docs/principles/commit-convention.md` (read it before committing; it is
  not loaded at session start). Scope: drop a leading `apps/` or `packages/`, drop the generic
  `components` segment and a leading `src/`, drop the extension, kebab-case every segment,
  collapse a file name that repeats its folder, max 4 segments, never drop the leaf —
  `packages/ui/src/components/atoms/Button/Button.tsx` → `ui/atoms/button`; a root config such
  as `turbo.json` → `root`.
- **Commit grouping and order**: a component folder is one commit; dependency changes go alone
  and first, with `package-lock.json` (one root lockfile for all workspaces). The tracked
  generated files `apps/backoffice/next-env.d.ts` and `apps/app/nativewind-env.d.ts` ride with
  the change that regenerated them; tokens CSS in `packages/tokens/dist/` is gitignored. Shared
  types/enums (`packages/ui/src/models`) get their own 🏷️ commit when two or more pieces consume
  them. Order: tooling configs (`packages/typescript-config`, `packages/eslint-config`) → tokens
  (`packages/tokens`) → types & enums → helpers (`packages/ui/src/lib`,
  `packages/ui/src/components/utils`) → Storybook config (`packages/ui/.storybook`) → atoms →
  molecules → organisms → routes (`apps/backoffice/app`, `apps/app/app`) → docs
  (`packages/ui/docs`, `apps/*/docs`, `docs/`).
- **Tracker**: GitHub issues only. A ticket is optional: link one only when the user gives it
  or a commit carries `#N`, as `Closes #N` (or `Refs #N` when it must stay open). Never invent
  an issue number.
- **Docs**: the map is `docs/index.md` (one map per app as well); a delivery that changes a
  rule described in a doc updates that doc in the same commit.
- **Skills**: the shared skills are global (`~/.agents/skills`) and discover this repository's
  commands and conventions from the repository itself. The one exception is the temporary
  repository skill `.claude/skills/create-screen/`.
- Backend contract: `docs/backend/ibfc-server.md` is the source of truth for `ibfc-server` and
  wins over the backend's Swagger examples.

## Harness

The TLC harness is installed globally and applies to every repository alike;
`tlc harness status` shows its active gates. It is a mechanism, not a source of norms: this
constitution says what the rule is, the harness checks it. Where the harness refuses an action,
the refusal stands and the conflict is raised to the owner — an agent never works around a
harness floor rule and never edits the harness configuration, which is operator-owned.

## Governance

This file does not replace legal obligations — LGPD above all — nor any policy of an
organisation that operates the product. Amendments update the Sync Impact Report and bump the
version (MAJOR: remove or redefine a principle or binding; MINOR: add one or expand guidance;
PATCH: wording). `Last Amended` changes on every amendment; `Ratified` stays fixed.

**Version**: 3.1.1 | **Ratified**: 2026-09-25 | **Last Amended**: 2026-12-23
