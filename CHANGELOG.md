# Changelog

## 0.1.6（2026-12-28）

版本跟随：适配 DSH `0.4.0-rc.1`（`@deepseek-ai/dsh` 的 `latest`/`next` 分发标签；本机桌面端 app.asar 同为 `0.4.0-rc.1`），对应宿主提交 `a27af8b272`（2026-12-26，PR #11261）。相对 rc.5 同步点 `42235f1263` 快进 1125 个提交。本次仅做宿主新版本适配、未新增功能，由上一版本 `0.1.5` 递增为 `0.1.6`。

### 变更

- 版本闸门：`engines.dsh` 与 `dsh.compatibility.dsh` 升级为 `^0.4.0-rc.1`；6 个 `@deepseek-ai/dsh-*` peer 依赖同步为 `^0.4.0-rc.1`；`dependencies.@deepseek-ai/dsh-subagent-acp` 升级到 `0.4.0-rc.1`；`@agentclientprotocol/sdk` 仍固定 `1.4.0`（与官方 ACP provider 一致）。
- `@deepseek-ai/cordis` peer 随上游升级为 `~4.3.0`；`@deepseek-ai/schemastery` 改为 `>=3.21.0 <4`；`@deepseek-ai/cosmokit`（`>=1.8.0 <2`）与 `engines.node`（`^24.22.3 || >=26.13.1`）保持不变。
- 客户端 `inject` 迁移到 Cordis 0.4.0 的关联服务键语法：`remote.settings` → `remote:settings`（组件内的 `ctx.remote.settings` 属性访问不变）。
- 设置导航图标改用 0.4.0 新增的 `settings.section.icon` 槽位声明式注册：`AcpIcon` 同时用于侧边栏行与设置导航行，随 `settings.section` 的注册/释放一起挂载/卸载；删除原 `patchSettingsNavIcon`（通过 DOM/MutationObserver 改写设置导航图标）及 `NAV_ICON_SYMBOL` / `DEFAULT_NAV_SYMBOL` / `NAV_ICON_RESTORE`。
- 配置页「兼容性」区的「插件验证版本」显示更新为 `dsh 0.4.0-rc.1`。
- `pnpm-lock.yaml` 重新解析到 `0.4.0-rc.1`：直接依赖与传递 `dsh-*` 包均为 `0.4.0-rc.1`，无 `0.3.0-rc.5` 残留；`@deepseek-ai/cordis` `4.3.0`、`@deepseek-ai/schemastery` `3.21.0`、`@deepseek-ai/cosmokit` `1.8.6`。
- 中英文 README 更新安装示例（`#v0.1.6`）与兼容性说明（保留 `#v0.1.5` 对应 `0.3.0-rc.5` 的说明）。

### 兼容性

