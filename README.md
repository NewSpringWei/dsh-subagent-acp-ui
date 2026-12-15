# dsh-subagent-acp-ui

DeepSeek Harness 的 ACP 子智能体体验层：基于官方 [`@deepseek-ai/dsh-subagent-acp`](https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/subagent/subagent-acp) 接入多个 ACP agent，提供配置页、连通性检测和路由 skill。

它**不实现任何 ACP 客户端**：每个目标挂载一个官方 provider 和一个官方 `dsh-tool-subagent` 实例，协议行为与官方一致。

## 安装

```powershell
# 锁定版本（推荐；v0.1.2 tag 将在发布时创建）
dsh plugin --profile <profile> add github:NewSpringWei/dsh-subagent-acp-ui#v0.1.2

# 或跟随 main
dsh plugin --profile <profile> add github:NewSpringWei/dsh-subagent-acp-ui
```

装好后重启实例，在「插件 → ACP 子智能体」里配置目标。

> **兼容性**：`0.1.2` 要求 DSH `^0.3.0-rc.2`（见 `engines.dsh`；6 个 `@deepseek-ai/dsh-*` peer 依赖与 `dsh.compatibility.dsh` 同为 `^0.3.0-rc.2`）。本次 `0.1.2` 仅为适配 DSH 新版本、未新增功能（未发布开发版本，上一已发布版本为 `0.1.1`）。更旧的宿主没有已发布的适配版本：`0.3.0-rc.1` 尚无已发布的适配版本；仍在 DSH `0.2.x` 的可继续使用已发布的 `#v0.1.1`，该版本面向 DSH `0.2.2-rc.5` 区间（`engines.dsh` 为 `>=0.2.2-rc.5 <0.3.0`），不适用于 `0.3.0` 宿主。宿主升级到 `0.3.0-rc.2+` 后安装本版本 `0.1.2`；旧插件 `0.1.1` 不能在 `0.3.0` 宿主上加载。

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
# pinned version (recommended; the v0.1.2 tag will be created on release)
dsh plugin --profile <profile> add github:NewSpringWei/dsh-subagent-acp-ui#v0.1.2

# or follow main
dsh plugin --profile <profile> add github:NewSpringWei/dsh-subagent-acp-ui
```

Restart the instance after installing, then configure targets under "Plugins → ACP Subagents".

> **Compatibility**: `0.1.2` requires DSH `^0.3.0-rc.2` (`engines.dsh`; the six `@deepseek-ai/dsh-*` peer dependencies and `dsh.compatibility.dsh` are `^0.3.0-rc.2` as well). This `0.1.2` release is only a compatibility adaptation for the new DSH version, with no new features (unreleased development version; the last released version is `0.1.1`). No compatible release is available for older hosts: `0.3.0-rc.1` has no published compatible release yet, while DSH `0.2.x` users can continue using the released `#v0.1.1`, which targets the DSH `0.2.2-rc.5` range (`engines.dsh`: `>=0.2.2-rc.5 <0.3.0`) and does not support `0.3.0` hosts. After upgrading the host to `0.3.0-rc.2+`, install this `0.1.2` version; the older `0.1.1` plugin does not load on `0.3.0` hosts.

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
