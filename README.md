# dsh-subagent-acp-ui

DeepSeek Harness 的 ACP 子智能体体验层：基于官方 [`@deepseek-ai/dsh-subagent-acp`](https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/subagent/subagent-acp) 接入多个 ACP agent，提供配置页、连通性检测和路由 skill。

它**不实现任何 ACP 客户端**：每个目标挂载一个官方 provider 和一个官方 `dsh-tool-subagent` 实例，协议行为与官方一致。

## 安装

```powershell
# 锁定版本（推荐）
dsh plugin --profile <profile> add github:NewSpringWei/dsh-subagent-acp-ui#v0.1.6

# 或跟随 main
dsh plugin --profile <profile> add github:NewSpringWei/dsh-subagent-acp-ui
```

装好后重启实例，在「插件 → ACP 子智能体」里配置目标。

> **兼容性**：`0.1.6` 要求 DSH `^0.4.0-rc.1`（见 `engines.dsh`；6 个 `@deepseek-ai/dsh-*` peer 依赖与 `dsh.compatibility.dsh` 同为 `^0.4.0-rc.1`，运行时依赖 `@deepseek-ai/dsh-subagent-acp` 固定 `0.4.0-rc.1`）。本版本适配 DSH 0.4.0-rc.1 的 Cordis 关联服务键与设置导航图标槽位，未新增功能。仍在 DSH `0.2.x` 的宿主可继续使用 `#v0.1.1`（面向 DSH `0.2.2-rc.5` 区间，`engines.dsh` 为 `>=0.2.2-rc.5 <0.3.0`）；仍在 `0.3.0-rc.2` 的宿主可继续使用 `#v0.1.2`（面向 `^0.3.0-rc.2`）；`0.3.0-rc.3` 使用 `#v0.1.3`；`0.3.0-rc.4` 使用 `#v0.1.4`；`0.3.0-rc.5` 使用 `#v0.1.5`。宿主升级到 `0.4.0-rc.1+` 后请安装本版本 `0.1.6`。

本地开发时用 `file:` 指向 checkout：

```powershell
dsh plugin --profile <profile> add file:<path-to-plugin>/code
```

## 配置

在「插件 → ACP 子智能体」里添加目标（选已验证的 agent 会自动填好启动命令与模型传法），或直接写配置：

```yaml
- id: subagent-acp-ui
  name: dsh-subagent-acp-ui
  config:
    targets:
      - name: opencode
        command: opencode
        args: ['acp']
        model: opencode/glm-5.3-flash-free
        env:
          OPENCODE_CONFIG_CONTENT: '{"model":"{model}"}'
```

每个目标需要：可执行文件、ACP 启动参数、该 CLI 已完成登录。`args` / `env` 里可写 `{model}` 占位符，保存时用 `model` 字段展开；`model` 留空则省略该参数。

插件页另有一张入口显示卡片：每个入口（左侧边栏、设置导航）一个实时开关，翻转即生效，没有保存按钮。

## 提供什么

对每个启用的目标：

| 产物 | 名称 |
|---|---|
| 子代理 provider | `acp_<目标>` |
| 委派工具 | `subagent_acp_<目标>` |
| 精确命令 | `/acp-<目标> <任务>` |

另外注册：

- `acp_targets` 工具 —— 对话里增删改查目标；`test` 免费握手，`test mode="verify"` 花少量 token 真实验证
- `acp-subagent-routing` skill —— 何时委派、怎么切任务、失败时怎么分析

## 已验证的 agent

OpenCode、Qoder CLI、MiMo Code、CodeBuddy Code、Kimi Code、MiniMax Code。

适配记录见 [`adapters/README.md`](adapters/README.md)，预设数据在 [`adapters/agents.json`](adapters/agents.json)。

## 已适配 Agent：本机检测、直接添加与一键升级

