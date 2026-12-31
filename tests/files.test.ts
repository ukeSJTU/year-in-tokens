import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { test } from './fixtures/temp.js'
import { save } from '../src/cli/files.js'

test('concurrent saves preserve exactly the winning card at an explicit path', async ({
  dir,
  expect,
}) => {
  const path = join(dir, 'card.png')
  const cards = [Buffer.from('first'), Buffer.from('second'), Buffer.from('third')]
  const results = await Promise.allSettled(cards.map((card) => save(card, 2026, path)))

  expect(results.filter((r) => r.status === 'fulfilled')).toEqual([{ status: 'fulfilled', value: path }])
  const winner = results.findIndex((r) => r.status === 'fulfilled')
  expect(await readFile(path)).toEqual(cards[winner])
})

test('rejects an existing explicit path without changing the original', async ({ dir, expect }) => {
  const path = join(dir, 'card.png')
  await writeFile(path, 'original')

  await expect(save(Buffer.from('replacement'), 2026, path)).rejects.toMatchObject({ code: 'EEXIST' })
  expect(await readFile(path, 'utf8')).toBe('original')
})

test('uses the next available default filename without replacing earlier cards', async ({
  dir,
  expect,
}) => {
  const previous = process.cwd()
  process.chdir(dir)
  try {
    await writeFile('year-in-tokens-2026.png', 'original')
    await writeFile('year-in-tokens-2026-2.png', 'second')
    const path = await save(Buffer.from('third'), 2026)

    expect(path).toBe(join(dir, 'year-in-tokens-2026-3.png'))
    expect(await readFile(path, 'utf8')).toBe('third')
    expect(await readFile('year-in-tokens-2026.png', 'utf8')).toBe('original')
    expect(await readFile('year-in-tokens-2026-2.png', 'utf8')).toBe('second')
  } finally {
    process.chdir(previous)
  }
})