- 对照 `dsh-v0.3.0-rc.5..HEAD`（1125 个提交）与上游 `docs/upgrade-guide` 的 `v0.4.0-alpha.1`、`v0.4.0-alpha.2`、`v0.4.0-alpha.3` 条目：唯一直接涉及的指南是 `cordis-associate-colon`（`remote.<namespace>` → `remote:<namespace>`，运行时仍兼容旧 `.` 键名，但计划在后续破坏性发布移除）。其余相关条目 `cordis-event-options`、`subagent-parent-options`、`subagent-fork-step` 核查后不涉及本插件调用面（未传第三个布尔参数、未使用 `parentAgentOptionsForDelegation`、`SubagentActivationSpec` 字段未变）；`llm-type-map-declarations` 仅涉类型声明，本插件 Host/Client 均为 JS。
- Host 业务代码无需迁移：`@deepseek-ai/dsh-subagent-acp` 的 Config（`providerName`/`command`/`args`/`permission`/`env`）与 `@deepseek-ai/dsh-tool-subagent` 的 Config（`provider`/`toolName`/`maxDepth: 'provider-managed'`）未变；`ctx.subagents.startActivation` 的 `prompt`/`parent`/`signal`/`delivery` 字段保留；`ctx.tools.register`/`defineTool`（`parameters`/`output.schema`/`render`）、`ctx.commands.register`、`ctx.skills.register`、`ctx.settings.update`、`settings/document-updated` 事件、`ctx.webServer.register`（`kind: 'exact'` + `handler`）未变。`plugins.bundle.config`（`key: PACKAGE`）与 `plugins.detail.section`（`PluginDetailProps.subject`）槽位契约仍支持；`ctx.configForms.get(...).getSnapshot()/mutate()/subscribe()` 与 `ctx.remote.settings.mutate(ns, ops, expectedRevision)` 签名保持。
- `lib/index.js`、`lib/probe.js`、`lib/agent-maintenance.js`、`lib/targets-tool.js`、`lib/model-args.js` 未改动；仅 `lib/client.js` 有适配改动。
- 本版本仅面向 DSH `^0.4.0-rc.1`。`0.3.0-rc.5` 宿主继续使用 `#v0.1.5`；`0.3.0-rc.4` 使用 `#v0.1.4`；`0.3.0-rc.3` 使用 `#v0.1.3`；`0.3.0-rc.2` 使用 `#v0.1.2`；DSH `0.2.x` 使用 `#v0.1.1`。

### 验证

- 静态：6 个 `lib/*.js` 全部通过 `node --check`；包版本 `0.1.6`，`engines.dsh`/`dsh.compatibility.dsh`/6 个 dsh peer 均为 `^0.4.0-rc.1`，运行时依赖 `@deepseek-ai/dsh-subagent-acp` 为 `0.4.0-rc.1`，兼容卡字面量为 `dsh 0.4.0-rc.1`；`pnpm install --frozen-lockfile` 通过。
- 实机（npm 发布的 `@deepseek-ai/dsh@0.4.0-rc.1`，隔离 `DSH_HOME=.tmp-test/acpui-016-rc1/home`，独立 profile `acpui016`，Windows，Node v24.23.0，Chromium headless/CDP）：
  - Web GUI 适配回归 **26/26**：boot `0.4.0-rc.1`；侧栏 ACP 行与图标；主面板/设置/插件详情（含 `当前 DSH 版本 0.4.0-rc.1 (ffc697b)`、`插件验证版本 dsh 0.4.0-rc.1`）渲染；浏览器同源 fetch；目标删除→添加→获取模型→verify→保存→修改；侧栏/设置入口开关实时生效并恢复；最终清理为空目标；React/DOM console 卫生通过。
  - `settings.section.icon` 槽位专项 **6/6**：设置导航图标由 `[data-slot="settings.section.icon"]` 内本插件 `data-plugin="dsh-subagent-acp-ui"` 包装的 `<svg data-icon="dsw-icon-agent-preset-outline-medium">` 提供；关闭设置入口后 ACP 行与图标槽位项一并消失；重开后随 `settings.section` 恢复；设置页内容挂载正常；console 无异常。
  - 整合列表与已适配 Agent 流程 **14/14**：仅显示 8 个本机已安装项（6 个真实 CLI 版本 `v2.6.7`/`v1.2.5`/`v0.1.18`/`v2.191.9`/`v2.11.0`/`v0.9.2` + 2 个 fixture）；已安装项初始为 available；点击 fixture 行的「添加」写入上方目标列表、行转 configured，并持久化到隔离 profile 的 `cordis.patch.yml`；刷新后保持；「升级」fixture 1.0.0 → 1.1.0 后仍为已配置；「重新检测」正常；console 无 React/DOM 告警。
  - HTTP 路由 **24/24**：cookie 同源 200、无凭证 401、跨站/近似同源 403、错误方法 405；presets/refresh/test（probe、verify、未知目标）/browse 守卫；真实 `lib/probe` spawn 参数与 env 展开。
  - `acp_targets` 工具级 **19/19**：目标增删改查、模型参数 `{model}` 展开、空模型不传 flag、probe/verify 落 fixture、错误信息、`normalizeTarget` 规范化。
