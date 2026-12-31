// Public synthetic fixtures only. No user messages, project names or real IDs.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

export const lines = (items: unknown[]) => items.map((v) => JSON.stringify(v)).join('\n') + '\n'
// Cache keys are local dates. Keep the log timestamps on that same calendar day.
const time = new Date(2025, 5, 17, 12).toISOString()
const ms = Date.parse(time)
export function dsh(count: number, version = 4) {
  return lines([
    { type: 'session', version, createdAt: ms, id: 'sample' },
    {
      type: 'request/header',
      seq: 1,
      time: ms,
      data: {
        header: { config: { provider: 'deepseek-official', model: 'deepseek-v4-pro' }, tools: [] },
        reason: 'initial',
      },
    },
    {
      type: 'assistant/message',
      seq: 2,
      time: ms + 1,
      data: {
        turn: 1,
        step: 1,
        message: { role: 'assistant', content: [] },
        stream: [],
        usage: { inputTokens: count, outputTokens: 10, cacheReadTokens: 100, cacheWriteTokens: 20 },
      },
    },
  ])
}

export function usageHome(home: string) {
  const write = (path: string, data: string | object) => {
    const file = join(home, path)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, typeof data === 'string' ? data : JSON.stringify(data))
  }
  const env = {
    HOME: home,
    USERPROFILE: home,
    XDG_DATA_HOME: join(home, '.local/share'),
    XDG_CONFIG_HOME: join(home, '.config'),
    XDG_CACHE_HOME: join(home, '.cache'),
    APPDATA: join(home, 'AppData/Roaming'),
    LOCALAPPDATA: join(home, 'AppData/Local'),
    TZ: Intl.DateTimeFormat().resolvedOptions().timeZone,
    CI: '1',
    ANTIGRAVITY_DATA_DIR: join(home, '.gemini/antigravity-cli/conversations'),
    OPENCODE_DATA_DIR: join(home, '.local/share/opencode'),
    GEMINI_DATA_DIR: join(home, '.gemini'),
    DSH_HOME: join(home, '.dsh'),
    CODEX_HOME: join(home, '.codex'),
    CLAUDE_CONFIG_DIR: join(home, '.claude'),
    PI_AGENT_DIR: join(home, '.pi/agent'),
  }
  return { env, write }
}

type UsageHome = ReturnType<typeof usageHome>
const id = '11111111-2222-4000-8111-111111111111'

export function writeClaudeLog({ write }: UsageHome) {
  const claude = {
    timestamp: time,
    type: 'assistant',
    requestId: 'req-a',
    sessionId: id,
    message: {
      id: 'msg-a',
      role: 'assistant',
      model: 'claude-sonnet-4',
      usage: {
        input_tokens: 10,
        output_tokens: 20,
        cache_creation_input_tokens: 30,
        cache_read_input_tokens: 40,
      },
    },
  }
  write('.claude/projects/fake/demo.jsonl', lines([claude, claude]))
}

export function writeUsageLogs(home: UsageHome) {
  const { write, env } = home
  const u = {
    input_tokens: 300,
    cached_input_tokens: 150,
    output_tokens: 20,
    reasoning_output_tokens: 5,
    total_tokens: 320,
  }
  const event = {
    timestamp: time,
    type: 'event_msg',
    payload: { type: 'token_count', info: { total_token_usage: u, last_token_usage: u } },
  }
  const transcript = lines([
    { type: 'session_meta', timestamp: time, payload: { id, cli_version: '0.144.0' } },
    { type: 'turn_context', timestamp: time, payload: { model: 'gpt-5' } },
    event,
    event,
  ])
  const name = 'rollout-2025-06-17T12-00-00-' + id + '.jsonl'
  write('.codex/sessions/2025/06/17/' + name, transcript)
  write('.codex/archived_sessions/' + name, transcript)
  writeClaudeLog(home)
  write('.claude/stats-cache.json', {
    dailyModelTokens: [
      { date: '2025-06-17', tokensByModel: { 'claude-sonnet-4': 100 } },
      { date: '2025-06-16', tokensByModel: { 'claude-sonnet-4': 50 } },
    ],
  })
  const pi = {
    type: 'message',
    timestamp: time,
    message: {
      role: 'assistant',
      responseId: 'resp-a',
      model: 'gpt-5',
      usage: { input: 110, output: 40, cacheRead: 50, cacheWrite: 10 },
    },
  }
  write('.pi/agent/sessions/fake/a.jsonl', lines([pi, { ...pi, id: 'copy' }]))
  write('.dsh/sessions/fake/sample/session.v3.jsonl', dsh(800, 3))
  write('.dsh/sessions/fake/sample/session.v4.jsonl', dsh(100))
  write('.gemini/tmp/fake/chats/session-2025-06-17T12-00-aaaa1111.json', {
    sessionId: id,
    projectHash: 'fake',
    startTime: time,
    lastUpdated: time,
    messages: [
      {
        id: 'm1',
        type: 'gemini',
        timestamp: time,
        model: 'gemini-2.5-pro',
        tokens: { input: 200, output: 30, cached: 20, thoughts: 10, total: 240 },
      },
    ],
  })
  write('.local/share/opencode/storage/message/ses_a/msg_a.json', {
    id: 'msg_a',
    sessionID: 'ses_a',
    role: 'assistant',
    modelID: 'gpt-5',
    providerID: 'openai',
    time: { created: ms },
    tokens: { input: 200, output: 25, cache: { read: 70, write: 5 } },
  })
  const root = env.ANTIGRAVITY_DATA_DIR
  mkdirSync(root, { recursive: true })
  const db = new DatabaseSync(join(root, 'demo.db'))
  try {
    db.exec('CREATE TABLE gen_metadata (idx INTEGER PRIMARY KEY, data BLOB NOT NULL)')
    // Minimal protobuf record: model usage, timestamp, model label.
    const vint = (n: number): number[] =>
      n < 128 ? [n] : [(n % 128) | 128, ...vint(Math.floor(n / 128))]
    const field = (id: number, b: number[] | Buffer) => [...vint(id * 8 + 2), ...vint(b.length), ...b]
    const model = [
      ...field(4, [16, 80, 24, 20]),
      ...field(9, field(4, [8, ...vint(ms / 1000)])),
      ...field(19, Buffer.from('gemini-3-pro')),
    ]
    db.prepare('INSERT INTO gen_metadata VALUES(1,?)').run(Buffer.from(field(1, model)))
  } finally {
    db.close()
  }
}
