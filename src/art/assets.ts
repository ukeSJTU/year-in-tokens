import { readFileSync } from 'node:fs'
import type { Pet, Scene } from './index.js'

// All layers share the scene's 180 × 110 coordinate system.
function layer(id: string) {
  const file = new URL(`../../assets/art/${id}.svg`, import.meta.url)
  return readFileSync(file, 'utf8').replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')
}

const skyLayers: Record<Scene, string[]> = {
  dawn: ['stars', 'birds', 'sun-dawn'],
  day: ['birds-day', 'sun-day'],
  sunset: ['birds', 'sun-sunset'],
  midnight: ['stars', 'stars-midnight', 'meteors', 'moon'],
}

export function skyArt(scene: Scene) {
  return skyLayers[scene].map((id) => layer(`sky/${id}`)).join('')
}

export function drawPet(pet: Pet) {
  return layer(`pets/${pet}`)
}

export const ledge = layer('ledge')
export const shade = layer('shade')
export const desk = layer('desk')