- 打包自检（未发布）：`npm pack` → `dsh-subagent-acp-ui-0.1.6.tgz`，21 个文件；解包核对 `package.json`、`lib/client.js`、`README.md`、`CHANGELOG.md` 与工作树一致，`lib/client.js` 含 `remote:settings`、`settings.section.icon`、`dsh 0.4.0-rc.1`。测试脚本位于 `.tmp-test/acpui-016-rc1/`（临时目录，不在插件仓库）。
- 未调用真实外部 ACP agent/模型（probe/verify 使用无密钥本地 fixture；真实 CLI 仅做版本检测）；未运行宿主全量测试/构建；未推送、未发布、未更新本机 desktop profile（其仍安装已发布的 `0.1.5` tgz）。

## 0.1.5（2026-12-25）

版本跟随：适配 DSH `0.3.0-rc.5`（最新 rc），对应上游标签 `dsh-v0.3.0-rc.5` / 提交 `42235f1263`（2026-12-23；npm `@deepseek-ai/dsh` 的 `next` 分发标签同为 `0.3.0-rc.5`）。相对 rc.4 同步点 `9e7a095561` 快进 7 个提交。本版本同时新增已适配 Agent 的实时版本检测与一键升级，由上一版本 `0.1.4` 递增为 `0.1.5`。

### 变更

- 版本闸门：`engines.dsh` 与 `dsh.compatibility.dsh` 升级为 `^0.3.0-rc.5`；6 个 `@deepseek-ai/dsh-*` peer 依赖同步为 `^0.3.0-rc.5`；`dependencies.@deepseek-ai/dsh-subagent-acp` 升级到 `0.3.0-rc.5`。
- `@deepseek-ai/cordis`（`~4.2.0` 区间接受 rc.5 依赖要求的 `4.2.1`）、`@deepseek-ai/schemastery`（`>=3.18.0 <4`）、`@agentclientprotocol/sdk`（`1.4.0`）与 `engines.node`（`^24.22.3 || >=26.13.1`）保持不变；新增 `lib/agent-maintenance.js`，`lib/probe.js` 捕获 ACP 握手版本，`lib/index.js` 注册维护路由，`lib/targets-tool.js` 输出 ACP 版本。
- 配置页「兼容性」区的「插件验证版本」显示更新为 `dsh 0.3.0-rc.5`（`lib/client.js` 仅此一字面量变化）。
- `pnpm-lock.yaml` 重新解析到 rc.5：直接依赖与全部传递 `dsh-*` 包均为 `0.3.0-rc.5`、无 rc.4 残留；`@deepseek-ai/cordis` 随 rc.5 依赖解析为 `4.2.1`。`pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude` 无需追加（rc.5 包已过最小发布龄，pnpm 未报策略拦截；保留既往条目）。
- 中英文 README 更新安装示例（`#v0.1.5`）与兼容性说明。

### 新增：已适配 Agent 的版本检测与一键升级

