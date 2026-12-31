import { mkdtemp, realpath, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test as base } from 'vitest'

export const test = base.extend('dir', async ({ task }, { onCleanup }) => {
  const dir = await mkdtemp(join(tmpdir(), `yit-${task.id}-`))
  onCleanup(() => rm(dir, { recursive: true, force: true }))
  return realpath(dir)
})
