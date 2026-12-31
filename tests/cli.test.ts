import { expect, test } from 'vitest'
import { parseOptions } from '../src/cli/options.js'

function run(...args: string[]) {
  let stdout = '',
    stderr = ''
  const code = parseOptions(args, {
    writeOut: (text) => {
      stdout += text
    },
    writeErr: (text) => {
      stderr += text
    },
  })
  return { code, stdout, stderr }
}

test('help uses the requested language and lists the supported choices', () => {
  const zh = run('--help', '--lang=zh')
  expect(zh).toMatchObject({ code: 0, stderr: '' })
  expect(zh.stdout).toContain('用法')
  expect(zh.stdout).toContain('选择场景')
  expect(zh.stdout).toContain('midnight')
  expect(zh.stdout).not.toMatch(/Usage:|Options:|choices:|default:|display help/)

  const en = run('--lang', 'en', '-h')
  expect(en).toMatchObject({ code: 0, stderr: '' })
  expect(en.stdout).toContain('Choose a scene')
  expect(en.stdout).not.toMatch(/\p{Script=Han}/u)
})

test.each([
  [['--lang', 'zh', '--scene', 'invalid'], '--scene', 'midnight'],
  [['--pet=invalid', '--lang=zh'], '--pet', 'panda'],
  [['--lang', 'zh', '--output'], '--output', '缺少'],
  [['--lang=zh', '--oops'], '--oops', '未知'],
  [['--lang=zh', 'extra'], '参数', '--help'],
])('reports invalid arguments in Chinese for %j', (args, flag, detail) => {
  const result = run(...args)
  expect(result).toMatchObject({ code: 2, stdout: '' })
  expect(result.stderr).toContain(flag)
  expect(result.stderr).toContain(detail)
  expect(result.stderr).toMatch(/\p{Script=Han}/u)
  expect(result.stderr).not.toContain('error:')
})

test('keeps English diagnostics for --lang en', () => {
  const result = run('--lang', 'en', '--scene', 'invalid')
  expect(result).toMatchObject({ code: 2, stdout: '' })
  expect(result.stderr).toContain('Allowed choices')
  expect(result.stderr).not.toMatch(/\p{Script=Han}/u)
})
