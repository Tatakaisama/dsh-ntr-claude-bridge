# dsh-ntr-claude-bridge

A minimal, zero-build client style bridge plugin for [DeepSeek Harness (DSH)](https://github.com/deepseek-ai) that aligns `dsh-ntr` Ask / Permission cards and NTR mode selector menus with `dsh-claude-style` CSS variables.

## Features

- **Zero modification to `dsh-ntr` or `dsh-claude-style`**: Safe across upgrades of both plugins.
- **Automatic theme tracking**: Uses live CSS custom properties exposed by `dsh-claude-style` under `body[data-dsh-claude-style]` (`--dsw-specific-input-major`, `--dsh-claude-table-head`, `--dsh-claude-divider`, `--dsh-claude-field-ring`, `--dsh-content-font-size`, `--dsh-claude-timing-feedback`, `--dsw-alias-*`), with graceful fallbacks when `dsh-claude-style` is disabled.
- **Zero functional loss**: Pure CSS overlay; preserves all `dsh-ntr` Ask interactions (single/multi select, companion text input, pagination, collapse/expand, countdowns, and permission actions) and lets `dsh-ntr` handle agent mode options (`plan` / `default` / `acceptEdits`, etc.) natively.

## Installation

In your DSH profile directory (for example `~/.dsh/profiles/desktop`):

```bash
npm install github:Tatakaisama/dsh-ntr-claude-bridge
```

Then add `"dsh-ntr-claude-bridge"` to `dsh.profile.bundles` in your profile's `package.json`, and restart DSH.
