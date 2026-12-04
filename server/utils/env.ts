import { z } from "zod";
import type { NitroEvent } from "../types/h3";

/**
 * Environment variables that override each server-side Admin credential.
 * Nuxt only maps `runtimeConfig` keys from `NUXT_`-prefixed env vars,
 * so these are the names a deploy must set (see .env.example).
 */
const FIREBASE_ENV_VARS = {
  projectId: "NUXT_FIREBASE_PROJECT_ID",
  clientEmail: "NUXT_FIREBASE_CLIENT_EMAIL",
  privateKey: "NUXT_FIREBASE_PRIVATE_KEY",
} as const;

const firebaseAdminConfigSchema = z.object({
  projectId: z.string().min(1),
  clientEmail: z.email(),
  privateKey: z.string().min(1),
});

/** Validated, normalised server-side Firebase Admin credentials. */
export type FirebaseAdminConfig = z.infer<typeof firebaseAdminConfigSchema>;

/**
 * Validates raw Admin credentials and normalises the PEM private key.
 *
 * `NUXT_FIREBASE_PRIVATE_KEY` arrives as a single line with literal `\n`
 * escapes (env vars cannot hold real newlines), so we expand them exactly
 * once here — the only place newlines are normalised.
 *
 * Throws naming the missing/invalid env vars so a misconfigured deploy
 * fails loudly instead of surfacing as `undefined` inside the Admin SDK.
 */
export function parseFirebaseAdminConfig(raw: {
  projectId?: string;
  clientEmail?: string;
  privateKey?: string;
}): FirebaseAdminConfig {
  const result = firebaseAdminConfigSchema.safeParse(raw);
  if (!result.success) {
    const envVars = result.error.issues
      .map((issue) => issue.path[0] as keyof typeof FIREBASE_ENV_VARS)
      .filter((key, index, all) => all.indexOf(key) === index)
      .map((key) => FIREBASE_ENV_VARS[key]);

    throw new Error(
      `Missing or invalid Firebase Admin configuration. Set these environment variables: ${envVars.join(", ")}`,
    );
  }

  return {
    ...result.data,
    privateKey: result.data.privateKey.replace(/\\n/g, "\n"),
  };
}

/**
 * Reads the Firebase Admin credentials from the server runtime config,
 * validated per request. `useRuntimeConfig(event)` is the only supported way
 * to read config on the server and applies env overrides for each request.
 */
export function getFirebaseAdminConfig(event: NitroEvent): FirebaseAdminConfig {
  // The generated Nuxt tsconfig types `useRuntimeConfig` with a different h3
  // major than the one Nitro actually runs; both describe the same runtime
  // event, so the mismatch is bridged once here instead of at every call site.
  const { firebase } = useRuntimeConfig(
    event as unknown as Parameters<typeof useRuntimeConfig>[0],
  );
  return parseFirebaseAdminConfig(firebase);
}
