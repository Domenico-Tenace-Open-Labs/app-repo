import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import type { NitroEvent } from "../types/h3";
import { getFirebaseAdminConfig } from "./env";

/**
 * Returns the single Firebase Admin app, initialised lazily on first use.
 *
 * The `getApps()` guard is essential in dev: hot reload re-evaluates this
 * module, and a second `initializeApp()` would throw `app/duplicate-app`.
 * Reusing the already-registered default app avoids that.
 */
function getFirebaseApp(event: NitroEvent): App {
  const existing = getApps()[0];
  if (existing) return existing;

  return initializeApp({
    credential: cert(getFirebaseAdminConfig(event)),
  });
}

/**
 * Firebase Auth service. Accepts the event so the config is read per request
 * on the first use; subsequent calls reuse the same singleton.
 */
export function getAdminAuth(event: NitroEvent): Auth {
  return getAuth(getFirebaseApp(event));
}

/**
 * Firestore service. Accepts the event so the config is read per request on
 * the first use; subsequent calls reuse the same singleton.
 */
export function getAdminDb(event: NitroEvent): Firestore {
  return getFirestore(getFirebaseApp(event));
}
