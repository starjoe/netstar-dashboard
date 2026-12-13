import { navigateTo } from "../helpers/auth";
import { expect, test } from "../helpers/fixtures";

test.describe("Local password reset @team", () => {
  const capability = "**/api/selfhost/capabilities*";
  const action = "**/api/selfhost/users/*/reset-password*";
  const users = "**/api/users?service_user=false*";
  const accounts = "**/api/accounts";
  const current = "**/api/users/current*";
  const profile = "**/api/selfhost/users/*/profile*";
  const mfa = "**/api/selfhost/users/*/reset-mfa*";
  const revoke = "**/api/selfhost/users/*/revoke-sessions*";
  const member = {
    id: "reset-test-member",
    name: "Reset Test Member",
    email: "reset-test-member@example.test",
    role: "user",
    idp_id: "local",
    status: "active",
    auto_groups: [],
  };

  test.beforeEach(async ({ dashboardAsOwner: page }) => {
    await page.evaluate(() => localStorage.setItem("netbird-test-edition", "oss"));
    await page.route(accounts, async (route) => {
      const response = await route.fetch();
      const data = await response.json();
      for (const account of data) {
        account.settings.embedded_idp_enabled = true;
        account.settings.local_auth_disabled = false;
      }
      await route.fulfill({ response, json: data });
    });
    await page.route(users, (route) => route.fulfill({ json: [member] }));
  });

  test.afterEach(async ({ dashboardAsOwner: page }) => {
    for (const url of [accounts, users, capability, action, current, profile, mfa, revoke]) {
      await page.unroute(url);
    }
    await page.evaluate(() => localStorage.removeItem("netbird-test-edition"));
  });

  for (const [name, status, json] of [
    ["official server", 404, {}],
    ["older server", 200, { peer_approval: true }],
    ["disabled feature", 200, { local_password_reset: false }],
    ["invalid flag", 200, { local_password_reset: "true" }],
    ["unavailable server", 503, {}],
  ] as const) {
    test(`keeps the original menu for ${name}`, async ({ dashboardAsOwner: page }) => {
      const calls: string[] = [];
      await page.route(action, (route) => {
        calls.push(route.request().method());
        return route.abort();
      });
      await page.route(capability, (route) => route.fulfill({ status, json }));
      const probe = page.waitForResponse(capability);
      await navigateTo(page, "/team/users");
      await probe;
      await page.getByTestId("user-actions").click();
      await expect(page.getByTestId("delete-user")).toBeVisible();
      await expect(page.getByTestId("reset-local-password")).toHaveCount(0);
      await expect(page.getByTestId("edit-local-profile")).toHaveCount(0);
      await expect(page.getByTestId("reset-local-mfa")).toHaveCount(0);
      await expect(page.getByTestId("end-local-sessions")).toHaveCount(0);
      await page.keyboard.press("Escape");
      expect(calls).toHaveLength(0);
    });
  }

  test("keeps password-only servers on the original reset flow", async ({ dashboardAsOwner: page }) => {
    await page.route(capability, (route) => route.fulfill({ json: { local_password_reset: true } }));
    await navigateTo(page, "/team/users");
    await page.getByTestId("user-actions").click();
    await expect(page.getByTestId("reset-local-password")).toBeVisible();
    await expect(page.getByTestId("edit-local-profile")).toHaveCount(0);
    await expect(page.getByTestId("reset-local-mfa")).toHaveCount(0);
    await expect(page.getByTestId("end-local-sessions")).toHaveCount(0);
    await page.keyboard.press("Escape");
  });

  test("edits a name without changing roles, email or groups", async ({ dashboardAsOwner: page }) => {
    const calls: unknown[] = [];
    await page.route(capability, (route) => route.fulfill({ json: { local_profile_edit: true } }));
    await page.route(profile, (route) => {
      calls.push(route.request().postDataJSON());
      return route.fulfill({ json: { success: true } });
    });
    await navigateTo(page, "/team/users");
    await page.getByTestId("user-actions").click();
    await page.getByTestId("edit-local-profile").click();
    await expect(page.locator("#local-email")).toBeDisabled();
    await expect(page.getByTestId("confirm-local-action")).toBeDisabled();
    await page.locator("#local-name").fill("Updated member");
    await page.getByTestId("confirm-local-action").click();
    await expect(page.getByRole("dialog").getByRole("status")).toBeVisible();
    expect(calls).toEqual([{ expected_email: member.email, expected_name: member.name, email: member.email, name: "Updated member" }]);
    await page.keyboard.press("Escape");
  });

  test("requires owner confirmation and checks MFA support again", async ({ dashboardAsOwner: page }) => {
    let enabled = true;
    let calls = 0;
    await page.route(accounts, async (route) => {
      const response = await route.fetch();
      const data = await response.json();
      for (const account of data) {
        Object.assign(account.settings, { embedded_idp_enabled: true, local_auth_disabled: false, local_mfa_enabled: true });
      }
      await route.fulfill({ response, json: data });
    });
    await page.route(current, async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, json: { ...await response.json(), idp_id: "local" } });
    });
    await page.route(capability, (route) => route.fulfill({ json: { local_mfa_reset: enabled } }));
    await page.route(mfa, (route) => {
      calls++;
      return route.fulfill({ json: { success: true } });
    });
    await navigateTo(page, "/team/users");
    await page.getByTestId("user-actions").click();
    await page.getByTestId("reset-local-mfa").click();
    await expect(page.getByTestId("confirm-local-action")).toBeDisabled();
    await page.locator("#owner-password").fill("fixture-only");
    enabled = false;
    await page.getByTestId("confirm-local-action").click();
    await expect(page.getByRole("dialog").getByRole("alert")).toBeVisible();
    expect(calls).toBe(0);
    await expect(page.locator("#owner-password")).toHaveValue("");
    await page.keyboard.press("Escape");
  });

  test("stops a reviewed batch if server support disappears", async ({ dashboardAsOwner: page }) => {
    const second = { ...member, id: "another", email: "second@example.test" };
    await page.route(users, (route) => route.fulfill({ json: [member, second] }));
    let calls = 0;
    await page.route(capability, (route) => route.fulfill({ json: { local_session_revoke: calls === 0 } }));
    await page.route(revoke, (route) => {
      calls++;
      return route.fulfill({ json: { success: true } });
    });
    await navigateTo(page, "/team/users");
    await page.getByTestId("end-local-sessions").click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("checkbox", { name: member.email }).click();
    await dialog.getByRole("checkbox", { name: second.email }).click();
    await page.getByTestId("review-end-sessions").click();
    expect(calls).toBe(0);
    await page.getByTestId("confirm-end-sessions").click();
    await expect(dialog.getByRole("status")).toContainText("1");
    await expect(dialog.getByText(second.email, { exact: true })).toBeVisible();
    expect(calls).toBe(1);
    await page.keyboard.press("Escape");
  });

  test("checks support again before submitting and clears stale support", async ({
    dashboardAsOwner: page,
  }) => {
    let available = true;
    const calls: string[] = [];
    await page.route(capability, (route) =>
      route.fulfill(available
        ? { json: { local_password_reset: true } }
        : { status: 404, body: "Not Found" }),
    );
    await page.route(action, (route) => {
      calls.push(route.request().method());
      return route.abort();
    });
    await navigateTo(page, "/team/users");
    await page.getByTestId("user-actions").click();
    await page.getByTestId("reset-local-password").click();
    available = false;
    await page.getByTestId("confirm-password-reset").click();
    await expect(page.getByRole("dialog").getByRole("alert")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.getByTestId("user-actions").click();
    await expect(page.getByTestId("delete-user")).toBeVisible();
    await expect(page.getByTestId("reset-local-password")).toHaveCount(0);
    await page.keyboard.press("Escape");
    expect(calls).toHaveLength(0);
  });

  test("only submits on confirmation and clears the result on close", async ({
    dashboardAsOwner: page,
  }) => {
    const calls: string[] = [];
    await page.route(capability, (route) =>
      route.fulfill({ json: { local_password_reset: true } }),
    );
    await page.route(action, (route) => {
      calls.push(route.request().method());
      expect(route.request().postDataJSON()).toEqual({ expected_email: member.email });
      return route.fulfill({
        json: {
          temporary_password: "NS-DEMO-ONLY",
          expires_at: new Date(Date.now() + 1800000).toISOString(),
        },
      });
    });
    await navigateTo(page, "/team/users");
    const open = async () => {
      await page.getByTestId("user-actions").click();
      await page.getByTestId("reset-local-password").click();
      await expect(page.getByTestId("confirm-password-reset")).toBeVisible();
      await expect(page.getByTestId("reset-local-password")).toHaveCount(0);
    };
    const close = async () => {
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
    };
    await open();
    await close();
    await open();
    expect(calls).toHaveLength(0);
    await page.getByTestId("confirm-password-reset").click();
    await expect(page.getByText("NS-DEMO-ONLY")).toBeVisible();
    await close();
    await open();
    await expect(page.getByText("NS-DEMO-ONLY")).toHaveCount(0);
    await close();
    expect(calls).toEqual(["POST"]);
  });
});
