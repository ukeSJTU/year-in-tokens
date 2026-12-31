import { delimiter, join } from 'node:path'
import { readFile } from 'node:fs/promises'
import { positive, sum, validDay } from '../stats/index.js'
import { agents, ccusage, type Report } from './ccusage.js'
import { object, validModelName } from './validation.js'

export async function readClaude(year: number, env: NodeJS.ProcessEnv, home: string): Promise<Report> {
  // A combined log report cannot be matched to a single directory's cache.
  if (env.CLAUDE_CONFIG_DIR?.includes(delimiter)) return ccusage('claude', year, env)
  const root = env.CLAUDE_CONFIG_DIR ?? join(home, '.claude')
  let logs: Report
  try {
    logs = await ccusage('claude', year, env)
  } catch (error) {
    // ccusage rejects a configured directory without projects/, even if the cache survived.
    const cached = await withClaudeCache({ rows: [], partial: true }, root, year)
    if (!cached.rows.length) throw error
    return cached
  }
  return withClaudeCache(logs, root, year)
}

// Retain the larger of two overlapping Claude summaries for each date. A cache and log can cover
// the same requests, so never add their counts on the same day.
async function withClaudeCache(report: Report, root: string, year: number) {
  try {
    const cache: unknown = JSON.parse(await readFile(join(root, 'stats-cache.json'), 'utf8'))
    if (!object(cache) || !Array.isArray(cache.dailyModelTokens)) return report
    const daily = new Map(report.rows.map((r) => [r.day, r]))
    for (const item of cache.dailyModelTokens) {
      if (
        !object(item) ||
        typeof item.date !== 'string' ||
        !validDay(item.date, year) ||
        !object(item.tokensByModel)
      )
        continue
      const entries = Object.entries(item.tokensByModel).filter(([, n]) => n !== 0)
      if (!entries.every((entry): entry is [string, number] => positive(entry[1]))) continue
      const tokens = sum(entries.map(([, n]) => n))
      if (!positive(tokens) || tokens <= (daily.get(item.date)?.tokens ?? 0)) continue
      if (daily.has(item.date)) report.overlap = true
      const safe = entries.every(([name]) => validModelName(name))
      daily.set(item.date, {
        day: item.date,
        agent: agents.claude,
        tokens,
        byModel: safe ? Object.fromEntries(entries) : undefined,
      })
    }
    report.rows = [...daily.values()]
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') report.partial = true
  }
  return report
}
