<h1 align="center">Year in Tokens</h1>

<p align="center">
  <strong>把你和 AI 写代码的这一年，画成一张像素卡片。</strong><br>
  从本机记录生成，保存为一张可以分享的 PNG。
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/year-in-tokens"><img alt="npm 版本" src="https://img.shields.io/npm/v/year-in-tokens"></a>
  <a href="https://github.com/ukeSJTU/year-in-tokens/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/ukeSJTU/year-in-tokens/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/ukeSJTU/year-in-tokens/blob/main/LICENSE"><img alt="MIT 许可证" src="https://img.shields.io/badge/license-MIT-blue"></a>
</p>

<p align="center"><a href="https://github.com/ukeSJTU/year-in-tokens">English</a> · 简体中文</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/ukeSJTU/year-in-tokens/main/docs/previews/fox-zh.png"><img width="47%" alt="午夜的小狐狸，连续活跃 12 天，展示 Codex、Claude Code 和 Pi 的用量占比" src="https://raw.githubusercontent.com/ukeSJTU/year-in-tokens/main/docs/previews/fox-zh.png"></a>
  <a href="https://raw.githubusercontent.com/ukeSJTU/year-in-tokens/main/docs/previews/cat-zh.png"><img width="47%" alt="白天的小猫，十月全勤，展示各模型的用量占比" src="https://raw.githubusercontent.com/ukeSJTU/year-in-tokens/main/docs/previews/cat-zh.png"></a>
  <br><sub>示例使用虚构数据 · 点击卡片查看原图</sub>
</p>

## 快速开始

在平时用 AI 写代码的电脑上运行下面的命令。需要 Node.js 22.13.0 或更高版本。

```sh
npx year-in-tokens
```

程序会读取这台电脑上保留的使用记录，把 PNG 保存到当前目录，并在条件允许时自动打开。一月运行会回顾上一年，其他月份则统计今年到目前为止的用量。

## 换个搭配

```sh
# 让小狐狸陪你熬夜，顺便签个名
npx year-in-tokens --pet fox --scene midnight --name Sam

# 只看 2026 年用 Codex 和 Claude Code 的日子
npx year-in-tokens --year 2026 --agents codex,claude
```

有 8 种宠物和 4 种场景可选，也可以交给程序来挑。运行 `npx year-in-tokens --help` 查看全部选项，包括语言 `--lang`、保存路径 `--output` 和关闭自动打开 `--no-open`。

<details>
<summary>支持的 17 种工具及其参数</summary>

| 工具 | <code>--agents</code> |
| --- | --- |
| Codex | `codex` |
| Claude Code | `claude` |
| Pi | `pi` |
| OpenCode | `opencode` |
| Gemini CLI | `gemini` |
| Antigravity CLI | `agy` |
| DeepSeek Harness | `dsh` |
| Copilot CLI | `copilot` |
| Kimi CLI | `kimi` |
| Qwen Code | `qwen` |
| OpenClaw | `openclaw` |
| Hermes Agent | `hermes` |
| Cline | `cline` |
| Kilo | `kilo` |
| Goose | `goose` |
| Grok Build | `grok` |
| Droid | `droid` |

记录缺失或无法读取时，统计结果可能偏低。只统计一种工具时，如果有多个模型且各模型用量之和与总量一致，卡片就会展示模型占比。

</details>

---

**本地开发** · `pnpm install` → `pnpm test` → `pnpm build` · 运行 `pnpm previews` 重新生成示例图。

感谢 [ccusage](https://github.com/ccusage/ccusage)、[resvg-js](https://github.com/thx/resvg-js) 和 [Maple Mono](https://github.com/subframe7536/maple-font) · [MIT 许可证](https://github.com/ukeSJTU/year-in-tokens/blob/main/LICENSE)
