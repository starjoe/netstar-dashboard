import { describe, expect, it } from "vitest";
import { Role, type User } from "@/interfaces/User";
import { canResetLocalPassword, isTemporaryPassword } from "./localPassword";

const admin = { id: "admin", role: Role.Admin } as User;
const user = { id: "user", role: Role.User, idp_id: "local" } as User;
const supported = { local_password_reset: true };

describe("Local user password reset", () => {
  it.each([
    undefined, null, {}, "Not Found", { peer_approval: true },
    { local_password_reset: false }, { local_password_reset: "true" },
    { local_password_reset: 1 },
  ])("hides unsupported or malformed capabilities %j", (value) => {
    expect(canResetLocalPassword(admin, user, true, value)).toBe(false);
  });

  it.each([Role.Admin, Role.Owner])("accepts a granted %s", (role) => {
    expect(canResetLocalPassword({ ...admin, role }, user, true, supported)).toBe(true);
  });

  it("requires an active human administrator with update permission", () => {
    expect(canResetLocalPassword(admin, user, false, supported)).toBe(false);
    expect(canResetLocalPassword(undefined, user, true, supported)).toBe(false);
    for (const overrides of [
      { is_service_user: true }, { is_blocked: true }, { pending_approval: true },
      { role: Role.NetworkAdmin }, { role: Role.User }, { role: Role.Auditor },
    ]) {
      expect(canResetLocalPassword({ ...admin, ...overrides }, user, true, supported)).toBe(false);
    }
  });

  it.each([
    { id: admin.id }, { is_current: true }, { is_service_user: true },
    { is_blocked: true }, { pending_approval: true }, { role: Role.Admin },
    { role: Role.Owner }, { role: Role.BillingAdmin }, { idp_id: "oidc" },
    { idp_id: undefined }, { status: "blocked" },
  ])("protects ineligible targets %j", (changes) => {
    expect(canResetLocalPassword(admin, { ...user, ...changes }, true, supported)).toBe(false);
  });

  it("rejects HTML fallbacks, missing passwords and invalid dates", () => {
    expect(isTemporaryPassword("<html>")).toBe(false);
    expect(isTemporaryPassword({})).toBe(false);
    expect(isTemporaryPassword({ temporary_password: "demo", expires_at: "invalid" })).toBe(false);
    expect(isTemporaryPassword({ temporary_password: "demo", expires_at: new Date().toISOString() })).toBe(true);
  });
});