- 配置页（插件详情、侧边栏主页面、设置导航均同一页面）的 **ACP 子智能体列表面板**内嵌「已适配 Agent」检测区（不再另占一个独立大面板）：只列出本机已安装的已适配预设（6 个内置预设及在线清单中带 `versionCommand` 的预设），读取本机 CLI 的 `--version` 版本并提供「重新检测」；未安装的预设不显示。
- 检测区每行按配置状态显示「添加」或「已配置」徽标，并保留「升级」：点击「添加」按该预设的启动命令、参数与环境变量**直接写入上方目标列表**，行状态立即变为「已配置」，不重复添加；添加后仍可点目标行的「修改」选择模型或调整权限。「重新检测」只刷新版本，不丢已配置关系。
- target 的可选 `presetId` 记录直接添加时的预设来源，使 `node.exe` 等通用启动命令的在线预设也能稳定判定已配置；旧配置没有 `presetId` 时继续按启动命令识别，故已有的 OpenCode 等目标仍显示「已配置」。
- `adapters/agents.json` 为六个预设补上 `versionCommand` 与 `upgradeCommand`：OpenCode `opencode upgrade`、Qoder CLI `qoderclicn update`、MiMo Code `mimo upgrade`、CodeBuddy Code `cmd /c codebuddy update`、Kimi Code `kimi upgrade --yes`、MiniMax Code 使用 `mcode update` 在无 TTY 时打印的 npm 全局安装命令（`cmd /c npm install --global @minimax-ai/code@latest ...`，详细参数与原因见 `adapters/README.md`）；每行「升级」按钮调用对应更新命令。实机发现 `mcode update` 在没有交互终端时只提示手动命令并退出 0，并不会安装。
- 一键升级走 `POST /acp-ui-agent-upgrade`：只接受预设 `id` 并从预设数据取指令（不接受浏览器提供的命令）；不经 shell、stdin 关闭、300 秒超时杀进程树；全局同时只跑一个升级；返回升级前后版本、退出码、stdout/stderr 尾部；页面成功/失败弹窗展示输出并自动刷新版本、对目标行重新握手。失败与超时明确报错。升级命令退出 0 但版本未变化且输出提示需要交互终端时，不再按成功后「可能已是最新」提示，而是返回 `ok: false` 说明升级未执行并请查看输出。
- ACP 握手结果新增 `agentInfo`（`initialize` 响应里的 name/title/version，可选字段）：`/acp-ui-test` 返回、目标行显示 `v<版本>`、`acp_targets test` 的 probe/verify 成功文本带「版本」。不回报 `agentInfo` 的 agent（如 CodeBuddy）在已适配清单仍由 CLI 命令读到版本。
- 在线预设与内置预设改为按 `id` **逐字段合并**：旧缓存的条目缺少新字段时不会抹掉内置的 `versionCommand`/`upgradeCommand`。
- 新增 `GET /acp-ui-agent-status`（读取全部已适配 Agent 版本）与 `POST /acp-ui-agent-upgrade`（升级）两个路由，沿用 webserver 默认鉴权/同源校验，错误方法返回 405。

### 兼容性

- 对照 `dsh-v0.3.0-rc.4..dsh-v0.3.0-rc.5`（7 个提交）：主要改动为版本号批量提升、pwsh 允许省略 description（修复 #10791）、ui-tool 背景任务结果卡片文案、webworker-runtime 快照/fixture 与相关测试。插件使用的 `dsh-subagent-acp`、`dsh-subagent`、`dsh-tool-subagent`、`dsh-session`、`dsh-tools`、`dsh-timeout`、`dsh-brand`、`dsh-acp` 与 6 个客户端 UI/槽位包均仅 `package.json` 版本号变化；`vendor/cordis` 与 `vendor/schemastery` 无变化；ACP SDK 仍为 `1.4.0`；`docs/upgrade-guide` 未新增 rc.4→rc.5 指南。
- 本版本仅面向 DSH `^0.3.0-rc.5`。`0.3.0-rc.4` 宿主继续使用 `#v0.1.4`；`0.3.0-rc.3` 使用 `#v0.1.3`；`0.3.0-rc.2` 使用 `#v0.1.2`；DSH `0.2.x` 使用 `#v0.1.1`。

### 验证

