import { monthDays, type AnnualSummary } from '../stats/index.js'
export type Language = 'zh' | 'en'
export const months = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]
export function tagline(s: AnnualSummary, zh: boolean): [string, string] {
  const m = s.fullMonths.at(-1),
    n = s.longestStreak
  if (s.activeDays === (monthDays(s.year, 2) === 29 ? 366 : 365) && s.fullMonths.length === 12)
    return zh ? ['这一年，', '一天也没落下。'] : ['Every day, ', 'all year long.']
  if (s.activeDays === 1) return zh ? ['从这一天', '开始。'] : ['It started with ', 'one day.']
  if (m) return zh ? [`${m} 月，我们`, '天天见。'] : ['Every single day in ', months[m - 1] + '.']
  if (n > 1) return zh ? ['最长连续活跃 ', n + ' 天。'] : ['Longest streak: ', n + ' days.']
  return zh ? ['这一年，', '每次相遇都算数。'] : ['Every day ', 'counts.']
}
