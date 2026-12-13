import { navigateTo } from "../helpers/auth";
import { expect, test } from "../helpers/fixtures";

test.describe("Local password reset @team", () => {
  const capability = "**/api/selfhost/capabilities*";
  const action = "**/api/selfhost/users/*/reset-password*";
  const users = "**/api/users?service_user=false*";
  const accounts = "**/api/accounts";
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
    for (const url of [accounts, users, capability, action]) {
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
      await page.keyboard.press("Escape");
      expect(calls).toHaveLength(0);
    });
  }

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
