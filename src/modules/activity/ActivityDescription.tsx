import FullTooltip from "@components/FullTooltip";
import { Label } from "@components/Label";
import { IconInfoCircle } from "@tabler/icons-react";
import { cn } from "@utils/helpers";
import { isLocalDev, isProduction } from "@utils/netbird";
import { isEmpty } from "lodash";
import { GlobeIcon } from "lucide-react";
import React, { useMemo } from "react";
import RoundedFlag from "@/assets/countries/RoundedFlag";
import { useCountries } from "@/contexts/CountryProvider";
import { useLocale } from "@/i18n/locale";
import { ActivityEvent } from "@/interfaces/ActivityEvent";

type Props = {
  event: ActivityEvent;
};

export default function ActivityDescription({ event }: Props) {
  const { t, rich } = useLocale();
  const describe = (
    text: string,
    values: Record<string, React.ReactNode> = {},
  ) => <div className={"inline"}>{rich(text, values)}</div>;
  const m = event.meta;
  const meta = useMemo(() => {
    if (event.meta) {
      return Object.keys(event.meta)
        .map((key) => {
          if (!event.meta[key]) return;
          if (key == "peer_groups") return;
          if (key.includes("id")) return;
          if (key.includes("time")) return;
          return {
            key,
            value: event.meta[key],
          };
        })
        .filter((item) => item !== undefined);
    }
  }, [event.meta]);

  if (!m) return event.activity ? <span>{t(event.activity)}</span> : null;

  /**
   * Setup Key
   */

  if (event.activity_code == "setupkey.revoke")
    return describe("Setup-Key {name} with key {key} was revoked", {
      name: <Value> {m.name}</Value>,
      key: <Value>{m.key}</Value>,
    });

  if (event.activity_code == "setupkey.delete")
    return describe("Setup-Key {name} with key {key} was deleted", {
      name: <Value> {m.name}</Value>,
      key: <Value>{m.key}</Value>,
    });

  if (event.activity_code == "setupkey.add")
    return describe("Setup-Key {name} with key {key} was created", {
      name: <Value>{m.name}</Value>,
      key: <Value>{m.key}</Value>,
    });

  if (event.activity_code == "peer.setupkey.add")
    return describe(
      "Peer {name} {connection} was added with the NetBird IP {ip} using the setup key {setup_key_name}",
      {
        name: <Value>{m.name}</Value>,
        connection: <PeerConnectionInfo meta={m} />,
        ip: <Value>{m.ip}</Value>,
        setup_key_name: <Value>{m.setup_key_name}</Value>,
      },
    );

  if (event.activity_code == "setupkey.group.delete")
    return describe("Group {group} was removed from the {setupkey} setup key", {
      group: <Value>{m.group}</Value>,
      setupkey: <Value>{m.setupkey}</Value>,
    });

  if (event.activity_code == "setupkey.group.add")
    return describe("Group {group} was added to the {setupkey} setup key", {
      group: <Value>{m.group}</Value>,
      setupkey: <Value>{m.setupkey}</Value>,
    });

  /**
   * Dashboard
   */
  if (event.activity_code == "dashboard.login")
    return describe("{username} logged in to the dashboard", {
      username: <Value>{m.username}</Value>,
    });

  /**
   * Policy
   */

  if (event.activity_code == "policy.update")
    return describe("Policy {name} has been updated", {
      name: <Value>{m.name}</Value>,
    });

  if (event.activity_code == "policy.delete")
    return describe("Policy {name} was deleted", {
      name: <Value>{m.name}</Value>,
    });

  if (event.activity_code == "policy.add")
    return describe("Policy {name} was created", {
      name: <Value>{m.name}</Value>,
    });

  /**
   * Route
   */

  if (event.activity_code == "route.delete") {
    let hasDomains = m?.domains && m?.domains.length > 0;
    return describe(
      "Route {name} with the {domainLabel} {destination} {rangeLabel} was deleted",
      {
        name: <Value>{m.name}</Value>,
        domainLabel: hasDomains ? t("domain(s)") : "",
        destination: <Value>{hasDomains ? m?.domains : m.network_range}</Value>,
        rangeLabel: hasDomains ? "" : t("range"),
      },
    );
  }

  if (event.activity_code == "route.update") {
    let hasDomains = m?.domains && m?.domains.length > 0;
    return describe(
      "Route {name} with the {domainLabel} {destination} {rangeLabel} was updated",
      {
        name: <Value>{m.name}</Value>,
        domainLabel: hasDomains ? t("domain(s)") : "",
        destination: <Value>{hasDomains ? m?.domains : m.network_range}</Value>,
        rangeLabel: hasDomains ? "" : t("range"),
      },
    );
  }

  if (event.activity_code == "route.add") {
    let hasDomains = m?.domains && m?.domains.length > 0;
    return describe(
      "Route {name} with the {domainLabel} {destination} {rangeLabel} was created",
      {
        name: <Value>{m.name}</Value>,
        domainLabel: hasDomains ? t("domain(s)") : "",
        destination: <Value>{hasDomains ? m?.domains : m.network_range}</Value>,
        rangeLabel: hasDomains ? "" : t("range"),
      },
    );
  }

  /**
   * User
   */

  if (event.activity_code == "user.peer.delete")
    return describe(
      "Peer {name} {connection} with NetBird IP {ip} was deleted",
      {
        name: <Value>{m.name}</Value>,
        connection: <PeerConnectionInfo meta={m} />,
        ip: <Value>{m.ip}</Value>,
      },
    );

  if (event.activity_code == "user.peer.add")
    return describe(
      "Peer {name} {connection} was added with the NetBird IP {ip}",
      {
        name: <Value>{m.name}</Value>,
        connection: <PeerConnectionInfo meta={m} />,
        ip: <Value>{m.ip}</Value>,
      },
    );

  if (event.activity_code == "user.peer.update")
    return describe(
      "Peer {name} {connection} with NetBird IP {ip} was updated",
      {
        name: <Value>{m.name}</Value>,
        connection: <PeerConnectionInfo meta={m} />,
        ip: <Value>{m.ip}</Value>,
      },
    );

  if (event.activity_code == "user.join")
    return describe("User {username} joined NetStar", {
      username: <Value>{m.username}</Value>,
    });

  if (event.activity_code == "user.invite")
    return describe("{username} {email} was invited.", {
      username: <Value>{event.meta.username}</Value>,
      email: <Value>{event.meta.email}</Value>,
    });

  if (event.activity_code == "user.create")
    return describe("{username} {email} was created by {initiator_name}", {
      username: <Value>{event.meta.username}</Value>,
      email: <Value>{event.meta.email}</Value>,
      initiator_name: <Value>{event?.initiator_name || "NetBird"}</Value>,
    });

  if (event.activity_code == "user.group.add")
    return describe("Group {group} was added to user {username}", {
      group: <Value>{event.meta.group}</Value>,
      username: <Value>{event.meta.username}</Value>,
    });

  if (event.activity_code == "user.block")
    return describe("User {username} {email} was blocked", {
      username: <Value>{event.meta.username}</Value>,
      email: <Value>{event.meta.email}</Value>,
    });

  if (event.activity_code == "user.unblock")
    return describe("User {username} {email} was unblocked", {
      username: <Value>{event.meta.username}</Value>,
      email: <Value>{event.meta.email}</Value>,
    });

  if (event.activity_code == "user.delete")
    return describe("User {username} {email} was deleted", {
      username: <Value>{event.meta.username}</Value>,
      email: <Value>{event.meta.email}</Value>,
    });

  if (event.activity_code == "user.group.delete")
    return describe("Group {group} was removed from user {username} {email}", {
      group: <Value>{event.meta.group}</Value>,
      username: <Value>{event.meta.username}</Value>,
      email: <Value>{event.meta.email}</Value>,
    });

  if (event.activity_code == "user.role.update")
    return describe("Role {role} was updated of user {username} {email}", {
      role: <Value>{event.meta.role}</Value>,
      username: <Value>{event.meta.username}</Value>,
      email: <Value>{event.meta.email}</Value>,
    });

  if (event.activity_code == "user.approve")
    return describe("User {username} {email} was approved", {
      username: <Value>{event.meta.username}</Value>,
      email: <Value>{event.meta.email}</Value>,
    });

  if (event.activity_code == "user.reject")
    return describe("User {username} {email} was rejected", {
      username: <Value>{event.meta.username}</Value>,
      email: <Value>{event.meta.email}</Value>,
    });

  if (
    event.activity_code === "user.local.profile.update" ||
    event.activity_code === "user.local.mfa.reset" ||
    event.activity_code === "user.local.sessions.revoke" ||
    event.activity_code === "user.local.recovery.sent" ||
    event.activity_code === "user.local.password.recovered"
  ) {
    const label = {
      "user.local.profile.update": "Local profile updated",
      "user.local.mfa.reset": "Local authenticator reset",
      "user.local.sessions.revoke": "Local sessions revoked",
      "user.local.recovery.sent": "Local recovery code sent",
      "user.local.password.recovered": "Local password recovered",
    }[event.activity_code];
    return (
      <>
        {t(label)} <Value>{m.username}</Value> <Value>{m.email}</Value>
      </>
    );
  }

  if (event.activity_code == "user.password.reset")
    return describe("Password reset for {username} {email}", {
      username: <Value>{event.meta.username}</Value>,
      email: <Value>{event.meta.email}</Value>,
    });

  if (event.activity_code == "user.password.change")
    return describe("Password was changed for user {username} {email}", {
      username: <Value>{event.meta.username}</Value>,
      email: <Value>{event.meta.email}</Value>,
    });

  /**
   * User Invite Link
   */

  if (event.activity_code == "user.invite.link.create")
    return describe("Invite link was created for {username} {email}", {
      username: <Value>{event.meta.username}</Value>,
      email: <Value>{event.meta.email}</Value>,
    });

  if (event.activity_code == "user.invite.link.accept")
    return describe("Invite link was accepted by {username} {email}", {
      username: <Value>{event.meta.username}</Value>,
      email: <Value>{event.meta.email}</Value>,
    });

  if (event.activity_code == "user.invite.link.regenerate")
    return describe("Invite link was regenerated for {username} {email}", {
      username: <Value>{event.meta.username}</Value>,
      email: <Value>{event.meta.email}</Value>,
    });

  if (event.activity_code == "user.invite.link.delete")
    return describe("Invite link was deleted for {username} {email}", {
      username: <Value>{event.meta.username}</Value>,
      email: <Value>{event.meta.email}</Value>,
    });

  /**
   * Service User
   */

  if (event.activity_code == "service.user.create")
    return describe("Service user {name} was created", {
      name: <Value>{event.meta.name}</Value>,
    });

  if (event.activity_code == "service.user.delete")
    return describe("Service user {name} was deleted", {
      name: <Value>{event.meta.name}</Value>,
    });

  /**
   * Peer
   */

  if (event.activity_code == "peer.group.delete")
    return describe(
      "Group {group} was removed from the peer with the NetBird IP {peer_ip}",
      {
        group: <Value>{m.group}</Value>,
        peer_ip: <Value>{m.peer_ip}</Value>,
      },
    );

  if (event.activity_code == "peer.group.add")
    return describe(
      "Group {group} was added to the peer with the NetBird IP {peer_ip}",
      {
        group: <Value>{m.group}</Value>,
        peer_ip: <Value>{m.peer_ip}</Value>,
      },
    );

  if (event.activity_code == "peer.login.expire") {
    return describe("Login of the peer {name} expired{reason}", {
      name: <Value>{m.name}</Value>,
      reason: m.reason && (
        <>
          {" "}
          {t(" due to ")}
          <Value>{m.reason}</Value>
        </>
      ),
    });
  }

  if (event.activity_code == "peer.ssh.disable")
    return describe("SSH Server of peer {name} was disabled", {
      name: <Value>{m.name}</Value>,
    });

  if (event.activity_code == "peer.ssh.enable")
    return describe("SSH Server of peer {name} was enabled", {
      name: <Value>{m.name}</Value>,
    });

  if (event.activity_code == "peer.login.expiration.disable")
    return describe("Login expiration of peer {name} was disabled", {
      name: <Value>{m.name}</Value>,
    });

  if (event.activity_code == "peer.login.expiration.enable")
    return describe("Login expiration of peer {name} was enabled", {
      name: <Value>{m.name}</Value>,
    });

  if (event.activity_code == "peer.rename")
    return describe("Peer with the NetBird IP {ip} was renamed to {name}", {
      ip: <Value>{m.ip}</Value>,
      name: <Value>{m.name}</Value>,
    });

  if (event.activity_code == "peer.approve")
    return describe("Peer with the NetBird IP {ip} was approved", {
      ip: <Value>{m.ip}</Value>,
    });

  if (event.activity_code == "peer.ip.update")
    return describe(
      "Peer {name} IP address was updated from {old_ip} to {ip}",
      {
        name: <Value>{m.name}</Value>,
        old_ip: <Value>{m.old_ip}</Value>,
        ip: <Value>{m.ip}</Value>,
      },
    );

  if (event.activity_code == "peer.user.add")
    return describe(
      "Peer {name} {connection} was added with the NetBird IP {ip}",
      {
        name: <Value>{m.name}</Value>,
        connection: <PeerConnectionInfo meta={m} />,
        ip: <Value>{m.ip}</Value>,
      },
    );

  /**
   * Group
   */

  if (event.activity_code == "group.add")
    return describe("Group {name} was created", {
      name: <Value>{m.name}</Value>,
    });

  if (event.activity_code == "group.delete")
    return describe("Group {name} was deleted", {
      name: <Value>{event.meta.name}</Value>,
    });

  if (event.activity_code == "group.update")
    return describe("Group {old_name} was renamed to {new_name}", {
      old_name: <Value>{event.meta.old_name}</Value>,
      new_name: <Value>{event.meta.new_name}</Value>,
    });

  /**
   * Account
   */

  if (event.activity_code == "account.create")
    return describe("{initiator_name} created an account", {
      initiator_name: <Value>{event.initiator_name}</Value>,
    });

  if (event.activity_code == "account.setting.peer.login.expiration.update")
    return describe("Global login expiration was updated");

  if (event.activity_code == "account.setting.peer.login.expiration.enable")
    return describe("Global login expiration was enabled");

  if (event.activity_code == "account.setting.peer.login.expiration.disable")
    return describe("Global login expiration was disabled");

  if (event.activity_code == "account.network.range.update")
    return describe(
      "Account network range was updated from {old_network_range} to {new_network_range}",
      {
        old_network_range: <Value>{m.old_network_range}</Value>,
        new_network_range: <Value>{m.new_network_range}</Value>,
      },
    );

  /**
   * Nameserver
   */

  if (event.activity_code == "nameserver.group.add")
    return describe("Nameserver {name} was added", {
      name: <Value>{event.meta.name}</Value>,
    });

  if (event.activity_code == "nameserver.group.delete")
    return describe("Nameserver {name} was deleted", {
      name: <Value>{event.meta.name}</Value>,
    });

  if (event.activity_code == "nameserver.group.update")
    return describe("Nameserver {name} was updated", {
      name: <Value>{event.meta.name}</Value>,
    });

  /**
   * Personal Access Token
   */

  if (event.activity_code == "personal.access.token.create")
    return describe("Access token {name} for user {username} was created", {
      name: <Value>{event.meta.name}</Value>,
      username: <Value>{event.meta.username}</Value>,
    });

  if (event.activity_code == "personal.access.token.delete")
    return describe("Access token {name} for user {username} was deleted", {
      name: <Value>{event.meta.name}</Value>,
      username: <Value>{event.meta.username}</Value>,
    });

  /**
   * Integration
   */

  if (event.activity_code == "integration.create") {
    if (!event.meta.platform) return "Integration created";
    return describe("{platform} integration created", {
      platform: <Value className={"capitalize"}>{event.meta.platform}</Value>,
    });
  }

  if (event.activity_code == "integration.delete") {
    if (!event.meta.platform) return "Integration deleted";
    return describe("{platform} integration deleted", {
      platform: <Value className={"capitalize"}>{event.meta.platform}</Value>,
    });
  }

  if (event.activity_code == "integration.update") {
    if (!event.meta.platform) return "Integration updated";
    return describe("{platform} integration updated", {
      platform: <Value className={"capitalize"}>{event.meta.platform}</Value>,
    });
  }

  if (event.activity_code == "integration.enable") {
    if (!event.meta.platform) return "Integration enabled";
    return describe("{platform} integration enabled", {
      platform: <Value className={"capitalize"}>{event.meta.platform}</Value>,
    });
  }

  if (event.activity_code == "integration.disable") {
    if (!event.meta.platform) return "Integration disabled";
    return describe("{platform} integration disabled", {
      platform: <Value className={"capitalize"}>{event.meta.platform}</Value>,
    });
  }

  if (event.activity_code == "integration.disable-by-system") {
    if (!event.meta.platform) return "Integration disabled by system";
    return describe("{platform} integration disabled by system{reason}", {
      platform: <Value className={"capitalize"}>{event.meta.platform}</Value>,
      reason: event.meta.reason && (
        <>
          {" "}
          {t(" due to ")}
          <Value>{event.meta.reason}</Value>
        </>
      ),
    });
  }

  /**
   * DNS
   */

  if (event.activity_code == "dns.setting.disabled.management.group.add")
    return describe("Group {group} was added to disabled DNS group setting", {
      group: <Value>{event.meta.group}</Value>,
    });

  if (event.activity_code == "dns.setting.disabled.management.group.delete")
    return describe(
      "Group {group} was removed from disabled DNS group setting",
      {
        group: <Value>{event.meta.group}</Value>,
      },
    );

  /**
   * Posture Checks
   */

  if (event.activity_code == "posture.check.updated")
    return describe("Posture check {name} was updated", {
      name: <Value> {m.name}</Value>,
    });

  if (event.activity_code == "posture.check.created")
    return describe("Posture check {name} was created", {
      name: <Value> {m.name}</Value>,
    });

  if (event.activity_code == "posture.check.deleted")
    return describe("Posture check {name} was deleted", {
      name: <Value> {m.name}</Value>,
    });

  if (event.activity_code == "transferred.owner.role")
    return describe("Owner role was transferred");

  /**
   * EDR
   */
  if (event.activity_code == "integrated-validator.api.created")
    return describe("{platform} integration created", {
      platform: <Value>{m?.platform}</Value>,
    });

  if (event.activity_code == "integrated-validator.api.updated")
    return describe("{platform} integration updated", {
      platform: <Value>{m?.platform}</Value>,
    });

  if (event.activity_code == "integrated-validator.api.deleted")
    return describe("{platform} integration deleted", {
      platform: <Value>{m?.platform}</Value>,
    });

  if (event.activity_code == "integrated-validator.api.enabled")
    return describe("{platform} integration enabled", {
      platform: <Value>{m?.platform}</Value>,
    });

  if (event.activity_code == "integrated-validator.api.disabled")
    return describe("{platform} integration disabled", {
      platform: <Value>{m?.platform}</Value>,
    });

  if (event.activity_code == "integrated-validator.api.disabled-by-system")
    return describe("{platform} integration disabled by system{reason}", {
      platform: <Value>{m?.platform}</Value>,
      reason: m?.reason && (
        <>
          {" "}
          {t(" due to ")}
          <Value>{m.reason}</Value>
        </>
      ),
    });

  if (event.activity_code == "integrated-validator.host-check.approved")
    return describe("Peer {peer}approved by {platform} integration", {
      peer: <EDRPeerName name={m?.name} />,
      platform: <Value>{m?.platform}</Value>,
    });

  if (event.activity_code == "integrated-validator.host-check.denied")
    return describe("Peer {peer}rejected by {platform} integration{reason}", {
      peer: <EDRPeerName name={m?.name} />,
      platform: <Value>{m?.platform}</Value>,
      reason: m?.reason && (
        <>
          {t(", reason: ")}
          <Value>{t(edrRejectReason(m.reason))}</Value>
        </>
      ),
    });

  if (event.activity_code == "integrated-validator.peer.stale-grace-started")
    return describe(
      "Peer {peer}keeps access{grace} while it checks in with {platform} again",
      {
        peer: <EDRPeerName name={m?.name} />,
        grace: graceDuration(m?.grace_minutes, t) && (
          <>
            {" "}
            {rich(" for {duration}", {
              duration: <Value>{graceDuration(m?.grace_minutes, t)}</Value>,
            })}
          </>
        ),
        platform: <Value>{m?.platform}</Value>,
      },
    );

  if (event.activity_code == "integrated-validator.peer.compliance-bypassed")
    return describe(
      "Peer {name} with the NetBird IP {ip} compliance bypassed for {platform} integration{reason}",
      {
        name: <Value>{m?.name}</Value>,
        ip: <Value>{m?.ip}</Value>,
        platform: <Value>{m?.platform}</Value>,
        reason: m?.original_reason && (
          <>
            {" "}
            {rich(" (original non-compliant reason: {reason})", {
              reason: <Value>{m?.original_reason}</Value>,
            })}
          </>
        ),
      },
    );

  if (
    event.activity_code == "integrated-validator.peer.compliance-bypass-revoked"
  )
    return describe(
      "Peer {name} with the NetBird IP {ip} compliance bypass revoked for {platform} integration",
      {
        name: <Value>{m?.name}</Value>,
        ip: <Value>{m?.ip}</Value>,
        platform: <Value>{m?.platform}</Value>,
      },
    );

  /**
   * Resource
   */
  if (event.activity_code == "resource.group.add")
    return describe("Group {name} added to resource  {resource_name}", {
      name: <Value>{m.name}</Value>,
      resource_name: <Value>{m.resource_name}</Value>,
    });

  if (event.activity_code == "resource.group.delete")
    return describe("Group {name} removed from resource  {resource_name}", {
      name: <Value>{m.name}</Value>,
      resource_name: <Value>{m.resource_name}</Value>,
    });

  /**
   * Reverse Proxy
   */

  if (event.activity_code == "service.peer.expose")
    return describe(
      "Peer {peer_name} exposed service {domain} with auth {authentication}",
      {
        peer_name: <Value>{m.peer_name}</Value>,
        domain: <Value>{m.domain}</Value>,
        authentication: <Value>{t(m.auth ? "Enabled" : "Disabled")}</Value>,
      },
    );

  if (event.activity_code == "service.peer.unexpose")
    return describe("Peer {peer_name} unexposed service {domain}", {
      peer_name: <Value>{m.peer_name}</Value>,
      domain: <Value>{m.domain}</Value>,
    });

  if (event.activity_code == "service.peer.expose.expire")
    return describe(
      "Service {domain} exposed by peer {peer_name} was removed due to renewal expiration",
      {
        domain: <Value>{m.domain}</Value>,
        peer_name: <Value>{m.peer_name}</Value>,
      },
    );

  /**
   * Networks
   */

  if (event.activity_code == "network.resource.create")
    return describe("Resource {name} created for network  {network_name}", {
      name: <Value>{m.name}</Value>,
      network_name: <Value>{m.network_name}</Value>,
    });

  if (event.activity_code == "network.resource.update")
    return describe("Resource {name} updated for network  {network_name}", {
      name: <Value>{m.name}</Value>,
      network_name: <Value>{m.network_name}</Value>,
    });

  if (event.activity_code == "network.resource.delete")
    return describe("Resource {name} deleted from network  {network_name}", {
      name: <Value>{m.name}</Value>,
      network_name: <Value>{m.network_name}</Value>,
    });

  if (event.activity_code == "network.router.create")
    return describe("Routing peer created for network  {network_name}", {
      network_name: <Value>{m.network_name}</Value>,
    });

  if (event.activity_code == "network.router.delete")
    return describe("Routing peer deleted from network  {network_name}", {
      network_name: <Value>{m.network_name}</Value>,
    });

  if (event.activity_code == "network.router.update")
    return describe("Routing peer updated from network  {network_name}", {
      network_name: <Value>{m.network_name}</Value>,
    });

  if (event.activity_code == "exit.node.create")
    return (
      <div className={"inline"}>
        Exit node <Value>{m.name}</Value> created
      </div>
    );

  if (event.activity_code == "exit.node.update")
    return (
      <div className={"inline"}>
        Exit node <Value>{m.name}</Value> updated
      </div>
    );

  if (event.activity_code == "exit.node.delete")
    return (
      <div className={"inline"}>
        Exit node <Value>{m.name}</Value> deleted
      </div>
    );

  if (event.activity_code == "network.create")
    return describe("Network with name {name} created", {
      name: <Value>{m.name}</Value>,
    });

  if (event.activity_code == "network.delete")
    return describe("Network with name {name} deleted", {
      name: <Value>{m.name}</Value>,
    });

  if (event.activity_code == "network.update")
    return describe("Network with name {name} updated", {
      name: <Value>{m.name}</Value>,
    });

  /**
   * Jobs
   */

  if (event.activity_code == "peer.job.create")
    return describe("Remote job {job_type} created for peer {for_peer_name}", {
      job_type: <Value>{m.job_type}</Value>,
      for_peer_name: <Value>{m.for_peer_name}</Value>,
    });

  /**
   * Flow Settings
   */

  if (event.activity_code == "account.settings.extra.flow.group.remove")
    return describe("Limit traffic event group {group_name} removed", {
      group_name: <Value>{m.group_name}</Value>,
    });

  if (event.activity_code == "account.settings.extra.flow.group.add")
    return describe("Limit traffic event group {group_name} added", {
      group_name: <Value>{m.group_name}</Value>,
    });

  /**
   * Identity Provider
   */

  if (event.activity_code == "identityprovider.create")
    return describe("Identity provider {name} was created", {
      name: <Value>{m.name}</Value>,
    });

  if (event.activity_code == "identityprovider.update")
    return describe("Identity provider {name} was updated", {
      name: <Value>{m.name}</Value>,
    });

  if (event.activity_code == "identityprovider.delete")
    return describe("Identity provider {name} was deleted", {
      name: <Value>{m.name}</Value>,
    });

  /**
   * Reverse Proxy
   */

  if (event.activity_code == "service.create")
    return describe(
      "Service {domain} in cluster {proxy_cluster} was created with authentication {authentication}",
      {
        domain: <Value>{m.domain}</Value>,
        proxy_cluster: <Value>{m.proxy_cluster}</Value>,
        authentication: <Value>{t(m.auth ? "Enabled" : "Disabled")}</Value>,
      },
    );

  if (event.activity_code == "service.update")
    return describe(
      "Service {domain} in cluster {proxy_cluster} was updated with authentication {authentication}",
      {
        domain: <Value>{m.domain}</Value>,
        proxy_cluster: <Value>{m.proxy_cluster}</Value>,
        authentication: <Value>{t(m.auth ? "Enabled" : "Disabled")}</Value>,
      },
    );

  if (event.activity_code == "service.delete")
    return describe("Service {domain} in cluster {proxy_cluster} was deleted", {
      domain: <Value>{m.domain}</Value>,
      proxy_cluster: <Value>{m.proxy_cluster}</Value>,
    });

  /**
   * Distributor
   */

  if (event.activity_code == "reseller.msp.created")
    return describe(
      "Customer {msp_name} with domain {msp_domain} was created",
      {
        msp_name: <Value>{m.msp_name}</Value>,
        msp_domain: <Value>{m.msp_domain}</Value>,
      },
    );

  if (event.activity_code == "reseller.activated")
    return describe("Distributor account was activated");

  if (event.activity_code == "reseller.msp.deleted")
    return describe(
      "Customer {msp_name} with domain {msp_domain} was deleted",
      {
        msp_name: <Value>{m.msp_name}</Value>,
        msp_domain: <Value>{m.msp_domain}</Value>,
      },
    );

  if (event.activity_code == "reseller.msp.unlinked")
    return describe(
      "Customer {msp_name} with domain {msp_domain} was unlinked",
      {
        msp_name: <Value>{m.msp_name}</Value>,
        msp_domain: <Value>{m.msp_domain}</Value>,
      },
    );

  if (event.activity_code == "reseller.msp.invite.requested")
    return describe(
      "Invite requested for customer {msp_name} with domain {msp_domain}",
      {
        msp_name: <Value>{m.msp_name}</Value>,
        msp_domain: <Value>{m.msp_domain}</Value>,
      },
    );

  if (event.activity_code == "reseller.msp.invite.accepted")
    return describe(
      "Invite accepted by customer {msp_name} with domain {msp_domain}",
      {
        msp_name: <Value>{m.msp_name}</Value>,
        msp_domain: <Value>{m.msp_domain}</Value>,
      },
    );

  if (event.activity_code == "reseller.msp.invite.declined")
    return describe(
      "Invite declined by customer {msp_name} with domain {msp_domain}",
      {
        msp_name: <Value>{m.msp_name}</Value>,
        msp_domain: <Value>{m.msp_domain}</Value>,
      },
    );

  if (event.activity_code == "reseller.msp.updated")
    return describe(
      "Customer {msp_name} with domain {msp_domain} was updated",
      {
        msp_name: <Value>{m.msp_name}</Value>,
        msp_domain: <Value>{m.msp_domain}</Value>,
      },
    );

  return (
    <div className={"flex gap-2.5 items-center"}>
      <span className={"mb-[1px]"}>{t(event.activity)}</span>

      {isLocalDev() && !isProduction() && (
        <FullTooltip
          content={
            <div className={"pb-1"}>
              <Label className={"mb-3"}>{t("Activity Code")}</Label>
              <Value>{event.activity_code}</Value>
              <Label className={"my-3"}>{t("Meta")}</Label>
              {meta &&
                meta.map((item) => (
                  <React.Fragment key={item?.key}>
                    <div className={"inline"}>
                      <Value>
                        {item?.key} = {item?.value}
                      </Value>
                    </div>
                  </React.Fragment>
                ))}
            </div>
          }
        >
          <IconInfoCircle className={"text-nb-gray-500"} size={16} />
        </FullTooltip>
      )}
    </div>
  );
}

