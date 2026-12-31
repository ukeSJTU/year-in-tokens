export function pixels() {
  let svg = ''
  function rect(x: number, y: number, w: number, h: number, c: string) {
    if (w > 0 && h > 0)
      svg += '<path fill="' + c + '" d="M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'Z"/>'
  }
  return {
    rect,
    raw: (s: string) => {
      svg += s
    },
    get: () => svg,
  }
}
