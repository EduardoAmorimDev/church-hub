<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# apps/backoffice

The backoffice: Next.js 16 App Router, workspace `web`. Root rules (`AGENTS.md`,
`docs/principles/constitution.md`) apply; this file adds only what is specific to the app.
Paths below are relative to `apps/backoffice/`. The block above belongs to `next dev`: edit
outside it, never inside.

@docs/index.md

## Commands

```bash
npm run dev                     # from the root: Next, Storybook and the json-server mock
npm run mock -w web             # the mock alone, on :3333
npm test -w web -- <path>       # one spec, e.g. lib/http/http.spec.ts
```

Jest runs two projects (`jest.config.mjs`): jsdom for screens and client code, node for
`app/api/`, `app/actions/`, `lib/server/`, `mock/` and `proxy.spec.ts`.

## Conventions

- The browser calls only the BFF: route handlers in `app/api/**/route.ts` and server actions
  in `app/actions/`. Client code goes through `apiFetch` (`lib/http/http.ts`); only server code
  (`lib/server/`, `server-only`) talks to ibfc-server, through `sessionFetch` /
  `backendFetch` in `lib/server/backend/backend.ts`.
- The backend is chosen in one place, `lib/server/environment/environment.ts`: `next dev` uses the
  json-server mock (`mock/`, `http://localhost:3333`); everything else uses `API_URL`.
  Services, route handlers and screens never read the environment.
- Every new backend route gets a handler in `mock/handlers/handlers.ts` (it then appears in
  `MOCKED_ROUTES`) and a test in `mock/contract.spec.ts` that sends the BFF route through the
  mock, in the same change.
- The BFF translates the browser's English query names into the contract's names
  (`backendQuery` in `lib/server/visitorRoute/visitorRoute.ts`, e.g. `search` → `busca`) and answers `502`
  with the generic message when the backend body is not the contract's shape (see
  `app/api/visitors/route.ts`).
- `apiFetch` toasts failures by default; a caller that shows the error inline (a modal alert,
  a card error) passes `{ toastErrors: false }`. A `401` always sends the user to the login.
- Screen state lives in the URL (search, filters, page, the open drawer or modal), read and
  written by one hook per screen (`lib/visitorsUrl/visitorsUrl.ts` is the model): `router.replace`
  without scroll, an invalid value is ignored, defaults are never written.
- Seeds and fixtures are fictitious and obviously fake (`Pessoa Exemplo N`,
  `@example.test`): `mock/db/db.ts` and `test/`.

A new screen follows `docs/screen-workflow.md`.
