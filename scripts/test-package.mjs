// Exercise the npm artifact in a fresh install with a synthetic Claude Code session.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { version } from 'node:process'

const { name, version: expected } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)))
const dir = mkdtempSync(join(tmpdir(), 'year-in-tokens-'))
const windows = process.platform === 'win32'
const npm = (args, cwd) => execFileSync('npm', args, { cwd, shell: windows, stdio: 'inherit' })
try {
  const published = process.argv.includes('--published')
  if (!published) npm(['pack', '--silent'], process.cwd())
  writeFileSync(join(dir, 'package.json'), '{"private":true}')
  const source = published ? name + '@' + expected : name + '-' + expected + '.tgz'
  if (!published) copyFileSync(source, join(dir, source))
  npm(['install', '--no-audit', '--no-fund', source], dir)

  const config = join(dir, '.claude')
  const project = join(config, 'projects', 'demo')
  mkdirSync(project, { recursive: true })
  const entry = {
    timestamp: '2025-07-15T12:00:00.000Z',
    type: 'assistant',
    requestId: 'req-demo',
    message: {
      id: 'msg-demo',
      role: 'assistant',
      model: 'claude-sonnet-4',
      usage: {
        input_tokens: 42,
        output_tokens: 18,
        cache_creation_input_tokens: 0,
        cache_read_input_tokens: 0,
      },
    },
  }
  writeFileSync(join(project, 'session.jsonl'), JSON.stringify(entry) + '\n')
  const env = {
    ...process.env,
    CI: '1',
    HOME: dir,
    USERPROFILE: dir,
    CLAUDE_CONFIG_DIR: config,
    LANG: 'en_US.UTF-8',
  }
  const run = (...args) =>
    execFileSync(
      windows ? '.\\node_modules\\.bin\\' + name + '.cmd' : './node_modules/.bin/' + name,
      args,
      {
        cwd: dir,
        env,
        encoding: 'utf8',
        shell: windows,
      },
    )
  assert.equal(run('--version').trim(), expected)
  const result = run(
    '--year',
    '2025',
    '--agents',
    'claude',
    '--lang',
    'en',
    '--no-open',
    '--output',
    'card.png',
  )
  assert.match(result, /1 active day · 60 tokens/)
  const image = readFileSync(join(dir, 'card.png'))
  assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  assert.equal(image.readUInt32BE(16), 2160)
  assert.equal(image.readUInt32BE(20), 2880)
  console.log(`${name}@${expected} on ${process.platform} ${version} rendered a 2160 × 2880 PNG.`)
} finally {
  rmSync(dir, { recursive: true, force: true })
}