function Value({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return children ? (
    <span
      className={cn(
        "text-nb-gray-200 inline-flex gap-1 items-center max-h-[22px] font-medium bg-nb-gray-900 py-[3px] text-[11px] px-[5px] border border-nb-gray-800 rounded-[4px]",
        className,
      )}
    >
      {children}
    </span>
  ) : null;
}

const edrRejectReasons: Record<string, string> = {
  NOT_FOUND_IN_EDR: "not found in EDR",
  STALE_CHECK_IN: "no recent EDR check-in",
  DUPLICATE_MATCH: "duplicate serial number",
};

// Vendor reasons are free text, so only own keys are translated: a reason such
// as "constructor" must not resolve to an Object.prototype member.
const edrRejectReason = (reason: string) =>
  Object.hasOwn(edrRejectReasons, reason) ? edrRejectReasons[reason] : reason;

const graceDuration = (
  minutes: unknown,
  t: ReturnType<typeof useLocale>["t"],
) => {
  const n = Number(minutes);
  if (!Number.isInteger(n) || n <= 0) return undefined;
  return n === 1 ? t("1 minute") : t("{count} minutes", { count: n });
};

function EDRPeerName({ name }: { name?: string }) {
  return name ? (
    <>
      <Value>{name}</Value>{" "}
    </>
  ) : null;
}

function PeerConnectionInfo({ meta }: { meta: any }) {
  const hasMeta =
    !isEmpty(meta?.location_country_code) ||
    !isEmpty(meta?.location_connection_ip);
  const { countries } = useCountries();
  const { locale, t } = useLocale();

  const countryText = useMemo(() => {
    if (!countries) return t("Unknown");
    const country = countries.find(
      (c) => c.country_code === meta?.location_country_code,
    );
    if (!country) return t("Unknown");
    const countryName =
      locale !== "en"
        ? new Intl.DisplayNames(locale, { type: "region" }).of(
            country.country_code,
          ) ?? country.country_name
        : country.country_name;
    if (!meta?.location_city_name) return countryName;
    return `${countryName}, ${meta?.location_city_name}`;
  }, [countries, meta, locale, t]);

  return hasMeta ? (
    <>
      {" "}
      {t("from")}{" "}
      {meta?.location_connection_ip && (
        <Value>{meta?.location_connection_ip}</Value>
      )}{" "}
      {meta?.location_country_code && (
        <Value>
          {isEmpty(meta?.location_country_code) ? (
            <GlobeIcon size={9} className={"text-nb-gray-300"} />
          ) : (
            <RoundedFlag country={meta?.location_country_code} size={9} />
          )}
          {countryText}
        </Value>
      )}
    </>
  ) : null;
}
