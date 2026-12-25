/**
 * Version and upgrade helpers for the adapted ACP agent CLIs.
 *
 * Version reading is a plain CLI call (`versionCommand` in adapters/agents.json)
 * so it also covers agents that omit `agentInfo` from the ACP initialize
 * response (CodeBuddy currently does). Upgrade runs the agent's own documented
 * update command from the same data file; no shell is involved, stdin is closed
 * (a command that would wait for an answer cannot hang the plugin page) and
 * both streams are kept as a bounded tail for the result dialog.
 *
 * This module never edits a target configuration or a plugin file: an upgrade
 * replaces the installed CLI and the next version read reports the new binary.
 *
 * @module dsh-subagent-acp-ui/agent-maintenance
 */
import { spawn } from 'node:child_process'
import { resolveExecutable } from './probe.js'

/** Version commands are tiny; leave enough room for a cold CLI start. */
export const VERSION_TIMEOUT_MS = 20_000
/** Package managers and self-updaters can be slow; they run in their own request. */
export const UPGRADE_TIMEOUT_MS = 300_000

/** Keep stdout/stderr bounded: some updaters are chatty. */
const OUTPUT_TAIL_LIMIT = 16_000
const ANSI = /\u001b\[[0-?]*[ -/]*[@-~]/g

/** Remove terminal colour escapes so the dialog shows readable text. */
function stripAnsi(text) {
  return String(text ?? '').replace(ANSI, '')
}

/**
 * Validate one `{ command, args }` spec from a preset.
 * @param value - raw data-file value.
 * @returns a normalized spec, or undefined when the field is absent/malformed.
 */
export function commandSpecOf(value) {
  if (value === null || typeof value !== 'object') return undefined
  const command = typeof value.command === 'string' ? value.command.trim() : ''
  if (command === '') return undefined
  const args = Array.isArray(value.args) ? value.args.map(String) : []
  return { command, args }
}

/**
 * Extract a semantic version from a CLI's version output.
 * @param text - stdout (or stderr) of a version command.
 * @returns the version, or a short first line when the output has another shape.
 */
export function parseVersion(text) {
  const clean = stripAnsi(text).trim()
  if (clean === '') return undefined
  const match = clean.match(/(?:^|[^\d])v?(\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?)/)
  if (match !== null) return match[1]
  const line = clean.split(/\r?\n/).map(part => part.trim()).find(part => part !== '')
  return line === undefined ? undefined : line.slice(0, 80)
}

/** Kill a process tree on timeout; on POSIX a plain kill reaches the child. */
function killTree(child) {
  if (child === undefined || child.pid === undefined) return
  if (process.platform === 'win32') {
    try {
      const killer = spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], {
        stdio: 'ignore',
        windowsHide: true,
      })
      killer.on('error', () => {})
      killer.unref()
    } catch { /* the child may already be gone */ }
    return
  }
  try { child.kill('SIGKILL') } catch { /* the child may already be gone */ }
}

/**
 * Run one maintenance command without a shell.
 * @param spec - `{ command, args }`; the command is resolved like ACP targets
 *   (bare `opencode` finds the real exe behind its Windows shim).
 * @param options - timeout in milliseconds.
 * @returns exit facts and bounded, ANSI-free stdout/stderr tails.
 */
export function runAgentCommand(spec, { timeoutMs = VERSION_TIMEOUT_MS } = {}) {
  return new Promise(resolve => {
    const started = Date.now()
    let child
    try {
      child = spawn(resolveExecutable(spec.command), spec.args, {
        cwd: process.cwd(),
        env: process.env,
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
      })
    } catch (error) {
      resolve({
        ok: false, notFound: false, exitCode: null, signal: null, timedOut: false,
        ms: Date.now() - started, stdout: '', stderr: '', error: error instanceof Error ? error.message : String(error),
      })
      return
    }

    let stdout = ''
    let stderr = ''
    let settled = false
    let timedOut = false
    let timer
    const finish = extra => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve({
        ...extra,
        timedOut,
        ms: Date.now() - started,
        stdout: stripAnsi(stdout).trim(),
        stderr: stripAnsi(stderr).trim(),
      })
    }

    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', chunk => { stdout = (stdout + chunk).slice(-OUTPUT_TAIL_LIMIT) })
    child.stderr.on('data', chunk => { stderr = (stderr + chunk).slice(-OUTPUT_TAIL_LIMIT) })
    child.once('error', error => {
      finish({
        ok: false,
        notFound: error?.code === 'ENOENT',
        exitCode: null,
        signal: null,
        error: error instanceof Error ? error.message : String(error),
      })
    })
    child.once('close', (code, signal) => {
      finish({
        ok: code === 0 && !timedOut,
        notFound: false,
        exitCode: code,
        signal: signal ?? null,
        ...(code === 0 && !timedOut ? {} : { error: timedOut ? '命令超时' : `命令退出码 ${code ?? '—'}` }),
      })
    })
    timer = setTimeout(() => {
      timedOut = true
      killTree(child)
      finish({
        ok: false, notFound: false, exitCode: null, signal: null,
        error: `命令超时（${timeoutMs >= 1000 ? Math.round(timeoutMs / 1000) + 's' : timeoutMs + 'ms'}）`,
      })
    }, timeoutMs)
  })
}

