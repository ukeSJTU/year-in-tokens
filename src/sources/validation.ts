export type Json = Record<string, unknown>

export function object(x: unknown): x is Json {
  return x !== null && typeof x === 'object' && !Array.isArray(x)
}

export function validModelName(name: unknown): name is string {
  return typeof name === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_.: +@-]{0,99}$/.test(name)
}
