import { Resvg } from '@resvg/resvg-js'
import { illustration } from '../art/scene.js'
import type { Pet, Scene } from '../art/index.js'
import { tagline, type Language } from '../i18n/card.js'
import { compact, shares, type AnnualSummary } from '../stats/index.js'
import { heatmap } from './heatmap.js'
import {
  cream,
  displayName,
  fontFiles,
  maple,
  measure,
  mint,
  numberArt,
  rect,
  text,
  white,
} from './type.js'

export interface Style {
  lang: Language
  pet: Pet
  scene: Scene
  name?: string
  brand?: boolean
}
function hero(s: AnnualSummary, zh: boolean, scene: Scene) {
  const light = scene === 'day' || scene === 'dawn'
  const accent = light ? '#fff3c9' : mint
  const n = s.activeDays
  const title = zh ? 'AI 年度回顾' : 'YEAR IN TOKENS'
  let out =
    text(60, 84, 39, String(s.year), accent, 800) +
    rect(176, 71, 46, 4, accent) +
    text(244, 83, 29, title, '#f0efff')
  for (const shadow of [true, false]) {
    const c = shadow ? '#211b46' : white,
      y = 213 + (shadow ? 6 : 0)
    if (zh && n > 1)
      out +=
        text(54, y, 80, '我和', c, 800) + text(260, y, 80, 'AI', c, 800) + text(369, y, 80, '的', c, 800)
    else out += text(55, y, zh ? 60 : 61, zh ? '今年和 AI 相伴' : 'My year with AI', c, 800)
    const fill = shadow ? '#30275b' : accent
    out += numberArt(n, 265 + (shadow ? 9 : 0), fill)
    const unitX = 59 + String(n).length * 132
    out += text(
      unitX,
      413 + (shadow ? 9 : 0),
      zh ? 73 : 48,
      zh ? '天' : n === 1 ? 'DAY' : 'DAYS',
      fill,
      800,
    )
  }
  return out
}

function breakdown(summary: AnnualSummary, zh: boolean) {
  const { useModels, parts } = shares(summary, zh)
  const palette = ['#89f6c5', '#ffac84', '#bca0ff', '#81c5ff']
  let svg = '',
    x = 60
  const span = 960 - 6 * (parts.length - 1)
  const sizes = parts.map((p) => p.fraction * span)
  const largest = sizes.indexOf(Math.max(...sizes))
  sizes.forEach((v, i) => {
    if (v < 3) {
      sizes[largest] -= 3 - v
      sizes[i] = 3
    }
  })
  const labels = parts.map(({ name, percent }, i) => {
    const w = sizes[i]
    svg += rect(x, 1238, w, 20, palette[i], 3)
    x += w + 6
    // Models can contain long provider identifiers. Only printable public labels are rendered.
    const safe = name.replace(/[^\x20-\x7e其他]/g, '').trim() || 'Model'
    return { label: safe, pct: percent + '%', color: palette[i] }
  })
  const width = (size: number, label: string, pct: string) => measure(label + pct, size) + 46
  const need = (size: number) =>
    labels.reduce((v, p) => v + width(size, p.label, p.pct), 0) + (labels.length - 1) * 30
  const two = need(26) > 960 || labels.length === 4
  const size = two ? 25 : need(32) > 960 ? 26 : 32
  const rows = two ? [labels.slice(0, 2), labels.slice(2)] : [labels]
  for (const [i, row] of rows.entries()) {
    const y = two ? 1300 + i * 39 : 1315
    const entries = row.map((item) => {
      const short = displayName(
        item.label,
        row.length === 1 ? 800 : 460 - width(size, '', item.pct),
        size,
      ).name
      return { ...item, short, w: width(size, short, item.pct) }
    })
    const gap = (960 - entries.reduce((v, item) => v + item.w, 0)) / Math.max(1, row.length - 1)
    x = 60
    for (const item of entries) {
      svg +=
        rect(x, y - 21, 19, 19, item.color, 3) +
        text(x + 32, y, size, item.short) +
        text(x + item.w, y, size, item.pct, item.color, 800, 'end')
      x += item.w + gap
    }
  }
  if (useModels) svg += text(1020, 1196, 26, zh ? '模型' : 'MODELS', '#bdc0d9', 500, 'end')
  return svg
}

function totalLine(n: number, zh: boolean) {
  const { digits, unit, approx } = compact(n, zh)
  const intro = zh ? (approx ? '累计用量约' : '累计用量') : 'Total usage'
  const x = 58 + measure(intro, zh ? 37 : 33) + 20
  const suffix = zh ? (unit ? unit + ' ' : '') + 'Token' : unit + ' tokens'
  const size = Math.min(69, Math.floor((984 - x - measure(suffix, 41)) / measure(digits, 1)))
  return (
    text(58, 1196, zh ? 37 : 33, intro) +
    text(x, 1199, size, digits, cream, 800) +
    text(x + measure(digits, size) + (zh ? 18 : 4), 1196, 41, suffix, cream)
  )
}

export function cardSvg(s: AnnualSummary, style: Style) {
  if (!s.activeDays) throw new Error('Empty summary')
  const zh = style.lang === 'zh'
  const [a, b] = tagline(s, zh)
  const name = displayName(style.name ?? '').name
  const footer = [name, style.brand === false ? '' : 'year-in-tokens'].filter(Boolean).join(' · ')
  const seed = s.year + Math.imul(s.activeDays, 12345) + s.totalTokens
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1440" viewBox="0 0 1080 1440">
 ${rect(0, 0, 1080, 1440, '#101127')}
 ${illustration(style.scene, style.pet, seed)}
 ${hero(s, zh, style.scene)}
 ${text(60, 751, 39, a)}${text(60 + measure(a, 39) + 3, 751, 39, b, mint)}
 ${heatmap(s, zh)}
 ${totalLine(s.totalTokens, zh)}
 ${breakdown(s, zh)}
 ${footer ? text(540, 1400, 25, footer, '#9298bc', 500, 'middle', 1) : ''}
 </svg>`
}
export function png(s: AnnualSummary, style: Style, zoom = 2) {
  return new Resvg(cardSvg(s, style), {
    font: { fontFiles, loadSystemFonts: false, defaultFontFamily: maple },
    fitTo: { mode: 'zoom', value: zoom },
  })
    .render()
    .asPng()
}
