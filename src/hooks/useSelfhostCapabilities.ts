import useFetchApi from "@utils/api";
import { isNetBirdCloud } from "@utils/netbird";

export type SelfhostCapabilities = {
  traffic_events: boolean;
  peer_approval: boolean;
  local_password_reset?: boolean;
  webhook_configured?: boolean;
  webhook_enabled?: boolean;
};

export const useSelfhostCapabilities = (enabled = true, scope?: string) =>
  useFetchApi<SelfhostCapabilities>(
    "/selfhost/capabilities",
    true,
    true,
    enabled && !isNetBirdCloud(),
    {
      shouldRetryOnError: false,
      key: scope,
      cache: "no-store",
      keepPreviousData: false,
    },
  );
