# AGENTS.md

## What this is

Nuxt 4 web app (`app/` dir layout) — "App Repo", Tool Sharing Platform: users register, share/rate dev tools, bookmark favorites. SSR via Nitro, Vuetify UI, Pinia state, Zod validation, Firebase Auth + Firestore.

Consulting mockup: https://github.com/DomeT99/app-repo-mockup (use `gh_grep`). Tasks: https://github.com/Domenico-Tenace-Open-Labs/app-repo/issues.

**Authoritative target design** in `docs/` (index: `docs/README.md`, original Notion spec "📦 App Repo"). Read relevant doc before building feature. **Docs prose vs code disagree → trust code** (e.g. spec says Tailwind for `ToolCard`; actual UI is Vuetify — see `nuxt.config.ts`).

## Current state (verify before assuming)

- UI components built (~23 in `app/components/`, presentational: props/events only) but **not wired into pages** — `app/pages/index.vue` still placeholder ("tool catalog is coming soon").
- **No `server/api/*` routes** and **no Pinia stores** — both roadmap (see `docs/api-server.md`, `docs/components-and-stores.md`). `server/` only has Firebase Admin wiring + env validation; `shared/` has tool Zod schema, domain types, option constants.
- `useToolForm` composable + tool form already exercise shared schema end-to-end — follow that pattern for new forms.

## Commands (pnpm only — never npm)

- `pnpm dev` · `pnpm build` (`nuxt build` → `.output/`) · `pnpm generate` (`nuxt generate`) · `pnpm preview`
- `pnpm lint` → `eslint .` · `pnpm typecheck` → `nuxt typecheck`
- `pnpm test` → `vitest run` · `pnpm test:watch` → `vitest`
- `postinstall` runs `nuxt prepare` (run manually after adding deps).

Single test: `pnpm test -- tests/ToolForm.spec.ts`.

## Architecture invariants (non-negotiable)

- **Client never talks to Firestore directly.** All reads/writes through Nitro `server/api/*` via **Firebase Admin SDK** (`firebase-admin`). Business logic + authorization on server, not Security Rules.
- **Auth:** client Firebase Auth (email/password + Google) mints ID token → server swaps for **httpOnly session cookie** → later requests use cookie. Server stateless.
- **Shared Zod schemas** in `shared/schemas/` validate client (form UX) + server (real authority). Field limits (`TOOL_LIMITS`) + messages live there — don't duplicate in components. Server returns plain HTTP codes (400/401/403/404/409/500); `useApi` maps errors centrally.
- **Env:** server-only `NUXT_FIREBASE_PROJECT_ID`, `NUXT_FIREBASE_CLIENT_EMAIL`, `NUXT_FIREBASE_PRIVATE_KEY` (never in client bundle); client `NUXT_PUBLIC_FIREBASE_*`. Read server config per request via `useRuntimeConfig(event)` in `server/utils/env.ts`.

## Aliases & imports

- `shared/` imported via `#shared/*` alias (Nuxt 4), e.g. `#shared/types`, `#shared/schemas/tool`, `#shared/constants/tool-options` — not relative paths. Used from components, composables, tests.
- Client code under `app/` resolves via `~` (`~/components/...`). Vue APIs (`ref`, `computed`), components, `defineStore` auto-imported — no manual imports.

## Conventions (set in `nuxt.config.ts`, not per-file)

- **Vuetify** via `vuetify-nuxt-module`. Light/dark themes + global component defaults (`VBtn`, `VSelect`, `VChip`, `VTextField`, `VCard`) centralized there. Primary `#fa892d`. Extend defaults in `nuxt.config.ts`; don't scatter per-component overrides.
- **Pinia** over `useState` for shared data (stores still to be built per docs).
- **PWA** (`@vite-pwa/nuxt`): `registerType: "autoUpdate"`, `devOptions.enabled: true`, `navigateFallback: "/pages/index.vue"` (source-path oddity; leave unless PWA work). Icons in `public/`.
- Strict TS, `<script setup lang="ts">`, typed `defineProps`/`defineEmits`.

## Gotchas

- **pnpm 10 build scripts:** `pnpm-workspace.yaml` must keep `esbuild` + `@firebase/util` in `onlyBuiltDependencies` — esbuild validates binary in postinstall, firebase needs `@firebase/util`'s postinstall to emit `dist/postinstall.*` (imported at runtime). Don't remove.
- **Private key newlines:** `NUXT_FIREBASE_PRIVATE_KEY` single line with literal `\n`; `server/utils/env.ts` expands exactly once — only place. Don't re-normalize elsewhere.
- **Boot validation:** `server/plugins/env.ts` fails fast if Admin creds missing/invalid; skipped during `nuxt generate` prerender (`import.meta.prerender`). So `pnpm dev` needs filled `.env`; `pnpm build` not (check runs at server start). See `.env.example`.
- **ESLint config generated:** `eslint.config.mjs` imports `.nuxt/eslint.config.mjs`, so `pnpm lint` needs `nuxt prepare`/`.nuxt/` present. Stylistic rules off by default (deliberately — enabling would reformat whole codebase).
- **Vitest:** `globals: false` → specs must `import { describe, it, expect } from "vitest"`. Specs in `tests/*.spec.ts` use `mountSuspended` from `@nuxt/test-utils/runtime`; fixtures in `tests/fixtures.ts`; environment `nuxt` + `happy-dom`.
- **`dist`** gitignored symlink → `.output/public`. Don't create real `dist/`; point deploy/output tooling at `.output/public`. Generated dirs `.nuxt/`, `.output/`, `node_modules/` gitignored.
- No `.env` committed — only `FIREBASE_*` secrets needed for backend work.
- Git: branch `master`, small conventional-ish commits (`feat - [FE] ...`, `fix:`, `[DEV] ...`).
- `.github/copilot-instructions.md` defers all rules to this file — keep `AGENTS.md` single source of truth (don't duplicate rules there).