# Copilot instructions — App Repo

**App Repo** is a *Tool Sharing Platform*: users register, publish and rate developer tools, and bookmark their favourites.

- **Framework:** Nuxt 4 (`app/` directory layout), TypeScript, SSR via Nitro
- **UI:** Vuetify, PWA via `@vite-pwa/nuxt` · **State:** Pinia · **Validation:** Zod (`shared/schemas/`)
- **Backend:** Nitro routes in `server/api/*` → Firebase Admin SDK → Auth + Firestore. The client never talks to Firestore directly.
- **Tests:** Vitest (`pnpm test`) · Package manager: **pnpm only**

The app is at scaffolding stage. The authoritative target design lives in `docs/` (start from `docs/README.md`); when the prose and the code disagree, trust the code.

## Global directives: read `AGENTS.md` first

All project directives — architecture invariants, conventions, commands, gotchas — are in [`AGENTS.md`](../AGENTS.md) at the repository root. Treat it as the single source of truth and follow it for every change. This file only introduces the project and deliberately does not repeat those rules, to avoid two sources of truth drifting apart.
