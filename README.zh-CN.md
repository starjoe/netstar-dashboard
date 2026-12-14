<img src="netstar.png" width="64" alt="NetStar">

# NetStar Dashboard

**简体中文** · [English](README.md) · [下载发行版](https://github.com/starjoe/netstar-dashboard/releases) · [配套 Server](https://github.com/starjoe/netstar-server/blob/selfhost-traffic/README.zh-CN.md) · [部署与回滚](https://github.com/starjoe/netstar-server/blob/selfhost-traffic/SELFHOST.md)

NetStar Dashboard 是由 starjoe 基于 [NetBird Dashboard](https://github.com/netbirdio/dashboard) 独立维护的多语言管理控制台。只需管理设备、分组、DNS、路由和访问策略时，可直接连接现有的 NetBird 社区版。需要审批新设备、查询流量或向日志平台推送事件时，使用配套的 NetStar Server 和 Events。

## 与上游控制台的差异

| 功能 | NetStar Dashboard + 官方社区版 Server | NetStar Dashboard + NetStar Server 和 Events |
| --- | --- | --- |
| 界面语言 | 增加九种语言，按浏览器保存选择 | 相同，审批和事件页面也支持切换 |
| 日常管理 | 使用现有账号、权限和 Management API | 沿用原有设备、策略、用户和登录配置 |
| 设备审批 | 控制台提示需要后端支持 | 可要求新注册的 SSO 和 Setup Key 设备先获批再访问网络 |
| 流量查询 | 需要提供流量数据的后端 | 可按设备组采集，从设备详情或流量事件页筛选最近七天的记录 |
| 审计与推送 | 支持原有审计查询 | 可为审计和流量分别开启 HTTPS Webhook |

两种部署都使用 NetStar 图标、**源码与许可** 页面，以及基于 MIT 组件的浏览器密钥生成实现。各项操作还取决于登录用户的权限。官方 Enterprise 功能按其服务端能力和商业许可提供。[上游版本对照](https://docs.netbird.io/selfhosted/enterprise) · [修改说明](NETSTAR-NOTICE.md)

## 重置本地用户密码

进入侧栏 **用户**（`/team/users`）时，控制台按当前账户和登录身份查询 `GET /api/selfhost/capabilities`，确认重置时再次查询。仅当 `local_password_reset` 为布尔值 `true` 且用户符合条件时才开放操作。连接官方原版、缺少字段、响应无效或接口不可用时，保留原有用户菜单。仅替换控制台无法为后端增加密码重置能力。

在支持此功能并启用本地登录的 Server 上，拥有用户更新权限的所有者或管理员可选择同一账户中普通本地用户的 **重置密码**。核对邮箱后确认，通过安全渠道交付临时密码。关闭弹窗后无法再次查看。临时密码默认有效期为 30 分钟，以弹窗显示的到期时间为准。用户从本地登录页输入临时密码，设置新密码后重新登录。原有本地登录会话失效，MFA、个人访问令牌和已连接的设备保持不变。外部身份仍在原身份提供方找回密码。

如提交后无法确认结果，请先查审计记录。每次重置都会让上次的临时密码失效。回滚 Server 前请完成所有待改密流程。

## 本地用户管理

**用户** 页面逐项判断功能是否可用，提交前再次检查。只支持密码重置的旧版 Server 仍保留重置入口。后端没有声明支持时，所有扩展操作自动隐藏。以下操作沿用上面的用户和权限限制。

| 操作 | 所需能力 | 操作效果 |
| --- | --- | --- |
| **编辑本地用户资料** | `local_profile_edit` | 仅修改姓名时保留登录会话 |
| **登录邮箱** | `local_email_edit` 且允许编辑资料 | 本地所有者输入自己的密码确认。用户需用新邮箱和原密码重新登录 |
| **重置身份验证器** | `local_mfa_reset` 且账户已开启本地 MFA | 先核实用户身份。本地所有者输入自己的密码确认后，用户会退出登录，下次登录需重新绑定 TOTP |
| **结束登录会话** | `local_session_revoke` | 每次最多选择 25 人，核对邮箱后确认。重试前请查看未确认或已跳过的名单。密码、个人令牌和设备隧道保持有效 |

在 Server 设置 `NB_SELFHOST_PASSWORD_MIN_LENGTH`（8–64，默认 8）和 `NB_SELFHOST_RESET_TTL`（5 分钟至 1 小时）。服务端返回密码策略后，自助改密弹窗会显示最短长度并校验 72 字节上限。审计事件包括 `user.local.profile.update`、`user.local.mfa.reset` 和 `user.local.sessions.revoke`。回滚控制台会隐藏新增入口，已执行的账号变更继续生效。

可选的邮件找回由 [NetStar Server 本地登录页](https://github.com/starjoe/netstar-server/blob/selfhost-traffic/README.zh-CN.md#可选邮件找回)提供，默认关闭。启用后，已核实邮箱的指定成员可通过 **Forgot password?** 和一次性验证码找回密码。审计页支持 `user.local.recovery.sent` 和 `user.local.password.recovered` 的多语言显示。使用官方后端时沿用其登录和找回流程。SMTP 凭据仅配置在 Server。

## 安装与升级

### 只替换控制台

适用于已有 `dashboard` 服务的 Docker Compose 项目。保留原来的 `dashboard.env`、域名、身份提供方和 Management 地址，备份 Compose 配置并记录原镜像。以下示例在原项目目录执行，使用 Linux amd64 镜像和 GitHub CLI。也可从 [v2.101.0-netstar.1](https://github.com/starjoe/netstar-dashboard/releases/tag/v2.101.0-netstar.1) 下载五个附件到 `dashboard-release/`。

```sh
gh release download v2.101.0-netstar.1 -R starjoe/netstar-dashboard -D dashboard-release
(cd dashboard-release && sha256sum -c SHA256SUMS && docker load -i netbird-dashboard-linux-amd64.tar.gz)
```

在原 `docker-compose.yml` 旁新建 `compose.netstar-dashboard.yaml`，写入以下内容。镜像包提供这个兼容标签和 `BUILD.txt` 记录的版本标签。

```yaml
services:
  dashboard:
    image: netbird-dashboard:selfhost-events-i18n-zh-cn-v2
```

```sh
docker compose -f docker-compose.yml -f compose.netstar-dashboard.yaml config --quiet
docker compose -f docker-compose.yml -f compose.netstar-dashboard.yaml up -d --no-deps --pull never dashboard
```

登录后核对设备、策略和语言选择。回滚时确认原镜像在本机，执行 `docker compose -f docker-compose.yml up -d --no-deps --pull never dashboard`。

### 部署完整事件版

单组织、单 Management 实例可按[配套部署指南](https://github.com/starjoe/netstar-server/blob/selfhost-traffic/SELFHOST.md)使用 Server 提供的 `compose.events.split.yaml`，该文件已经包含控制台。示例组合为 Server `v0.85.1-netstar.1` 与 Dashboard `v2.101.0-netstar.1`。Server 和 Events 来自同一后端构建并部署在同一台主机。

将后端 `BUILD.txt` 的 `Source` 行末尾 40 位提交号写入 `.env` 的 `NETSTAR_SERVER_REVISION`，重建容器后在 **源码与许可** 检查两个下载入口。迁移时备份 Management 数据与事件卷，回滚前先处理待审批设备。[Server 发行版](https://github.com/starjoe/netstar-server/releases)

## 日常使用

- **切换语言**　打开头像菜单的 **Language / 界面语言**。支持英语、简体中文、繁体中文、西班牙语、法语、德语、巴西葡萄牙语、日语和韩语。缺少翻译时回退英文，设备名、策略名和原始日志按原值显示。
- **审批设备**　在 **设置 → 身份验证** 开启审批，然后在 **设备** 处理新申请。待审批设备只连接 Management。已有设备沿用原访问策略。
- **查一条连接**　在 **设置 → 网络资源** 启用流量事件并选择设备组，产生连接后按时间、源、目的、协议或方向筛选。也可从设备详情查看。
- **对接日志平台**　由运维人员在后端配置 HTTPS 目标和账户 ID，再在 **审计事件** 或 **流量事件** 启用推送。接收端使用 `Idempotency-Key` 去重，单独管理接收数据的保留期。

## 开发和发布

使用 Node.js 24。根据部署环境填写 `.local-config.json` 中需要覆盖的 `config.json` 字段。执行 `npm ci` 和 `npm run dev` 后访问 `http://localhost:3000`。提交翻译时保留 `{name}` 等占位符。[翻译目录](src/i18n/) · [端到端测试](e2e/CLAUDE.md)

以下命令在干净的已提交源码目录执行。`NETSTAR_SOURCE_ARCHIVE` 指向控制台源码。也可以在构建前设置 `NETSTAR_SERVER_SOURCE_ARCHIVE`，把对应后端源码嵌入控制台。

```sh
npm ci
npm run lint
npm run test:unit
git archive --format=tar.gz -o ../dashboard-source.tar.gz HEAD
NETSTAR_SOURCE_ARCHIVE=../dashboard-source.tar.gz npm run build
docker build -f docker/Dockerfile -t netbird-dashboard:selfhost-events-i18n-zh-cn-v2 .
```

[官方 main 预检](https://github.com/starjoe/netstar-dashboard/actions/workflows/selfhost-preview.yml)每天北京时间 06:47 运行，也可手动触发。它只读模拟合并，列出双方独有提交数、稳定版缺失提交数和冲突文件。遇到未解决的冲突，预检会报错。请从当前 `selfhost-traffic` 新建 `upstream-preview/*` 分支，合并官方 `main` 并解决冲突。测试后推送适配分支，将双亲合并提交的完整编号写入 `.github/upstream-preview` 单独提审。请勿丢弃二开提交或把适配分支直接合入正式分支。

每小时检查官方 Dashboard 稳定版。只有当正式分支包含适配时的二开基线、官方稳定标签包含适配时的上游提交，且全部冲突文件的三方版本完全一致，才会把审核过的冲突文件用于稳定版合并。适配分支的历史和其他改动不会带入。升级 PR 的单元测试和静态构建通过，且目标分支仍匹配时自动合并。冲突或测试失败会保留 PR，处理后可在 **Sync official releases** 输入编号重跑。确认已合入官方最新稳定版并校验附件后正式发布。单独维护预检、同步工作流和说明文档不会触发新版本。[同步记录](https://github.com/starjoe/netstar-dashboard/actions/workflows/selfhost-upstream.yml) · [镜像构建](https://github.com/starjoe/netstar-dashboard/actions/workflows/selfhost-build.yml)

GitHub Release 和镜像标签保留官方 Dashboard 的 `vX.Y.Z`，只追加 `-netstar.N`。每个官方版本从 `1` 开始，同一版本下发布新提交时递增，重跑已发布的提交会保留原有标签和附件。程序内部用 `+netstar.N` 标记构建信息。`BUILD.txt` 记录上游版本、NetStar 提交、构建链接和镜像摘要。

每个发行版都提供完整变更和官方版本链接。维护者可[按版本撰写更新说明](.github/release-notes/README.md)。未单独撰写时，发布流程会自动列出自上一版以来的主要变更。

## 版权、许可和源码

NetBird GmbH 和[原作者](AUTHORS)保留上游版权。starjoe 独立维护 NetStar 并使用独立图标。NetBird 和 WireGuard® 名称用于标识来源和兼容性，商标权归各自权利人。[WireGuard 商标政策](https://www.wireguard.com/trademark-policy/) · [修改日期、原作者与第三方许可](NETSTAR-NOTICE.md)

| 组件 | 许可及来源 |
| --- | --- |
| Dashboard 与[浏览器密钥生成接口](src/utils/wireguard.ts) | [AGPLv3](LICENSE)。保留版权、免责条款及注明日期的修改记录。 |
| X25519 | `@noble/curves` 和 `@noble/hashes` 采用 MIT。镜像 `/licenses/` 中包含两份 MIT 许可原文和版权声明。[密钥格式与 RFC 7748 测试](src/utils/wireguard.test.ts) |
| 其他前端依赖与 Inter 字体 | 组件各自适用相应条款。Inter 采用 SIL OFL 1.1。详见 `/licenses/THIRD-PARTY.txt`。 |

上游 `v2.101.0` 的旧密钥生成代码源于 WireGuard Tools 的浏览器示例，标记为 GPL-2.0-only。NetStar 已替换该实现。核查历史镜像时，请按构建提交和 `/licenses/` 内的实际文件识别版本。[上游引入记录](https://github.com/netbirdio/dashboard/pull/490) · [许可沿革](NETSTAR-NOTICE.md)

分发二进制时按 AGPLv3 第 6 条提供完整对应源码和构建脚本。运行修改版时按第 13 条在显著位置向所有远程用户免费提供运行版本的源码。控制台顶部的 **源码与许可** 打开 `/licenses/index.html`。自行修改的构建应包含本地修改和相应脚本。
