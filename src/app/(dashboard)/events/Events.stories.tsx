import type { Meta } from "@storybook/nextjs-vite";
import { screen, userEvent } from "storybook/test";
import ActivityRedirectPage from "@/app/(dashboard)/(deprecated)/activity/page";
import AuditEventsPage from "@/app/(dashboard)/events/audit/page";
import TrafficEventsPage from "@/app/(dashboard)/events/traffic/page";
import { LocaleProvider } from "@/i18n/locale";
import {
  click,
  inLayout,
  nav,
  pauseSvgAnimations,
  resetStorage,
  role,
  type Story,
  text,
} from "@/storybook/core";
import { eventStreamsMultiDestination } from "@/storybook/fixtures";

const meta: Meta = {
  title: "Pages/Core/Events",
  parameters: nav("/events/audit"),
  beforeEach: resetStorage,
  render: inLayout(AuditEventsPage),
};
export default meta;

const auditLoaded = () => text("Dana Developer");

export const Audit: Story = { play: async () => void (await auditLoaded()) };

export const AuditLocalRecovery: Story = {
  parameters: {
    api: {
      "GET /events/audit": [
        {
          id: "recovered",
          timestamp: "2026-12-13T09:35:00Z",
          activity: "Local password recovered",
          activity_code: "user.local.password.recovered",
          initiator_id: "member",
          initiator_email: "member@example.test",
          initiator_name: "Dana Developer",
          target_id: "member",
          meta: { username: "Dana Developer", email: "member@example.test" },
        },
        {
          id: "sent",
          timestamp: "2026-12-13T09:30:00Z",
          activity: "Local recovery code sent",
          activity_code: "user.local.recovery.sent",
          initiator_id: "sys",
          initiator_email: "",
          initiator_name: "",
          target_id: "member",
          meta: { username: "Dana Developer", email: "member@example.test" },
        },
      ],
    },
  },
  play: async () => void (await auditLoaded()),
};

export const AuditEmpty: Story = {
  parameters: { api: { "GET /events/audit": [] } },
};

export const AuditFiltersOpen: Story = {
  play: async () => {
    await auditLoaded();
    await click(screen.findByTestId("table-filters-button"));
    await role("dialog");
  },
};

export const AuditDatePickerOpen: Story = {
  play: async () => {
    await auditLoaded();
    await click(document.getElementById("date")!);
    await role("grid");
  },
};

export const AuditCloud: Story = {
  tags: ["cloud"],
  play: async () => void (await auditLoaded()),
};

const edrEvent = (
  id: number,
  timestamp: string,
  activity: string,
  activity_code: string,
  meta: Record<string, unknown>,
) => ({
  id: String(id),
  timestamp,
  activity,
  activity_code,
  initiator_id: "sys",
  initiator_email: "",
  initiator_name: "",
  target_id: `peer-${id}`,
  meta: { type: "endpoint_management", ...meta },
});

const APPROVED = "integrated-validator.host-check.approved";
const DENIED = "integrated-validator.host-check.denied";
const GRACE = "integrated-validator.peer.stale-grace-started";

export const AuditEDR: Story = {
  parameters: {
    api: {
      "GET /events/audit": [
        edrEvent(
          1,
          "2026-11-12T09:40:00Z",
          "Peer kept connected during the EDR grace period",
          GRACE,
          {
            name: "olivias-macbook-pro",
            platform: "intune",
            grace_minutes: 120,
          },
        ),
        edrEvent(
          2,
          "2026-11-12T09:35:00Z",
          "Peer denied by integrated validator",
          DENIED,
          {
            name: "dev-thinkpad",
            platform: "intune",
            reason: "STALE_CHECK_IN",
          },
        ),
        edrEvent(
          3,
          "2026-11-12T09:30:00Z",
          "Peer denied by integrated validator",
          DENIED,
          {
            name: "build-runner-02",
            platform: "falcon",
            reason: "NOT_FOUND_IN_EDR",
          },
        ),
        edrEvent(
          4,
          "2026-11-12T09:25:00Z",
          "Peer denied by integrated validator",
          DENIED,
          {
            name: "qa-mac-mini",
            platform: "fleetdm",
            reason: "DUPLICATE_MATCH",
          },
        ),
        edrEvent(
          5,
          "2026-11-12T09:20:00Z",
          "Peer denied by integrated validator",
          DENIED,
          {
            name: "sales-laptop-07",
            platform: "intune",
            reason: "compliance state is noncompliant",
          },
        ),
        edrEvent(
          6,
          "2026-11-12T09:15:00Z",
          "Peer approved by integrated validator",
          APPROVED,
          { name: "olivias-macbook-pro", platform: "intune" },
        ),
        edrEvent(
          7,
          "2026-10-01T08:00:00Z",
          "Peer denied by integrated validator",
          DENIED,
          { platform: "falcon" },
        ),
      ],
    },
  },
  // The baseline renders these rows without the peer name; their initiator
  // label shows on both, and the unit tests cover the EDR text.
  play: async () => void (await text("System")),
};

