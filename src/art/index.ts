import { randomInt } from 'node:crypto'
import type { AnnualSummary } from '../stats/index.js'
export const pets = ['cat', 'black-cat', 'shiba', 'penguin', 'rabbit', 'fox', 'owl', 'panda'] as const
export const scenes = ['dawn', 'day', 'sunset', 'midnight'] as const
export type Pet = (typeof pets)[number]
export type Scene = (typeof scenes)[number]
export function pickPet(randomIndex: (n: number) => number = randomInt) {
  return pets[randomIndex(pets.length)]
}
export function sceneFor(s: AnnualSummary): Scene {
  if (!s.byHour) return 'midnight'
  const h = s.byHour.indexOf(Math.max(...s.byHour))
  return h < 5 || h >= 21 ? 'midnight' : h < 9 ? 'dawn' : h < 17 ? 'day' : 'sunset'
}
export function randomRange(seed: number) {
  let value = seed >>> 0
  return (lo: number, hi: number) => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0
    return lo + Math.floor((value / 2 ** 32) * (hi - lo + 1))
  }
}
