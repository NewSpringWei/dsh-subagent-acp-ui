# Changelog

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
