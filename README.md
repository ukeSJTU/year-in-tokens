<h1 align="center">Year in Tokens</h1>

<p align="center">
  <strong>Your year with AI, told in pixels.</strong><br>
  Turn your local AI coding history into a shareable PNG.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/year-in-tokens"><img alt="npm version" src="https://img.shields.io/npm/v/year-in-tokens"></a>
  <a href="https://github.com/ukeSJTU/year-in-tokens/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/ukeSJTU/year-in-tokens/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/ukeSJTU/year-in-tokens/blob/main/LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-blue"></a>
</p>

<p align="center">English · <a href="https://github.com/ukeSJTU/year-in-tokens/blob/main/README.zh-CN.md">简体中文</a></p>

<p align="center">
  <a href="https://raw.githubusercontent.com/ukeSJTU/year-in-tokens/main/docs/previews/fox-en.png"><img width="47%" alt="A midnight fox with a 12-day streak and usage split across Codex, Claude Code and Pi" src="https://raw.githubusercontent.com/ukeSJTU/year-in-tokens/main/docs/previews/fox-en.png"></a>
  <a href="https://raw.githubusercontent.com/ukeSJTU/year-in-tokens/main/docs/previews/cat-en.png"><img width="47%" alt="A daytime cat with a full October heatmap and a breakdown by model" src="https://raw.githubusercontent.com/ukeSJTU/year-in-tokens/main/docs/previews/cat-en.png"></a>
  <br><sub>Sample data · Click a card for the full image</sub>
</p>

## Quick start

Run this on the computer where you code with AI. You'll need Node.js 22.13.0 or newer.

```sh
npx year-in-tokens
```

The CLI reads the history still on this computer and saves a PNG in the current folder. It opens the card automatically when possible. In January, you get last year's recap. Otherwise, you get the year so far.

## Make it yours

```sh
# Pick a companion and a time of day
npx year-in-tokens --pet fox --scene midnight --name Sam

# Look back at a specific year and just two tools
npx year-in-tokens --year 2026 --agents codex,claude
```

Choose from eight pets and four scenes, or let the CLI pick. See `npx year-in-tokens --help` for all options, including `--lang`, `--output` and `--no-open`.

<details>
<summary>All 17 supported tools and their IDs</summary>

| Tool | <code>--agents</code> |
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

Missing or unreadable logs can lower totals. For a single tool, the card shows model shares when the records cover multiple models and account for all tokens.

</details>

---

**Development** · `pnpm install` → `pnpm test` → `pnpm build` · Regenerate the examples with `pnpm previews`.

Built with [ccusage](https://github.com/ccusage/ccusage), [resvg-js](https://github.com/thx/resvg-js) and [Maple Mono](https://github.com/subframe7536/maple-font) · [MIT](https://github.com/ukeSJTU/year-in-tokens/blob/main/LICENSE)
