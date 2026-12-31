import { open, unlink } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'

export async function save(png: Buffer, year: number, output?: string) {
  for (let n = 1; ; n++) {
    const path = resolve(output ?? `year-in-tokens-${year}${n === 1 ? '' : '-' + n}.png`)
    let handle
    try {
      handle = await open(path, 'wx', 0o600)
    } catch (e) {
      if (!output && (e as NodeJS.ErrnoException).code === 'EEXIST') continue
      throw e
    }
    try {
      try {
        await handle.writeFile(png)
      } finally {
        await handle.close()
      }
      return path
    } catch (e) {
      await unlink(path).catch(() => {})
      throw e
    }
  }
}

export function canOpen(env: NodeJS.ProcessEnv = process.env) {
  return (
    !env.CI &&
    !env.SSH_CONNECTION &&
    !env.SSH_TTY &&
    (process.platform !== 'linux' || !!(env.DISPLAY || env.WAYLAND_DISPLAY))
  )
}
export async function openImage(path: string) {
  const [program, ...args] =
    process.platform === 'darwin'
      ? ['/usr/bin/open', path]
      : process.platform === 'win32'
        ? ['rundll32.exe', 'url.dll,FileProtocolHandler', path]
        : ['xdg-open', path]
  return await new Promise<boolean>((done) => {
    const proc = spawn(program, args, { stdio: 'ignore', windowsHide: true })
    proc.once('error', () => done(false))
    proc.once('exit', (code) => done(code === 0))
    const timer = setTimeout(() => {
      proc.unref()
      done(true)
    }, 4000)
    timer.unref()
  })
}