「已适配 Agent」检测区内嵌在 ACP 子智能体列表面板中，不单独占用一个大面板。它只列出本机已安装的已适配预设（6 个内置预设及在线清单中带 `versionCommand` 的预设），读取实时 CLI 版本，并提供直接添加与升级入口：

- 未配置的行显示「添加」：按该预设的启动命令、参数与环境变量直接创建目标并更新到上方目标列表，同时把该行标为「已配置」。已配置项不会重复添加；添加后仍可点「修改」选择模型、调整权限等。旧目标即使没有 `presetId`，也继续通过启动命令识别所属预设。
- 目标行的版本来自 ACP 握手 `initialize` 响应的 `agentInfo.version`（协议可选；未回传时可用检测区的 CLI 版本，例如 CodeBuddy）。检测区的版本来自 CLI 的 `--version`。
- 「升级」调用该 agent 的更新命令（命令表见 [`adapters/README.md`](adapters/README.md)），在宿主进程中直接执行。运行期间按钮禁用，完成后展示退出码、stdout/stderr 尾部并自动刷新版本与目标行。
- 未安装的预设不会出现在检测区，「重新检测」会重新扫描；升级接口只接受清单中的已知 `id` 对应命令，不接受浏览器传入的命令。命令失败、超时或更新器需要交互终端时会明确提示。

## 适配清单在线更新

预设数据支持在线更新，加/改 agent **不需要发版**：

- 插件启动时从 `adaptersUrl` 拉取清单（默认 jsDelivr 镜像），按 `id` 合并到内置预设
- 缓存位置：`~/.dsh/subagent-acp-ui/adapters-cache.json`，升级插件不会丢
- 手动触发刷新：`POST /acp-ui-refresh`
- 需要即时生效时，把 `adaptersUrl` 换成带 commit 的地址（绕过 jsDelivr 缓存）

只有**源码改动**才需要更新插件版本。

## 限制

- 不能在调用时选模型：模型按目标全局固定
- 不能续跑：每次委派都是一次性运行
- 没有进程池：每次委派都要付进程启动 + 握手成本

这些是官方 provider 的既定行为，本插件不绕过。

## 许可证

[MIT](LICENSE)

---

## English

The ACP subagent UX layer for DeepSeek Harness: builds on the official [`@deepseek-ai/dsh-subagent-acp`](https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/subagent/subagent-acp) provider to connect several ACP agents, with a configuration page, a connectivity probe, and a routing skill.

It does **not** implement any ACP client: each target mounts one official provider and one official `dsh-tool-subagent` instance, so protocol behavior is identical to the official one.

### Installation

```powershell
# pinned version (recommended)
dsh plugin --profile <profile> add github:NewSpringWei/dsh-subagent-acp-ui#v0.1.6

# or follow main
dsh plugin --profile <profile> add github:NewSpringWei/dsh-subagent-acp-ui
```

Restart the instance after installing, then configure targets under "Plugins → ACP Subagents".

> **Compatibility**: `0.1.6` requires DSH `^0.4.0-rc.1` (`engines.dsh`; the six `@deepseek-ai/dsh-*` peer dependencies and `dsh.compatibility.dsh` are `^0.4.0-rc.1` as well, and the runtime dependency `@deepseek-ai/dsh-subagent-acp` is pinned to `0.4.0-rc.1`). This release adapts to DSH 0.4.0-rc.1's Cordis associated-service keys and Settings navigation icon slot, with no new features. Hosts still on DSH `0.2.x` can continue using `#v0.1.1` (targets the DSH `0.2.2-rc.5` range; `engines.dsh`: `>=0.2.2-rc.5 <0.3.0`), hosts still on `0.3.0-rc.2` can continue using `#v0.1.2` (targets `^0.3.0-rc.2`), `0.3.0-rc.3` hosts can use `#v0.1.3`, `0.3.0-rc.4` hosts can use `#v0.1.4`, and `0.3.0-rc.5` hosts can use `#v0.1.5`. After upgrading the host to `0.4.0-rc.1+`, install this `0.1.6` version.

