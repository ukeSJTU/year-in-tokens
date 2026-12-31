import { execFile } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { nonNegative, positive, validDay, sum, type DailyUsage, type Totals } from '../stats/index.js'
import { object, validModelName, type Json } from './validation.js'

export const agents = {
  codex: 'Codex',
  claude: 'Claude Code',
  pi: 'Pi',
  opencode: 'OpenCode',
  gemini: 'Gemini CLI',
  agy: 'Antigravity CLI',
  dsh: 'DeepSeek Harness',
  copilot: 'Copilot CLI',
  kimi: 'Kimi CLI',
  qwen: 'Qwen Code',
  openclaw: 'OpenClaw',
  hermes: 'Hermes Agent',
  cline: 'Cline',
  kilo: 'Kilo',
  goose: 'Goose',
  grok: 'Grok Build',
  droid: 'Droid',
} as const
export type Agent = keyof typeof agents
export const ids = Object.keys(agents) as Agent[]
export interface Report {
  rows: DailyUsage[]
  partial: boolean
  overlap?: boolean
}
const run = promisify(execFile)
const require = createRequire(import.meta.url)
const config = fileURLToPath(new URL('../../assets/ccusage.json', import.meta.url))
function modelTotals(row: Json): Totals | undefined {
  const totals: Totals = Object.create(null)
  const models = Array.isArray(row.modelBreakdowns)
    ? row.modelBreakdowns
    : object(row.models)
      ? Object.entries(row.models).map(([modelName, v]) => (object(v) ? { ...v, modelName } : null))
      : []
  for (const m of models) {
    if (!object(m) || typeof m.modelName !== 'string') return
    // ccusage normalizes cached tokens out of input. Reasoning stays inside output.
    const fields = [m.inputTokens, m.outputTokens, m.cacheCreationTokens ?? 0, m.cacheReadTokens ?? 0]
    const n = m.totalTokens ?? (fields.every(nonNegative) ? sum(fields) : undefined)
    if (n === 0) continue
    const name = m.modelName.replace(/^\[[^\]]+\]\s*/, '').trim()
    if (!positive(n) || !validModelName(name)) return
    totals[name] = (totals[name] ?? 0) + n
  }
  // Some backends include thought tokens only in the daily total.
  if (
    Object.keys(totals).length === 1 &&
    positive(row.totalTokens) &&
    (!Array.isArray(row.modelsUsed) || row.modelsUsed.length === 1)
  )
    return { [Object.keys(totals)[0]]: row.totalTokens }
  return sum(Object.values(totals)) === row.totalTokens ? totals : undefined
}
export function parseReport(data: unknown, id: Agent, year: number): Report {
  if (!object(data) || !Array.isArray(data.daily)) throw new Error('Invalid report')
  const rows: DailyUsage[] = [],
    seen = new Set<string>()
  let partial = Array.isArray(data.warnings) && data.warnings.length > 0
  for (const day of data.daily) {
    if (
      !object(day) ||
      typeof day.date !== 'string' ||
      !validDay(day.date, year) ||
      seen.has(day.date)
    ) {
      partial = true
      continue
    }
    if (day.totalTokens === 0) continue
    if (!positive(day.totalTokens)) {
      partial = true
      continue
    }
    seen.add(day.date)
    rows.push({ day: day.date, tokens: day.totalTokens, agent: agents[id], byModel: modelTotals(day) })
  }
  if (
    object(data.totals) &&
    data.totals.totalTokens !== undefined &&
    data.totals.totalTokens !== sum(rows.map((r) => r.tokens))
  )
    partial = true
  return { rows, partial }
}
export async function ccusage(id: Agent, year: number, env: NodeJS.ProcessEnv): Promise<Report> {
  // Use the locked package, never a PATH command or an on-demand npx install.
  const cli = require.resolve('ccusage/src/cli.js')
  const args = [
    cli,
    id === 'agy' ? 'antigravity' : id,
    'daily',
    '--json',
    '--offline',
    '--no-color',
    '--config',
    config,
    '--since',
    year + '0101',
    '--until',
    year + '1231',
    '--timezone',
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    id === 'claude' ? '--breakdown' : '--no-cost',
  ]
  const { stdout, stderr } = await run(process.execPath, args, {
    encoding: 'utf8',
    windowsHide: true,
    timeout: 180000,
    maxBuffer: 32 * 1024 * 1024,
    env: { ...env, DO_NOT_TRACK: '1', CCUSAGE_TELEMETRY: '0' },
  })
  const result = parseReport(JSON.parse(stdout), id, year)
  // Never forward subprocess output: it may contain local paths.
  result.partial ||= /warn|failed|corrupt|skip|invalid|incomplete/i.test(stderr)
  return result
}
