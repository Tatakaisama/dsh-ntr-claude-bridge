# dsh-ntr-claude-bridge

A zero-build DSH web plugin that keeps **NTR’s native controls** in a Claude Style conversation. It does not edit either upstream package, intercept network traffic or change the model’s context window.

## 0.4.2

- **DS Bot compatibility (`acp` session guard)** — preserves NTR’s real DSH `sessionId` on `provider === 'acp'` `llm/stream` calls when `ds-bot` is installed, bypassing `ds-bot`’s `cacheAffinitySession` session-ID hashing and `gateSharedProvider` throttling without modifying `ds-bot`. Works across plugin load orders, `ds-bot` updates/reloads, and bridge reloads so NTR task and ask windows keep displaying reliably.

## 0.4.1

- **Model / Mascot sync** — bridges live NTR ACP model selection into DSH’s `modelDirectories` snapshot and re-emits store updates on model changes or prompt submissions so Claude Style’s model-bound mascot switches immediately in new and existing windows. All existing 0.4.0 bridge behaviors are unchanged.

## 0.4.0

- **Ask and permissions** — NTR still renders the questions, options, inputs, timers and action buttons. Scoped CSS uses Claude Style and DSH theme variables. No answers, keyboard handlers or submission logic are reimplemented.
- **Agent mode** — restores the actual NTR mode button and suppresses duplicate DSH access controls in that seat only. Only the portaled menu linked to the open mode button is themed. With no reliable match, the menu keeps NTR’s styling.
- **Composer** — NTR’s own context button and click-open popup replace the projected reading visually. The button stays in its original React tree. The bridge reserves the Claude footer position, uses CSS anchor positioning or measured coordinates, and leaves the native button in the dock if there is no usable seat. Ring/pie, number visibility and theme tokens follow Claude Style. When the two readings disagree, the icon uses NTR’s percentage and theme-based ramp approximations or configured custom stops rather than copying the wrong projected colour.
- **Session panel** — the context section and collapsed summary display the agent’s reported `used / size` and remaining space. Hover over the figures for full token counts. No DSH category estimates or compaction thresholds are mixed into the ACP reading. Session totals, costs and other sections are left alone. Non-ACP sessions render the original Claude Style components.

### Data and compatibility

The bridge shares a read-only subscription to the NTR Store per DSH session. It checks the session identity before using a row, prefers live sessions, and labels the last reported reading of a released session. When no matching Store is available it can read NTR’s `/acp` → `session/chat-list` RPC. Only the fallback refreshes periodically (5 seconds while visible and in ACP mode). Late responses are discarded on switch, unsubscribe or a newer Store reading. The panel never reconstructs counts from rounded tooltips.

No valid sample means **no context data yet**, not 0% or a presumed 1M window. `0 / positive capacity` is a valid empty context. The native footer rounds to whole percentages; the panel can show tenths. Both reflect the agent’s last report, not a fresh tokenizer pass.

Targets the NTR 0.7.1 and Claude Style 0.23.2 component contracts. The integration uses DSH session slots and the host React runtime. Themes can change colours and metrics without a bridge rebuild. Upstream changes to slot IDs, DOM structure or injected services may require an adapter update. Unsupported features fall back to upstream UI. Disabling Claude Style or unloading the bridge removes its layout overrides and slot registrations.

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

The browser test mounts React with DSH SlotCore and simulated upstream surfaces. It exercises two sessions, popup interaction, CSS anchors and measured positioning, mode menu isolation, missing data, panel reload, theme switching and teardown. This is not an end-to-end live Agent test.