For local development, point `file:` at the checkout:

```powershell
dsh plugin --profile <profile> add file:<path-to-plugin>/code
```

### Configuration

Add targets under "Plugins → ACP Subagents" (picking a verified agent auto-fills the launch command and model passing), or write the config directly:

```yaml
- id: subagent-acp-ui
  name: dsh-subagent-acp-ui
  config:
    targets:
      - name: opencode
        command: opencode
        args: ['acp']
        model: opencode/glm-5.3-flash-free
        env:
          OPENCODE_CONFIG_CONTENT: '{"model":"{model}"}'
```

Each target needs an executable, ACP launch arguments, and a logged-in CLI. `args` / `env` may contain a `{model}` placeholder that is expanded from the `model` field on save; leave `model` empty to omit that argument.

The plugin also ships an entry-placement card with one live switch per surface (left sidebar, Settings navigation), so where the plugin appears is configurable without a save button.

### What it provides

For each enabled target:

| Artifact | Name |
|---|---|
| Subagent provider | `acp_<target>` |
| Delegation tool | `subagent_acp_<target>` |
| Exact command | `/acp-<target> <task>` |

It also registers:

- the `acp_targets` tool — add, edit, inspect, or remove targets in-session; `test` performs a free handshake, `test mode="verify"` spends a few tokens on a real check
- the `acp-subagent-routing` skill — when to delegate, how to split tasks, how to analyze failures

### Verified agents

OpenCode, Qoder CLI, MiMo Code, CodeBuddy Code, Kimi Code, MiniMax Code.

See [`adapters/README.md`](adapters/README.md) for adaptation notes and [`adapters/agents.json`](adapters/agents.json) for preset data.

### Adapted agents: local detection, direct add, and one-click upgrade

The "Adapted agents" discovery area is embedded in the ACP subagents list panel rather than occupying a separate large panel. It lists only adapted presets installed on this machine (the six built-in presets plus online entries that declare a version command), reads their live CLI versions, and provides direct add and upgrade actions:

- An unconfigured row offers **Add**: it creates the target from the preset's launch command, arguments and environment, adds it to the configured list above, and marks the row **Configured**. Configured entries are not added twice. The new target can still be edited for model, permission and other options. Older targets without a `presetId` are still recognized as configured through their launch command.
- A target row shows `agentInfo.version` from the ACP `initialize` response (optional in the protocol; CodeBuddy is covered by the CLI version in the discovery area). The discovery area gets its version from the CLI's `--version` output.
- **Upgrade** runs the agent's own update command (command table in [`adapters/README.md`](adapters/README.md)) directly in the Host process. Buttons are disabled while an upgrade runs; the result shows the exit code and stdout/stderr tails, then reloads the version and re-probes the target.
- Presets that are not installed do not appear in the discovery area; **Rescan** detects them again. The upgrade endpoint accepts only a known preset `id` and executes the command from preset data, never a command supplied by the browser. Failures, timeouts, and updaters that require an interactive terminal are reported explicitly.

### Online adapter updates

Preset data supports online updates, so adding or changing an agent does **not** require a release:

- on startup the plugin fetches the adapter list from `adaptersUrl` (jsDelivr by default) and merges it into the built-in presets by `id`
- cache: `~/.dsh/subagent-acp-ui/adapters-cache.json`, preserved across upgrades
- manual refresh: `POST /acp-ui-refresh`
- to apply immediately, use a commit-pinned URL for `adaptersUrl` (bypasses the jsDelivr cache)

Only **source changes** require a plugin version bump.

### Limitations

- no per-call model selection: the model is fixed per target
- no resume: every delegation is a one-shot run
- no process pool: each delegation pays process startup and handshake cost

These are established behaviors of the official provider and are not worked around by this plugin.

### License

[MIT](LICENSE)
