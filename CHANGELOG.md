# Changelog

## 0.1.3（2026-12-17）

版本跟随：适配 DSH `0.3.0-rc.3`，对应上游尖端 `d87fa15ef2`（`dsh-v0.3.0-rc.3`）。本次仅做宿主新版本适配、未新增功能，按用户决定由上一版本 `0.1.2` 递增为 `0.1.3`。

### 变更

- 版本闸门：`engines.dsh` 与 `dsh.compatibility.dsh` 升级为 `^0.3.0-rc.3`；6 个 `@deepseek-ai/dsh-*` peer 依赖同步为 `^0.3.0-rc.3`；`dependencies.@deepseek-ai/dsh-subagent-acp` 升级到 `0.3.0-rc.3`。
- `@deepseek-ai/cordis`（`~4.2.0`）、`@agentclientprotocol/sdk`（`1.4.0`）与 `engines.node`（`^24.22.3 || >=26.13.1`）保持不变；耗时/品牌/会话/工具/子智能体相关宿主包在 rc.2→rc.3 之间均无 `src` 改动，未修改 `lib/index.js`、`lib/probe.js`、`lib/model-args.js`、`lib/targets-tool.js` 的业务逻辑。
- 配置页「兼容性」区的「插件验证版本」显示更新为 `dsh 0.3.0-rc.3`（`lib/client.js` 仅此一字面量变化）。
- `pnpm-lock.yaml` 重新锁定到 `0.3.0-rc.3`（锁内不再含 rc.2，全部 `dsh-*` 解析为 0.3.0-rc.3）；新增 pnpm 自动生成的 `pnpm-workspace.yaml`（`minimumReleaseAgeExclude` 列出新发布的 rc.3 包，保证全新安装可重现）。
- 中英文 README 更新安装示例（`#v0.1.3`）与兼容性说明；`market-entry.yml` 增补指向 GitHub Release 预构建资产的 `tarball` 地址，便于社区市场识别版本并优先提供预构建安装。

### 兼容性

- 对照 `5cbf6b8d61..d87fa15ef2`（247 个提交）按实际包目录核对：`dsh-subagent-acp`、`dsh-subagent`、`dsh-tool-subagent`、`dsh-session`、`dsh-tools`、`dsh-timeout`、`dsh-brand`、`dsh-acp` 均只有版本号变化（`dsh-tools` 另有 README 文案）；相关客户端槽位/管理页/品牌/设置接口无 breaking 变更，仅宿主 `ui-layout` 的右侧栏新增可选 `instant` 参数，不影响本插件。
- 本版本仅面向 DSH `^0.3.0-rc.3`。仍停留在 `0.3.0-rc.2` 的宿主继续使用 `#v0.1.2`；DSH 0.2.x 宿主继续使用 `#v0.1.1`。
- 4 条插件 HTTP 路由（`/acp-ui-presets`、`/acp-ui-refresh`、`/acp-ui-test`、`/acp-ui-browse`）沿用宿主默认 `required` 鉴权，无需插件侧改动。

### 验证

- 静态：`lib/index.js`、`lib/client.js`、`lib/probe.js`、`lib/model-args.js`、`lib/targets-tool.js` 全部通过 `node --check`；包版本、engines、compat、peers、运行依赖与兼容卡字面量一致为 rc.3；锁文件与 `node_modules` 实装全部为 0.3.0-rc.3（`@deepseek-ai/dsh-subagent-acp`、`dsh-tools` 等），无 rc.2 残留。
- 实机（独立 profile `rc3acpui`，本机安装版 DSH `0.3.0-rc.3`，Windows，Node v24.23.0）：`--dump-config` 含 `dsh-subagent-acp-ui` 且启用；真实 rc.3 Web GUI 通过 Headless Chrome 验证 26 项断言中 25 项通过——兼容卡显示 `dsh 0.3.0-rc.3`、侧栏与设置两入口开关实时生效、target 增删改/自动 probe/verify 落盘与空态均正常、DOM 卫生通过。唯一未通过项是宿主初始 console 告警 `initial Session restoration failed ... progress-updates (@deepseek-ai/dsh-progress-updates): never started`；在完全不含本插件的同版 rc.3 基线 profile 中复现相同告警，确认与 acp-ui 无关（详见 `docs/rc3-acpui-smoke-checklist.md`）。
- HTTP 与路由：24/24 断言通过（cookie 同源可用、无凭证/跨站/错误方法 401/403/405、verify/probe/未知目标/browse 守卫等）；`targets/probe` 工具级 19/19 通过（含模型参数 `{model}` 展开与 fixture 实际 spawn argv/env）。
- 发布包：对 `dsh-subagent-acp-ui-0.1.3.tgz` 逐文件与源码核对 SHA-256 一致，包清单 20 个文件（不含市场/工作区辅助文件）。
- 未覆盖：未调用真实外部 ACP 模型（verify 使用无密钥本地 ACP fixture）；原生文件选择器完整选择/取消、英文 UI 与其他浏览器视觉回归未自动化；宿主基线 `progress-updates` 告警不属于本插件问题。

## 0.1.2（2026-12-15）

