import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const dir = new URL('../../assets/fonts/', import.meta.url)
export const fontFiles = ['Medium', 'Bold', 'ExtraBold'].map((style) =>
  fileURLToPath(new URL(style + '.ttf', dir)),
)
const widths: Record<string, number> = JSON.parse(readFileSync(new URL('widths.json', dir), 'utf8'))
export const maple = 'Maple Mono NF CN'
export const white = '#faf8ff',
  mint = '#94ffd0',
  cream = '#ffedbf'
export function measure(s: string, size: number) {
  return [...s].reduce((n, c) => n + (widths[c] ?? 0.6) * size, 0)
}
export function displayName(s: string, maxWidth = 580, size = 25) {
  let name = '',
    lost = false
  for (const ch of s.trim().normalize()) {
    if (!Object.hasOwn(widths, ch)) {
      lost = true
      continue
    }
    if (measure(name + ch, size) > maxWidth) {
      while (name && measure(name + '…', size) > maxWidth) name = name.slice(0, -1)
      return { name: name + '…', lost: true }
    }
    name += ch
  }
  return { name, lost }
}
export const escapeText = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
export const text = (
  x: number,
  y: number,
  size: number,
  s: string,
  color = white,
  weight = 700,
  anchor = 'start',
  spacing = 0,
) =>
  `<text x="${x}" y="${y}" font-family="${maple}" font-weight="${weight}" font-size="${size}" fill="${color}" text-anchor="${anchor}" letter-spacing="${spacing}">${escapeText(s)}</text>`
export const rect = (x: number, y: number, w: number, h: number, c: string, r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`

// Each row is a five-bit pixel mask, most significant bit on the left.
const digits = [
  [14, 27, 27, 27, 27, 27, 14],
  [6, 14, 6, 6, 6, 6, 31],
  [14, 27, 3, 6, 12, 24, 31],
  [30, 3, 3, 14, 3, 3, 30],
  [3, 7, 15, 27, 31, 3, 3],
  [31, 24, 24, 30, 3, 3, 30],
  [15, 24, 24, 30, 27, 27, 14],
  [31, 3, 6, 6, 12, 12, 12],
  [14, 27, 27, 14, 27, 27, 14],
  [14, 27, 27, 15, 3, 3, 30],
]
export function numberArt(n: number, y: number, color: string) {
  let out = ''
  for (const [i, ch] of [...String(n)].entries()) {
    digits[Number(ch)].forEach((row, j) => {
      for (let k = 0; k < 5; k++)
        if (row & (16 >> k)) out += rect(60 + (6 * i + k) * 22, y + j * 22, 22, 22, color)
    })
  }
  return '<g shape-rendering="crispEdges">' + out + '</g>'
}
