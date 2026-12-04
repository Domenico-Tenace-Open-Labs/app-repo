/**
 * H3 event as typed by Nitro's auto-imported helpers (h3 v1).
 *
 * The generated Nuxt tsconfig resolves the `h3` specifier to a different
 * major than the one Nitro runs, so server utilities use this alias to stay
 * assignable to the `event` Nitro passes to handlers and middleware.
 */
export type NitroEvent = InstanceType<typeof H3Event>;

declare module "h3" {
  interface H3EventContext {
    /**
     * Authenticated user populated by `server/middleware/session.ts`.
     * `undefined` on anonymous requests.
     */
    user?: {
      uid: string;
      email?: string;
    };
  }
}
