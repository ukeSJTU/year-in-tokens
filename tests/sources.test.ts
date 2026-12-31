import { test as base } from './fixtures/temp.js'
import { scan } from '../src/sources/index.js'
import { dsh, lines, usageHome, writeClaudeLog, writeUsageLogs } from './fixtures/usage.js'

const test = base.extend('home', ({ dir }) => usageHome(dir))

test('counts each day and agent once across duplicate sessions, responses and log versions', async ({
  home,
  expect,
}) => {
  writeUsageLogs(home)
  const { rows, warnings } = await scan(
    2025,
    ['codex', 'claude', 'pi', 'opencode', 'gemini', 'agy', 'dsh'],
    home.env,
  )
  expect(warnings).toEqual([])
  expect(rows.map(({ agent, day, tokens }) => [agent, day, tokens]).sort()).toEqual([
    ['Antigravity CLI', '2025-06-17', 100],
    ['Claude Code', '2025-06-16', 50],
    ['Claude Code', '2025-06-17', 100],
    ['Codex', '2025-06-17', 320],
    ['DeepSeek Harness', '2025-06-17', 230],
    ['Gemini CLI', '2025-06-17', 240],
    ['OpenCode', '2025-06-17', 300],
    ['Pi', '2025-06-17', 210],
  ])
})

test('keeps readable DeepSeek usage and warns about a broken archive', async ({ home, expect }) => {
  home.write('.dsh/sessions/sample/session.jsonl', dsh(80))
  home.write('.dsh/sessions/damaged/session.v4.jsonl.zstd', 'not zstd')

  const result = await scan(2025, ['dsh', 'dsh'], home.env)
  expect(result.warnings).toEqual([{ agent: 'dsh', code: 'partial' }])
  expect(result.rows).toMatchObject([{ agent: 'DeepSeek Harness', tokens: 210 }])
})

test('assigns Pi usage to the year on each side of local midnight', async ({ home, expect }) => {
  const records = [new Date(2024, 11, 31, 23, 59), new Date(2025, 0, 1)].map((date, i) => ({
    type: 'message',
    timestamp: date.toISOString(),
    message: { role: 'assistant', model: 'gpt-5', usage: { totalTokens: i === 0 ? 7 : 11 } },
  }))
  home.write('.pi/agent/sessions/fake/time.jsonl', lines(records))

  const before = await scan(2024, ['pi'], home.env)
  const after = await scan(2025, ['pi'], home.env)
  expect(before.rows).toMatchObject([{ day: '2024-12-31', tokens: 7 }])
  expect(after.rows).toMatchObject([{ day: '2025-01-01', tokens: 11 }])
})

test('keeps totals but omits invalid model names from both Pi and Claude', async ({ home, expect }) => {
  writeClaudeLog(home)
  home.write('.claude/stats-cache.json', {
    dailyModelTokens: [{ date: '2025-06-17', tokensByModel: { '-bad': 190 } }],
  })
  home.write(
    '.pi/agent/sessions/fake/models.jsonl',
    lines([
      {
        type: 'message',
        timestamp: new Date(2025, 5, 17, 12).toISOString(),
        message: { role: 'assistant', model: '-bad', usage: { totalTokens: 45 } },
      },
    ]),
  )
  const { rows } = await scan(2025, ['pi', 'claude'], home.env)
  expect(rows.sort((a, b) => a.agent.localeCompare(b.agent))).toMatchObject([
    { agent: 'Claude Code', tokens: 190, byModel: undefined },
    { agent: 'Pi', tokens: 45, byModel: undefined },
  ])
})

test('warns about an unknown DeepSeek log version even when no usage was found', async ({
  home,
  expect,
}) => {
  home.write('.dsh/sessions/future/session.v999.jsonl', lines([{ type: 'session', version: 999 }]))
  expect(await scan(2025, ['dsh'], home.env)).toEqual({
    warnings: [{ agent: 'dsh', code: 'version' }],
    rows: [],
  })
})

test('recovers Claude cache with a warning when the configured projects directory is missing', async ({
  home,
  expect,
}) => {
  home.write('.claude/stats-cache.json', {
    dailyModelTokens: [{ date: '2025-06-17', tokensByModel: { m: 190 } }],
  })
  expect(await scan(2025, ['claude'], home.env)).toEqual({
    rows: [{ agent: 'Claude Code', day: '2025-06-17', tokens: 190, byModel: { m: 190 } }],
    warnings: [{ agent: 'claude', code: 'partial' }],
  })
})

test('uses the larger Claude cache total without adding the same day twice', async ({
  home,
  expect,
}) => {
  writeClaudeLog(home)
  home.write('.claude/stats-cache.json', {
    dailyModelTokens: [{ date: '2025-06-17', tokensByModel: { m: 190 } }],
  })

  const result = await scan(2025, ['claude'], home.env)
  expect(result.warnings).toEqual([{ agent: 'claude', code: 'overlap' }])
  expect(result.rows).toMatchObject([{ day: '2025-06-17', tokens: 190 }])
})

test('keeps positive Claude usage alongside idle models and ignores invalid days', async ({
  home,
  expect,
}) => {
  writeClaudeLog(home)
  home.write('.claude/stats-cache.json', {
    dailyModelTokens: [
      { date: '2025-06-17', tokensByModel: { active: 190, idle: 0 } },
      { date: '2025-06-18', tokensByModel: { idle: 0 } },
      { date: '2025-06-19', tokensByModel: { active: 100, bad: -1 } },
      { date: '2025-06-20', tokensByModel: { active: 100, bad: 0.5 } },
    ],
  })
  const result = await scan(2025, ['claude'], home.env)
  expect(result.warnings).toEqual([{ agent: 'claude', code: 'overlap' }])
  expect(result.rows).toEqual([
    { agent: 'Claude Code', day: '2025-06-17', tokens: 190, byModel: { active: 190 } },
  ])
})
