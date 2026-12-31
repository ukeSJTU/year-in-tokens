<h1 align="center">Year in Tokens</h1>

<p align="center">
  <strong>Your year with AI, told in pixels.</strong><br>
  Turn your local AI coding history into a shareable PNG.
</p>

<p align="center">
  <a href="https://github.com/ukeSJTU/year-in-tokens/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/ukeSJTU/year-in-tokens"></a>
  <a href="https://github.com/ukeSJTU/year-in-tokens/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/ukeSJTU/year-in-tokens/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/ukeSJTU/year-in-tokens/blob/main/LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-blue"></a>
</p>

<p align="center">English · <a href="https://github.com/ukeSJTU/year-in-tokens/blob/main/README.zh-CN.md">简体中文</a></p>

<p align="center">
  <a href="https://raw.githubusercontent.com/ukeSJTU/year-in-tokens/main/docs/previews/fox-en.png"><img width="47%" alt="Midnight fox with 266 active days and 3.1B tokens across Codex, Claude Code and Pi" src="https://raw.githubusercontent.com/ukeSJTU/year-in-tokens/main/docs/previews/fox-en.png"></a>
  <a href="https://raw.githubusercontent.com/ukeSJTU/year-in-tokens/main/docs/previews/cat-en.png"><img width="47%" alt="Daytime cat with 101 active days and 283M tokens split across three models" src="https://raw.githubusercontent.com/ukeSJTU/year-in-tokens/main/docs/previews/cat-en.png"></a>
  <br><sub>Sample data · Click a card for the full image</sub>
</p>

## Quick start

Paste this into a coding agent that can run commands on your computer.

```text
Make me an English year-in-review card from my local AI coding history.
Check for Node.js 22.13.0 or newer, then run this in the current folder:

npx --yes https://github.com/ukeSJTU/year-in-tokens/releases/download/v0.1.0/year-in-tokens-0.1.0.tgz --lang en --no-open

Show me the PNG and its full path. If there are no records, tell me which
year you checked and ask if I want to try another. Use only real data.
```

You can also run the command yourself. The PNG lands in the current folder. In January, you get last year's recap. Otherwise, you get the year so far.

## Make it yours

Tell your agent what you want, or add these flags to the command.

| To get | Add |
| --- | --- |
| A fox at midnight, signed Sam | `--pet fox --scene midnight --name Sam` |
| Just Codex and Claude Code in 2026 | `--year 2026 --agents codex,claude` |

Choose from eight pets and four scenes. Add `--help` to see all options.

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
