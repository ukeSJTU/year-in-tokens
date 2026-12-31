#!/usr/bin/env node
import { parseOptions, terminalLanguage } from './options.js'
import { intro, log, outro, spinner } from '@clack/prompts'
import { defaultYear, summarize } from '../stats/index.js'
import { agents, ids, type Agent } from '../sources/ccusage.js'
import { scan } from '../sources/index.js'
import { pickPet, sceneFor } from '../art/index.js'
import { save, canOpen, openImage } from './files.js'

const interactive = !!process.stdout.isTTY && !process.env.CI && process.env.TERM !== 'dumb'
const info = (s: string) => (interactive ? log.info(s) : console.log(s))
const warn = (s: string) => (interactive ? log.warn(s) : console.error(s))
async function main() {
  const opts = parseOptions(process.argv.slice(2))
  if (typeof opts === 'number') return opts
  const zh = opts.lang === 'zh'
  const year = opts.year === undefined ? defaultYear() : Number(opts.year)
  const selected = opts.agents
    ?.split(',')
    .map((x) => x.trim().toLowerCase())
    .map((x) => (x === 'antigravity' ? 'agy' : x))
  if (
    (opts.year !== undefined && !/^[1-9]\d{3}$/.test(opts.year)) ||
    selected?.some((x) => !ids.includes(x as Agent)) ||
    (opts.output !== undefined && !/\.png$/i.test(opts.output)) ||
    opts.name?.trim() === ''
  ) {
    warn(
      zh
        ? '参数无效。请用 --help 检查年份、工具、昵称和 PNG 路径。'
        : 'Invalid year, agent, nickname or PNG path. See --help.',
    )
    return 2
  }
  const heading = 'year-in-tokens ' + year
  if (interactive) intro(heading)
  else info(heading)
  const progress = interactive ? spinner() : undefined
  const finding = zh ? '正在读取本机用量' : 'Reading local usage'
  if (progress) progress.start(finding)
  else info(finding)
  const { rows, warnings } = await scan(year, selected as Agent[] | undefined)
  progress?.stop(zh ? '读取完成' : 'Scan complete')
  const s = summarize(rows, year)
  for (const w of warnings) {
    const warningsByCode = zh
      ? {
          overlap: '日志和缓存有重叠，每天只取较大的用量。',
          version: '检测到未验证的日志版本，可能漏计。',
          failed: '读取失败，已跳过。',
          partial: '部分记录无法读取或验证，仅统计可用数据。',
          empty: '该年没有可用记录。',
        }
      : {
          overlap: 'Cache and logs overlap. Kept the higher total per day.',
          version: 'Unverified log version. Some usage may be missing.',
          failed: 'Could not read this source. Skipped.',
          partial: 'Some records could not be read or verified. Using available data.',
          empty: 'No data for that year.',
        }
    warn(agents[w.agent] + ' · ' + warningsByCode[w.code])
  }
  if (!s.activeDays) {
    warn(
      zh
        ? '没有有效的用量记录。请检查年份、工具和本机历史记录。'
        : 'No usage found. Check the year, selected agents and retained local history.',
    )
    return 1
  }
  info(Object.keys(s.byAgent).sort().join(' · '))
  const dates = Object.keys(s.daily).sort()
  info(
    dates[0] +
      ' — ' +
      dates.at(-1) +
      ' · ' +
      s.activeDays +
      (zh ? ' 个活跃日' : s.activeDays === 1 ? ' active day' : ' active days') +
      ' · ' +
      s.totalTokens.toLocaleString('en-US') +
      ' tokens',
  )
  const { displayName } = await import('../card/type.js')
  if (opts.name && displayName(opts.name).lost)
    warn(
      zh
        ? '昵称过长或包含不支持的字形，已省略部分字符。'
        : 'Some nickname characters were omitted due to length or missing glyphs.',
    )
  const pet = opts.pet ?? pickPet(),
    scene = opts.scene ?? sceneFor(s)
  const drawing = (zh ? '绘制中' : 'Drawing') + ' · ' + pet + ' / ' + scene
  if (progress) progress.start(drawing)
  else info(drawing)
  let image: Buffer
  try {
    const { png } = await import('../card/index.js')
    image = png(s, { ...opts, pet, scene })
  } catch {
    progress?.stop(zh ? '绘制失败' : 'Rendering failed')
    warn(
      zh
        ? '请重新安装并保留平台可选依赖。'
        : 'Check the installation, including optional native dependencies.',
    )
    return 1
  }
  progress?.stop(zh ? '绘制完成' : 'Rendered')
  let path: string
  try {
    path = await save(image, year, opts.output)
  } catch (e) {
    const exists = (e as NodeJS.ErrnoException).code === 'EEXIST'
    warn(
      exists
        ? zh
          ? '输出文件已存在，请更换路径。'
          : 'Output exists. Choose another path.'
        : zh
          ? '无法写入，请检查目标目录和权限。'
          : 'Cannot write PNG. Check the output directory and permissions.',
    )
    return 1
  }
  const saved = (zh ? '已保存 · ' : 'Saved · ') + path
  if (interactive) outro(saved)
  else console.log(saved)
  if (opts.open && canOpen() && !(await openImage(path).catch(() => false)))
    warn(
      zh
        ? '未能自动打开图片，请使用上方路径。'
        : 'Could not open automatically. The PNG is saved above.',
    )
  return 0
}
try {
  process.exitCode = await main()
} catch {
  console.error(
    terminalLanguage(process.argv.slice(2)) === 'zh'
      ? '无法生成卡片。请检查安装及本地数据。'
      : 'Unable to generate card. Check the installation and local data.',
  )
  process.exitCode = 1
}
