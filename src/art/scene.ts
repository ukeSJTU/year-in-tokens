import { type Pet, type Scene, randomRange } from './index.js'
import { pixels } from './pixels.js'
import { desk, drawPet, ledge, shade, skyArt } from './assets.js'

const themes = {
  midnight: {
    sky: ['101331', '222359', '574699', 'df789e', 'ffad83', 'ffce86'],
    cloud: ['855cab', 'f094ad'],
    ridge: ['ac689f', '725497', '49417e'],
    city: ['4b427f', '272951', '191930'],
    windows: ['ffc391', '9b88db', 'ffaea6'],
  },
  dawn: {
    sky: ['363970', '926faf', 'e48cad', 'ffc898', 'ffe1a3', 'ffedd6'],
    cloud: ['ffc6b2', 'ffe7bf'],
    ridge: ['cc838f', '98638a', '73577f'],
    city: ['79587d', '483e68', '29264b'],
    windows: ['ffcc91', 'ec93a5', 'a794d9'],
  },
  day: {
    sky: ['144577', '237fc0', '64c7ec', 'abe5f5', 'e3f7ff', 'fff4e6'],
    cloud: ['d1f3ff', 'ffffff'],
    ridge: ['69afbc', '478fa9', '347493'],
    city: ['407994', '335475', '203657'],
    windows: ['84d3df', '71aaab', 'f7d790'],
  },
  sunset: {
    sky: ['321653', '702d78', 'df5276', 'ff8858', 'ffc449', 'ffdb87'],
    cloud: ['f57670', 'ffbc7c'],
    ridge: ['ba556f', '904069', '642e5e'],
    city: ['632d59', '40204a', '241936'],
    windows: ['ffb35c', 'ff805f', 'c474a4'],
  },
}
export function illustration(scene: Scene, pet: Pet, seed: number) {
  const theme = themes[scene],
    night = scene === 'midnight',
    rand = randomRange(seed)
  const { rect, get, raw } = pixels()
  const stops = [0, 0.33, 0.58, 0.75, 0.88, 1]
  const sunY = scene === 'day' ? 22 : scene === 'sunset' ? 36 : scene === 'dawn' ? 25 : 24
  raw(`<defs><linearGradient id="sky" x2="0" y2="1">${theme.sky.map((c, i) => `<stop offset="${stops[i]}" stop-color="#${c}"/>`).join('')}</linearGradient>
 <radialGradient id="glow"><stop stop-color="#ffda96" stop-opacity="${night ? 0.25 : 0.65}"/><stop offset="1" stop-color="#ffddaf" stop-opacity="0"/></radialGradient></defs>
 <path fill="url(#sky)" d="M0 0H180V110H0Z"/><circle cx="143" cy="${sunY}" r="31" fill="url(#glow)"/>`)
  if (night || scene === 'dawn') {
    for (let i = 0; i < (night ? 122 : 35); i++) {
      const x = rand(2, 178),
        y = rand(2, night ? 73 : 34)
      if ((x < 100 && y < 64) || Math.hypot(x - 143, y - sunY) < 15) continue
      rect(x, y, 1, 1, ['#8582c8', '#b4b1eb', '#fff4d2', '#6665bb'][rand(0, 3)])
    }
  }
  raw(skyArt(scene))

  const clouds = [
    [80, 62, 43],
    [151, 49, 40],
    [-12, 70, 52],
    [44, 75, 64],
    [114, 69, 48],
    [12, 79, 30],
  ]
  if (!night) clouds.push([156, 35, 42], [87, 43, 41], [115, 50, 54])
  if (scene === 'day') clouds.push([96, 14, 25], [156, 15, 32])
  for (const [x, y, w] of clouds) {
    const c = '#' + theme.cloud[0],
      accent = '#' + theme.cloud[1]
    for (let j = 0; j < 6; j++) {
      const off = rand(0, 8)
      rect(x + off + j * 2, y - j, w - off - j * 5, 1, c)
    }
    rect(x + 4, y + 1, w - 7, 1, accent)
    rect(x + w + 3, y, 6, 1, c)
    rect(x - 7, y + 3, 13, 1, accent)
  }
  theme.ridge.forEach((c, i) => {
    for (let x = 0; x < 180; x++) {
      const y = Math.round(83 + 5 * i + 3 * Math.sin(x / 8 + i) + 4 * Math.sin(x / 16 - i) + rand(0, 2))
      rect(x, y, 1, 105 - y, '#' + c)
    }
  })
  theme.city.forEach((color, i) => {
    const c = '#' + color
    for (let x = -3; x < 180;) {
      const w = rand(4, 11) + i,
        y = rand(77 + 7 * i, 91 + 5 * i)
      rect(x, y, w, 106 - y, c)
      if (rand(1, 100) < 45) {
        rect(x + 1, y - 2, w - 3, 2, c)
        rect(x + 2, y - 6, 1, 5, c)
        rect(x + 2, y - 7, 1, 1, '#ffb59b')
      }
      for (let col = x + 1; col < x + w - 1; col += 3)
        for (let j = y + 2; j < 104; j += 3)
          if (rand(0, 99) < 44) rect(col, j, rand(1, 2), 1, '#' + theme.windows[rand(0, 2)])
      x += w + rand(0, 2)
    }
  })
  raw(ledge)
  for (let x = 0; x < 180; x += 12) rect(x, 107, rand(2, 9), 1, '#362c4b')
  if (!night) raw(shade)
  return '<g shape-rendering="crispEdges" transform="scale(6)">' + get() + drawPet(pet) + desk + '</g>'
}