- 静态：6 个 `lib/*.js`（含新增 `agent-maintenance.js`）全部通过 `node --check`；包版本 `0.1.5`、版本闸门/peer/运行时依赖与兼容卡字面量均为 rc.5；`pnpm install --frozen-lockfile` 通过；`node_modules` 与锁文件中所有 `dsh-*` 均为 `0.3.0-rc.5`（138 个实装副本），`@agentclientprotocol/sdk` 为 `1.4.0`，`@deepseek-ai/cordis` 为 `4.2.1`。
- 实机（npm 发布的 `@deepseek-ai/dsh@0.3.0-rc.5`，隔离 `DSH_HOME=.tmp-test/acpui-015-feature-smoke/home`，独立 profile `acpuifeature`，Windows，Node v24.23.0，Chromium 159 headless/CDP）：界面整合前的适配回归 Web GUI **26/26**、旧清单与 fixture 一键升级流程 **14/14**、HTTP 路由 **37/37**、`targets/probe` 工具级 **19/19**；维护命令单元 **9/9**（成功/失败/超时/未安装/解析/无 TTY 未执行），首次真实六个 CLI 版本 **6/6**：OpenCode 2.6.7、Qoder CLI 1.1.78、MiMo Code 0.1.15、CodeBuddy Code 2.176.0、Kimi Code 2.4.0、MiniMax Code 0.8.4。
- **最终界面验证（2026-12-25，整合列表后）**：隔离 rc.5 的浏览器 journey **14/14**——列表面板只有一个外框、检测区内嵌为直接子区、只显示 8 个已安装项（6 个本机真实 CLI + 2 个 fixture，未安装的 fixture-missing 被隐藏）、均为待添加、点击「添加」后 fixture-agent 立即出现在上方目标列表且 fixture 行转为「已配置」、落盘后刷新仍保持、已配置项仍可升级（fixture 1.0.0 → 1.1.0 且状态不变）、「重新检测」后状态保持、无 React/DOM/console 异常；另验证去掉 `presetId` 的旧 OpenCode 目标仍被识别为「已配置」。证据在 `.tmp-test/acpui-015-redesign/logs/`。
- **真实升级（2026-12-25）**：通过 0.1.5 插件的 `POST /acp-ui-agent-upgrade`（隔离宿主、真实 HOME）依次执行六项：OpenCode 2.6.7 → 2.6.7（命令退出 0，输出 `already installed`，未变更）；Qoder CLI 1.1.78 → 1.2.5；MiMo Code 0.1.15 → 0.1.18；CodeBuddy Code 2.176.0 → 2.191.9；Kimi Code 2.4.0 → 2.11.0；MiniMax Code 首次 `mcode update` 退出 0 但版本仍 0.8.4 并提示需交互终端，改用预设的 npm 命令重试后 0.8.4 → 0.9.2。升级后插件状态接口与六个 CLI `--version` 全部 6/6 一致。证据在 `.tmp-test/acpui-015-real-upgrade/`。
- 发布包自检：`npm pack` 产出 `dsh-subagent-acp-ui-0.1.5.tgz`（21 个文件），包内 `package.json`、`lib/client.js` 均为 rc.5。MiniMax 预设修正后的重打包校验见真实升级记录。
- 未覆盖：真实外部 ACP agent/模型（使用本地 fixture）；原生文件选择器完整选择/取消、英文界面与其他浏览器内核未另测。

## 0.1.4（2026-12-18）

版本跟随：适配 DSH `0.3.0-rc.4`，对应上游尖端 `9e7a095561`（`dsh-v0.3.0-rc.4`，相对 rc.3 同步点 `d87fa15ef2` 快进 73 个提交）。本次仅做宿主新版本适配、未新增功能，由上一版本 `0.1.3` 递增为 `0.1.4`。

### 变更

- 版本闸门：`engines.dsh` 与 `dsh.compatibility.dsh` 升级为 `^0.3.0-rc.4`；6 个 `@deepseek-ai/dsh-*` peer 依赖同步为 `^0.3.0-rc.4`；`dependencies.@deepseek-ai/dsh-subagent-acp` 升级到 `0.3.0-rc.4`。
- `@deepseek-ai/cordis`（`~4.2.0` 区间接受宿主的 `4.2.1`）、`@deepseek-ai/schemastery`（`>=3.18.0 <4`）、`@agentclientprotocol/sdk`（`1.4.0`）与 `engines.node`（`^24.22.3 || >=26.13.1`）保持不变；`lib/index.js`、`lib/probe.js`、`lib/model-args.js`、`lib/targets-tool.js` 业务代码未改。
- 配置页「兼容性」区的「插件验证版本」显示更新为 `dsh 0.3.0-rc.4`（`lib/client.js` 仅此一字面量变化）。
- `pnpm-lock.yaml` 重新锁定到 `0.3.0-rc.4`，`node_modules` 实装的直接依赖、6 个 `dsh-*` peer 与传递宿主依赖均解析到 rc.4；`pnpm-workspace.yaml` 追加 27 条 rc.4 `minimumReleaseAgeExclude`（保留 rc.3 历史条目）。
- 中英文 README 更新安装示例（`#v0.1.4`）与兼容性说明；`market-entry.yml` 的 `tarball` 指向 `v0.1.4` 的 GitHub Release 预构建资产。

