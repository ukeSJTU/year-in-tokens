// Render only synthetic records. Neither example reads local usage.
import { mkdirSync, writeFileSync } from 'node:fs'
import { randomRange } from '../dist/art/index.js'
import { png } from '../dist/card/index.js'
import { dayMs, summarize } from '../dist/stats/index.js'

const output = new URL('../docs/previews/', import.meta.url)
mkdirSync(output, { recursive: true })
const year = 2026
const end = new Date(Date.UTC(year + 1, 0, 1))

function example(pet) {
  const multi = pet === 'fox'
  const random = randomRange(multi ? 42 : 89)
  const rows = []
  for (let time = Date.UTC(year, 0, 1); time < end.getTime(); time += dayMs) {
    const date = new Date(time)
    const day = date.toISOString().slice(0, 10)
    const weekend = [0, 6].includes(date.getUTCDay())
    const active = random(1, 100) <= (weekend ? 32 : 87)
    if (!active && (multi || date.getUTCMonth() !== 9)) continue
    const tokens = random(10, 100) ** 2 * (weekend ? 18 : 65)
    const pick = random(1, 100)
    if (multi) {
      const agent = pick <= 53 ? 'Codex' : pick <= 85 ? 'Claude Code' : 'Pi'
      rows.push({ day, agent, tokens })
    } else {
      const model = pick <= 64 ? 'gpt-5' : 'gpt-5-mini'
      rows.push({ day, agent: 'Codex', tokens, byModel: { [model]: tokens } })
    }
  }
  return summarize(rows, year, end)
}

for (const [pet, scene] of [
  ['fox', 'midnight'],
  ['cat', 'day'],
]) {
  const summary = example(pet)
  for (const lang of ['en', 'zh']) {
    writeFileSync(new URL(`${pet}-${lang}.png`, output), png(summary, { pet, scene, lang }))
  }
}
