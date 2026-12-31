import { type AnnualSummary, monthDays } from '../stats/index.js'
import { months } from '../i18n/card.js'
import { rect, text } from './type.js'

const colors = ['#272b45', '#24555b', '#2c7d76', '#40ad96', '#69dfb7', '#a4ffcd']
const cell = 17
const monthWidth = 140
const columnStep = (monthWidth - cell) / 6

export function heatmap({ year, daily }: AnnualSummary, zh: boolean) {
  const keys = Object.keys(daily).sort()
  const first = keys[0],
    last = keys[keys.length - 1]
  const sorted = Object.values(daily).sort((a, b) => a - b)
  const thresholds = [0.2, 0.4, 0.6, 0.8].map((f) => sorted[Math.floor(sorted.length * f)])
  let svg = ''
  for (const [m, label] of months.entries()) {
    // Two fixed rows of six calendars. Each month has room for six Monday-first weeks.
    const left = 60 + (m % 6) * 164
    const top = 823 + Math.floor(m / 6) * 162
    svg += text(left + monthWidth / 2, top - 12, 24, zh ? m + 1 + '月' : label, '#bdc0d9', 500, 'middle')
    const offset = (new Date(Date.UTC(year, m, 1)).getUTCDay() + 6) % 7
    const days = monthDays(year, m + 1)
    for (let day = 1; day <= days; day++) {
      const key = new Date(Date.UTC(year, m, day)).toISOString().slice(0, 10)
      const i = offset + day - 1
      const x = left + (i % 7) * columnStep
      const y = top + Math.floor(i / 7) * 20
      if (key < first || key > last) {
        svg += `<rect x="${x + 1}" y="${y + 1}" width="${cell - 2}" height="${cell - 2}" rx="2.3" stroke="#2a2c47" stroke-width="2" fill="none"/>`
      } else {
        const n = daily[key]
        const level = n ? 1 + thresholds.filter((bound) => n >= bound).length : 0
        svg += rect(x, y, cell, cell, colors[level], 2.3)
      }
    }
  }
  return svg
}
