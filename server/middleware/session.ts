import { getAdminAuth } from "../utils/firebaseAdmin";
import { SESSION_COOKIE, clearSessionCookie } from "../utils/session";

/**
 * Authenticates every request from the session cookie and populates
 * `event.context.user`.
 *
 * A missing, tampered or expired cookie never fails the request here: public
 * endpoints stay reachable with `event.context.user === undefined`, while
 * authenticated endpoints reject with `401` themselves.
 */
export default defineEventHandler(async (event) => {
  const sessionCookie = getCookie(event, SESSION_COOKIE);
  if (!sessionCookie) return;

  try {
    // `checkRevoked` costs an extra Auth lookup; the spec requires stateless
    // but revocable sessions, so the check is kept on authenticated requests.
    const decoded = await getAdminAuth(event).verifySessionCookie(
      sessionCookie,
      true,
    );

    event.context.user = { uid: decoded.uid, email: decoded.email };
  } catch {
    // Invalid or expired credential: drop it so the browser stops sending it.
    // Nothing is logged, to avoid leaking token or user data.
    clearSessionCookie(event);
  }
});
