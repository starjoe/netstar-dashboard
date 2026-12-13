import { describe, expect, it } from "vitest";
import { Role, type User } from "@/interfaces/User";
import {
  actionSucceeded,
  canManageMember,
  canResetLocalPassword,
  isTemporaryPassword,
  meetsLocalPolicy,
  passwordMinimum,
  profileValid,
} from "./localPassword";

const admin = { id: "admin", role: Role.Admin } as User;
const user = { id: "user", role: Role.User, idp_id: "local" } as User;
const supported = { local_password_reset: true };
const owner = { ...admin, role: Role.Owner, idp_id: "local" };
const member = { ...user, email: "member@example.test" };

describe("Local member actions", () => {
  it.each([
    "local_profile_edit",
    "local_email_edit",
    "local_mfa_reset",
    "local_session_revoke",
  ] as const)(
    "requires explicit support for %s on an eligible account",
    (flag) => {
      for (const flags of [
        null,
        {},
        supported,
        { [flag]: 1 },
        { [flag]: "true" },
        { [flag]: false },
      ]) {
        expect(canManageMember(flag, owner, member, true, flags, true)).toBe(
          false,
        );
      }
      const flags = { [flag]: true };
      expect(canManageMember(flag, owner, member, true, flags, true)).toBe(
        true,
      );
      expect(canManageMember(flag, owner, member, false, flags, true)).toBe(
        false,
      );
      for (const overrides of [
        { role: Role.Admin },
        { is_current: true },
        { idp_id: "sso" },
        { pending_approval: true },
        { is_blocked: true },
        { email: "" },
      ]) {
        expect(
          canManageMember(
            flag,
            owner,
            { ...member, ...overrides },
            true,
            flags,
            true,
          ),
        ).toBe(false);
      }
    },
  );
  it("requires a local owner for email and MFA and an active MFA policy", () => {
    const flags = { local_mfa_reset: true, local_email_edit: true };
    for (const actor of [admin, { ...owner, idp_id: "oidc" }]) {
      expect(
        canManageMember("local_mfa_reset", actor, member, true, flags, true),
      ).toBe(false);
      expect(
        canManageMember("local_email_edit", actor, member, true, flags),
      ).toBe(false);
    }
    expect(
      canManageMember("local_mfa_reset", owner, member, true, flags, false),
    ).toBe(false);
  });
  it("counts Unicode characters and caps bcrypt input in bytes", () => {
    for (const value of ["12", 7, 65, 8.5, null])
      expect(passwordMinimum(value)).toBeUndefined();
    expect(passwordMinimum(12)).toBe(12);
    expect(meetsLocalPolicy("汉字Abc1!D", 8)).toBe(true);
    expect(meetsLocalPolicy("😀Abcd1!", 8)).toBe(false);
    expect(meetsLocalPolicy("字".repeat(24) + "A1!", 8)).toBe(false);
    expect(meetsLocalPolicy("all-lowercase-1!", 8)).toBe(false);
  });
  it("rejects invalid profiles and unexpected responses", () => {
    expect(profileValid("示例用户", "person@example.test")).toBe(true);
    expect(profileValid(" ", "person@example.test")).toBe(false);
    expect(profileValid("One", "invalid")).toBe(false);
    expect(actionSucceeded({ code: 200, body: { success: true } })).toBe(true);
    for (const body of [undefined, {}, "<html>", { success: "true" }]) {
      expect(actionSucceeded({ code: 200, body })).toBe(false);
    }
  });
});

describe("Local user password reset", () => {
  it.each([
    undefined,
    null,
    {},
    "Not Found",
    { peer_approval: true },
    { local_password_reset: false },
    { local_password_reset: "true" },
    { local_password_reset: 1 },
  ])("hides unsupported or malformed capabilities %j", (value) => {
    expect(canResetLocalPassword(admin, user, true, value)).toBe(false);
  });

  it.each([Role.Admin, Role.Owner])("accepts a granted %s", (role) => {
    expect(
      canResetLocalPassword({ ...admin, role }, user, true, supported),
    ).toBe(true);
  });

  it("requires an active human administrator with update permission", () => {
    expect(canResetLocalPassword(admin, user, false, supported)).toBe(false);
    expect(canResetLocalPassword(undefined, user, true, supported)).toBe(false);
    for (const overrides of [
      { is_service_user: true },
      { is_blocked: true },
      { pending_approval: true },
      { role: Role.NetworkAdmin },
      { role: Role.User },
      { role: Role.Auditor },
    ]) {
      expect(
        canResetLocalPassword(
          { ...admin, ...overrides },
          user,
          true,
          supported,
        ),
      ).toBe(false);
    }
  });

  it.each([
    { id: admin.id },
    { is_current: true },
    { is_service_user: true },
    { is_blocked: true },
    { pending_approval: true },
    { role: Role.Admin },
    { role: Role.Owner },
    { role: Role.BillingAdmin },
    { idp_id: "oidc" },
    { idp_id: undefined },
    { status: "blocked" },
  ])("protects ineligible targets %j", (changes) => {
    expect(
      canResetLocalPassword(admin, { ...user, ...changes }, true, supported),
    ).toBe(false);
  });

  it("rejects HTML fallbacks, missing passwords and invalid dates", () => {
    expect(isTemporaryPassword("<html>")).toBe(false);
    expect(isTemporaryPassword({})).toBe(false);
    expect(
      isTemporaryPassword({
        temporary_password: "demo",
        expires_at: "invalid",
      }),
    ).toBe(false);
    expect(
      isTemporaryPassword({
        temporary_password: "demo",
        expires_at: new Date().toISOString(),
      }),
    ).toBe(true);
  });
});