### 兼容性

- 对照 `dsh-v0.3.0-rc.3..dsh-v0.3.0-rc.4`：`@deepseek-ai/dsh-subagent-acp` 仅版本号变化，`src/**` 无改动；ACP SDK 仍为 `1.4.0`。`@deepseek-ai/dsh-subagent` 的 `src/**` 有 exec-host/allowed-hosts 相关调整，但本插件只组合官方 provider 与 `dsh-tool-subagent`，不直接调用这些新接口。
- rc.4 宿主重做了插件管理已安装工作区与详情页（统一设置/概述页签，新增 `pluginSections`/`plugins.detail.shell`）。本插件使用的 `main`、`sidebar.panellist`、`settings.section`、`plugins.bundle.config`、`plugins.detail.section` 槽位仍有效；`lib/client.js` 无需适配代码，但验证脚本更新了定位新工作区条目的选择器。
- 本版本仅面向 DSH `^0.3.0-rc.4`。仍停留在 `0.3.0-rc.3` 的宿主继续使用 `#v0.1.3`；`0.3.0-rc.2` 使用 `#v0.1.2`；DSH 0.2.x 使用 `#v0.1.1`。

### 验证

- 静态：`lib/index.js`、`lib/client.js`、`lib/probe.js`、`lib/model-args.js`、`lib/targets-tool.js` 全部通过 `node --check`；包版本、engines、compatibility、peers、运行时依赖与兼容卡字面量均为 rc.4；锁文件实装为 `0.3.0-rc.4`。
- 实机（上游 checkout 本地构建的 DSH `0.3.0-rc.4`，隔离 `DSH_HOME=.tmp-test/rc4acpui-smoke/home`，独立 profile `rc4acpui`，Windows，Node v24.23.0）：`--dump-config` exit 0、stderr 0 字节，含已启用的 `dsh-subagent-acp-ui` 段；真实 Web GUI + Headless Chrome/CDP **26/26 通过**（启动版本 rc.4、侧栏/主页面/设置入口渲染、新插件工作区进入详情、`plugins.bundle.config` 与 `plugins.detail.section` 兼容卡显示 `dsh 0.3.0-rc.4`、target 删除/新增/保存/自动 probe/测试 verify、两个入口开关实时生效、DOM 与 console 卫生均通过）。
- HTTP 路由 **24/24**（cookie 同源 200、无凭证 401、跨站/近似同源 403、错误方法 405、presets/refresh/test/probe/verify/未知目标、browse 守卫）；`targets/probe` 工具级 **19/19**（真实 spawn argv/env 展开，未调用真实外部模型）。
- 宿主环境基线：该隔离环境启动时 stderr 有 `cua-windows (@deepseek-ai/dsh-cua-windows): Error: spawn dotnet ENOENT`（rc.4 新启用的 CUA 检查本机缺少 dotnet）；不含本插件的对照 profile 复现同一告警，且浏览器 console 无异常，确认与 acp-ui 无关。
- 发布包自检：`dsh-subagent-acp-ui-0.1.4.tgz`（20 个文件）内 `package.json`、`lib/client.js` 均为 rc.4，关键文件与工作树一致。
- 未覆盖：未调用真实外部 ACP agent 模型（使用本地 ACP fixture）；原生文件选择器完整选择/取消与英文界面未另测。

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
