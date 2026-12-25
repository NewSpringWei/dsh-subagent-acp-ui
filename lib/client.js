/**
 * Browser half of dsh-subagent-acp-ui: the Plugins-page configuration page.
 *
 * Loaded through the Web client module loader (`window.__ModuleLoader__.load`)
 * and registered into the Plugins page's `plugins.bundle.config` slot. Text
 * comes from the client `locale` service, so the page follows the UI language.
 *
 * Shape of the page:
 * - an entry-placement card with one live switch per surface (left sidebar,
 *   Settings nav row): every flip writes straight
 *   through and re-mounts that surface, so there is no save button;
 * - the list is read-only; each row shows the live availability dot (one
 *   handshake per target when the page opens, which costs no model tokens) and
 *   two buttons: edit and remove;
 * - adding or editing opens a modal with one field per row, a preset picker for
 *   the verified agents, and the test / save / cancel actions;
 * - nothing persists until save, and the modal's test runs against the draft.
 * - the same list panel also detects adapted agents installed on this machine:
 *   each can be added to the target list above, shows whether it is configured,
 *   and offers one-click upgrades through the Host's preset commands.
 * The same page renders as the sidebar panel and the Settings surfaces, where
 * the placement card is hidden (the mounts are created in `apply`).
 */
window.__ModuleLoader__.load({
  id: 'dsh-subagent-acp-ui',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports

    const React = require('react')
    const {
      Button, IconAgentPresetOutlineMedium, Input, Modal, StateDot, Switch, Tooltip,
    } = require('@deepseek-ai/dsh-client-ui-primitives')
    const h = React.createElement

    /** The bundle package name: the key `plugins.bundle.config` is addressed by. */
    const PACKAGE = 'dsh-subagent-acp-ui'
    /** Settings namespaces to try: the expanded entry id first, then the raw row id. */
    const NAMESPACES = ['include:subagent-acp-ui', 'subagent-acp-ui']
    /** Locale namespace for this plugin's copy. */
    const NS = 'dsh-subagent-acp-ui'
    /** The sidebar pair shares one id: the row id, the main panel key and the
     * panel slot all use it so the host can pair the two registrations. */
    const PANEL_ID = 'subagent-acp-ui'
    const PANEL_ORDER = 20

    /**
     * Verified agents ship as data in `adapters/agents.json` and are fetched
     * from `/acp-ui-presets`, so adding one is a data edit rather than a code
     * change. Each entry carries the whole launch contract — command, arguments,
     * and model delivery — because getting only the command right leaves the
     * model setting silently ineffective.
     */
    const CUSTOM_PRESET = { id: 'custom', label: '', name: '', command: '', args: ['acp'], env: {} }

    /** Normalize the fetched preset document into a preset list. */
    function presetsOf(document) {
      const agents = Array.isArray(document?.agents) ? document.agents : []
      return [...agents, CUSTOM_PRESET]
    }

    /** Simplified Chinese and English copy (Chinese first, English second). */
    const LOCALE = {
      zh: {
        summary: '配置多个 ACP 子智能体目标',
        title: 'ACP 子智能体',
        settingsTab: 'ACP 子智能体',
        surfaceRow: '显示在 设置 - ACP 子智能体',
        surfaceRowHint: '显示在 设置 - ACP 子智能体',
        surfaceTitle: '入口显示配置',
        surfaceSidebar: '显示在左侧边栏',
        surfaceLive: '切换后立即生效，无需保存。',
        surfacePending: '正在读取配置…',
        intro: '每个目标基于官方 ACP provider 注册一个子代理、一个 subagent_acp_<名称> 工具。子智能体在自己的进程与模型里执行，只返回最终答案。',
        add: '+ 添加',
        edit: '修改',
        remove: '删除',
        save: '保存', saving: '保存中…', cancel: '取消',
        saved: '已保存。',
        saveRejected: '保存被拒绝：配置可能已被其他页面修改，请重试。',
        saveFailed: '保存失败：',
        editorAddTitle: '添加 ACP 子智能体',
        editorEditTitle: '修改 ACP 子智能体',
        agentKindLabel: 'ACP 服务目标',
        agentKindHint: '选择已验证的 agent 会自动填好启动命令与模型传法，之后仍可修改。',
        agentKindLocked: '修改时不能更换服务目标。',
        agentKindCustom: '其他',
        installMethod: '安装方式',
        adaptSummary: '适配概要',
        browse: '浏览…', browsing: '选择中…', browseFailed: '选择文件失败：',
        nameLabel: '实例名称', commandLabel: '启动命令', argsLabel: '启动参数',
        modelLabel: '模型', permissionLabel: '权限请求应答', enabledLabel: '启用',
        fetchModels: '获取模型', fetchingModels: '获取中…',
        modelPlaceholder: '留空使用该 CLI 默认模型',
        modelFetchFailed: '获取模型失败：',
        modelCurrent: '当前生效：',
        modelDefault: 'CLI 默认',
        detailName: '实例名称用于 provider 名与委派工具 subagent_acp_<名称>；必须唯一。',
        detailCommand: '启动该 ACP agent 的命令。可用「浏览…」选择可执行文件。',
        detailArgs: '启动参数，空格分隔。可写 {model} 占位符。',
        detailModel: '全局固定模型：保存后每次委派都用它。打开弹窗时会自动握手一次列出可用模型。',
        detailPermission: '自动应答子 agent 的 session/request_permission：allow 自动允许，reject 拒绝（官方默认）。该请求由目标策略当场应答，不会上浮到主会话。',
        detailEnabled: '关闭后该目标不注册 provider 与工具，但配置保留。',
        phName: 'my-agent', phCommand: 'agent-cli', phArgs: 'acp',
        test: '测试', testing: '测试中…',
        testHint: '测试会真实调用一次模型（消耗少量 tokens）',
        testPassedTitle: '测试通过', testFailedTitle: '测试失败',
        testEmptyName: '请先填写实例名称再测试',
        testRequestFailed: '测试请求失败：',
        testDiag: '诊断',
        testStderr: 'CLI stderr（尾部）',
        testAskAgent: '把这段错误发到对话里，让主智能体基于原始错误与 stderr 分析原因。',
        noticeTitle: '提示',
        invalidEmpty: '请填写实例名称',
        invalidDup: '实例名称重复：{name}',
        invalidCommand: '请填写启动命令',
        empty: '还没有配置任何目标。点击「添加」开始。',
        loading: '正在读取配置…',
        unavailable: '配置不可用：命名空间未暴露。',
        missingService: '配置不可用：当前部署未暴露此插件的配置命名空间。',
        unnamed: '未命名目标', badgeOn: '已启用', badgeOff: '已禁用',
        enabledLabel: '启用状态',
        toggleEnable: '点击启用', toggleDisable: '点击禁用',
        optionOn: '启用', optionOff: '禁用',
        reachYes: '连接可达', reachNo: '连接不可用', reachChecking: '正在连接', reachUnknown: '正在连接', reachDisabled: '—',
        introLimit: '这是官方 ACP provider 的体验层：不支持调用时选模型、不支持续跑多轮、每次委派都会重新启动进程。',
        compatTitle: '兼容性', compatDsh: '当前 DSH 版本', compatPlugin: '插件验证版本',
        compatAcp: 'ACP 底座', compatAcpValue: '@deepseek-ai/dsh-subagent-acp（官方 provider）',
        compatLinks: '已验证 agent 的官方入口',
        agentsTitle: '已适配 Agent',
        agentsHint: '检测本机已安装的已适配 Agent；「添加」会直接写入上方列表并标为「已配置」，不会重复添加；「升级」调用对应 Agent 的更新命令。',
        agentsRefresh: '重新检测',
        agentsChecking: '读取中…',
        agentsMissing: '未安装',
        agentsNoVersion: '未配置版本命令',
        agentsVersionFailed: '版本读取失败',
        agentsAdd: '添加',
        agentsAdding: '添加中…',
        agentsConfigured: '已配置',
        agentsEmptyInstalled: '未检测到本机已安装的已适配 Agent。',
        agentsUpgrade: '升级',
        agentsUpgrading: '升级中…',
        agentsUpgradeTitle: '升级完成',
        agentsUpgradeFailed: '升级失败',
        agentsOutput: '命令输出（尾部）',
        versionLabel: '版本',
      },
      en: {
        summary: 'Configure multiple ACP subagent targets',
        title: 'ACP subagents',
        settingsTab: 'ACP subagents',
        surfaceRow: 'Shown in Settings - ACP subagents',
        surfaceRowHint: 'Shown in Settings - ACP subagents',
        surfaceTitle: 'Entry placement',
        surfaceSidebar: 'Shown in the left sidebar',
        surfaceLive: 'Applies immediately, no save needed.',
        surfacePending: 'Reading configuration…',
        intro: 'Each target registers one subagent and one subagent_acp_<name> tool on top of the official ACP provider. The child runs in its own process and model and returns only its final answer.',
        add: '+ Add',
        edit: 'Edit',
        remove: 'Remove',
        save: 'Save', saving: 'Saving…', cancel: 'Cancel',
        saved: 'Saved.',
        saveRejected: 'Save rejected: the configuration may have been changed from another page. Try again.',
        saveFailed: 'Save failed: ',
        editorAddTitle: 'Add ACP subagent',
        editorEditTitle: 'Edit ACP subagent',
        agentKindLabel: 'ACP target',
        agentKindHint: 'A verified agent preset fills in the launch command and model delivery; you can still edit them.',
        agentKindLocked: 'The target type cannot be changed while editing.',
        agentKindCustom: 'Custom',
        installMethod: 'Install method',
        adaptSummary: 'Adapter summary',
        browse: 'Browse…', browsing: 'Choosing…', browseFailed: 'File picker failed: ',
        nameLabel: 'Instance name', commandLabel: 'Launch command', argsLabel: 'Launch arguments',
        modelLabel: 'Model', permissionLabel: 'Permission requests', enabledLabel: 'Enabled',
        fetchModels: 'Fetch models', fetchingModels: 'Fetching…',
        modelPlaceholder: 'Leave empty to use the CLI default',
        modelFetchFailed: 'Fetching models failed: ',
        modelCurrent: 'In effect: ',
        modelDefault: 'CLI default',
        detailName: 'Used for the provider name and the subagent_acp_<name> tool; must be unique.',
        detailCommand: 'The command that starts this ACP agent. Use Browse… to pick the executable.',
        detailArgs: 'Launch arguments, space separated. A {model} placeholder is expanded.',
        detailModel: 'Global fixed model: every delegation uses it after save. Opening the dialog runs one handshake to list models.',
        detailPermission: 'Auto-answer the child session/request_permission: allow permits, reject refuses (the official default). The request is answered in place and never bubbles up to the main session.',
        detailEnabled: 'When off, the target registers no provider or tool but keeps its configuration.',
        phName: 'my-agent', phCommand: 'agent-cli', phArgs: 'acp',
        test: 'Test', testing: 'Testing…',
        testHint: 'Test sends one real prompt (a few tokens)',
        testPassedTitle: 'Test passed', testFailedTitle: 'Test failed',
        testEmptyName: 'Fill in the instance name before testing',
        testRequestFailed: 'Test request failed: ',
        testDiag: 'Diagnostic',
        testStderr: 'CLI stderr (tail)',
        testAskAgent: 'Send this error to the conversation so the main agent can analyse the raw error and stderr.',
        noticeTitle: 'Notice',
        invalidEmpty: 'Fill in the instance name',
        invalidDup: 'Duplicate instance name: {name}',
        invalidCommand: 'Fill in the launch command',
        empty: 'No targets configured yet. Click "Add" to start.',
        loading: 'Reading configuration…',
        unavailable: 'Configuration unavailable: namespace not exposed.',
        missingService: 'Configuration unavailable: this deployment does not expose the plugin configuration namespace.',
        unnamed: 'Unnamed target', badgeOn: 'Enabled', badgeOff: 'Disabled',
        enabledLabel: 'Enabled state',
        toggleEnable: 'Click to enable', toggleDisable: 'Click to disable',
        optionOn: 'Enable', optionOff: 'Disable',
        reachYes: 'reachable', reachNo: 'unreachable', reachChecking: 'connecting', reachUnknown: 'connecting', reachDisabled: '—',
        introLimit: 'This is an experience layer over the official ACP provider: no per-call model selection, no multi-turn continuation, and every delegation starts a fresh process.',
        compatTitle: 'Compatibility', compatDsh: 'Current DSH version', compatPlugin: 'Plugin verified against',
        compatAcp: 'ACP backend', compatAcpValue: '@deepseek-ai/dsh-subagent-acp (official provider)',
        compatLinks: 'Official entry points of the verified agents',
        agentsTitle: 'Adapted agents',
        agentsHint: 'Detects adapted agents installed on this machine. Add one directly to the list above; it becomes Configured and is not added twice. Upgrade runs the agent’s own update command.',
        agentsRefresh: 'Rescan',
        agentsChecking: 'Checking…',
        agentsMissing: 'Not installed',
        agentsNoVersion: 'No version command',
        agentsVersionFailed: 'Version check failed',
        agentsAdd: 'Add',
        agentsAdding: 'Adding…',
        agentsConfigured: 'Configured',
        agentsEmptyInstalled: 'No installed adapted agents detected on this machine.',
        agentsUpgrade: 'Upgrade',
        agentsUpgrading: 'Upgrading…',
        agentsUpgradeTitle: 'Upgrade finished',
        agentsUpgradeFailed: 'Upgrade failed',
        agentsOutput: 'Command output (tail)',
        versionLabel: 'Version',
      },
    }

    const MUTED = 'var(--dsw-alias-text-tertiary, rgba(128,128,128,0.8))'
    const BORDER = '1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.25))'
    const DANGER = 'var(--dsw-alias-state-danger, #c2413b)'
    const style = {
      root: { display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13 },
      // Sidebar panel page: match the host plugin manager's page insets
      // (--plugin-page-inset = clamp(24px, 4vw, 48px) inline, 28px top,
      // 48px bottom) so the plugin's own route is not glued to the edges.
      sidebarPage: {
        height: '100%', width: '100%', boxSizing: 'border-box',
        overflowY: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center',
        padding: '28px clamp(24px, 4vw, 48px) 48px',
      },
      sidebarColumn: { width: '100%', maxWidth: 960, display: 'flex', flexDirection: 'column' },
      // Entry points box: same frame as the target cards below, a title header
      // and one live switch per placement. No save button: every flip writes
      // through and re-mounts the affected surface immediately.
      surfaces: {
        border: BORDER, borderRadius: 10, padding: 14,
        background: 'var(--dsw-alias-bg-l1, transparent)',
        display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12,
      },
      surfaceHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
      surfaceTitle: { fontWeight: 600, fontSize: 13 },
      surfaceList: { display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 },
      surfaceItem: { display: 'inline-flex', alignItems: 'center', minWidth: 0 },
      flagRow: { display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 },
      flagLabel: { fontSize: 12, color: 'inherit', minWidth: 0 },
      surfaceHint: { fontSize: 11, color: MUTED },
      versionBadge: { fontSize: 11, color: MUTED, whiteSpace: 'nowrap' },
      header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
      title: { fontWeight: 600, fontSize: 14 },
      intro: { fontSize: 12, color: MUTED, marginTop: 4, lineHeight: 1.5, maxWidth: 760 },
      limit: { fontSize: 12, color: MUTED, lineHeight: 1.5, maxWidth: 620 },
      card: {
        border: BORDER, borderRadius: 10, padding: 14,
        background: 'var(--dsw-alias-bg-l1, transparent)',
      },
      cardHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
      cardTitle: { display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 },
      name: { fontWeight: 600, fontSize: 13 },
      typeBadge: {
        fontSize: 11, padding: '1px 7px', borderRadius: 999, border: BORDER,
        color: MUTED, whiteSpace: 'nowrap',
      },
      toggleBadge: {
        fontSize: 11, padding: '1px 7px', borderRadius: 999, border: BORDER,
        whiteSpace: 'nowrap', font: 'inherit', cursor: 'pointer',
        background: 'transparent', lineHeight: 1.6,
      },
      switchSlot: { marginLeft: 2 },
      summary: {
        display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10,
        marginTop: 12, fontSize: 12,
      },
      summaryItem: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
      summaryLabel: { color: MUTED, fontSize: 11 },
      summaryValue: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
      editor: { display: 'flex', flexDirection: 'column', gap: 12, width: '100%', boxSizing: 'border-box' },
      field: { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 },
      row: { display: 'flex', gap: 6, alignItems: 'center' },
      label: { fontSize: 12, color: MUTED },
      select: {
        width: '100%', boxSizing: 'border-box', height: 30, padding: '0 8px',
        border: BORDER, borderRadius: 6,
        background: 'var(--dsw-alias-bg-l2, transparent)', color: 'inherit', fontSize: 13,
      },
      empty: {
        border: '1px dashed var(--dsw-alias-border-l2, rgba(128,128,128,0.4))',
        borderRadius: 10, padding: '18px 14px', textAlign: 'center', color: MUTED, fontSize: 12,
      },
      footer: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
      testBox: {
        border: BORDER, borderRadius: 8, padding: 10, fontSize: 12,
        display: 'flex', flexDirection: 'column', gap: 6,
      },
      pre: {
        margin: 0, padding: 8, background: 'rgba(128,128,128,0.12)', borderRadius: 6,
        fontSize: 11, lineHeight: 1.5, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
        maxHeight: 160, overflow: 'auto',
      },
      ok: { fontSize: 12, color: 'var(--dsw-alias-state-positive, #2f8f4e)' },
      error: { fontSize: 12, color: DANGER },
      muted: { fontSize: 12, color: MUTED },
      presetInfo: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: 11, lineHeight: 1.6, color: MUTED },
      // The ACP subagent list and installed adapted-agent discovery share one
      // panel: configured targets stay on top, available presets below.
      listPanel: {
        border: BORDER, borderRadius: 10, padding: 14,
        background: 'var(--dsw-alias-bg-l1, transparent)',
        display: 'flex', flexDirection: 'column', gap: 8,
      },
      targetList: { display: 'flex', flexDirection: 'column' },
      targetRow: {
        display: 'flex', flexDirection: 'column',
        padding: '10px 2px', borderTop: '0.5px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.25))',
      },
      adaptedSection: {
        display: 'flex', flexDirection: 'column', gap: 8,
        paddingTop: 12, borderTop: '0.5px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.25))',
      },
      agentsHead: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
      agentList: { display: 'flex', flexDirection: 'column' },
      agentRow: {
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
        padding: '7px 2px', minHeight: 32,
        borderTop: '0.5px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.25))',
      },
      agentMain: { display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flexWrap: 'wrap' },
      agentVersion: { fontSize: 12, color: MUTED, whiteSpace: 'nowrap' },
      agentActions: { display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 },
      configuredBadge: {
        fontSize: 11, padding: '1px 7px', borderRadius: 999, border: BORDER,
        color: 'var(--dsw-alias-state-positive, #2f8f4e)', whiteSpace: 'nowrap', lineHeight: 1.6,
      },
      // Detail-page facts, mirroring the plugin manager's own source section.
      detailSection: { display: 'flex', flexDirection: 'column', gap: 12, marginTop: 32 },
      sectionTitle: { margin: 0, fontSize: 14, lineHeight: '20px', fontWeight: 500 },
      facts: { margin: 0 },
      factRow: {
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16,
        minHeight: 44, padding: '8px 2px',
        borderBottom: '0.5px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.25))',
      },
      factLabel: { flex: 'none', fontSize: 13, lineHeight: '20px', color: MUTED },
      factValue: { minWidth: 0, margin: 0, fontSize: 13, lineHeight: '20px', textAlign: 'end', overflowWrap: 'anywhere' },
      factCode: {
        padding: '2px 6px', borderRadius: 4,
        background: 'var(--dsw-alias-bg-module-platform, rgba(128,128,128,0.1))',
        fontFamily: 'var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)',
        fontSize: 12,
      },
    }

    /** A brand-new target with nothing filled in. */
    function emptyTarget() {
      return { name: '', presetId: '', command: '', args: ['acp'], model: '', permission: 'reject', env: {}, enabled: true }
    }

    /** Find one preset by id, falling back to the custom entry. */
    function presetOf(id, presets) {
      return presets.find(item => item.id === id) ?? CUSTOM_PRESET
    }

    /**
     * Shells and switches that carry no identity: a preset launched through one
     * of them says nothing about which agent runs behind it. CodeBuddy and
     * MiniMax both start via `cmd /c` on Windows, and matching the raw
     * `command` field alone mapped both to whichever preset came first.
     */
    const GENERIC_WORDS = new Set([
      'cmd', 'cmd.exe', 'powershell', 'powershell.exe', 'pwsh', 'pwsh.exe',
      'sh', 'bash', 'node', 'node.exe', 'npx',
    ])

    /** The word that names the agent behind a launch spec: command + args, shell prefix stripped. */
    function launchWord(command, args) {
      for (const part of [command, ...(Array.isArray(args) ? args : [])]) {
        const text = String(part ?? '').trim()
        // Skip model placeholders (`{model}`), flags (`--acp`, `-m`) and cmd switches (`/c`).
        if (text === '' || text.startsWith('{') || text.startsWith('-') || /^\/[A-Za-z]{1,2}$/.test(text)) continue
        const file = text.replace(/^["']+|["']+$/g, '')
        const cut = Math.max(file.lastIndexOf('/'), file.lastIndexOf('\\'))
        const word = (cut >= 0 ? file.slice(cut + 1) : file)
          .replace(/\.(exe|cmd|bat|ps1|com|js|cjs|mjs)$/i, '')
          .toLowerCase()
        if (word !== '' && !GENERIC_WORDS.has(word)) return word
      }
      return ''
    }

    /** Guess which preset a saved target came from, for the locked edit field. */
    function detectPreset(target, presets) {
      const word = launchWord(target.command, target.args)
      if (word === '') return 'custom'
      const found = presets.filter(item => item.id !== 'custom' && launchWord(item.command, item.args) === word)
      return found.length === 1 ? found[0].id : 'custom'
    }

    /** Explicit preset provenance (for generic commands such as node.exe), else command detection. */
    function presetIdOf(target, presets) {
      const explicit = typeof target?.presetId === 'string' ? target.presetId.trim() : ''
      return explicit !== '' ? explicit : detectPreset(target, presets)
    }

    /** A unique instance name for a preset added straight from the local list. */
    function presetTargetName(preset, targets) {
      const base = String(preset.name ?? preset.id ?? 'agent').trim() || 'agent'
      const used = new Set(targets.map(target => String(target.name ?? '')))
      let name = base
      let suffix = 2
      while (used.has(name)) {
        name = `${base}-${suffix}`
        suffix += 1
      }
      return name
    }

    /** Build a ready-to-save target from a built-in or online preset. */
    function targetFromPreset(preset, targets) {
      const env = preset.env !== null && typeof preset.env === 'object' && !Array.isArray(preset.env)
        ? { ...preset.env }
        : {}
      return {
        ...emptyTarget(),
        name: presetTargetName(preset, targets),
        presetId: preset.id,
        command: String(preset.command ?? ''),
        args: Array.isArray(preset.args) ? [...preset.args] : ['acp'],
        env,
      }
    }

    /** The round `!` mark whose hover tooltip carries an explanation. */
    function hintMark(detail) {
      return h(Tooltip, { label: detail, delayMs: 200, side: 'top' },
        h('span', {
          style: {
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 14, height: 14, borderRadius: 999, border: BORDER,
            fontSize: 10, color: MUTED, lineHeight: 1, flexShrink: 0,
          },
        }, '!'))
    }

    /** Field label; `detail` rides a hover tooltip. */
    function fieldLabel(label, detail) {
      if (detail === undefined) return h('span', { style: style.label }, label)
      return h('span', { style: { ...style.label, display: 'inline-flex', alignItems: 'center', gap: 4 } },
        label,
        hintMark(detail))
    }

    /** Labeled text field: the detail rides the label tooltip. */
    function textField(key, label, value, onChange, placeholder, detail) {
      return h('label', { key, style: style.field },
        fieldLabel(label, detail),
        h(Input, {
          value: value ?? '',
          placeholder: placeholder ?? '',
          onChange: event => onChange(event.target.value),
        }))
    }

    /** Labeled select field: the detail rides the label tooltip. */
    function selectField(key, label, value, choices, display, onChange, detail, disabled) {
      return h('label', { key, style: style.field },
        fieldLabel(label, detail),
        h('select', {
          value: value ?? choices[0], style: style.select, disabled: disabled === true,
          onChange: event => onChange(event.target.value),
        }, choices.map(choice => h('option', { key: choice, value: choice }, display(choice)))))
    }

    /** One label/value row in the detail-page facts list. */
    function factRow(key, label, value, asCode) {
      return h('div', { key, style: style.factRow },
        h('dt', { style: style.factLabel }, label),
        h('dd', { style: style.factValue },
          asCode === true ? h('code', { style: style.factCode }, String(value)) : value))
    }

    /** One read-only summary cell. */
    function summaryItem(label, value) {
      return h('div', { style: style.summaryItem },
        h('span', { style: style.summaryLabel }, label),
        h('span', { style: style.summaryValue, title: String(value ?? '') }, String(value ?? '')))
    }

    /** Availability state for the dot, from the last handshake and the manual switch. */
    function availabilityOf(target, status) {
      if (target.enabled === false) return 'warning'
      if (status === 'checking') return 'ongoing'
      if (status === 'error') return 'error'
      if (status === 'ok') return 'done'
      return 'idle'
    }

    /** Display label of the ACP service type this target points at. */
    function kindLabelOf(target, presets, t) {
      const preset = presets.find(item => item.id === presetIdOf(target, presets))
      return preset === undefined || preset.id === 'custom' ? t('agentKindCustom') : preset.label
    }

    /** One read-only target row with edit and remove actions. */
    function TargetRow(props) {
      const { t, target, probe, presets, toggling, onEdit, onRemove, onToggle } = props
      const status = probe?.status
      const enabled = target.enabled !== false
      // Show "display name (id)". The label is stored on the target when a
      // model is chosen; the probe name is only a fallback for older targets.
      const model = (() => {
        const configured = typeof target.model === 'string' ? target.model.trim() : ''
        const id = typeof probe?.currentValue === 'string' && probe.currentValue !== '' ? probe.currentValue : configured
        if (id === '') return t('modelDefault')
        const stored = typeof target.modelLabel === 'string' ? target.modelLabel.trim() : ''
        const probed = Array.isArray(probe?.models)
          ? probe.models.find(item => item.id === id || item.name === id)?.name
          : undefined
        const label = stored !== '' ? stored : (probed ?? '')
        return label !== '' && label !== id ? `${label}（${id}）` : id
      })()
      const kind = kindLabelOf(target, presets, t)
      const version = typeof probe?.agentInfo?.version === 'string' && probe.agentInfo.version !== ''
        ? probe.agentInfo.version
        : undefined
      const reachability = target.enabled === false
        ? t('reachDisabled')
        : status === 'checking'
          ? t('reachChecking')
          : status === 'error'
            ? t('reachNo')
            : status === 'ok' ? t('reachYes') : t('reachUnknown')
      const tooltip = [kind, version === undefined ? undefined : `${t('versionLabel')} ${version}`, reachability, enabled ? t('badgeOn') : t('badgeOff')]
        .filter(item => item !== undefined)
        .join('\n')
      return h('section', { style: style.targetRow, 'data-acp-target': target.name },
        h('div', { style: style.cardHead },
          h(Tooltip, { label: tooltip, delayMs: 200, side: 'top' },
            h('div', { style: style.cardTitle },
              h(StateDot, { state: availabilityOf(target, status) }),
              h('span', { style: style.name }, kind),
              version === undefined ? null : h('span', { style: style.versionBadge, 'data-target-version': target.name }, `v${version}`),
              h(Switch, {
                checked: enabled,
                onChange: next => onToggle(next),
                label: t('enabledLabel'),
                disabled: toggling === true,
                title: toggling ? t('saving') : (enabled ? t('toggleDisable') : t('toggleEnable')),
              }))),
          h('div', { style: { display: 'flex', gap: 6, alignItems: 'center' } },
            h(Button, { variant: 'outline', size: 'sm', onClick: () => onEdit() }, t('edit')),
            h(Button, {
              variant: 'outline', size: 'sm',
              style: { color: DANGER, borderColor: DANGER },
              onClick: () => onRemove(),
            }, t('remove')))),
        h('div', { style: style.summary },
          summaryItem(t('nameLabel'), target.name),
          summaryItem(t('modelLabel'), model),
          summaryItem(t('permissionLabel'), target.permission)))
    }

    /** One confirmation window for a test result or any failure. */
    function NoticeDialog(props) {
      const { t, notice, onClose } = props
      if (notice === null) return null
      const hasStderr = typeof notice.stderr === 'string' && notice.stderr !== ''
      const hasStdout = typeof notice.stdout === 'string' && notice.stdout !== ''
      return h(Modal, {
        open: true,
        onClose,
        title: notice.title,
        closeLabel: t('close'),
      },
        h('p', { style: { margin: 0, lineHeight: 1.6 } }, String(notice.body ?? '')),
        notice.stage === undefined
          ? null
          : h('p', { style: { margin: '8px 0 0', color: MUTED, fontSize: 12 } },
              `${t('testDiag')}: ${String(notice.stage)} · ${String(notice.ms ?? '')}ms`),
        hasStdout ? h('pre', { style: style.pre }, `${t('agentsOutput')}\n${notice.stdout}`) : null,
        hasStderr ? h('pre', { style: style.pre }, `${t('testStderr')}\n${notice.stderr}`) : null,
        notice.error && (notice.stage !== undefined || hasStderr)
          ? h('p', { style: { margin: '10px 0 0', color: MUTED } }, t('testAskAgent'))
          : null)
    }

    /** Modal editor: one field per row, preset picker, test / save / cancel. */
    function TargetEditor(props) {
      const { t, mode, initial, names, presets, onSave, onCancel } = props
      const [draft, setDraft] = React.useState(() => ({ ...emptyTarget(), ...initial }))
      const [kind, setKind] = React.useState(() => mode === 'edit' ? presetIdOf(initial, presets) : 'custom')
      const [models, setModels] = React.useState(null)
      const [currentModel, setCurrentModel] = React.useState(null)
      const [fetching, setFetching] = React.useState(false)
      const [browsing, setBrowsing] = React.useState(false)
      const [testing, setTesting] = React.useState(false)
      const [saving, setSaving] = React.useState(false)
      const [notice, setNotice] = React.useState(null)

      const update = patch => setDraft(current => ({ ...current, ...patch }))
      const locked = mode === 'edit'

      /** Report one failure in a confirmation window; the form never grows. */
      const reportError = (title, body) => setNotice({ error: true, title, body: String(body ?? '') })

      /** Probe this draft; fills the model list and the effective model. */
      const fetchModels = async () => {
        setFetching(true)
        try {
          const response = await fetch('/acp-ui-test', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ name: draft.name, target: draft }),
          })
          const result = await response.json()
          if (result?.ok === true) {
            const list = Array.isArray(result.models) ? result.models : []
            setModels(list)
            setCurrentModel(typeof result.currentValue === 'string' ? result.currentValue : null)
            // Persist the display name beside the id so the list can show
            // "name (id)" without probing again.
            const current = typeof draft.model === 'string' && draft.model.trim() !== ''
              ? draft.model.trim()
              : (typeof result.currentValue === 'string' ? result.currentValue : '')
            const match = list.find(item => item.id === current || item.name === current)
            if (match !== undefined && match.name !== '') update({ modelLabel: match.name })
          } else {
            setModels(null)
            setCurrentModel(null)
            reportError(t('modelFetchFailed'), result?.message)
          }
        } catch (error) {
          setModels(null)
          setCurrentModel(null)
          reportError(t('modelFetchFailed'), error instanceof Error ? error.message : String(error))
        } finally {
          setFetching(false)
        }
      }

      // Only an existing target auto-probes on open. A draft being added has no
      // complete launch contract yet, so an automatic handshake would fail and
      // just interrupt the form; there the model list loads on demand.
      const lastProbed = React.useRef('')
      React.useEffect(() => {
        if (mode !== 'edit') return undefined
        const command = String(draft.command ?? '').trim()
        if (command === '' || command === lastProbed.current) return undefined
        lastProbed.current = command
        const timer = setTimeout(() => { void fetchModels() }, 200)
        return () => clearTimeout(timer)
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [draft.command, mode])

      /** The model dropdown: fetched models plus the saved value. */
      const modelOptions = (() => {
        const list = Array.isArray(models) ? models.map(model => ({ id: model.id, name: model.name })) : []
        const current = typeof draft.model === 'string' ? draft.model.trim() : ''
        if (current !== '' && !list.some(model => model.id === current)) list.unshift({ id: current, name: current })
        return list
      })()

      // The CLI reports the effective model as an id; show its display name.
      const currentModelName = currentModel === null
        ? null
        : (modelOptions.find(model => model.id === currentModel || model.name === currentModel)?.name ?? currentModel)

      /** Pick a preset: fill the launch contract for verified agents. */
      const chooseKind = id => {
        if (locked) return
        setKind(id)
        const preset = presetOf(id, presets)
        if (id === 'custom') return
        setDraft(current => ({
          ...current,
          presetId: id === 'custom' ? '' : id,
          name: current.name === '' ? preset.name : current.name,
          command: preset.command,
          args: [...preset.args],
          env: { ...preset.env },
        }))
      }

      /** Native file picker on the host; the browser cannot read local paths. */
      const browse = async () => {
        setBrowsing(true)
        try {
          const response = await fetch('/acp-ui-browse', { method: 'POST' })
          const result = await response.json()
          if (result?.cancelled === true) return
          if (result?.ok === true && typeof result.path === 'string') update({ command: result.path })
          else reportError(t('browseFailed'), result?.message)
        } catch (error) {
          reportError(t('browseFailed'), error instanceof Error ? error.message : String(error))
        } finally {
          setBrowsing(false)
        }
      }

      /** Real end-to-end test against the draft; costs model tokens. */
      const test = async () => {
        if (String(draft.command ?? '').trim() === '') {
          reportError(t('noticeTitle'), t('invalidCommand'))
          return
        }
        setTesting(true)
        try {
          const response = await fetch('/acp-ui-test', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ mode: 'verify', name: draft.name, target: draft }),
          })
          const result = await response.json()
          setNotice({
            error: result?.ok !== true,
            title: result?.ok === true ? t('testPassedTitle') : t('testFailedTitle'),
            body: String(result?.message ?? ''),
            stage: result?.stage,
            stderr: result?.stderr,
            ms: result?.ms,
          })
        } catch (error) {
          reportError(t('testFailedTitle'), `${t('testRequestFailed')}${error instanceof Error ? error.message : String(error)}`)
        } finally {
          setTesting(false)
        }
      }

      /** Validate and hand the draft to the page for persistence. */
      const save = async () => {
        const name = String(draft.name ?? '').trim()
        if (name === '') { reportError(t('noticeTitle'), t('invalidEmpty')); return }
        if (names.includes(name)) { reportError(t('noticeTitle'), t('invalidDup').replace('{name}', name)); return }
        if (String(draft.command ?? '').trim() === '') { reportError(t('noticeTitle'), t('invalidCommand')); return }
        setSaving(true)
        try {
          const accepted = await onSave({ ...draft, name })
          if (accepted !== true) reportError(t('noticeTitle'), t('saveRejected'))
        } catch (error) {
          reportError(t('saveFailed'), error instanceof Error ? error.message : String(error))
        } finally {
          setSaving(false)
        }
      }

      const kindChoices = presets.map(preset => preset.id)
      // The preset carries how it was verified: install method plus a short
      // adapter summary. Both ride the field label's hover tooltip so the form
      // itself stays quiet (no inline hint blocks).
      const selectedPreset = presets.find(preset => preset.id === kind && preset.id !== 'custom')
      const presetDetail = selectedPreset === undefined
        ? undefined
        : [
            `${t('installMethod')}：${selectedPreset.installLabel ?? selectedPreset.install ?? ''}`,
            selectedPreset.installNote,
            selectedPreset.summary === undefined || selectedPreset.summary === ''
              ? undefined
              : `${t('adaptSummary')}：${selectedPreset.summary}`,
          ].filter(item => item !== undefined && item !== '').join('\n')

      return h(Modal, {
        open: true,
        onClose: onCancel,
        title: mode === 'edit' ? t('editorEditTitle') : t('editorAddTitle'),
        closeLabel: t('cancel'),
      },
        h('div', { style: style.editor },
          h('div', { key: 'kind', style: style.field },
            fieldLabel(t('agentKindLabel'), [locked ? t('agentKindLocked') : t('agentKindHint'), presetDetail].filter(item => item !== undefined).join('\n')),
            h('select', {
              value: kind, style: style.select, disabled: locked,
              onChange: event => chooseKind(event.target.value),
            }, kindChoices.map(id => h('option', { key: id, value: id }, id === 'custom' ? t('agentKindCustom') : (presets.find(preset => preset.id === id)?.label ?? id))))),
          textField('name', t('nameLabel'), draft.name, v => update({ name: v }), t('phName'), t('detailName')),
          h('div', { key: 'command', style: style.field },
            h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 } },
              fieldLabel(t('commandLabel'), t('detailCommand')),
              h(Button, {
                variant: 'ghost', size: 'sm', disabled: browsing,
                style: { whiteSpace: 'nowrap', flexShrink: 0, padding: '0 4px', height: 18, fontSize: 11 },
                onClick: browse,
              }, browsing ? t('browsing') : t('browse'))),
            h(Input, {
              value: draft.command ?? '',
              placeholder: t('phCommand'),
              onChange: event => update({ command: event.target.value }),
            })),
          textField('args', t('argsLabel'),
            Array.isArray(draft.args) ? draft.args.join(' ') : '',
            v => update({ args: v.trim() === '' ? [] : v.trim().split(/\s+/) }),
            t('phArgs'), t('detailArgs')),
          h('div', { key: 'model', style: style.field },
            h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 } },
              fieldLabel(t('modelLabel'), currentModelName === null
                ? t('detailModel')
                : `${t('detailModel')}\n${t('modelCurrent')}${currentModelName}`),
              h(Button, {
                variant: 'ghost', size: 'sm', disabled: fetching,
                style: { whiteSpace: 'nowrap', flexShrink: 0, padding: '0 4px', height: 18, fontSize: 11 },
                onClick: fetchModels,
              }, fetching ? t('fetchingModels') : t('fetchModels'))),
            h('select', {
              value: typeof draft.model === 'string' ? draft.model : '',
              style: style.select,
              onChange: event => {
                const selected = event.target.value
                const match = modelOptions.find(item => item.id === selected)
                update({ model: selected, modelLabel: selected === '' ? '' : (match?.name ?? selected) })
              },
            },
              h('option', { value: '' }, t('modelPlaceholder')),
              modelOptions.map(model => h('option', { key: model.id, value: model.id }, model.name)))),
          selectField('permission', t('permissionLabel'), draft.permission, ['allow', 'reject'], v => v,
            v => update({ permission: v }), t('detailPermission')),
          selectField('enabled', t('enabledLabel'), draft.enabled === false ? 'off' : 'on', ['on', 'off'],
            v => v === 'on' ? t('optionOn') : t('optionOff'),
            v => update({ enabled: v === 'on' }), t('detailEnabled')),
          h('div', { style: style.footer },
            h(Tooltip, { label: t('testHint'), delayMs: 200, side: 'top' },
              h(Button, { variant: 'outline', size: 'sm', disabled: testing, onClick: test }, testing ? t('testing') : t('test'))),
            h('div', { style: { flex: 1 } }),
            h(Button, { variant: 'ghost', size: 'sm', disabled: saving, onClick: onCancel }, t('cancel')),
            h(Button, { variant: 'primary', size: 'sm', disabled: saving, onClick: save }, saving ? t('saving') : t('save')))),
        h(NoticeDialog, { t, notice, onClose: () => setNotice(null) }))
    }

    /** Pick the first settings form the Host actually serves. */
    function pickForm(forms) {
      if (!Array.isArray(forms)) return undefined
      return forms.find(form => form !== undefined && form.getSnapshot().status !== 'unavailable') ?? forms[0]
    }

    /** One placement switch: the host Switch followed by its label. */
    function FlagRow(props) {
      const { label, checked, disabled, onChange } = props
      return h('div', { style: style.flagRow },
        h(Switch, {
          checked: checked === true,
          disabled: disabled === true,
          label,
          onChange: next => onChange(next),
        }),
        h('span', { style: style.flagLabel }, label))
    }

    /** Replace a {name} placeholder. */
    function fill(template, values) {
      let text = template
      for (const [key, value] of Object.entries(values)) text = text.split(`{${key}}`).join(String(value))
      return text
    }

    /** Render a `{ command, args }` spec for a button tooltip. */
    function commandText(spec) {
      if (spec === null || typeof spec !== 'object') return ''
      return [spec.command, ...(Array.isArray(spec.args) ? spec.args : [])].filter(part => part !== undefined && part !== '').join(' ')
    }

    /**
     * Installed adapted-agent discovery inside the ACP subagent list panel:
     * live CLI version per locally installed preset, direct add to the target
     * list above, configured state and one-click upgrade. The Host runs only a
     * preset's own update command, never a browser-provided command.
     */
    function AdaptedAgents(props) {
      const { t, presets, targets, onAdd, onUpgraded } = props
      const agents = presets.filter(preset => preset.id !== 'custom' && preset.versionCommand !== undefined)
      const agentsKey = agents.map(preset => preset.id).join('\n')
      const [statuses, setStatuses] = React.useState(null)
      const [checking, setChecking] = React.useState(false)
      const [busy, setBusy] = React.useState(null)
      const [adding, setAdding] = React.useState(null)
      const [notice, setNotice] = React.useState(null)
      const [revision, setRevision] = React.useState(0)

      React.useEffect(() => {
        if (agentsKey === '') return undefined
        let cancelled = false
        setChecking(true)
        fetch('/acp-ui-agent-status')
          .then(response => response.json())
          .then(result => {
            if (cancelled) return
            if (result?.ok !== true || !Array.isArray(result.agents)) throw new Error(result?.message ?? 'status request failed')
            setStatuses(Object.fromEntries(result.agents.map(item => [item.id, item])))
          })
          .catch(() => {
            if (cancelled) return
            setStatuses(Object.fromEntries(agents.map(preset => [preset.id, { status: 'error', message: t('agentsVersionFailed') }])))
          })
          .finally(() => { if (!cancelled) setChecking(false) })
        return () => { cancelled = true }
        // Presets arrive asynchronously; only their identities require a new query.
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [agentsKey, revision])

      if (agents.length === 0) return null

      const versionLabel = state => {
        if (state === undefined) return t('agentsChecking')
        if (state.status === 'ok') return `v${state.version}`
        if (state.status === 'missing') return t('agentsMissing')
        if (state.status === 'unavailable') return t('agentsNoVersion')
        return t('agentsVersionFailed')
      }

      const upgrade = async preset => {
        if (busy !== null || adding !== null) return
        setBusy(preset.id)
        try {
          const response = await fetch('/acp-ui-agent-upgrade', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ id: preset.id }),
          })
          const result = await response.json()
          setNotice({
            error: result?.ok !== true,
            title: result?.ok === true ? t('agentsUpgradeTitle') : t('agentsUpgradeFailed'),
            body: String(result?.message ?? ''),
            stdout: result?.stdout,
            stderr: result?.stderr,
          })
          if (result?.ok === true && onUpgraded !== undefined) onUpgraded()
        } catch (error) {
          setNotice({
            error: true,
            title: t('agentsUpgradeFailed'),
            body: error instanceof Error ? error.message : String(error),
          })
        } finally {
          setBusy(null)
          setRevision(value => value + 1)
        }
      }

      const add = async preset => {
        if (adding !== null || busy !== null || onAdd === undefined) return
        setAdding(preset.id)
        try {
          await onAdd(preset)
        } catch (error) {
          setNotice({
            error: true,
            title: t('noticeTitle'),
            body: error instanceof Error ? error.message : String(error),
          })
        } finally {
          setAdding(null)
        }
      }

      // Detection describes this machine: only presets that are installed (or
      // whose installed CLI could not answer) stay in the list once known.
      const visibleAgents = statuses === null
        ? agents
        : agents.filter(preset => {
            const state = statuses[preset.id]
            return state === undefined || (state.status !== 'missing' && state.status !== 'unavailable')
          })

      return h(React.Fragment, null,
        h('div', { style: style.adaptedSection, 'data-acp-agents': 'inventory' },
          h('div', { style: style.agentsHead },
            h('div', null,
              h('div', { style: style.surfaceTitle }, t('agentsTitle')),
              h('div', { style: style.intro }, t('agentsHint'))),
            h(Button, {
              variant: 'outline', size: 'sm',
              disabled: busy !== null || adding !== null || checking,
              onClick: () => setRevision(value => value + 1),
            }, checking ? t('agentsChecking') : t('agentsRefresh'))),
          visibleAgents.length === 0
            ? h('div', { style: style.muted, 'data-agents-empty': 'true' }, t('agentsEmptyInstalled'))
            : h('div', { style: style.agentList },
                visibleAgents.map(preset => {
                  const state = statuses?.[preset.id]
                  const installed = state !== undefined && state.status !== 'missing' && state.status !== 'unavailable'
                  const disabled = busy !== null || adding !== null || !installed || checking
                  const configured = targets.some(target => presetIdOf(target, presets) === preset.id)
                  const upgradeText = [preset.upgradeCommand?.command, ...(Array.isArray(preset.upgradeCommand?.args) ? preset.upgradeCommand.args : [])]
                    .filter(part => part !== undefined && part !== '')
                    .join(' ')
                  const addAction = configured
                    ? h('span', {
                        'data-agent-configured': 'true',
                        style: style.configuredBadge,
                      }, t('agentsConfigured'))
                    : h(Button, {
                        variant: 'primary', size: 'sm',
                        'data-agent-add': preset.id,
                        disabled,
                        onClick: () => { void add(preset) },
                      }, adding === preset.id ? t('agentsAdding') : t('agentsAdd'))
                  const upgradeAction = preset.upgradeCommand === undefined ? null : h(Button, {
                    variant: 'outline', size: 'sm',
                    'data-agent-upgrade': preset.id,
                    disabled,
                    title: busy === preset.id ? t('agentsUpgrading') : upgradeText,
                    onClick: () => { void upgrade(preset) },
                  }, busy === preset.id ? t('agentsUpgrading') : t('agentsUpgrade'))
                  return h('div', {
                    key: preset.id, 'data-agent': preset.id,
                    'data-agent-state': configured ? 'configured' : 'available',
                    style: style.agentRow,
                  },
                    h('div', { style: style.agentMain },
                      h('span', { style: style.name }, preset.label ?? preset.id),
                      h('span', {
                        'data-agent-version': preset.id,
                        style: style.agentVersion,
                        title: state?.message ?? commandText(preset.versionCommand),
                      }, versionLabel(state))),
                    h('div', { style: style.agentActions }, addAction, upgradeAction))
                }))),
        h(NoticeDialog, { t, notice, onClose: () => setNotice(null) }))
    }

    /** The page: read-only list, modal editor, live availability dots. */
    function ConfigPage(props) {
      const { view, forms, t, remote, rpcNamespaces, showSurfaces = true, saveFlag } = props
      const form = pickForm(forms)
      const [snapshot, setSnapshot] = React.useState(() => form === undefined ? undefined : form.getSnapshot())
      React.useEffect(() => {
        if (form === undefined) return undefined
        const sync = () => setSnapshot(form.getSnapshot())
        sync()
        return form.subscribe(sync)
      }, [form])
      const [probes, setProbes] = React.useState({})
      const [probeNonce, setProbeNonce] = React.useState(0)
      const [editing, setEditing] = React.useState(null)
      const [notice, setNotice] = React.useState(null)
      const [presets, setPresets] = React.useState(() => presetsOf(null))
      const [toggling, setToggling] = React.useState(null)
      const rootRef = React.useRef(null)
      // Where this page is reachable from. The flags come straight from the
      // resolved section and every switch writes through: no draft, no save
      // button, so an untouched page always shows the Host value exactly.
      // These hooks stay above the render gate so every render runs the same
      // hook order even while the form snapshot is still loading.
      const ready = snapshot !== undefined && snapshot.status === 'ready'
      const flagOn = field => {
        const value = snapshot?.value
        if (value === undefined) return false
        if (field === 'showSidebarEntry') return value.showSidebarEntry !== false
        if (field === 'showSettingsRow') return value.showSettingsRow !== false
        return value.showSettingsRow !== false
      }
      const [flagBusy, setFlagBusy] = React.useState('')
      // The Host keeps one scroll container per detail surface. Opening this
      // page after a taller plugin page left it scrolled past the top, which
      // made the list appear to start mid-way; park every scrollable ancestor
      // at the top once, on mount, when the page really renders.
      React.useEffect(() => {
        if (view !== 'page' || rootRef.current === null) return
        let node = rootRef.current.parentElement
        while (node !== null && node !== document.body) {
          if (node.scrollHeight > node.clientHeight + 4) node.scrollTop = 0
          node = node.parentElement
        }
      }, [view])
      // Verified-agent presets live in adapters/agents.json; load them once so
      // adding a preset stays a data edit.
      React.useEffect(() => {
        let cancelled = false
        const load = async () => {
          try {
            const response = await fetch('/acp-ui-presets')
            const document = await response.json()
            if (!cancelled) setPresets(presetsOf(document))
          } catch {
            // The custom entry remains usable when the preset file is missing.
          }
        }
        void load()
        return () => { cancelled = true }
      }, [])

      const targets = Array.isArray(snapshot?.value?.targets) ? snapshot.value.targets : []
      const signature = JSON.stringify(targets)

      // One handshake per saved target when the page opens (or the list
      // changes): free, and it feeds both the availability dot and the model
      // display name, so the row never shows a raw model id. Probes run in
      // parallel so six targets finish in one slow handshake, not the sum.
      React.useEffect(() => {
        let cancelled = false
        // Every row starts grey ("checking") and flips as its handshake lands.
        setProbes(Object.fromEntries(targets.map(item => [item.name, { status: 'checking' }])))
        const probeOne = async (target) => {
          let entry = { status: 'error' }
          try {
            const response = await fetch('/acp-ui-test', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ name: target.name, target }),
            })
            const result = await response.json()
            entry = result?.ok === true
              ? {
                  status: 'ok',
                  models: Array.isArray(result.models) ? result.models : [],
                  currentValue: typeof result.currentValue === 'string' ? result.currentValue : undefined,
                  agentInfo: result.agentInfo,
                }
              : { status: 'error' }
          } catch {
            entry = { status: 'error' }
          }
          if (cancelled) return
          setProbes(current => ({ ...current, [target.name]: entry }))
        }
        if (targets.length > 0) void Promise.all(targets.map(probeOne))
        return () => { cancelled = true }
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [signature, probeNonce])

      if (view === 'summary') return t('summary')
      if (view !== 'page') return null
      if (form === undefined) return h('p', { style: style.muted }, t('missingService'))
      // Never render the placement checkboxes from guessed defaults: until the
      // form holds a resolved section the page cannot know the real flags, and a
      // stale "looks checked" state is exactly what the checkboxes must not show.
      if (snapshot === undefined || snapshot.status === 'loading') return h('p', { style: style.muted }, t('loading'))
      if (snapshot.status === 'unavailable') return h('p', { style: style.muted }, t('unavailable'))

      /**
       * Write through the form first: `ConfigForm.mutate` owns the revision
       * fence, updates the describe mirror from the Host's answer, and therefore
       * refreshes this component's snapshot and every `subscribe` in `apply()`.
       * A direct `remote.settings.mutate` call would land the value but leave
       * the mirror stale, so the checkbox and the registered slots would keep
       * their old state. The RPC stays as a fallback when no form is mounted.
       */
      const submit = async ops => {
        if (form !== undefined) {
          try {
            if (await form.mutate(ops)) return { ok: true }
          } catch { /* fall through to the RPC and report its reason */ }
        }
        const candidates = Array.isArray(rpcNamespaces) ? rpcNamespaces : []
        if (remote === undefined || candidates.length === 0) return { ok: false, reason: t('missingService') }
        let reason = t('missingService')
        for (const namespace of candidates) {
          try {
            const response = await remote.settings.mutate(namespace, ops, undefined)
            if (response?.ok === false) {
              reason = response.error?.message ?? 'rejected'
              continue
            }
            return { ok: true }
          } catch (error) {
            reason = error?.message ?? error?.error?.message ?? String(error)
          }
        }
        return { ok: false, reason }
      }

      /** Show one failed write and answer whether it landed. */
      const report = result => {
        if (result.ok !== true) {
          setNotice({ error: true, title: t('noticeTitle'), body: `${t('saveRejected')}［${result.reason}］` })
        }
        return result.ok === true
      }

      /** Write the whole list. */
      const persist = async next => report(await submit([{ op: 'set', path: ['targets'], value: next }]))

      const saveDraft = async draft => {
        const index = editing?.index ?? -1
        const next = index < 0 ? [...targets, draft] : targets.map((item, i) => i === index ? draft : item)
        const accepted = await persist(next)
        if (accepted) setEditing(null)
        return accepted
      }

      /** Add an installed adapted agent straight into the configured list. */
      const addPreset = async preset => {
        if (targets.some(target => presetIdOf(target, presets) === preset.id)) return true
        return persist([...targets, targetFromPreset(preset, targets)])
      }

      const removeTarget = async index => {
        await persist(targets.filter((_, i) => i !== index))
      }

      /** Flip one target's enabled flag in place; the editor keeps its dropdown. */
      const toggleEnabled = async (index, next) => {
        const target = targets[index]
        if (target === undefined) return
        setToggling(target.name)
        try {
          const updated = targets.map((item, i) => i === index ? { ...item, enabled: next } : item)
          await persist(updated)
        } finally {
          setToggling(null)
        }
      }

      const editingTarget = editing === null ? null : (editing.index < 0 ? emptyTarget() : (targets[editing.index] ?? emptyTarget()))

      /**
       * Flip one placement flag. The Host write refreshes the describe mirror,
       * which updates this snapshot and re-mounts the surfaces in `apply`, so
       * the page and the real navigation change together with no save step.
       */
      const toggleFlag = async (field, next) => {
        if (saveFlag === undefined) return
        setFlagBusy(field)
        try {
          const result = await saveFlag(field, next)
          if (result.ok !== true) {
            setNotice({ error: true, title: t('noticeTitle'), body: `${t('saveFailed')}［${result.reason ?? ''}］` })
          }
        } finally {
          setFlagBusy('')
        }
      }

      return h('div', { ref: rootRef, style: style.root },
        // Placement belongs to the plugin's own page only: a Settings mount or
        // the sidebar panel would let the user hide the surface they are on.
        // The card sits above the title, headed by the section name, with one
        // live switch per placement and no save button.
        showSurfaces === false ? null : h('div', { style: style.surfaces },
          h('div', { style: style.surfaceHead },
            h('div', { style: style.surfaceTitle }, t('surfaceTitle'))),
          h('div', { style: style.surfaceList },
            h(FlagRow, {
              label: t('surfaceSidebar'),
              checked: flagOn('showSidebarEntry'),
              disabled: !ready || flagBusy !== '',
              onChange: next => toggleFlag('showSidebarEntry', next),
            }),
            h(FlagRow, {
              label: t('surfaceRow'),
              checked: flagOn('showSettingsRow'),
              disabled: !ready || flagBusy !== '',
              onChange: next => toggleFlag('showSettingsRow', next),
            })),
          h('div', { style: style.surfaceHint }, ready ? t('surfaceLive') : t('surfacePending'))),
        h('section', { style: style.listPanel, 'data-acp-panel': 'list' },
          h('div', { style: style.header },
            h('div', null,
              h('div', { style: style.title }, t('title'))),
            h(Button, { variant: 'outline', size: 'sm', onClick: () => setEditing({ index: -1 }) }, t('add'))),
          targets.length === 0
            ? h('div', { style: style.empty }, t('empty'))
            : h('div', { style: style.targetList }, targets.map((target, index) => h(TargetRow, {
                key: `${target.name}-${index}`,
                t, target,
                probe: probes[target.name],
                presets,
                toggling: toggling === target.name,
                onEdit: () => setEditing({ index }),
                onRemove: () => removeTarget(index),
                onToggle: next => toggleEnabled(index, next),
              }))),
          h(AdaptedAgents, {
            t,
            presets,
            targets,
            onAdd: addPreset,
            onUpgraded: () => setProbeNonce(value => value + 1),
          })),
        editingTarget === null ? null : h(TargetEditor, {
          t,
          mode: editing.index < 0 ? 'add' : 'edit',
          initial: editingTarget,
          names: targets.filter((_, i) => i !== editing.index).map(item => item.name),
          presets,
          onSave: saveDraft,
          onCancel: () => setEditing(null),
        }),
        h(NoticeDialog, { t, notice, onClose: () => setNotice(null) }))
    }

    /**
     * Detail-page section: versions the plugin runs against, plus the official
     * entry points of the verified agents. Mirrors the plugin manager's own
     * facts list so the two sections read as one page.
     */
    function CompatibilitySection(props) {
      const { subject, t } = props
      const [agents, setAgents] = React.useState([])
      // The official entry points ride the same data file as the presets, so a
      // new verified agent updates both the picker and this list.
      React.useEffect(() => {
        let cancelled = false
        const load = async () => {
          try {
            const response = await fetch('/acp-ui-presets')
            const document = await response.json()
            if (!cancelled) setAgents(Array.isArray(document?.agents) ? document.agents : [])
          } catch {
            // The list stays empty; the compatibility facts still render.
          }
        }
        void load()
        return () => { cancelled = true }
      }, [])
      if (subject === undefined || subject.kind !== 'bundle' || subject.pkg?.name !== PACKAGE) return null
      const boot = typeof window === 'undefined' ? undefined : window.__DSH_BOOT__
      const version = boot?.release?.version ?? 'unknown'
      const commit = boot?.release?.commit
      const links = agents.filter(agent => typeof agent.homepage === 'string' && agent.homepage !== '')
      return h('section', { style: style.detailSection },
        h('h4', { style: style.sectionTitle }, t('compatTitle')),
        h('dl', { style: style.facts },
          factRow('dsh', t('compatDsh'), commit === undefined ? version : `${version} (${commit})`, true),
          factRow('plugin', t('compatPlugin'), 'dsh 0.3.0-rc.5', true),
          factRow('acp', t('compatAcp'), t('compatAcpValue')),
          links.map(link => factRow(link.id ?? link.homepage, link.label,
            h('a', {
              href: link.homepage,
              target: '_blank',
              rel: 'noreferrer',
              style: { color: 'inherit' },
            }, link.homepage)))))
    }

    /**
     * The page as a panel surface (Settings nav row and the sidebar panel
     * both render this): the placement card belongs to the plugin page only,
     * so panel mounts hide it.
     */
    function SettingsTab(props) {
      return h(ConfigPage, { ...props, view: 'page', showSurfaces: false })
    }

    /**
     * The plugin's own sidebar route. The host's plugin pages inset their
     * content from the frame; this page reproduces those page insets so the
     * left navigation entry lands on a properly padded page instead of text
     * touching both edges. The Settings mounts keep their own dialog padding.
     */
    function SidebarPage(props) {
      return h('div', { style: style.sidebarPage },
        h('div', { style: style.sidebarColumn },
          h(ConfigPage, { ...props, view: 'page', showSurfaces: false })))
    }

    /**
     * Sidebar row icon: the medium Agent-preset glyph (three agents), the same
     * glyph the Settings shell resolves for its built-in Agent-presets entry.
     * Props: host-sized size, currentColor.
     */
    function AcpIcon(props) {
      return h(IconAgentPresetOutlineMedium, { size: props.size ?? 16 })
    }

    /** Sprite symbol id of the medium Agent-preset glyph (ui-theme publishes it). */
    const NAV_ICON_SYMBOL = '#dsw-icon-agent-preset-outline-medium'
    /** Sprite symbol id the Settings shell uses for sections without a glyph. */
    const DEFAULT_NAV_SYMBOL = '#dsw-icon-settings-outline-medium'

    /** Original nav-row glyph markup, restored when the plugin disposes. */
    const NAV_ICON_RESTORE = new WeakMap()

    /**
     * The Settings shell picks each nav row's glyph from the section id
     * (ui-settings-general `navIcon`: known ids get their glyph, unknown ids
     * fall back to the settings gear) and the section contract carries no icon
     * option, so a plugin cannot style that row at registration time. This
     * swaps the glyph markup of only our own nav row — the button inside the
     * Settings dialog whose text is our title — for the Agent-preset glyph the
     * sidebar entry uses, so both surfaces share one icon. Scoped to the
     * dialog, re-applied after host re-renders (throttled), restored on
     * dispose.
     */
    function patchSettingsNavIcon(ctx, t) {
      return ctx.effect(() => {
        if (typeof document === 'undefined') return () => {}
        const label = () => t('title')
        const findNavSvg = () => {
          const dialog = document.querySelector('[role=dialog]')
          if (dialog === null) return undefined
          for (const button of dialog.querySelectorAll('button')) {
            if ((button.innerText || '').trim() !== label()) continue
            const svg = button.querySelector('svg')
            if (svg !== null) return svg
          }
          return undefined
        }
        /** Agent-preset glyph markup: clone our own sidebar glyph when visible. */
        const sourceInner = () => {
          for (const button of document.querySelectorAll('button')) {
            if ((button.getAttribute('aria-label') || '') !== label()) continue
            const svg = button.querySelector('svg')
            if (svg !== null && svg.innerHTML !== '') return svg.innerHTML
          }
          const symbol = document.getElementById('dsw-icon-agent-preset-outline-medium')
          return symbol === null ? '' : symbol.innerHTML
        }
        const patch = svg => {
          const source = sourceInner()
          if (source === '' || svg.innerHTML === source) return
          const use = svg.querySelector('use')
          const spriteSymbol = document.getElementById('dsw-icon-agent-preset-outline-medium')
          if (use !== null && spriteSymbol !== null) {
            if (use.getAttribute('href') !== NAV_ICON_SYMBOL) use.setAttribute('href', NAV_ICON_SYMBOL)
            if (use.getAttribute('xlink:href') !== null) use.setAttribute('xlink:href', NAV_ICON_SYMBOL)
            return
          }
          if (!NAV_ICON_RESTORE.has(svg)) NAV_ICON_RESTORE.set(svg, svg.innerHTML)
          svg.innerHTML = source
        }
        const apply = () => {
          const svg = findNavSvg()
          if (svg !== undefined) patch(svg)
        }
        apply()
        if (typeof MutationObserver === 'undefined') return () => {}
        let queued = 0
        const observer = new MutationObserver(() => {
          if (queued !== 0) return
          queued = setTimeout(() => {
            queued = 0
            apply()
          }, 50)
        })
        observer.observe(document.body, { childList: true, subtree: true })
        return () => {
          if (queued !== 0) clearTimeout(queued)
          observer.disconnect()
          const svg = findNavSvg()
          if (svg === undefined || !NAV_ICON_RESTORE.has(svg)) return
          svg.innerHTML = NAV_ICON_RESTORE.get(svg)
          NAV_ICON_RESTORE.delete(svg)
        }
      })
    }

    /** Cordis service dependencies of the browser half. */
    const inject = ['slots', 'configForms', 'locale', 'remote', 'remote.settings']

    /**
     * Register the plugin's configuration page and detail section.
     * @param ctx - the browser plugin context.
     */
    function apply(ctx) {
      let t = key => key
      if (ctx.locale !== undefined) {
        ctx.effect(() => ctx.locale.register(NS, LOCALE))
        t = ctx.locale.bind(NS)
      }
      const forms = NAMESPACES.map(namespace => ctx.configForms.get(namespace))
      /**
       * The config form may register after apply() runs, and the first
       * namespace (`include:<patch-id>`) resolves to a placeholder controller
       * that turns unavailable once the describe mirror is in. Re-pick on every
       * call: caching the first pick froze the surface bootstrap on the
       * placeholder, so the sidebar / settings entries never mounted.
       */
      const liveForm = () => pickForm(forms)
      /**
       * Namespaces differ by surface: the client's config forms are keyed by the
       * loader entry id (`include:<patch-id>`), while the Host settings service
       * resolves the profile entry id (no prefix, and possibly the package name).
       * Every RPC attempt walks this list until one entry exists.
       */
      const rpcNamespaces = [...new Set([
        ...NAMESPACES.map(namespace => namespace.replace(/^include:/, '')),
        PACKAGE,
        `dsh-${PACKAGE}`,
      ])]
      /**
       * One write path for both the target list and the surface flags: the form
       * controller owns the revision fence and refreshes the describe mirror,
       * and the Host RPC stays as a fallback when no form is mounted.
       */
      const writeConfig = async ops => {
        const current = liveForm()
        if (current !== undefined) {
          try {
            if (await current.mutate(ops)) return { ok: true }
          } catch { /* fall through and report the RPC's reason */ }
        }
        if (ctx.remote?.settings === undefined) return { ok: false, reason: 'settings service unavailable' }
        let reason = 'settings service unavailable'
        for (const namespace of rpcNamespaces) {
          try {
            const response = await ctx.remote.settings.mutate(namespace, ops, undefined)
            if (response?.ok === false) {
              reason = response.error?.message ?? 'rejected'
              continue
            }
            return { ok: true }
          } catch (error) {
            reason = String(error?.message ?? error)
          }
        }
        return { ok: false, reason }
      }
      /**
       * Two placement flags drive two surfaces: the sidebar row and the
       * Settings nav row (settings.section). At startup the config form can
       * register after apply() and its snapshot stays empty until the Host
       * describe lands, so nothing is mounted until the flags are actually
       * known: mounting on the schema default made entries appear even though
       * the profile had them off.
       */
      let surfaceSidebar = false
      let surfaceRow = false
      let flagsReady = false
      const readFlags = () => {
        const current = liveForm()
        const snapshot = current === undefined ? undefined : current.getSnapshot()
        const value = snapshot?.value
        if (value === undefined) return false
        surfaceSidebar = value.showSidebarEntry !== false
        surfaceRow = value.showSettingsRow !== false
        return true
      }
      /** Which flag drives a surface. */
      const flagWant = field => field === 'showSidebarEntry' ? surfaceSidebar : surfaceRow
      /** Live re-mount hooks, one per surface, keyed by surface name. */
      const slotSyncs = new Map()
      /**
       * Register one surface. The sidebar needs two slots (its row and the main
       * panel keyed by the same id) so both are created and disposed together;
       * every other placement is a single list slot.
       */
      const registerEntry = name => {
        if (name === 'sidebar') {
          const page = ctx.slots.inject('main', () => ctx.slots.register({
            name: 'main',
            key: PANEL_ID,
            locale: NS,
            inject: pageFace,
          }, SidebarPage))
          const row = ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
            name: 'sidebar.panellist',
            id: PANEL_ID,
            order: PANEL_ORDER,
            locale: NS,
            label: () => t('title'),
          }, AcpIcon))
          return () => {
            page()
            row()
          }
        }
        return ctx.slots.inject(name, () => ctx.slots.register({
          name,
          id: PACKAGE,
          order: PANEL_ORDER,
          label: () => t('settingsTab'),
          locale: NS,
          inject: pageFace,
        }, SettingsTab))
      }
      const mountEntry = (name, field) => {
        let dispose = null
        const sync = () => {
          const want = flagsReady && flagWant(field)
          if (want && dispose === null) {
            dispose = registerEntry(name)
          } else if (!want && dispose !== null) {
            dispose()
            dispose = null
          }
        }
        slotSyncs.set(name, sync)
        sync()
        return () => {
          slotSyncs.delete(name)
          if (dispose !== null) {
            dispose()
            dispose = null
          }
        }
      }
      /** Re-sync every placement after a write; flipping a switch re-mounts. */
      const refreshSurfaces = () => {
        for (const sync of slotSyncs.values()) sync()
      }
      /** Persist one placement flag, then re-mount so the real navigation follows. */
      const saveFlag = async (field, next) => {
        const result = await writeConfig([{ op: 'set', path: [field], value: next }])
        if (result.ok) {
          if (field === 'showSidebarEntry') surfaceSidebar = next
          else if (field === 'showSettingsRow') surfaceRow = next
          flagsReady = true
          refreshSurfaces()
        }
        return result
      }
      const pageFace = () => ({
        forms, t, namespaces: NAMESPACES, rpcNamespaces, remote: ctx.remote, saveFlag,
      })
      ctx.effect(() => ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
        name: 'plugins.bundle.config',
        key: PACKAGE,
        inject: pageFace,
      }, ConfigPage)))
      ctx.effect(() => ctx.slots.inject('plugins.detail.section', () => ctx.slots.register({
        name: 'plugins.detail.section',
        id: 'compatibility',
        order: 100,
        inject: () => ({ t }),
      }, CompatibilitySection)))
      ctx.effect(() => mountEntry('sidebar', 'showSidebarEntry'))
      ctx.effect(() => mountEntry('settings.section', 'showSettingsRow'))
      patchSettingsNavIcon(ctx, t)
      // Flags bootstrap: wait for the form and its first snapshot (poll, then a
      // subscription keeps the surfaces in step with later config changes).
      ctx.effect(() => {
        let unsubscribe
        const start = () => {
          if (flagsReady) return
          if (!readFlags()) return
          flagsReady = true
          refreshSurfaces()
          const current = liveForm()
          if (current !== undefined) {
            unsubscribe = current.subscribe(() => {
              readFlags()
              refreshSurfaces()
            })
          }
        }
        start()
        const timer = setInterval(start, 150)
        return () => {
          clearInterval(timer)
          if (unsubscribe !== undefined) unsubscribe()
        }
      })
    }

    exports.apply = apply
    exports.inject = inject
    return module.exports
  },
})
