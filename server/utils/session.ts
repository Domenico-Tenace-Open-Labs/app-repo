import type { NitroEvent } from "../types/h3";
import { getAdminAuth } from "./firebaseAdmin";

/** Name of the httpOnly cookie carrying the Firebase session. */
export const SESSION_COOKIE = "session";

/** Session lifetime: 14 days, a product decision from the spec. */
const SESSION_MAX_AGE_SECONDS = 14 * 24 * 60 * 60;
const SESSION_MAX_AGE_MS = SESSION_MAX_AGE_SECONDS * 1000;

/**
 * Cookie attributes shared by the set and delete calls: deleting a cookie only
 * works when `path` matches the one used to set it, so keep them in one place.
 */
function sessionCookieAttributes() {
  return {
    httpOnly: true,
    // HTTPS-only in production; disabled in dev so other devices on the LAN
    // can still use the plain-HTTP dev server.
    secure: !import.meta.dev,
    sameSite: "lax",
    path: "/",
  } as const;
}

/**
 * Exchanges a Firebase ID token for an httpOnly session cookie.
 *
 * `createSessionCookie` verifies the ID token itself and rejects on an invalid
 * or expired one, so no separate `verifyIdToken` round trip is needed here.
 * Callers translate the rejection into a `401`.
 */
export async function createSessionCookie(
  event: NitroEvent,
  idToken: string,
): Promise<void> {
  const sessionCookie = await getAdminAuth(event).createSessionCookie(idToken, {
    expiresIn: SESSION_MAX_AGE_MS,
  });

  setCookie(event, SESSION_COOKIE, sessionCookie, {
    ...sessionCookieAttributes(),
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

/** Removes the session cookie from the response. */
export function clearSessionCookie(event: NitroEvent): void {
  deleteCookie(event, SESSION_COOKIE, sessionCookieAttributes());
}
