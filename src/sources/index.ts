import { join } from 'node:path'
import { homedir } from 'node:os'
import type { DailyUsage } from '../stats/index.js'
import { ccusage, ids, type Agent, type Report } from './ccusage.js'
import { readClaude } from './claude.js'
import { unknownDshGeneration } from './dsh.js'
import { readPi } from './pi.js'

// Most agents use ccusage directly. Only dispatch to a dedicated reader for extra data or deduplication.
function readAgent(id: Agent, year: number, env: NodeJS.ProcessEnv, home: string): Promise<Report> {
  if (id === 'claude') return readClaude(year, env, home)
  if (id === 'pi') return readPi(join(env.PI_AGENT_DIR ?? join(home, '.pi', 'agent'), 'sessions'), year)
  if (id === 'agy' && !env.ANTIGRAVITY_DATA_DIR) {
    const dir = join(env.GEMINI_CLI_HOME ?? home, '.gemini', 'antigravity-cli', 'conversations')
    return ccusage(id, year, { ...env, ANTIGRAVITY_DATA_DIR: dir })
  }
  return ccusage(id, year, env)
}

export interface Scan {
  rows: DailyUsage[]
  warnings: { agent: Agent; code: 'partial' | 'failed' | 'empty' | 'overlap' | 'version' }[]
}
export async function scan(year: number, requested?: Agent[], env = process.env): Promise<Scan> {
  const home = process.platform === 'win32' ? (env.USERPROFILE ?? homedir()) : (env.HOME ?? homedir())
  const queue = [...new Set(requested ?? ids)]
  const result: Scan = { rows: [], warnings: [] }
  async function worker() {
    while (queue.length) {
      const id = queue.shift()!
      try {
        const report = await readAgent(id, year, env, home)
        if (
          id === 'dsh' &&
          (await unknownDshGeneration(join(env.DSH_HOME ?? join(home, '.dsh'), 'sessions')))
        )
          result.warnings.push({ agent: id, code: 'version' })
        else if (report.partial) result.warnings.push({ agent: id, code: 'partial' })
        else if (report.overlap) result.warnings.push({ agent: id, code: 'overlap' })
        else if (requested && !report.rows.length) result.warnings.push({ agent: id, code: 'empty' })
        result.rows.push(...report.rows)
      } catch {
        result.warnings.push({ agent: id, code: 'failed' })
      }
    }
  }
  await Promise.all(Array.from({ length: 3 }, worker))
  return result
}
