import { expect, test } from 'vitest'
import { compact, defaultYear, shares, summarize, type DailyUsage } from '../src/stats/index.js'

const row = (day: string, tokens = 1, agent = 'Pi'): DailyUsage => ({ day, tokens, agent })

test('defaults to last year through January and switches on February 1', () => {
  expect(defaultYear(new Date(2026, 0, 31))).toBe(2025)
  expect(defaultYear(new Date(2026, 1, 1))).toBe(2026)
})

test('usage from multiple agents on one day counts as one active day', () => {
  const summary = summarize([row('2025-01-03', 10), row('2025-01-03', 90, 'Codex')], 2025)
  expect(summary).toMatchObject({ activeDays: 1, totalTokens: 100, byAgent: { Pi: 10, Codex: 90 } })
  expect(summary.daily).toEqual({ '2025-01-03': 100 })
})

test('excludes invalid dates, other years and non-positive usage', () => {
  const summary = summarize(
    [
      row('2024-12-31'),
      row('2025-02-29'),
      row('2025-03-01', 0),
      row('2025-03-02', -1),
      row('2025-03-03', 30),
    ],
    2025,
  )
  expect(summary).toMatchObject({ activeDays: 1, totalTokens: 30 })
})

test('a gap ends a streak even when the days arrive out of order', () => {
  const dates = ['2025-01-06', '2025-01-02', '2025-01-05', '2025-01-01', '2025-01-03']
  const summary = summarize(
    dates.map((day) => row(day)),
    2025,
  )
  expect(summary).toMatchObject({ activeDays: 5, longestStreak: 3 })
})

test('a streak continues across leap day into March', () => {
  const rows = [row('2024-02-28'), row('2024-02-29'), row('2024-03-01')]
  expect(summarize(rows, 2024).longestStreak).toBe(3)
})

test('February needs all 29 days in a leap year and cannot count ahead of time', () => {
  const february = Array.from({ length: 29 }, (_, i) => row('2024-02-' + String(i + 1).padStart(2, '0')))
  const march = new Date(2024, 2, 1)
  expect(summarize(february.slice(0, 28), 2024, march).fullMonths).toEqual([])
  expect(summarize(february, 2024, new Date(2024, 1, 28)).fullMonths).toEqual([])
  expect(summarize(february, 2024, march).fullMonths).toEqual([2])
})

test('rounds shares to 100% after grouping the smaller agents', () => {
  const rows = [1, 2, 3, 4, 5, 6, 7].map((n) => row('2024-06-01', n, String(n)))
  const { parts } = shares(summarize(rows, 2024), true)
  expect(parts).toMatchObject([
    { name: '7', percent: 25 },
    { name: '6', percent: 21 },
    { name: '5', percent: 18 },
    { name: '其他', percent: 36 },
  ])
})

test('falls back to agent shares when model totals are incomplete', () => {
  const record = { ...row('2025-05-01', 10), byModel: { first: 6, second: 4 } }
  const complete = summarize([record], 2025)
  expect(shares(complete, false)).toMatchObject({
    useModels: true,
    parts: [
      { name: 'first', percent: 60 },
      { name: 'second', percent: 40 },
    ],
  })

  const partial = summarize([record, row('2025-05-02')], 2025)
  expect(shares(partial, false)).toMatchObject({
    useModels: false,
    parts: [{ name: 'Pi', percent: 100 }],
  })
})

test('ignores idle models without losing a complete model breakdown', () => {
  const record = { ...row('2025-05-01', 10), byModel: { first: 6, second: 4, idle: 0 } }
  expect(shares(summarize([record], 2025), false)).toMatchObject({
    useModels: true,
    parts: [
      { name: 'first', percent: 60 },
      { name: 'second', percent: 40 },
    ],
  })
})

test('keeps agent shares when multiple agents report complete model totals', () => {
  const summary = summarize(
    [
      { ...row('2025-05-01', 8), byModel: { first: 8 } },
      { ...row('2025-05-02', 2, 'Codex'), byModel: { second: 2 } },
    ],
    2025,
  )
  expect(shares(summary, false).parts).toMatchObject([
    { name: 'Pi', percent: 80 },
    { name: 'Codex', percent: 20 },
  ])
})

test.each([
  { tokens: 5, zh: true, digits: '5', unit: '' },
  { tokens: 16_437_095_991, zh: true, digits: '164', unit: '亿' },
  { tokens: 999_999, zh: false, digits: '1', unit: 'M' },
])('formats $tokens tokens as $digits$unit', ({ tokens, zh, digits, unit }) => {
  expect(compact(tokens, zh)).toMatchObject({ digits, unit })
})
