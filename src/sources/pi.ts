import { createReadStream } from 'node:fs'
import { opendir } from 'node:fs/promises'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import type { Report } from './ccusage.js'
import { object, validModelName } from './validation.js'
import { nonNegative, sum, positive, type DailyUsage } from '../stats/index.js'

async function* logs(root: string): AsyncGenerator<string> {
  const dir = await opendir(root)
  for await (const e of dir) {
    const file = join(root, e.name)
    if (e.isDirectory()) yield* logs(file)
    else if (e.isFile() && file.endsWith('.jsonl')) yield file
  }
}

// ccusage 20.1.7 counts copied Pi responses twice and its daily report loses the hour.
// Read events directly to deduplicate by responseId and keep local hours for sceneFor().
export async function readPi(root: string, year: number): Promise<Report> {
  const days = new Map<string, DailyUsage>(),
    seen = new Set<string>()
  let partial = false
  try {
    for await (const file of logs(root)) {
      try {
        for await (const line of createInterface({
          input: createReadStream(file),
          crlfDelay: Infinity,
        })) {
          if (!line.includes('"usage"')) continue
          let event: unknown
          try {
            event = JSON.parse(line)
          } catch {
            partial = true
            continue
          }
          if (!object(event)) continue
          const message = event.type === 'model_usage' ? event : event.message
          if (
            !object(message) ||
            (event.type !== 'model_usage' && message.role !== 'assistant') ||
            !object(message.usage)
          )
            continue
          const usage = message.usage
          const fields = [usage.input, usage.output, usage.cacheRead ?? 0, usage.cacheWrite ?? 0]
          const n = usage.totalTokens ?? (fields.every(nonNegative) ? sum(fields) : undefined)
          if (n === 0) continue
          const stamp = event.timestamp ?? message.timestamp
          if (!positive(n) || (typeof stamp !== 'string' && typeof stamp !== 'number')) {
            partial = true
            continue
          }
          const d = new Date(stamp)
          if (!Number.isFinite(+d)) {
            partial = true
            continue
          }
          if (d.getFullYear() !== year) continue
          const key =
            typeof message.responseId === 'string' && message.responseId
              ? JSON.stringify([message.provider, message.responseId])
              : typeof event.id === 'string'
                ? JSON.stringify([stamp, event.id])
                : undefined
          if (key && seen.has(key)) continue
          if (key) seen.add(key)
          const day = [
            year,
            String(d.getMonth() + 1).padStart(2, '0'),
            String(d.getDate()).padStart(2, '0'),
          ].join('-')
          const row: DailyUsage = days.get(day) ?? {
            day,
            agent: 'Pi',
            tokens: 0,
            byModel: Object.create(null),
            byHour: Array(24).fill(0),
          }
          row.tokens += n
          row.byHour![d.getHours()] += n
          if (row.byModel && validModelName(message.model))
            row.byModel[message.model] = (row.byModel[message.model] ?? 0) + n
          else row.byModel = undefined
          days.set(day, row)
        }
      } catch {
        partial = true
      }
    }
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') partial = true
  }
  return { rows: [...days.values()], partial }
}
