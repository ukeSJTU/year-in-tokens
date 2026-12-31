<h1 align="center">Year in Tokens</h1>

<p align="center">
  <strong>把你和 AI 写代码的这一年，画成一张像素卡片。</strong><br>
  从本机记录生成，保存为一张可以分享的 PNG。
</p>

<p align="center">
  <a href="https://github.com/ukeSJTU/year-in-tokens/releases/latest"><img alt="最新版本" src="https://img.shields.io/github/v/release/ukeSJTU/year-in-tokens"></a>
  <a href="https://github.com/ukeSJTU/year-in-tokens/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/ukeSJTU/year-in-tokens/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/ukeSJTU/year-in-tokens/blob/main/LICENSE"><img alt="MIT 许可证" src="https://img.shields.io/badge/license-MIT-blue"></a>
</p>

<p align="center"><a href="https://github.com/ukeSJTU/year-in-tokens">English</a> · 简体中文</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/ukeSJTU/year-in-tokens/main/docs/previews/fox-zh.png"><img width="47%" alt="午夜的小狐狸，活跃 266 天，Codex、Claude Code 和 Pi 合计约 31 亿个 token" src="https://raw.githubusercontent.com/ukeSJTU/year-in-tokens/main/docs/previews/fox-zh.png"></a>
  <a href="https://raw.githubusercontent.com/ukeSJTU/year-in-tokens/main/docs/previews/cat-zh.png"><img width="47%" alt="白天的小猫，活跃 101 天，三个模型合计约 2.8 亿个 token" src="https://raw.githubusercontent.com/ukeSJTU/year-in-tokens/main/docs/previews/cat-zh.png"></a>
  <br><sub>示例使用虚构数据 · 点击卡片查看原图</sub>
</p>

## 快速开始

把下面这段话发给能在你电脑上运行命令的编程 Agent。

```text
请用这台电脑上的真实用量记录，帮我生成一张中文 AI 编程年度回顾卡片。
确认 Node.js 版本至少为 22.13.0，然后在当前目录运行：

npx --yes https://github.com/ukeSJTU/year-in-tokens/releases/download/v0.1.0/year-in-tokens-0.1.0.tgz --lang zh --no-open

请直接展示生成的 PNG，并告诉我文件的完整路径。如果没有可用记录，
请告诉我查的是哪一年，并询问要不要换一年。不要编造数据。
```

也可以自己在终端运行上面的命令。图片会保存在当前目录。一月默认回顾上一年，其他月份统计今年到目前为止的用量。

## 换个搭配

在命令末尾加上这些选项，或直接告诉 Agent 你的偏好。

| 想要的效果 | 追加参数 |
| --- | --- |
| 午夜的小狐狸，署名 Sam | `--pet fox --scene midnight --name Sam` |
| 只看 2026 年的 Codex 和 Claude Code | `--year 2026 --agents codex,claude` |

共 8 种宠物、4 种场景。加上 `--help` 查看全部选项。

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
