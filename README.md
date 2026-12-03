# App Repo

This project is under construction.

## Local setup

```bash
cp .env.example .env   # fill in the Firebase values
pnpm install
pnpm dev
```

The server validates the Firebase Admin credentials at boot and fails fast if
`NUXT_FIREBASE_PROJECT_ID`, `NUXT_FIREBASE_CLIENT_EMAIL` or `NUXT_FIREBASE_PRIVATE_KEY`
are missing. `pnpm dev` and `pnpm generate` therefore need them too; `pnpm build` does
not, because the check runs when the server starts.
