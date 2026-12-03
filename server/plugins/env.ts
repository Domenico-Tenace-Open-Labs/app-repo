import { parseFirebaseAdminConfig } from "../utils/env";

/**
 * Fail fast: validate the Firebase Admin credentials at server boot so a
 * misconfigured deploy errors immediately instead of on the first request.
 *
 * Skipped while prerendering: `nuxt generate` runs the Nitro runtime without
 * production secrets, and the generated static pages never touch Firestore.
 */
export default defineNitroPlugin(() => {
  if (import.meta.prerender) return;

  const { firebase } = useRuntimeConfig();
  parseFirebaseAdminConfig(firebase);
});
