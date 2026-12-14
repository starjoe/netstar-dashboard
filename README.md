<img src="netstar.png" width="64" alt="NetStar">

# NetStar Dashboard

**English** · [简体中文](README.zh-CN.md) · [Downloads](https://github.com/starjoe/netstar-dashboard/releases) · [NetStar Server](https://github.com/starjoe/netstar-server) · [Deployment and rollback guide in Chinese](https://github.com/starjoe/netstar-server/blob/selfhost-traffic/SELFHOST.md)

NetStar Dashboard is a multilingual console for self-hosted NetBird networks. It is independently maintained by starjoe and based on [NetBird Dashboard](https://github.com/netbirdio/dashboard). Connect it to your existing Community server to manage peers, groups, DNS, routes and access policies. Pair it with NetStar Server and Events for peer approval, traffic queries and webhook delivery.

## What changes from the upstream Dashboard

| Feature | NetStar Dashboard with NetBird Community Server | NetStar Dashboard with NetStar Server and Events |
| --- | --- | --- |
| Language selector | Nine languages with a preference saved in the browser | Also covers the approval and event views |
| Everyday administration | Existing accounts, permissions and Management APIs | Reuse existing peers, policies, users and sign-in settings |
| Peer approval | Shows where backend support is required | Require approval for new SSO and Setup Key registrations |
| Traffic search | Requires a backend that supplies flows | Select reporting groups and filter seven days of records from a peer or the event list |
| Audit and delivery | Existing audit queries | Independent HTTPS webhooks for audit and traffic events |

Both layouts use NetStar branding, a **Source and licenses** page and a browser key generator using MIT-licensed components. Available operations depend on the signed-in user's permissions. Official Enterprise capabilities depend on the licensed backend. [Upstream editions](https://docs.netbird.io/selfhosted/enterprise) · [Modification notices](NETSTAR-NOTICE.md)

## Reset a local user's password

This build checks `GET /api/selfhost/capabilities` for the current user and account on **Users** (`/team/users`) and again on confirmation. Only a boolean `local_password_reset: true` enables the action for eligible users. An unmodified Server, a missing flag, an invalid response or an unavailable endpoint leaves the existing user menu intact. Using only this Dashboard does not add password reset to a Server.

With a supporting Server and local login enabled, an Owner or Admin with permission to update users can choose **Reset password** for an active ordinary local user in the same account. Confirm the email, then share the temporary password securely. Closing the dialog discards the value. Use the expiry time shown in the dialog. The default is 30 minutes. The user must enter it on the local login page, choose a new password and sign in again. Existing local login sessions end. MFA, personal access tokens and connected devices are unaffected. External identities keep their provider's recovery flow.

If confirmation fails after submission, check the audit log before retrying. Each reset supersedes any previous temporary password. Complete pending resets before downgrading the Server.

## Manage local users

**Users** checks each capability separately and checks again before submitting. A Server that supports only password reset keeps that action. Connecting to a Server without these capabilities hides all four extensions. The same user and permission restrictions apply.

| Action | Required capability | What changes |
| --- | --- | --- |
| **Edit local profile** | `local_profile_edit` | Edit the name without ending sessions. |
| **Sign-in email** | `local_email_edit` and profile editing | A local Owner confirms with their own password. The user keeps their password and signs in again with the new address. |
| **Reset authenticator** | `local_mfa_reset` and local MFA enabled | Check the person's identity first. A local Owner confirms with their own password. This ends sessions and requires a new TOTP enrollment at next login. |
| **End sessions** | `local_session_revoke` | Select up to 25 local users, review their email addresses and confirm. Check the list of unconfirmed or skipped users before retrying. Passwords, personal tokens and device tunnels remain active. |

The Server controls `NB_SELFHOST_PASSWORD_MIN_LENGTH` (8–64, default 8) and `NB_SELFHOST_RESET_TTL` (5 minutes to 1 hour). When advertised, the password form shows the minimum length and enforces the 72-byte limit. Audit codes include `user.local.profile.update`, `user.local.mfa.reset` and `user.local.sessions.revoke`. Downgrading the Dashboard hides the controls and leaves account changes in place.

Optional email recovery is provided by the [NetStar Server](https://github.com/starjoe/netstar-server#optional-email-recovery) local sign-in page. It is disabled by default. When enabled, approved members can use **Forgot password?** and a single-use code. The audit page translates `user.local.recovery.sent` and `user.local.password.recovered`. Stock servers keep their existing login and recovery flows. SMTP credentials belong only on the Server.

## Install or upgrade

### Replace the Dashboard only

Use the original Compose project with a `dashboard` service. Back up your configuration and record the previous image. Reuse `dashboard.env`, hostname, identity provider and Management endpoints. This example uses GitHub CLI and the Linux amd64 release. You can also download the five assets from [v2.101.0-netstar.1](https://github.com/starjoe/netstar-dashboard/releases/tag/v2.101.0-netstar.1) into `dashboard-release/`.

```sh
gh release download v2.101.0-netstar.1 -R starjoe/netstar-dashboard -D dashboard-release
(cd dashboard-release && sha256sum -c SHA256SUMS && docker load -i netbird-dashboard-linux-amd64.tar.gz)
```

Create `compose.netstar-dashboard.yaml` next to `docker-compose.yml`. The image archive includes this compatibility tag and the versioned tag listed in `BUILD.txt`.

```yaml
services:
  dashboard:
    image: netbird-dashboard:selfhost-events-i18n-zh-cn-v2
```

```sh
docker compose -f docker-compose.yml -f compose.netstar-dashboard.yaml config --quiet
docker compose -f docker-compose.yml -f compose.netstar-dashboard.yaml up -d --no-deps --pull never dashboard
```

Sign in and check your peers, policies and preferred language. To roll back, confirm the original image is available locally and run `docker compose -f docker-compose.yml up -d --no-deps --pull never dashboard`.

### Run the full event edition

For a single organization and one Management instance, use the Server project's `compose.events.split.yaml`. It includes the Dashboard service. The example pairs Server `v0.85.1-netstar.1` with Dashboard `v2.101.0-netstar.1`. Server and Events share a host and must come from the same backend build. [Full installation instructions](https://github.com/starjoe/netstar-server#install-on-a-combined-deployment)

Set `NETSTAR_SERVER_REVISION` in `.env` to the 40-character commit at the end of the `Source` line in the backend `BUILD.txt`. Recreate the services and verify both downloads under **Source and licenses**. Back up Management data and the event volume before migration. Resolve pending approvals before rolling back. [Server releases](https://github.com/starjoe/netstar-server/releases)

## Using the console

- **Choose a language.** Open the avatar menu and select **Language**. The choices are English, Simplified Chinese, Traditional Chinese, Spanish, French, German, Brazilian Portuguese, Japanese and Korean. Missing translations fall back to English. Peer names, policy names and raw log values keep their original text.
- **Approve a peer.** Enable approval in **Settings → Authentication**. Review new requests under **Peers**. A pending peer can reach Management only. Existing peers retain their access.
- **Trace a connection.** Turn on reporting in **Settings → Network Resources** and select a group. Make a connection and filter **Traffic Events** by time, source, destination, protocol or direction. You can also start from the peer details.
- **Send events to a collector.** Configure the HTTPS destination and account ID on the backend. Enable delivery in **Audit Events** or **Traffic Events**. Deduplicate by `Idempotency-Key` and configure data retention at the receiver.

## Development and releases

Use Node.js 24. Put local overrides for `config.json` in `.local-config.json`. Run `npm ci` and `npm run dev`, then open `http://localhost:3000`. Keep placeholders such as `{name}` intact when editing translations. [Translation sources](src/i18n/) · [Browser tests](e2e/CLAUDE.md)

Build from a clean, committed revision. `NETSTAR_SOURCE_ARCHIVE` supplies the Dashboard source for the download page. Set `NETSTAR_SERVER_SOURCE_ARCHIVE` before the build to include a matching backend archive as well.

```sh
npm ci
npm run lint
npm run test:unit
git archive --format=tar.gz -o ../dashboard-source.tar.gz HEAD
NETSTAR_SOURCE_ARCHIVE=../dashboard-source.tar.gz npm run build
docker build -f docker/Dockerfile -t netbird-dashboard:selfhost-events-i18n-zh-cn-v2 .
```

[Preview official main](https://github.com/starjoe/netstar-dashboard/actions/workflows/selfhost-preview.yml) runs daily at 22:47 UTC and on demand. It reports the two histories, missing stable commits and conflicting files without changing any branch. An unresolved conflict fails the check. Resolve it on an isolated `upstream-preview/*` branch by merging official `main` into the current `selfhost-traffic`. Test the merge, push the preview and submit only its two-parent commit ID in `.github/upstream-preview` for review. Never discard fork commits or merge the preview branch into production.

An hourly job checks for stable upstream Dashboard releases. A release can reuse a reviewed resolution only when its tag contains the preview's upstream parent, the fork contains its first parent and every conflict stage still matches. Only resolved files are copied into the tag merge. The preview history and unrelated edits stay out. Sync PRs merge automatically when unit tests and the static build pass against the current base. Resolve conflicts or test failures and rerun **Sync official releases** with the PR number. Publication requires the latest official stable release in the build history and verified assets. Preview, sync workflow and documentation maintenance alone do not trigger a release. [Sync runs](https://github.com/starjoe/netstar-dashboard/actions/workflows/selfhost-upstream.yml) · [Image builds](https://github.com/starjoe/netstar-dashboard/actions/workflows/selfhost-build.yml)

GitHub releases and image tags keep the official Dashboard `vX.Y.Z` and append `-netstar.N`. Each new upstream version starts at `1`. A new commit on the same version increments `N`. Repeating a published commit preserves its tag and assets. The running version uses `+netstar.N` as build metadata. `BUILD.txt` records the upstream version, NetStar commit, build and image digest.

Each release links to the full changes and the upstream version. Maintainers can [write version-specific notes](.github/release-notes/README.md) or let the workflow summarize the changes since the previous release.

## Copyright, licenses and source

NetBird GmbH and the [original authors](AUTHORS) retain their copyrights. NetStar is independently maintained by starjoe and uses its own icon. The NetBird and WireGuard® names identify the upstream project and compatible technology. Their respective owners retain their trademark rights. [WireGuard trademark policy](https://www.wireguard.com/trademark-policy/) · [Dated changes and third-party notices](NETSTAR-NOTICE.md)

| Component | Terms and origin |
| --- | --- |
| Dashboard and [browser key generation wrapper](src/utils/wireguard.ts) | [AGPLv3](LICENSE). Retain copyright, disclaimers and dated modification notices. |
| X25519 | `@noble/curves` and `@noble/hashes` use MIT. Both notices and copyright statements ship in `/licenses/`. [Key format and RFC 7748 tests](src/utils/wireguard.test.ts) |
| Other dependencies and Inter | Individual package terms apply. Inter uses SIL OFL 1.1. See `/licenses/THIRD-PARTY.txt`. |

Upstream Dashboard `v2.101.0` adapted a GPL-2.0-only browser example from WireGuard Tools. NetStar replaced that implementation. Check the source commit and the contents of `/licenses/` when identifying older images. [Upstream change](https://github.com/netbirdio/dashboard/pull/490) · [License history](NETSTAR-NOTICE.md)

When distributing binaries, supply the complete corresponding source and build scripts under AGPLv3 §6. For modified network deployments, prominently offer all remote users free access to the running source under §13. **Source and licenses** opens `/licenses/index.html`. Include local changes and scripts when publishing custom builds.
