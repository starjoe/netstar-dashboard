import { Role, type User } from "@/interfaces/User";

export function canResetLocalPassword(
  actor: User | undefined,
  target: User,
  canUpdate: boolean,
  capabilities?: unknown,
) {
  return (
    typeof capabilities === "object" &&
    capabilities !== null &&
    "local_password_reset" in capabilities &&
    capabilities.local_password_reset === true &&
    canUpdate &&
    !!actor?.id &&
    (actor.role === Role.Owner || actor.role === Role.Admin) &&
    !actor.is_service_user &&
    !actor.is_blocked &&
    !actor.pending_approval &&
    !!target.id &&
    target.id !== actor.id &&
    target.role === Role.User &&
    target.idp_id === "local" &&
    !target.is_current &&
    !target.is_service_user &&
    !target.pending_approval &&
    !target.is_blocked &&
    target.status !== "blocked"
  );
}

export type TemporaryPassword = {
  temporary_password: string;
  expires_at: string;
};

export function isTemporaryPassword(value: unknown): value is TemporaryPassword {
  if (!value || typeof value !== "object") return false;
  const result = value as Partial<TemporaryPassword>;
  return (
    typeof result.temporary_password === "string" &&
    result.temporary_password.length > 0 &&
    typeof result.expires_at === "string" &&
    Number.isFinite(Date.parse(result.expires_at))
  );
}
