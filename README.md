# Church Hub

<p align="center">A monorepo containing web and native applications for a web-based church back office system and a mobile app for the average user to access information from their church.</p>

---

## Installation

```bash
# Clone github repo
git clone git@github.com:EduardoAmorimDev/church-hub.git

# Install dependencies (also points git at the versioned pre-push hook in .githooks/)
npm install

# Backoffice (Next), Storybook and the backoffice's json-server mock
npm run dev

# The full gate: typecheck, lint and tests (also run by the pre-push hook and CI)
npm run verify
```

## Project Structure

```
├── apps/
│   ├── app/                 # React Native (Expo) app — workspace `native`
│   └── backoffice/          # Next.js backoffice (BFF + json-server mock) — workspace `web`
├── docs/                    # Docs map, principles, business rules, backend contracts, Figma
└── packages/
    ├── eslint-config/       # Global ESLint config
    ├── tokens/              # Design tokens (colors, font, sizes, etc...)
    ├── typescript-config/   # Global Typescript config
    └── ui/                  # @church/ui design system (components, Storybook, docs/)
```

## Documentation

- [Docs map](./docs/index.md)
- [Constitution](./docs/principles/constitution.md)
- [Color System](./packages/ui/docs/color-system.md)
