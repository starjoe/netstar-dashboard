import { Role, type User } from "@/interfaces/User";

export function canResetLocalPassword(
  actor: User | undefined,
  target: User,
  canUpdate: boolean,
  capabilities?: unknown,
) {
  return canManageMember(
    "local_password_reset",
    actor,
    target,
    canUpdate,
    capabilities,
  );
}

export type MemberCapability =
  | "local_password_reset"
  | "local_profile_edit"
  | "local_email_edit"
  | "local_mfa_reset"
  | "local_session_revoke";

export function canManageMember(
  flag: MemberCapability,
  actor: User | undefined,
  target: User,
  canUpdate: boolean,
  capabilities?: unknown,
  mfaEnabled = false,
) {
  if (flag !== "local_password_reset" && !target.email) return false;
  if (flag === "local_mfa_reset" && !mfaEnabled) return false;
  if (flag === "local_mfa_reset" || flag === "local_email_edit") {
    if (actor?.role !== Role.Owner || actor.idp_id !== "local") return false;
  }
  return (
    typeof capabilities === "object" &&
    capabilities !== null &&
    !Array.isArray(capabilities) &&
    Object.hasOwn(capabilities, flag) &&
    (capabilities as Record<string, unknown>)[flag] === true &&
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

export function passwordMinimum(value: unknown) {
  return typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 8 &&
    value <= 64
    ? value
    : undefined;
}

export function meetsLocalPolicy(value: string, minimum: number) {
  return (
    Array.from(value).length >= minimum &&
    new TextEncoder().encode(value).length <= 72 &&
    /\p{Lu}/u.test(value) &&
    /\p{Nd}/u.test(value) &&
    /[^\p{L}\p{Nd}]/u.test(value)
  );
}

export function profileValid(name: string, email: string) {
  return (
    name.trim().length > 0 &&
    Array.from(name.trim()).length <= 100 &&
    !/\p{Cc}/u.test(name.trim()) &&
    email.length <= 254 &&
    /^[^\s@<>]+@[^\s@<>]+$/.test(email)
  );
}

export function actionSucceeded(result: { code: number; body: unknown }) {
  return (
    result.code === 200 &&
    typeof result.body === "object" &&
    result.body !== null &&
    "success" in result.body &&
    result.body.success === true
  );
}

export type TemporaryPassword = {
  temporary_password: string;
  expires_at: string;
};

export function isTemporaryPassword(
  value: unknown,
): value is TemporaryPassword {
  if (!value || typeof value !== "object") return false;
  const result = value as Partial<TemporaryPassword>;
  return (
    typeof result.temporary_password === "string" &&
    result.temporary_password.length > 0 &&
    typeof result.expires_at === "string" &&
    Number.isFinite(Date.parse(result.expires_at))
  );
}