未发布开发版本：起始于 DSH 0.3.0-rc.1 兼容改动，最终面向 DSH 0.3.0-rc.2 尖端 `5cbf6b8d614020bb10f4c1343b0f26c61a40767f`（`dsh-v0.3.0-rc.2-40-g5cbf6b8d61`）。本次仅做 DSH 新版本适配、未新增功能，按用户决定由上一已发布版本 `0.1.1` 递增一个小版本为 `0.1.2`（此前计划与中间记录中的 `0.2.0` 为未发布的版本建议，未产生发布）。

### 变更

- 版本闸门：`engines.dsh` 升级为 `^0.3.0-rc.2`；6 个 `dsh-*` peer 依赖与 `dsh.compatibility.dsh` 同步为 `^0.3.0-rc.2`；`dependencies.@deepseek-ai/dsh-subagent-acp` 升级到 `0.3.0-rc.2`。
- `@deepseek-ai/cordis` 保持 `~4.2.0`，`@agentclientprotocol/sdk` 保持 `1.4.0`，新增 `engines.node` 为 `^24.22.3 || >=26.13.1`。
- 客户端适配 0.3.0-rc.1 删除 `settings.plugins.tab` 槽的变更：移除该槽位注册与 `showPluginsTab` 开关；入口显示改为两个实时开关 `showSidebarEntry`（左侧边栏）与 `showSettingsRow`（设置导航）；`dsh.client.inject` 增补 `@deepseek-ai/dsh-client-ui-primitives`。
- 配置页「兼容性」区的「插件验证版本」显示更新为 `dsh 0.3.0-rc.2`。
- `pnpm-lock.yaml` 重新锁定到 0.3.0-rc.2；`files` 增补 `CHANGELOG.md`，发布包附带变更日志。
- 中英文 README 更新安装示例（`#v0.1.2`，tag 将在发布时创建）与兼容性说明。

### 兼容性

- 对照 `dsh-v0.3.0-rc.1..HEAD` 核对 `@deepseek-ai/dsh-subagent-acp`、`dsh-subagent`、`dsh-tool-subagent`、`dsh-tools`、`dsh-timeout`、cordis、schemastery、webserver、ui-primitives 与五个客户端槽位：无触及本插件的 breaking 变更，`lib/index.js`、`lib/probe.js`、`lib/model-args.js`、`lib/targets-tool.js` 无 rc.2 业务改动。
- 本版本仅面向 DSH `^0.3.0-rc.2`（`>=0.3.0-rc.2 <0.4.0`）；`0.3.0-rc.1` 宿主目前没有已发布的适配版本；仍在 DSH `0.2.x` 的宿主可继续使用已发布的 `#v0.1.1`（其 `engines.dsh` 为 `>=0.2.2-rc.5 <0.3.0`，面向 DSH 0.2.2-rc.5 区间，不适用于 `0.3.0` 宿主）。插件版本与宿主版本相互独立：宿主升级到 `0.3.0-rc.2+` 后安装本版本 `0.1.2`；旧插件 `0.1.1` 不适用于 `0.3.0` 宿主。
- 4 条插件 HTTP 路由（`/acp-ui-presets`、`/acp-ui-refresh`、`/acp-ui-test`、`/acp-ui-browse`）沿用宿主默认 `required` 鉴权：浏览器同源携带登录 cookie 可用，无凭证或跨站请求由 webserver 返回 401/403，无需插件侧改动。

### 验证

- 在独立 profile `rc2acpui`（DSH 0.3.0-rc.2，Windows，Node v24.23.0）实机加载：`--dump-config` 含 `dsh-subagent-acp-ui` 段且无 `disabled`，启动 stderr 为空；持久化配置回到 `targets: []`、两个入口开关均为 `true`。
- HTTP 与浏览器同源 fetch 验证 `/acp-ui-presets`、`/acp-ui-refresh`、`/acp-ui-test` 携带登录 cookie 返回 200 业务 JSON，无凭证/跨站/错误方法由 webserver 返回 401/403/405，插件自身错误（坏命令）返回 `ok:false` 业务 JSON；`/acp-ui-browse` 的守卫通过，并观察到宿主侧原生文件选择器进程，完整选择/取消返回未自动化（详见 `docs/rc2-acpui-smoke-checklist.md`）。
- Headless Chrome 156 驱动真实构建的 Web GUI，全程 26/26 断言通过：五个 surface（`main`、`sidebar.panellist`、`settings.section`、`plugins.bundle.config`、`plugins.detail.section`）渲染正常，无 React 19 告警、未知槽位或非法 DOM 属性；入口开关、target 增删改、自动 probe、模型获取、测试 verify 均通过。模型参数 `{model}` 展开由真实 `lib/model-args.js` 与工具级测试验证，`targets/probe` 工具链 19/19 断言通过。
- 未执行项：verify 使用无密钥本地 ACP fixture，未调用真实外部模型；未在真实会话中让主模型调用 `acp_targets`；原生文件选择器的完整选择/取消、refresh 失败路径、英文 UI 与其他浏览器的视觉回归未自动化。

## 0.1.1 及更早

历史版本，未在本文件记录。
