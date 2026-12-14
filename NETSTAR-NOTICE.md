# NetStar Dashboard

Independent maintenance by starjoe, based on [NetBird Dashboard](https://github.com/netbirdio/dashboard).
The original authors and contributors retain their copyrights. References to
the NetBird client and WireGuard identify compatible software and protocols.

2026-12-14 · Added localized audit descriptions for local email recovery.
Release and image tags now append a numbered NetStar revision to the official version.
2026-12-14 · Added daily merge previews and restricted resolution reuse to matching stable releases.

2026-12-13 · Added per-account feature detection, administrator confirmation,
one-time display of temporary passwords and localized reset audit entries.
Added capability checks for local names, sign-in email, TOTP reset and
batch sign-out, localized confirmation forms and password policy hints.

2026-12-12 · Changes include localization, peer approval controls, traffic
and audit event views, NetStar branding, React state and navigation fixes,
and build and source distribution.

- Dashboard and its modifications are covered by the GNU Affero General
  Public License v3. See `LICENSE` and `AUTHORS`. The license includes
  warranty and liability disclaimers in §§15–16.
- On 2026-12-12 NetStar replaced the browser key generator in
  `src/utils/wireguard.ts`. The AGPLv3 wrapper uses browser randomness and
  [X25519](https://www.rfc-editor.org/rfc/rfc7748#section-5) from
  `@noble/curves` 2.5.0. That library and `@noble/hashes` 2.5.0 are MIT
  licensed. Their copyright and permission notices are included in
  `licenses/noble-curves-MIT.txt` and `licenses/noble-hashes-MIT.txt`.
- Older builds used the [NetBird Dashboard v2.101.0 generator](https://github.com/netbirdio/dashboard/blob/v2.101.0/src/utils/wireguard.ts)
  introduced in [PR #490](https://github.com/netbirdio/dashboard/pull/490)
  and adapted from [WireGuard Tools](https://git.zx2c4.com/wireguard-tools/tree/contrib/keygen-html/wireguard.js).
  Its `GPL-2.0` identifier means [GPL-2.0-only](https://spdx.org/licenses/GPL-2.0.html).
  [GNU lists GPLv2 and AGPLv3 as incompatible](https://www.gnu.org/licenses/license-list.html#AGPLv3.0).
  Use a rebuilt image with the replacement, or verify additional permission
  before redistributing a bundle containing the former implementation.
- See `licenses/THIRD-PARTY.txt` in the static export for package terms
  and the Inter font's SIL Open Font License 1.1.

Keep copyright notices, license texts, disclaimers and dated modification
notices. Provide corresponding source with binary downloads under AGPLv3 §6,
and prominently offer all remote users free access to the source of the
running modified version under §13. Include the scripts used to build it.

2026-12-12 · Reorganized the deployment and licensing guides. Stable releases now include the exact source, build record, notices, image archives and SHA-256 checksums.

## 中文说明

2026 年 12 月 13 日新增按账户检测服务端重置能力、管理员确认、临时密码一次性展示和重置审计事件翻译。
同日增加本地姓名、登录邮箱、验证器重置及批量结束会话的独立能力检查、多语言确认界面和密码策略提示。
2026 年 12 月 14 日增加本地账号邮件找回审计事件的多语言显示。
同日调整发布流程，发行版和镜像标签在官方版本号后追加 NetStar 修订号。
同日增加每日合并预检，仅允许匹配的稳定版复用已审核的冲突处理结果。

NetStar 由 starjoe 基于 NetBird Dashboard 独立维护。2026 年 12 月 12 日的修改涉及
本地化、设备审批、流量与审计事件、品牌、界面状态与导航修复、镜像和源码交付。Dashboard 适用 AGPLv3。
2026 年 12 月 12 日，NetStar 替换了远程访问的浏览器密钥生成代码。
当前 `src/utils/wireguard.ts` 按 AGPLv3 提供。它使用浏览器安全随机数和
`@noble/curves` 的 X25519，两个 noble 依赖均为 2.5.0，均采用 MIT 许可。
上游 PR #490 引入的旧实现源自 WireGuard Tools 浏览器示例，声明仅限 GPLv2。
含该实现的历史构建与 AGPLv3 组合分发有许可兼容风险。请使用替换后重建的镜像，
或在分发旧构建前确认额外授权。后端 WireGuard Go 实现的 MIT 许可单独适用。
分发时保留版权、许可、免责声明和修改日期，随二进制提供对应源码与构建脚本，
并向所有远程用户显著提供当前修改版的免费源码入口。
2026 年 12 月 12 日更新部署与许可文档，正式发行版增加对应源码、构建记录、修改声明、镜像和校验文件。
