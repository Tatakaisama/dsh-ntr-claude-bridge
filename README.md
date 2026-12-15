# dsh-ntr-claude-bridge

A minimal, zero-build client bridge plugin for [DeepSeek Harness (DSH)](https://github.com/deepseek-ai) that makes `dsh-ntr` and `dsh-claude-style` work cleanly together without touching either plugin's source code.

## Features

1. **Ask / Permission Question Cards follow `dsh-claude-style`**:
   - Scoped strictly to `body[data-dsh-claude-style]`.
   - Driven by live CSS variables exposed by `dsh-claude-style` and DSH theme aliases (`--dsw-specific-input-major`, `--dsh-claude-table-head`, `--dsh-claude-divider`, `--dsh-claude-field-ring`, `--dsh-claude-inverse-fill`, `--dsh-claude-inverse-ink`, `--dsh-claude-chip`, `--dsh-claude-hover-bg`, `--dsh-content-font-size`, `--dsh-claude-timing-feedback`, `--dsw-alias-*`), so background, border, accent, typography, and hover states automatically track future `dsh-claude-style` updates.
   - Preserves all `dsh-ntr` Ask/Permission interactions (single/multi-select, custom inputs, pagination, collapse/expand, countdowns).
2. **NTR Agent Mode Selector (`plan` / `default` / `acceptEdits`, etc.)**:
   - Reveals `dsh-ntr`'s real agent mode trigger (`button[data-ntr-selector="mode"]`) when `dsh-claude-style` redraws the permission slot.
   - Suppresses `dsh-claude-style`'s native DSH access control (`.dsh-claude-perm-container` and hero `[data-composer-segments]`) only for NTR seats, keeping non-NTR conversations completely untouched.
   - Aligns the NTR mode button and portaled dropdown menu (`.ntr-nselect-menu`) with `dsh-claude-style`'s footer control and popover card styling across light, dark, and host palettes.
3. **Single, Accurate Context Meter Display**:
   - Hides `dsh-ntr`'s duplicate `.ntr-acp-meter` row under `body[data-dsh-claude-style]` while keeping it as the live ACP `usage_update` source.
   - Mirrors the agent's real context occupancy (`percent` and `used / size`) onto `dsh-claude-style`'s footer pie/ring (`[data-dsh-claude-meter-ring]`), hover dialog header (`[data-dsh-claude-context-panel]`), collapsed mini summary, and session panel context header/remaining space (`.dsh-claude-panel-context`), leaving category breakdown rows untouched and cleanly restoring non-NTR conversations.

## Installation

Install directly from GitHub in DSH Market or in your DSH profile directory (for example `~/.dsh/profiles/desktop`):

```bash
github:Tatakaisama/dsh-ntr-claude-bridge
```

## Verification

```bash
npm run check
```
