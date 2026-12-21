import { account } from "./account";
import { coreFixtures } from "./core";
import { exitNodeFixtures } from "./exit-nodes";
import { networkFixtures } from "./network";
import { platformFixtures } from "./platform";
import { currentUser } from "./users";

export type HandlerContext = {
  path: string;
  query: URLSearchParams;
  body?: unknown;
};
export type Handler = unknown | ((ctx: HandlerContext) => unknown);

/* Keyed by "METHOD /path" with `:param` for one segment; paths omit the /api prefix. */
export const fixtures: Record<string, Handler> = {
  "GET /users/current": currentUser,
  "GET /accounts": [account],
  "GET /accounts/:id": account,
  "GET /selfhost/capabilities": { traffic_events: false, peer_approval: false },
  "POST /selfhost/users/:id/profile": { success: true },
  "POST /selfhost/users/:id/reset-mfa": { success: true },
  "POST /selfhost/users/:id/revoke-sessions": { success: true },
  "POST /selfhost/users/:id/reset-password": {
    temporary_password: "NS-DEMO-ONLY",
    expires_at: "2026-12-13T10:30:00Z",
  },
  ...coreFixtures,
  ...networkFixtures,
  // After networkFixtures: also answers /policies, with the exit node policies.
  ...exitNodeFixtures,
  ...platformFixtures,
};
