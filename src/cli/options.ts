import { Command, CommanderError, Option, type OutputConfiguration } from 'commander'
import { createRequire } from 'node:module'
import { ids } from '../sources/ccusage.js'
import { pets, scenes, type Pet, type Scene } from '../art/index.js'
import type { Language } from '../i18n/card.js'

const version = createRequire(import.meta.url)('../../package.json').version
const locale =
  process.env.LC_ALL ||
  process.env.LC_MESSAGES ||
  process.env.LANG ||
  Intl.DateTimeFormat().resolvedOptions().locale
const defaultLanguage = /^zh/i.test(locale) ? 'zh' : 'en'

// Commander may print help or reject an earlier option before returning parsed values.
export function terminalLanguage(args: string[]): Language {
  let language: Language = defaultLanguage
  for (const [i, arg] of args.entries()) {
    if (arg === '--') break
    const value = arg === '--lang' ? args[i + 1] : arg.startsWith('--lang=') ? arg.slice(7) : undefined
    if (value === 'zh' || value === 'en') language = value
  }
  return language
}

interface Options {
  year?: string
  lang: Language
  pet?: Pet
  scene?: Scene
  agents?: string
  name?: string
  output?: string
  open: boolean
  brand: boolean
}

function chineseError(error: CommanderError, cli: Command) {
  // Commander exposes the error code, but the offending flag is only in the message.
  const flag = error.message.match(/'(-{1,2}[\w-]+)/)?.[1]
  if (flag) {
    if (error.code === 'commander.unknownOption') return '未知选项 ' + flag + '。请用 --help 查看用法。'
    if (error.code === 'commander.optionMissingArgument') return '选项 ' + flag + ' 缺少参数。'
    const choices = cli.options.find((option) => option.long === flag)?.argChoices
    if (choices) return '选项 ' + flag + ' 的值无效。可选值为 ' + choices.join(', ') + '。'
  }
  return '参数无效。请用 --help 查看用法。'
}

export function parseOptions(args: string[], output: OutputConfiguration = {}): Options | number {
  const zh = terminalLanguage(args) === 'zh'
  const cli = new Command()
    .configureOutput(output)
    .name('year-in-tokens')
    .version(version, '-V, --version', zh ? '显示版本号' : 'Show version')
    .helpOption('-h, --help', zh ? '显示帮助' : 'Show help')
    .description(zh ? '本地 AI 编程年度回顾' : 'Your year with AI, told in pixels.')
    .allowExcessArguments(false)
    .exitOverride()
    .option(
      '--year <YYYY>',
      zh ? '统计年份（1 月默认统计上一年）' : 'Calendar year (January defaults to last year)',
    )
    .addOption(
      new Option('--lang <language>', zh ? '卡片和终端语言' : 'Card and terminal language')
        .choices(['zh', 'en'])
        .default(defaultLanguage),
    )
    .addOption(
      new Option('--pet <id>', zh ? '选择宠物（默认随机）' : 'Choose a pet (default: random)').choices(
        pets,
      ),
    )
    .addOption(
      new Option('--scene <id>', zh ? '选择场景（默认自动）' : 'Choose a scene (default: auto)').choices(
        scenes,
      ),
    )
    .option(
      '--agents <ids>',
      (zh ? '选择工具，用英文逗号分隔。可选 ' : 'Comma-separated agents: ') + ids.join(', '),
    )
    .option('--name <text>', zh ? '显示在卡片上的昵称（可选）' : 'Optional public nickname')
    .option('--output <path>', zh ? '保存 PNG 的路径，不覆盖已有文件' : 'New PNG path, never overwrites')
    .option('--no-open', zh ? '保存后不打开图片' : 'Do not open the PNG')
    .option('--no-brand', zh ? '隐藏页脚签名' : 'Hide the footer signature')
  if (zh) {
    cli.configureOutput({ outputError: () => {} })
    cli.usage('[选项]').configureHelp({
      styleTitle: (title) => (title === 'Usage:' ? '用法' : '选项'),
      optionDescription(option) {
        const choices = option.argChoices ? '，可选 ' + option.argChoices.join(', ') : ''
        const fallback = option.defaultValue === undefined ? '' : '，默认 ' + option.defaultValue
        return option.description + choices + fallback
      },
    })
  }
  try {
    cli.parse(args, { from: 'user' })
    return cli.opts<Options>()
  } catch (error) {
    if (!(error instanceof CommanderError)) throw error
    if (error.exitCode === 0) return 0
    if (zh) cli.configureOutput().writeErr?.(chineseError(error, cli) + '\n')
    return 2
  }
}