const trafficLoaded = () => text("olivias-macbook-pro");
const LocalizedTraffic = inLayout(TrafficEventsPage);

export const TrafficChinese: Story = {
  render: () => (
    <LocaleProvider>
      <LocalizedTraffic />
    </LocaleProvider>
  ),
  parameters: nav("/events/traffic"),
  play: async () => {
    await click(screen.findByTestId("user-dropdown"));
    await userEvent.hover(await role("menuitem", "Language"));
    await click(role("menuitemradio", "简体中文"));
    await role("heading", "流量事件");
    await screen.findByPlaceholderText("按 IP、端口、设备或资源搜索…");
    await text(/发起 P2P 连接/);
  },
};

export const Traffic: Story = {
  render: inLayout(TrafficEventsPage),
  parameters: nav("/events/traffic"),
  play: async () => void (await trafficLoaded()),
};

export const TrafficCloud: Story = {
  tags: ["cloud"],
  render: inLayout(TrafficEventsPage),
  parameters: nav("/events/traffic"),
  play: async () => void (await trafficLoaded()),
};

const missingEndpoint = () =>
  new Response(JSON.stringify({ code: 404, message: "Not found" }), {
    status: 404,
    headers: { "content-type": "application/json" },
  });

export const TrafficCommunity: Story = {
  render: inLayout(TrafficEventsPage),
  parameters: {
    ...nav("/events/traffic"),
    api: {
      "GET /selfhost/capabilities": missingEndpoint,
      "GET /integrations/event-streaming": missingEndpoint,
    },
  },
  play: async () => void (await text("Server support required")),
};

export const TrafficSelfHosted: Story = {
  render: inLayout(TrafficEventsPage),
  parameters: {
    ...nav("/events/traffic"),
    api: {
      "GET /selfhost/capabilities": {
        traffic_events: true,
        peer_approval: true,
        webhook_configured: true,
        webhook_enabled: true,
      },
    },
  },
  play: async () => {
    await screen.findByTestId("selfhost-traffic-stream");
    await trafficLoaded();
  },
};

/* Several event streaming destinations: each page counts the enabled ones
   that receive its event type (3 for audit, 2 for traffic). */
const multiDestination = {
  "GET /integrations/event-streaming": eventStreamsMultiDestination,
};

export const AuditCloudMultiDestination: Story = {
  tags: ["cloud"],
  parameters: { api: multiDestination },
  play: async () => void (await text("Streaming to 3 destinations.")),
};

export const TrafficCloudMultiDestination: Story = {
  tags: ["cloud"],
  render: inLayout(TrafficEventsPage),
  parameters: { ...nav("/events/traffic"), api: multiDestination },
  play: async () => void (await text("Streaming to 2 destinations.")),
};

export const TrafficExpandedRow: Story = {
  render: inLayout(TrafficEventsPage),
  parameters: nav("/events/traffic"),
  play: async () => {
    await text("dev-thinkpad");
    await click((await text("db-primary")).closest("tr")!);
  },
};

export const TrafficFiltersOpen: Story = {
  render: inLayout(TrafficEventsPage),
  parameters: nav("/events/traffic"),
  play: async () => {
    await trafficLoaded();
    await click(screen.findByTestId("table-filters-button"));
    await role("dialog");
  },
};

export const TrafficEmpty: Story = {
  render: inLayout(TrafficEventsPage),
  parameters: {
    ...nav("/events/traffic"),
    api: {
      "GET /events/network-traffic": {
        data: [],
        page: 1,
        page_size: 10,
        total_pages: 0,
        total_records: 0,
      },
    },
  },
};

/* The old /activity route only shows a spinner while redirecting. */
export const ActivityRedirect: Story = {
  render: inLayout(ActivityRedirectPage),
  parameters: nav("/activity"),
  play: async () => {
    await text("Control Center");
    pauseSvgAnimations();
  },
};
