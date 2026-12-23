## Getting Started

Create `apps/backoffice/.env.local` (never committed) with:

| Variable         | Purpose                                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------------------- |
| `API_URL`        | ibfc-server base URL, read only on the server outside development (defaults to `http://localhost:3000`) |
| `SESSION_SECRET` | seals the `church_session` cookie; at least 32 characters, e.g. from `openssl rand -base64 32`          |

Set the same two variables in the Vercel project for deployed environments.

### Environments

The BFF picks the backend from `NODE_ENV` (`lib/server/environment/environment.ts`); services, route
handlers and actions never see it.

| Command                 | `NODE_ENV`    | Backend called                                        |
| ----------------------- | ------------- | ----------------------------------------------------- |
| `next dev`              | `development` | json-server mock at `http://localhost:3333` (`mock/`) |
| `next start`, build, CI | `production`  | `API_URL` (the real ibfc-server)                      |

The mock answers, with synthetic data kept in memory, the ibfc-server endpoints the
backoffice consumes (`mock/handlers/handlers.ts`). Any non-empty e-mail and password sign in as
"Admin Exemplo", with the role `admin`; `secretaria@example.test`, `mentor@example.test` and
`secretaria-mentor@example.test`
get the roles `secretaria` and `mentor`. A restart brings the seed back; `http://localhost:3333/_db` exposes the
in-memory data through json-server's REST routes.

A GC nudged on the mock refuses another nudge for 5 minutes (`429`), as the contract asks; restart
the mock to nudge it again sooner. What else differs from the real backend is listed in
`docs/backend/contracts.md`, at the repository root.

To try the access pages on the mock:

- The password `errada` is always wrong: the 4th try warns and the 5th blocks that e-mail for 15 minutes.
- Password links: `/reset-password?token=` with `senha-valida`, `senha-expirada` or `senha-usada`. The links asked for at
  `/forgot-password` are listed at `http://localhost:3333/_db/linksDeSenha`.
- Invites: `/invite?token=` with `convite-pendente`, `convite-expirado`, `convite-usado` or `convite-cancelado`. The token of
  an invite sent in Configurações is its `idConvite`, listed at `http://localhost:3333/_db/convites`.
- An access created from an invite keeps its roles for that session only: a later login follows the rule above.

Then run the development server (it starts the mock too):

```bash
npm run dev             # from the repository root: Next, Storybook and the mock
npm run mock -w web     # the mock alone
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

To create [API routes](https://nextjs.org/docs/app/building-your-application/routing/router-handlers) add an `api/` directory to the `app/` directory with a `route.ts` file. For individual endpoints, create a subfolder in the `api` directory, like `api/hello/route.ts` would map to [http://localhost:3000/api/hello](http://localhost:3000/api/hello).

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn/foundations/about-nextjs) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_source=github.com&utm_medium=referral&utm_campaign=turborepo-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
