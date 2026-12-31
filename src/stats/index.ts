export type Totals = Record<string, number>
export interface DailyUsage {
  day: string
  agent: string
  tokens: number
  byModel?: Totals
  byHour?: number[]
}
export interface AnnualSummary {
  year: number
  daily: Totals
  totalTokens: number
  activeDays: number
  longestStreak: number
  fullMonths: number[]
  byAgent: Totals
  byModel?: Totals
  byHour?: number[]
}

export const dayMs = 86_400_000
export function validDay(day: string, year: number) {
  if (!/^\d{4}-\d\d-\d\d$/.test(day) || !day.startsWith(year + '-')) return false
  const t = Date.parse(day)
  return Number.isFinite(t) && new Date(t).toISOString().startsWith(day)
}
export function defaultYear(now = new Date()) {
  return now.getFullYear() - Number(now.getMonth() === 0)
}
export function positive(n: unknown): n is number {
  return typeof n === 'number' && Number.isSafeInteger(n) && n > 0
}
export function nonNegative(n: unknown): n is number {
  return n === 0 || positive(n)
}
export const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)
export const monthDays = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate()

// Date keys are already local civil dates. Use UTC arithmetic only for the calendar grid.
export function summarize(rows: DailyUsage[], year: number, now = new Date()): AnnualSummary {
  const daily: Totals = Object.create(null),
    byAgent: Totals = Object.create(null),
    models: Totals = Object.create(null)
  const hours: number[] = Array(24).fill(0)
  let totalTokens = 0
  for (const row of rows) {
    if (!validDay(row.day, year) || !positive(row.tokens)) continue
    daily[row.day] = (daily[row.day] ?? 0) + row.tokens
    byAgent[row.agent] = (byAgent[row.agent] ?? 0) + row.tokens
    totalTokens += row.tokens
    if (!Number.isSafeInteger(totalTokens)) throw new Error('Token total exceeds integer precision')
    if (
      row.byModel &&
      sum(Object.values(row.byModel)) === row.tokens &&
      Object.values(row.byModel).every(nonNegative)
    ) {
      for (const [name, n] of Object.entries(row.byModel)) {
        if (n > 0) models[name] = (models[name] ?? 0) + n
      }
    }
    if (row.byHour?.length === 24 && row.byHour.every(nonNegative) && sum(row.byHour) === row.tokens)
      row.byHour.forEach((n, i) => (hours[i] += n))
  }
  const days = Object.keys(daily).sort()
  let previous = 0,
    streak = 0,
    longestStreak = 0
  const months: number[] = Array(13).fill(0)
  for (const day of days) {
    const t = Date.parse(day)
    streak = t - previous === dayMs ? streak + 1 : 1
    previous = t
    longestStreak = Math.max(longestStreak, streak)
    months[Number(day.slice(5, 7))]++
  }
  const fullMonths = months.flatMap((count, m) =>
    count === monthDays(year, m) && new Date(year, m, 0) <= now ? [m] : [],
  )
  return {
    year,
    daily,
    totalTokens,
    activeDays: days.length,
    longestStreak,
    fullMonths,
    byAgent,
    byModel: totalTokens && sum(Object.values(models)) === totalTokens ? models : undefined,
    byHour: totalTokens && sum(hours) === totalTokens ? hours : undefined,
  }
}
export function shares(summary: AnnualSummary, zh: boolean) {
  const useModels =
    Object.keys(summary.byAgent).length === 1 && Object.keys(summary.byModel ?? {}).length > 1
  const list = Object.entries(useModels ? summary.byModel! : summary.byAgent).sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'en'),
  )
  const groups = list.slice(0, 3)
  if (list.length > 3) groups.push([zh ? '其他' : 'Others', sum(list.slice(3).map(([, n]) => n))])
  const parts = groups.map(([name, n]) => {
    const fraction = n / summary.totalTokens,
      percent = Math.floor(100 * fraction)
    return { name, fraction, percent, remainder: 100 * fraction - percent }
  })
  const missing = 100 - sum(parts.map((p) => p.percent))
  for (const p of [...parts].sort((a, b) => b.remainder - a.remainder).slice(0, missing)) p.percent++
  return { useModels, parts }
}

export function compact(n: number, zh: boolean) {
  const base = zh ? 10000 : 1000
  const units = zh ? ['', '万', '亿', '万亿'] : ['', 'K', 'M', 'B', 'T', 'Q']
  let i = 0
  while (n >= base && i < units.length - 1) {
    n /= base
    i++
  }
  let value = Number(n.toFixed(i && n < 100 ? 1 : 0))
  if (value === base && i < units.length - 1) {
    value = 1
    i++
  }
  return { digits: String(value), unit: units[i], approx: i > 0 }
}
