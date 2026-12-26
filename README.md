# dsh-ntr-claude-bridge

A zero-build DSH web plugin for NTR conversations in Claude Style. It uses the host React runtime and session slots. It leaves model requests, session IDs and the model's context window unchanged.

## 0.5.0

- **Context meter** — the bridge renders its own SVG ring, percentage and click-open details. It uses Claude Style's footer when available and the standard composer dock otherwise. Pie display, number visibility and theme colours follow Claude Style. Escape and outside clicks close the details.
- **Session panel** — the meter, popup, context section and collapsed summary share one reading per DSH session. Hover over the figures for the exact token counts. Other panel sections and ordinary conversations keep their original components.
- **Host changes** — the host entry now only registers the web bundle. The stream listener hooks from 0.4.2 have been removed. If another plugin rewrites session IDs, resolve that conflict separately. This bridge never joins unrelated sessions or migrates stored history.

### How context readings work

The bridge prefers the live NTR Store row. A missing row, empty list or invalid sample triggers a read of the NTR `/acp` → `session/chat-list` RPC, even if the Store already points to this conversation. A matching session snapshot can provide an interim reading. While the conversation is visible and still waiting for a valid Store sample, the fallback polls every five seconds. A fresh Store sample, mode change or unsubscribe invalidates outstanding reads.

An empty ring indicates that the agent has yet to report valid usage. An explicit zero with positive capacity displays 0%. If a reading temporarily disappears, the last reported value is labelled and kept in memory only for the current binding. Changing ACP sessions or leaving ACP mode clears it. Released sessions are labelled separately. The bridge does not estimate token counts or guess a window size.

### Other features

- **Ask and permissions** — NTR renders the prompts, inputs, timers and action buttons. Scoped styles use Claude Style and DSH theme variables.
- **Agent mode** — the bridge shows the NTR mode button and styles its associated menu while suppressing duplicate access controls.
- **Model and mascot** — the selected ACP model is reflected in the DSH model directory snapshot for Claude Style's model-bound mascot.

The implementation follows NTR 0.8.8 and Claude Style 0.23.5. Changes to session slot IDs, injected services or the composer layout may require updates.

## Installation

Install `dsh-ntr` and `dsh-claude-style`, then install the bridge from GitHub in DSH Market or your DSH profile:

```text
github:Tatakaisama/dsh-ntr-claude-bridge
```

If your profile pins a Git commit, update the bridge through the market to pick up a newer revision. No build step or additional runtime package is needed.

## Verification

```sh
npm run check          # syntax and dependency-free Store/RPC tests
npm ci                 # development dependencies only
npm run test:browser   # local Chrome, or set CHROME_PATH to a Chromium executable
```

The browser test mounts React with DSH SlotCore and simulated NTR and Claude Style components. It covers concurrent sessions, missing and delayed usage, RPC recovery, popup interaction, footer removal, theme switching, model sync and teardown. Live agent integration requires separate desktop testing.