/**
 * Read the installed version of one adapted agent.
 * @param preset - one adapters entry carrying `versionCommand`.
 * @returns a UI-facing status row: ok/version, missing (CLI not found), error, or unavailable.
 */
export async function inspectAgent(preset) {
  const base = {
    id: String(preset?.id ?? ''),
    label: String(preset?.label ?? preset?.id ?? ''),
  }
  const spec = commandSpecOf(preset?.versionCommand)
  if (spec === undefined) return { ...base, status: 'unavailable', message: '未配置版本命令' }
  const result = await runAgentCommand(spec)
  if (result.notFound === true) {
    return { ...base, status: 'missing', message: `未安装：找不到命令 ${spec.command}` }
  }
  if (!result.ok) {
    const detail = result.stderr !== '' ? result.stderr : (result.stdout !== '' ? result.stdout : result.error)
    return { ...base, status: 'error', message: String(detail ?? '版本命令失败').slice(-500) }
  }
  const version = parseVersion(result.stdout !== '' ? result.stdout : result.stderr)
  if (version === undefined) {
    return { ...base, status: 'error', message: '版本命令没有输出版本号' }
  }
  return { ...base, status: 'ok', version }
}

/**
 * Inspect every adapted agent that declares a version command.
 * @param presets - effective preset document (`readPresets()`).
 * @returns per-agent status rows; failures are per row, never a rejected batch.
 */
export async function inspectAgents(presets) {
  const agents = Array.isArray(presets?.agents) ? presets.agents : []
  return Promise.all(agents
    .filter(preset => commandSpecOf(preset?.versionCommand) !== undefined)
    .map(preset => inspectAgent(preset)))
}

/**
 * Run one adapted agent's update command, reading the version before and after.
 * @param preset - one adapters entry carrying `upgradeCommand`.
 * @param options - timeout in milliseconds.
 * @returns result for the plugin page; stdout/stderr are tails, not full logs.
 */
export async function upgradeAgent(preset, { timeoutMs = UPGRADE_TIMEOUT_MS } = {}) {
  const base = {
    id: String(preset?.id ?? ''),
    label: String(preset?.label ?? preset?.id ?? ''),
  }
  const spec = commandSpecOf(preset?.upgradeCommand)
  if (spec === undefined) return { ...base, ok: false, message: '该 agent 未配置升级命令' }
  const before = await inspectAgent(preset)
  const result = await runAgentCommand(spec, { timeoutMs })
  const after = await inspectAgent(preset)
  let message
  let ok = result.ok
  if (result.ok) {
    if (before.status === 'ok' && after.status === 'ok') {
      if (before.version === after.version) {
        // Exit 0 is not proof of an upgrade: some CLIs only print an update
        // hint when stdin/stdout are not a terminal. Do not present that as
        // "possibly already current".
        const needsTerminal = /no interactive confirmation is available|run .* from a terminal|not a tty/i.test(`${result.stdout}\n${result.stderr}`)
        if (needsTerminal) {
          ok = false
          message = `升级未执行：更新器需要交互确认，当前版本仍为 ${after.version}。请查看输出中的提示。`
        } else {
          message = `升级命令已完成，当前版本仍为 ${after.version}；版本没有变化，可能已是最新，也可能未执行升级，请查看输出确认。`
        }
      } else {
        message = `已从 ${before.version} 升级到 ${after.version}`
      }
    } else if (after.status === 'ok') {
      message = `升级命令已完成，当前版本 ${after.version}`
    } else {
      message = '升级命令已完成，但暂时未能重新读取版本，请刷新版本。'
    }
  } else if (result.notFound === true) {
    message = `升级失败：找不到命令 ${spec.command}`
  } else if (result.timedOut === true) {
    message = `升级失败：命令超时（${timeoutMs >= 1000 ? Math.round(timeoutMs / 1000) + 's' : timeoutMs + 'ms'}）`
  } else {
    message = `升级失败：命令退出码 ${result.exitCode ?? '—'}`
  }
  return {
    ...base,
    ok,
    message,
    before: before.status === 'ok' ? before.version : undefined,
    after: after.status === 'ok' ? after.version : undefined,
    exitCode: result.exitCode ?? null,
    signal: result.signal ?? null,
    timedOut: result.timedOut === true,
    ms: result.ms,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
  }
}
