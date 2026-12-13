import useFetchApi from "@utils/api";
import { isNetBirdCloud } from "@utils/netbird";

export type SelfhostCapabilities = {
  traffic_events: boolean;
  peer_approval: boolean;
  local_password_reset?: boolean;
  local_profile_edit?: boolean;
  local_email_edit?: boolean;
  local_mfa_reset?: boolean;
  local_session_revoke?: boolean;
  local_password_min_length?: number;
  local_reset_ttl_seconds?: number;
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
