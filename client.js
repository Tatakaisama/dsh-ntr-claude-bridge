/**
 * dsh-ntr-claude-bridge — browser half.
 *
 * Lightweight bridge between `dsh-ntr` and `dsh-claude-style` (no edits to
 * either plugin's source):
 *   1. Pure CSS alignment of `dsh-ntr` Ask / Elicitation and Permission
 *      Question cards with live `dsh-claude-style` & DSH theme CSS variables
 *      under `body[data-dsh-claude-style]`.
 *   2. Pure CSS restoration of `dsh-ntr`'s real agent mode selector (`plan` /
 *      `default` / `acceptEdits`, etc.) in `conversation.input.permission`,
 *      suppressing `dsh-claude-style`'s native DSH access control only for NTR
 *      seats and styling NTR's trigger & menu to match Claude Style.
 *   3. Hides `dsh-ntr`'s duplicate `.ntr-acp-meter` row under Claude Style and
 *      mirrors its real ACP `usage_update` occupancy (`percent` and
 *      `used / size`) onto `dsh-claude-style`'s frontend context displays
 *      (footer pie/ring, hover dialog header, and session panel context header
 *      & remaining space), leaving the 7 category breakdown rows untouched and
 *      cleanly restoring non-NTR conversations and teardown state.
 *
 * Loaded by DSH's browser module loader via `window.__ModuleLoader__.load`.
 */
window.__ModuleLoader__.load({
  id: 'dsh-ntr-claude-bridge',
  factory: () => {
    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    const STYLE_ID = 'dsh-ntr-claude-bridge-style'
    const RING_CIRCUMFERENCE = 2 * Math.PI * 5.5
    const PIE_MASK_REST = 'dsh-claude-pie-grey'
    const PIE_MASK_FILL = 'dsh-claude-pie-color'

    const BRIDGE_CSS = `
/* ==========================================================================
   dsh-ntr-claude-bridge
   Scoped strictly to body[data-dsh-claude-style] and driven by live CSS
   variables exposed by dsh-claude-style + DSH theme aliases so updates to
   either plugin propagate automatically without modifying their source.
   ========================================================================== */

/* ---- 1. Ask / Elicitation & Permission Question Cards ---- */
body[data-dsh-claude-style] .ntr-elicit-card,
body[data-dsh-claude-style] .ntr-permission-card,
body[data-dsh-claude-style] .ntr-permission-card.is-question {
  border-radius: 14px;
  border: 1px solid var(--dsw-alias-border-l1, var(--dsw-alias-border-l2, #d1d5db));
  background: var(--dsw-specific-input-major, var(--dsw-alias-bg-layer-1, #fff));
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 22px;
  padding: 0;
  gap: 0;
  overflow: hidden;
  transition: border-color var(--dsh-claude-timing-feedback, 120ms ease),
              background-color var(--dsh-claude-timing-feedback, 120ms ease);
}

body[data-dsh-claude-style] .ntr-elicit-card::before {
  display: none;
}

body[data-dsh-claude-style] .ntr-permission-card,
body[data-dsh-claude-style] .ntr-permission-card.is-question {
  border-left: 1px solid var(--dsw-alias-border-l1, var(--dsw-alias-border-l2, #d1d5db));
}

body[data-dsh-claude-style]:not([data-ds-dark-theme]) .ntr-elicit-card,
body[data-dsh-claude-style]:not([data-ds-dark-theme]) .ntr-permission-card {
  box-shadow: 0 4px 12px #1414130a, 0 1px 3px #14141305;
}

body[data-dsh-claude-style][data-ds-dark-theme] .ntr-elicit-card,
body[data-dsh-claude-style][data-ds-dark-theme] .ntr-permission-card {
  box-shadow: 0 4px 12px #0000004d, 0 1px 3px #00000026;
}

/* ---- Card Header (mirrors [data-dsh-claude-question-surface] header) ---- */
body[data-dsh-claude-style] .ntr-elicit-head,
body[data-dsh-claude-style] .ntr-permission-head {
  padding: 12px 16px;
  background: var(--dsh-claude-table-head, var(--dsw-alias-bg-layer-2, #f3f4f6));
  border-bottom: 1px solid var(--dsw-alias-border-l1, var(--dsw-alias-border-l2, #d1d5db));
}

body[data-dsh-claude-style] .ntr-permission-card.is-question:has(> .ntr-question-body[hidden]) > .ntr-permission-head {
  border-bottom: 0;
}

body[data-dsh-claude-style] .ntr-elicit-title,
body[data-dsh-claude-style] .ntr-permission-tool,
body[data-dsh-claude-style] .ntr-question-title {
  color: var(--dsw-alias-label-primary, inherit);
  font-size: var(--dsh-content-font-size, 14px);
  font-weight: 500;
  line-height: 22px;
}

body[data-dsh-claude-style] .ntr-elicit-step,
body[data-dsh-claude-style] .ntr-question-header {
  background: var(--dsh-claude-chip, var(--dsw-alias-bg-layer-1, #fff));
  border: 1px solid var(--dsh-claude-divider, var(--dsw-alias-border-l3, #e5e7eb));
  color: var(--dsw-alias-label-secondary, #6b7280);
}

body[data-dsh-claude-style] .ntr-question-collapse {
  border-radius: 7px;
  border-color: var(--dsw-alias-border-l1, var(--dsw-alias-border-l2, #d1d5db));
  transition: background-color var(--dsh-claude-timing-feedback, 120ms ease),
              color var(--dsh-claude-timing-feedback, 120ms ease);
}

body[data-dsh-claude-style] .ntr-question-collapse:hover:not(:disabled) {
  background: var(--dsh-claude-hover-bg, var(--dsw-alias-interactive-bg-hover, #00000008));
  color: var(--dsw-alias-label-primary, inherit);
}

/* ---- Card Body, Fields & Direct Notices ---- */
body[data-dsh-claude-style] .ntr-elicit-fields,
body[data-dsh-claude-style] .ntr-question-body {
  padding: 12px 16px;
  gap: 10px;
}

body[data-dsh-claude-style] .ntr-elicit-field-companion {
  border-top-color: var(--dsh-claude-divider, var(--dsw-alias-border-l3, #e5e7eb));
}

body[data-dsh-claude-style] .ntr-elicit-card > .ntr-elicit-omitted {
  padding: 0 16px 8px;
}

body[data-dsh-claude-style] .ntr-elicit-card > .ntr-permission-error,
body[data-dsh-claude-style] .ntr-permission-card > .ntr-permission-error,
body[data-dsh-claude-style] .ntr-permission-card > .ntr-permission-expiry {
  margin: 0 16px 10px;
}

body[data-dsh-claude-style] .ntr-permission-card > .ntr-permission-warnings {
  width: auto;
  margin: 0 16px 10px;
}

body[data-dsh-claude-style] .ntr-permission-card > .ntr-permission-actions {
  padding: 10px 16px 12px;
}

body[data-dsh-claude-style] .ntr-question-body > .ntr-permission-actions.is-question {
  padding: 10px 0 0;
  border-top: 1px solid var(--dsh-claude-divider, var(--dsw-alias-border-l3, #e5e7eb));
}

/* ---- Option Rows (divider list + Claude hover & field-ring accent) ---- */
body[data-dsh-claude-style] .ntr-elicit-options,
body[data-dsh-claude-style] .ntr-question-options {
  gap: 0;
  border: 1px solid var(--dsh-claude-divider, var(--dsw-alias-border-l3, #e5e7eb));
  border-radius: 10px;
  overflow: hidden;
}

body[data-dsh-claude-style] .ntr-elicit-option,
body[data-dsh-claude-style] .ntr-question-option {
  border: 0;
  border-bottom: 1px solid var(--dsh-claude-divider, var(--dsw-alias-border-l3, #e5e7eb));
  border-radius: 0;
  background: transparent;
  padding: 10px 14px;
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 22px;
  transition: background-color var(--dsh-claude-timing-feedback, 120ms ease);
}

body[data-dsh-claude-style] .ntr-elicit-option:last-child,
body[data-dsh-claude-style] .ntr-question-option:last-child {
  border-bottom: 0;
}

body[data-dsh-claude-style] .ntr-elicit-option:hover:not(:disabled),
body[data-dsh-claude-style] .ntr-question-option:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, #00000008);
}

body[data-dsh-claude-style] .ntr-elicit-option.is-selected,
body[data-dsh-claude-style] .ntr-question-option.is-picked {
  border-color: var(--dsh-claude-divider, var(--dsw-alias-border-l3, #e5e7eb));
  background: color-mix(in srgb, var(--dsh-claude-field-ring, var(--dsw-alias-state-business-primary, #d97757)) 10%, transparent);
}

body[data-dsh-claude-style] .ntr-elicit-option.is-selected:hover:not(:disabled),
body[data-dsh-claude-style] .ntr-question-option.is-picked:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsh-claude-field-ring, var(--dsw-alias-state-business-primary, #d97757)) 14%, transparent);
}

body[data-dsh-claude-style] .ntr-elicit-indicator.is-selected {
  color: var(--dsh-claude-field-ring, var(--dsw-alias-state-business-primary, #d97757));
}

body[data-dsh-claude-style] .ntr-elicit-rec-badge {
  color: var(--dsh-claude-field-ring, var(--dsw-alias-state-business-primary, #d97757));
  background: color-mix(in srgb, var(--dsh-claude-field-ring, var(--dsw-alias-state-business-primary, #d97757)) 10%, transparent);
}

body[data-dsh-claude-style] .ntr-elicit-option-label,
body[data-dsh-claude-style] .ntr-question-option-label {
  font-weight: 500;
}

body[data-dsh-claude-style] .ntr-elicit-option-desc,
body[data-dsh-claude-style] .ntr-question-option-desc {
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary, #6b7280);
}

/* ---- Inputs & Focus Rings ---- */
body[data-dsh-claude-style] .ntr-elicit-input,
body[data-dsh-claude-style] .ntr-question-input {
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l3, var(--dsw-alias-border-l1, #d1d5db));
  background: var(--dsw-specific-input-major, var(--dsw-alias-bg-base, #fff));
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 20px;
  padding: 8px 12px;
  transition: border-color var(--dsh-claude-timing-feedback, 120ms ease);
}

body[data-dsh-claude-style] .ntr-elicit-input:focus,
body[data-dsh-claude-style] .ntr-question-input:focus {
  border-color: var(--dsh-claude-field-ring, var(--dsw-alias-state-business-primary, #d97757));
}

body[data-dsh-claude-style] .ntr-elicit-option:focus-visible,
body[data-dsh-claude-style] .ntr-elicit-submit:focus-visible,
body[data-dsh-claude-style] .ntr-elicit-secondary:focus-visible,
body[data-dsh-claude-style] .ntr-elicit-quiet:focus-visible,
body[data-dsh-claude-style] .ntr-elicit-input:focus-visible,
body[data-dsh-claude-style] .ntr-question-option:focus-visible,
body[data-dsh-claude-style] .ntr-question-submit:focus-visible,
body[data-dsh-claude-style] .ntr-question-nav-btn:focus-visible,
body[data-dsh-claude-style] .ntr-question-collapse:focus-visible,
body[data-dsh-claude-style] .ntr-question-input:focus-visible,
body[data-dsh-claude-style] .ntr-permission-option:focus-visible,
body[data-dsh-claude-style] .ntr-permission-cancel:focus-visible,
body[data-dsh-claude-style] .ntr-nselect-trigger:focus-visible {
  outline: 2px solid var(--dsh-claude-field-ring, var(--dsw-alias-state-business-primary, #d97757));
  outline-offset: 2px;
  box-shadow: none;
}

/* ---- Footer Actions & Buttons ---- */
body[data-dsh-claude-style] .ntr-elicit-actions {
  padding: 10px 16px 12px;
  border-top: 1px solid var(--dsh-claude-divider, var(--dsw-alias-border-l3, #e5e7eb));
}

body[data-dsh-claude-style] .ntr-elicit-submit,
body[data-dsh-claude-style] .ntr-question-submit {
  border-radius: 10px;
  border: 1px solid transparent;
  background: var(--dsh-claude-inverse-fill, var(--dsh-claude-field-ring, var(--dsw-alias-state-business-primary, #d97757)));
  color: var(--dsh-claude-inverse-ink, var(--dsw-alias-label-primary-foreground, #fff));
  font-weight: 500;
  padding: 6px 14px;
  transition: opacity var(--dsh-claude-timing-feedback, 120ms ease),
              background-color var(--dsh-claude-timing-feedback, 120ms ease);
}

body[data-dsh-claude-style] .ntr-elicit-submit:hover:not(:disabled),
body[data-dsh-claude-style] .ntr-question-submit:hover:not(:disabled) {
  background: var(--dsh-claude-inverse-fill, var(--dsh-claude-field-ring, var(--dsw-alias-state-business-primary, #d97757)));
  opacity: 0.9;
}

body[data-dsh-claude-style] .ntr-elicit-secondary,
body[data-dsh-claude-style] .ntr-question-nav-btn,
body[data-dsh-claude-style] .ntr-permission-option {
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l1, var(--dsw-alias-border-l2, #d1d5db));
  background: var(--dsh-claude-chip, var(--dsw-alias-bg-layer-1, #fff));
  color: var(--dsw-alias-label-primary, inherit);
  transition: background-color var(--dsh-claude-timing-feedback, 120ms ease);
}

body[data-dsh-claude-style] .ntr-permission-cancel {
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l1, var(--dsw-alias-border-l2, #d1d5db));
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  transition: background-color var(--dsh-claude-timing-feedback, 120ms ease),
              color var(--dsh-claude-timing-feedback, 120ms ease);
}

body[data-dsh-claude-style] .ntr-elicit-secondary:hover:not(:disabled),
body[data-dsh-claude-style] .ntr-elicit-quiet:hover:not(:disabled),
body[data-dsh-claude-style] .ntr-question-nav-btn:hover:not(:disabled),
body[data-dsh-claude-style] .ntr-permission-option:hover:not(:disabled),
body[data-dsh-claude-style] .ntr-permission-cancel:hover:not(:disabled) {
  background: var(--dsh-claude-hover-bg, var(--dsw-alias-interactive-bg-hover, #00000008));
}

body[data-dsh-claude-style] .ntr-permission-cancel:hover:not(:disabled) {
  color: var(--dsw-alias-label-primary, inherit);
}

/* ---- Collapsed Dock Row ---- */
body[data-dsh-claude-style] .ntr-elicit-collapsed {
  border-radius: 14px;
  border: 1px solid var(--dsw-alias-border-l1, var(--dsw-alias-border-l2, #d1d5db));
  background: var(--dsw-specific-input-major, var(--dsw-alias-bg-layer-1, #fff));
  padding: 8px 14px;
}

/* ==========================================================================
   2. NTR Mode Selector (plan / default / acceptEdits, etc.)
   dsh-claude-style marks any non-dsh-claude button in
   [data-slot="conversation.input.permission"] as data-dsh-claude-control=access,
   hides it, and injects its own DSH access widget beside it. In NTR mode,
   reveal dsh-ntr's real mode trigger, suppress dsh-claude-style's native access
   widget for that seat only, and align the trigger & menu with Claude Style.
   ========================================================================== */

body[data-dsh-claude-style][data-dsh-claude-composer-active][data-dsh-claude-permissions] button.ntr-nselect-trigger.is-permission[data-ntr-selector="mode"] {
  display: inline-flex !important;
}

body[data-dsh-claude-style] :has(> button[data-ntr-selector="mode"]) > .dsh-claude-perm-container,
body[data-dsh-claude-style] :has(> button[data-ntr-selector="mode"]) > [data-composer-segments],
body[data-dsh-claude-style] [data-slot="conversation.input.permission"]:has(button[data-ntr-selector="mode"]) .dsh-claude-perm-container,
body[data-dsh-claude-style] [data-slot="conversation.input.permission"]:has(button[data-ntr-selector="mode"]) [data-composer-segments],
html[data-ntr-acp] body[data-dsh-claude-style] [data-dsh-claude-part~="modes"] > .dsh-claude-perm-container,
html[data-ntr-acp] body[data-dsh-claude-style] [data-dsh-claude-part~="modes"] > [data-composer-segments] {
  display: none !important;
}

body[data-dsh-claude-style] button.ntr-nselect-trigger.is-permission[data-ntr-selector="mode"] {
  height: var(--dsh-claude-footer-control-height, 28px);
  padding: 0 6px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-primary, #161616);
  font-family: var(--dsw-font-family, inherit);
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  transition: background-color var(--dsh-claude-timing-feedback, 120ms ease),
              color var(--dsh-claude-timing-feedback, 120ms ease);
}

body[data-dsh-claude-style] button.ntr-nselect-trigger.is-permission[data-ntr-selector="mode"] > .ntr-nselect-icon,
body[data-dsh-claude-style] button.ntr-nselect-trigger.is-permission[data-ntr-selector="mode"] > .ntr-nselect-label,
body[data-dsh-claude-style] button.ntr-nselect-trigger.is-permission[data-ntr-selector="mode"] > .ntr-nselect-chevron {
  opacity: var(--dsh-claude-footer-ink-opacity, 0.72);
  transition: opacity var(--dsh-claude-timing-feedback, 120ms ease),
              transform 120ms ease;
}

body[data-dsh-claude-style] button.ntr-nselect-trigger.is-permission[data-ntr-selector="mode"]:hover:not(:disabled),
body[data-dsh-claude-style] button.ntr-nselect-trigger.is-permission[data-ntr-selector="mode"].is-open,
body[data-dsh-claude-style] button.ntr-nselect-trigger.is-permission[data-ntr-selector="mode"][aria-expanded="true"] {
  background: var(--dsh-claude-hover-bg, var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.08)));
  color: var(--dsw-alias-label-primary, inherit);
}

body[data-dsh-claude-style] button.ntr-nselect-trigger.is-permission[data-ntr-selector="mode"]:hover:not(:disabled) > .ntr-nselect-icon,
body[data-dsh-claude-style] button.ntr-nselect-trigger.is-permission[data-ntr-selector="mode"]:hover:not(:disabled) > .ntr-nselect-label,
body[data-dsh-claude-style] button.ntr-nselect-trigger.is-permission[data-ntr-selector="mode"]:hover:not(:disabled) > .ntr-nselect-chevron,
body[data-dsh-claude-style] button.ntr-nselect-trigger.is-permission[data-ntr-selector="mode"].is-open > .ntr-nselect-icon,
body[data-dsh-claude-style] button.ntr-nselect-trigger.is-permission[data-ntr-selector="mode"].is-open > .ntr-nselect-label,
body[data-dsh-claude-style] button.ntr-nselect-trigger.is-permission[data-ntr-selector="mode"].is-open > .ntr-nselect-chevron,
body[data-dsh-claude-style] button.ntr-nselect-trigger.is-permission[data-ntr-selector="mode"][aria-expanded="true"] > .ntr-nselect-icon,
body[data-dsh-claude-style] button.ntr-nselect-trigger.is-permission[data-ntr-selector="mode"][aria-expanded="true"] > .ntr-nselect-label,
body[data-dsh-claude-style] button.ntr-nselect-trigger.is-permission[data-ntr-selector="mode"][aria-expanded="true"] > .ntr-nselect-chevron {
  opacity: var(--dsh-claude-footer-ink-hover-opacity, 1);
}

/* ---- NTR Popover Menu (matches .dsh-claude-popover-card) ---- */
body[data-dsh-claude-style] .ntr-nselect-menu {
  z-index: var(--dsh-claude-layer-float, 1100);
  padding: 6px;
  border: 1px solid var(--dsw-alias-border-l1, #e9e9e9);
  border-radius: 12px;
  background: var(--dsw-alias-bg-overlay, var(--dsw-menu-surface-fill, #ffffff));
  box-shadow: 0 10px 32px #14141329, 0 2px 8px #14141314;
  font-family: var(--dsw-font-family, inherit);
}

body[data-dsh-claude-style][data-ds-dark-theme] .ntr-nselect-menu {
  background: var(--dsh-claude-card, var(--dsw-alias-bg-overlay, #1f1f1f));
  border-color: var(--dsw-alias-border-l1, #333);
  box-shadow: 0 8px 28px #000000a6, 0 2px 8px #00000073;
}

body[data-dsh-claude-style][data-dsh-claude-palette="host"] .ntr-nselect-menu {
  -webkit-backdrop-filter: blur(16px) saturate(1.4);
  backdrop-filter: blur(16px) saturate(1.4);
}

body[data-dsh-claude-style] .ntr-nselect-option,
body[data-dsh-claude-style] .ntr-nselect-cell,
body[data-dsh-claude-style] .ntr-nselect-action {
  border-radius: 6px;
  transition: background-color var(--dsh-claude-timing-feedback, 120ms ease);
}

body[data-dsh-claude-style] .ntr-nselect-option:hover:not(:disabled),
body[data-dsh-claude-style] .ntr-nselect-option:focus-visible,
body[data-dsh-claude-style] .ntr-nselect-option.is-active:not(:disabled),
body[data-dsh-claude-style] .ntr-nselect-cell:hover,
body[data-dsh-claude-style] .ntr-nselect-cell:focus-visible,
body[data-dsh-claude-style] .ntr-nselect-action:hover:not(:disabled),
body[data-dsh-claude-style] .ntr-nselect-action:focus-visible {
  background: var(--dsh-claude-hover-bg, var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.08)));
}

body[data-dsh-claude-style] .ntr-nselect-check {
  color: var(--dsh-claude-field-ring, var(--dsw-alias-label-primary, #111827));
}

body[data-dsh-claude-style] .ntr-nselect-footer {
  border-top-color: var(--dsh-claude-divider, var(--dsw-alias-border-l1, #e5e7eb));
}

/* ==========================================================================
   3. Hide dsh-ntr's standalone context meter under Claude Style
   dsh-claude-style already renders its own context meter ring in the composer
   footer; hiding dsh-ntr's extra .ntr-acp-meter in conversation.composer.dock
   prevents a duplicate context occupancy row below the composer while keeping
   its DOM available as the live data source for accurate frontend display.
   ========================================================================== */
body[data-dsh-claude-style] .ntr-acp-meter {
  display: none !important;
}
`

    /* ------------------------------------------- Context reading & format ---- */

    function parseCompactTokens(text) {
      if (typeof text !== 'string') return null
      const match = /^\s*(\d+(?:\.\d+)?)\s*([kmb])?\s*$/i.exec(text)
      if (match === null) return null
      const num = Number(match[1])
      if (!Number.isFinite(num) || num < 0) return null
      const unit = (match[2] || '').toLowerCase()
      const mult = unit === 'k' ? 1e3 : unit === 'm' ? 1e6 : unit === 'b' ? 1e9 : 1
      return num * mult
    }

    /** Matches dsh-claude-style's `M2(used, window)` percentage formatter. */
    function formatPanelPercent(pct) {
      if (!Number.isFinite(pct) || pct <= 0) return '0'
      const clamped = Math.max(0, Math.min(100, pct))
      if (clamped >= 99.95) return '100'
      if (clamped >= 10 && Math.round(clamped) < 100) return String(Math.round(clamped))
      return String(Math.round(clamped * 10) / 10)
    }

    /** Matches dsh-claude-style's lowercase-k / uppercase-M compact token format. */
    function normalizePanelUnit(tokenText) {
      return tokenText.replace(/\s+/g, '').replace(/K$/u, 'k')
    }

    const COMPACT_BASES = [1e3, 1e6, 1e9, 1e12]
    const COMPACT_UNITS = ['k', 'M', 'B', 'T']

    /** Matches dsh-claude-style's `ut()` compact token formatter. */
    function formatPanelTokens(value) {
      const n = Math.max(0, Number(value) || 0)
      const rounded = Math.round(n)
      if (rounded < 1e3) return String(rounded)
      let unit = 0
      while (unit + 1 < COMPACT_BASES.length && n >= COMPACT_BASES[unit + 1]) {
        unit += 1
      }
      let tenths = Math.round((n / COMPACT_BASES[unit]) * 10)
      if (tenths >= 1e4 && unit + 1 < COMPACT_BASES.length) {
        unit += 1
        tenths = Math.round((n / COMPACT_BASES[unit]) * 10)
      }
      return String(tenths / 10) + COMPACT_UNITS[unit]
    }

    function parseNtrMeter(trigger) {
      if (!trigger) return null
      const ariaLabel = trigger.getAttribute('aria-label') || trigger.getAttribute('title') || ''
      const span = trigger.querySelector('span')
      const pctMatch = /(\d+(?:\.\d+)?)\s*%/.exec((span && span.textContent) || ariaLabel)
      if (pctMatch === null) return null
      const percent = Math.max(0, Math.min(100, Math.round(Number(pctMatch[1]))))
      if (!Number.isFinite(percent)) return null

      const figMatch = /(\d+(?:\.\d+)?\s*[KMB]?)\s*\/\s*(\d+(?:\.\d+)?\s*[KMB]?)/i.exec(ariaLabel)
      const rawUsed = figMatch ? figMatch[1].trim() : null
      const rawSize = figMatch ? figMatch[2].trim() : null
      const used = rawUsed !== null ? parseCompactTokens(rawUsed) : null
      const size = rawSize !== null ? parseCompactTokens(rawSize) : null

      const exactPct = used !== null && size !== null && size > 0
        ? Math.max(0, Math.min(100, (used / size) * 100))
        : percent
      const panelPercent = formatPanelPercent(exactPct)
      const panelPercentNum = Number(panelPercent)
      const freeShare = `${Math.max(0, 100 - (Number.isFinite(panelPercentNum) ? panelPercentNum : exactPct)).toFixed(1)}%`
      const freeTokens = used !== null && size !== null
        ? formatPanelTokens(Math.max(0, size - used))
        : null

      return {
        percent,
        exactPct,
        panelPercent,
        used,
        size,
        panelFigures: rawUsed !== null && rawSize !== null
          ? `${normalizePanelUnit(rawUsed)} / ${normalizePanelUnit(rawSize)}`
          : null,
        dialogFigures: rawUsed !== null && rawSize !== null
          ? `${rawUsed} / ${rawSize}`
          : null,
        freeTokens,
        freeShare,
        ariaLabel: ariaLabel || `${percent}%`,
      }
    }

    /* ----------------------------------------------- Pie & Ring graphics ---- */

    function round2(n) {
      return Math.round(n * 100) / 100
    }

    function ringDashArray(percent) {
      const total = round2(RING_CIRCUMFERENCE)
      const filled = percent === null ? 0 : round2((RING_CIRCUMFERENCE * percent) / 100)
      return `${filled} ${total}`
    }

    function pieCirclePath(cx, cy, r) {
      const x = round2(cx)
      const y1 = round2(cy - r)
      const y2 = round2(cy + r)
      return `M ${x} ${y1} A ${r} ${r} 0 1 1 ${x} ${y2} A ${r} ${r} 0 1 1 ${x} ${y1} Z`
    }

    function pieSectorPath(cx, cy, r, startDeg, endDeg) {
      const x0 = round2(cx)
      const y0 = round2(cy)
      const a0 = (startDeg / 360) * Math.PI * 2
      const a1 = (endDeg / 360) * Math.PI * 2
      const x1 = round2(cx + r * Math.sin(a0))
      const y1 = round2(cy - r * Math.cos(a0))
      const x2 = round2(cx + r * Math.sin(a1))
      const y2 = round2(cy - r * Math.cos(a1))
      const largeArc = endDeg - startDeg > 180 ? 1 : 0
      return `M ${x0} ${y0} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`
    }

    function pieMask(id, pathD, gap) {
      return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16"><rect x="0" y="0" width="16" height="16" fill="#ffffff"/><path d="${pathD}" fill="none" stroke="#000000" stroke-width="${round2(gap * 2)}" stroke-linejoin="round"/></mask>`
    }

    /** Generates the exact pie SVG data URL geometry used by dsh-claude-style. */
    function buildPieImage(percent, tone, rest) {
      const wrap = (inner) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">${inner}</svg>`)}")`
      if (percent >= 100) return wrap(`<path d="${pieCirclePath(8, 8, 8)}" fill="${tone}"/>`)
      if (percent <= 0) return wrap(`<path d="${pieCirclePath(8, 8, 8)}" fill="${rest}"/>`)
      const angle = (percent / 100) * 360
      const inset = 1.3 * Math.min(1, Math.abs(percent - 50) / 35)
      const fillR = percent <= 50 ? 8 : 8 - inset
      const restR = percent <= 50 ? 8 - inset : 8
      const fillPath = pieSectorPath(8, 8, fillR, 0, angle)
      const restPath = pieSectorPath(8, 8, restR, angle, 360)
      const restGap = (1.2 * (100 - percent)) / 100
      const fillGap = 1.2 - restGap
      const masks = pieMask(PIE_MASK_REST, fillPath, restGap) + pieMask(PIE_MASK_FILL, restPath, fillGap)
      const restLayer = `<path d="${restPath}" fill="${rest}" mask="url(#${PIE_MASK_REST})"/>`
      const fillLayer = `<path d="${fillPath}" fill="${tone}" mask="url(#${PIE_MASK_FILL})"/>`
      return wrap(masks + (percent <= 50 ? restLayer + fillLayer : fillLayer + restLayer))
    }

    function readStyleVar(el, prop) {
      if (!el) return ''
      const inlineVal = el.style && typeof el.style.getPropertyValue === 'function'
        ? el.style.getPropertyValue(prop).trim()
        : ''
      if (inlineVal) return inlineVal
      if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
        try {
          return window.getComputedStyle(el).getPropertyValue(prop).trim()
        } catch {
          return ''
        }
      }
      return ''
    }

    /* ---------------------------------------- Reversible DOM patch store ---- */

    function createPatchTracker() {
      /** @type {Map<object, Map<string, { orig: any, applied: any, get: () => any, set: (v: any) => void }>>} */
      const records = new Map()

      function applyPatch(el, key, nextVal, get, set) {
        if (!el) return
        let propMap = records.get(el)
        if (!propMap) {
          propMap = new Map()
          records.set(el, propMap)
        }
        const cur = get()
        let rec = propMap.get(key)
        if (rec && cur === nextVal && rec.applied === nextVal) return
        if (!rec || cur !== rec.applied) {
          rec = { orig: cur, applied: nextVal, get, set }
          propMap.set(key, rec)
        } else {
          rec.applied = nextVal
          rec.get = get
          rec.set = set
        }
        if (cur !== nextVal) set(nextVal)
      }

      function restoreElement(el) {
        const propMap = records.get(el)
        if (!propMap) return
        for (const rec of propMap.values()) {
          if (el.isConnected !== false && rec.get() === rec.applied) {
            rec.set(rec.orig)
          }
        }
        records.delete(el)
      }

      function restoreUnvisited(visited) {
        for (const el of Array.from(records.keys())) {
          if (!visited.has(el) || el.isConnected === false) {
            restoreElement(el)
          }
        }
      }

      function restoreAll() {
        for (const el of Array.from(records.keys())) {
          restoreElement(el)
        }
      }

      function getOriginal(el, key) {
        const propMap = records.get(el)
        if (!propMap) return undefined
        const rec = propMap.get(key)
        return rec ? rec.orig : undefined
      }

      function size() {
        return records.size
      }

      return { applyPatch, restoreElement, restoreUnvisited, restoreAll, getOriginal, size }
    }

    /* ----------------------------------------- Frontend display syncer ------ */

    function replacePercentageInText(text, pctText) {
      if (typeof text !== 'string' || !/%/.test(text)) return null
      return text.replace(/\d+(?:[.,]\d+)?\s*%/, `${pctText}%`)
    }

    function findNtrTriggerForCard(card) {
      if (!card) return null
      const dock = card.nextElementSibling
      if (dock && typeof dock.querySelector === 'function') {
        const direct = dock.querySelector('.ntr-acp-meter .ntr-acp-meter-trigger')
        if (direct) return direct
      }
      const parent = card.parentElement
      if (parent && typeof parent.querySelector === 'function') {
        const sibling = parent.querySelector('.ntr-acp-meter .ntr-acp-meter-trigger')
        if (sibling) return sibling
      }
      return null
    }

    function createContextSyncer(doc) {
      const tracker = createPatchTracker()
      const ntrMeters = doc && typeof doc.getElementsByClassName === 'function'
        ? doc.getElementsByClassName('ntr-acp-meter')
        : null
      let rafId = null
      let observer = null
      let isApplying = false
      let disposed = false

      function patchText(el, nextText, visited) {
        if (!el || nextText === null || nextText === undefined) return
        visited.add(el)
        tracker.applyPatch(
          el,
          'textContent',
          nextText,
          () => el.textContent,
          (v) => { el.textContent = v },
        )
      }

      function patchAttr(el, attr, nextVal, visited) {
        if (!el) return
        visited.add(el)
        tracker.applyPatch(
          el,
          `attr:${attr}`,
          nextVal,
          () => el.getAttribute(attr),
          (v) => {
            if (v === null || v === undefined) el.removeAttribute(attr)
            else el.setAttribute(attr, v)
          },
        )
      }

      function patchStyleProp(el, prop, nextVal, visited) {
        if (!el || !el.style) return
        visited.add(el)
        tracker.applyPatch(
          el,
          `style:${prop}`,
          nextVal,
          () => el.style[prop] || '',
          (v) => { el.style[prop] = v || '' },
        )
      }

      function syncMeterContainer(container, reading, visited) {
        const button = container.querySelector('button')
        if (!button) return

        const valueEl = button.querySelector('.dsh-claude-meter-ring-value') || button.querySelector('span')
        if (valueEl) patchText(valueEl, `${reading.percent}%`, visited)

        patchAttr(button, 'aria-label', reading.ariaLabel, visited)

        const fillCircle = button.querySelector('circle.dsh-claude-meter-ring-fill')
          || button.querySelector('circle[stroke-dasharray]')
        if (fillCircle) {
          patchAttr(fillCircle, 'stroke-dasharray', ringDashArray(reading.percent), visited)
          patchAttr(fillCircle, 'data-empty', reading.percent <= 0 ? '' : null, visited)
        }

        if (container.hasAttribute('data-dsh-claude-meter-pie')) {
          const isDark = Boolean(doc.body && doc.body.hasAttribute('data-ds-dark-theme'))
          const tone = readStyleVar(container, '--dsh-claude-context-graphic')
            || (isDark ? 'rgb(91, 185, 140)' : 'rgb(34, 139, 94)')
          const rest = readStyleVar(button, '--dsh-claude-pie-rest')
            || (isDark ? 'rgba(250, 249, 245, 0.18)' : 'rgba(20, 20, 19, 0.14)')
          patchStyleProp(button, 'backgroundImage', buildPieImage(reading.percent, tone, rest), visited)
        }
      }

      function syncSessionPanelContext(reading, visited) {
        const cards = doc.querySelectorAll('.dsh-claude-panel-context')
        for (const card of cards) {
          const pctEl = card.querySelector('.dsh-claude-panel-percent')
          if (pctEl) {
            const nextPct = replacePercentageInText(pctEl.textContent || '', reading.panelPercent)
            if (nextPct !== null) patchText(pctEl, nextPct, visited)
          }
          const figEl = card.querySelector('.dsh-claude-panel-figures')
          if (figEl && reading.panelFigures !== null) {
            patchText(figEl, reading.panelFigures, visited)
          }
          const barEl = card.querySelector('.dsh-claude-panel-bar')
          if (barEl) {
            const curLabel = barEl.getAttribute('aria-label')
            const nextLabel = curLabel ? replacePercentageInText(curLabel, reading.panelPercent) : null
            if (nextLabel !== null) patchAttr(barEl, 'aria-label', nextLabel, visited)
            const singleUsedSeg = barEl.querySelector('.dsh-claude-panel-segment.is-used')
            if (singleUsedSeg) {
              patchStyleProp(singleUsedSeg, 'width', `${Math.min(100, reading.exactPct)}%`, visited)
            }
          }
          const freeRow = card.querySelector('.dsh-claude-panel-legend-row.is-free')
          if (freeRow) {
            const dds = freeRow.querySelectorAll('dd')
            if (dds.length >= 1 && reading.freeTokens !== null) {
              patchText(dds[0], reading.freeTokens, visited)
            }
            const shareEl = freeRow.querySelector('.dsh-claude-panel-share') || (dds.length >= 2 ? dds[1] : null)
            if (shareEl) {
              patchText(shareEl, reading.freeShare, visited)
            }
          }
        }

        // Collapsed session panel mini context summary
        const minis = doc.querySelectorAll('.dsh-claude-panel-context-mini')
        for (const mini of minis) {
          const labelSpan = mini.previousElementSibling
          if (labelSpan && /%/.test(labelSpan.textContent || '')) {
            patchText(labelSpan, `${reading.panelPercent}%`, visited)
          }
          const barFill = mini.firstElementChild
          if (barFill) {
            patchStyleProp(barFill, 'width', `${Math.min(100, reading.exactPct)}%`, visited)
          }
        }
      }

      function syncContextHoverDialog(reading, visited) {
        const panels = doc.querySelectorAll('[data-dsh-claude-context-panel]')
        for (const panel of panels) {
          const dl = panel.querySelector(':scope > dl')
          const children = panel.children || []
          for (let i = 0; i < children.length; i += 1) {
            const child = children[i]
            if (child === dl) break
            if (child.hasAttribute && child.hasAttribute('data-dsh-claude-context-stats')) break
            const leaves = child.querySelectorAll ? child.querySelectorAll('*') : []
            const candidates = leaves.length > 0 ? leaves : [child]
            for (const node of candidates) {
              if (node.children && node.children.length > 0) continue
              const curText = node.textContent || ''
              const text = curText.trim()
              if (!text) continue
              const origText = tracker.getOriginal(node, 'textContent')
              const hintText = typeof origText === 'string' ? origText.trim() : text
              if (/^\d+(?:[.,]\d+)?\s*%$/.test(text)) {
                const useDecimal = /[.,]/.test(hintText)
                patchText(node, `${useDecimal ? reading.panelPercent : reading.percent}%`, visited)
              } else if (/%/.test(text)) {
                const useDecimal = /\d+[.,]\d+\s*%/.test(hintText)
                const nextText = replacePercentageInText(curText, useDecimal ? reading.panelPercent : String(reading.percent))
                if (nextText !== null) patchText(node, nextText, visited)
              } else if (reading.dialogFigures !== null && /^\d+(?:[.,]\d+)?\s*[KMB]?\s*\/\s*\d+(?:[.,]\d+)?\s*[KMB]?$/i.test(text)) {
                const preferLowerK = /\dk\b/.test(hintText)
                patchText(node, preferLowerK ? reading.panelFigures : reading.dialogFigures, visited)
              }
            }
          }
        }
      }

      function sync() {
        if (disposed || isApplying) return
        if (!doc || !doc.body || !doc.body.hasAttribute('data-dsh-claude-style')) {
          if (tracker.size() > 0) {
            isApplying = true
            try { tracker.restoreAll() } finally { isApplying = false }
          }
          return
        }

        const visited = new Set()
        isApplying = true
        try {
          const isGlobalNtr = Boolean(doc.documentElement && doc.documentElement.hasAttribute('data-ntr-acp'))
          const anyNtrTrigger = doc.querySelector('.ntr-acp-meter .ntr-acp-meter-trigger')
          const globalReading = isGlobalNtr ? parseNtrMeter(anyNtrTrigger) : null

          // 1. Per-card footer meter rings (safe in split views with mixed NTR / native cards)
          const rings = doc.querySelectorAll('[data-dsh-claude-meter-ring]')
          for (const ring of rings) {
            const card = typeof ring.closest === 'function' ? ring.closest('[data-composer-card]') : null
            const localTrigger = findNtrTriggerForCard(card)
            const reading = parseNtrMeter(localTrigger) || (card === null ? globalReading : null)
            if (reading !== null) syncMeterContainer(ring, reading, visited)
          }

          // Fallback when dsh-claude-style styles [data-dsh-claude-context-meter] directly (no separate ring)
          const meters = doc.querySelectorAll('[data-dsh-claude-context-meter]:not([data-dsh-claude-meter-hidden])')
          for (const meter of meters) {
            if (
              (meter.classList && typeof meter.classList.contains === 'function' && meter.classList.contains('ntr-acp-meter'))
              || (typeof meter.querySelector === 'function' && meter.querySelector('.ntr-acp-meter'))
            ) {
              continue
            }
            const parent = meter.parentElement
            const localTrigger = parent && typeof parent.querySelector === 'function'
              ? parent.querySelector('.ntr-acp-meter .ntr-acp-meter-trigger')
              : null
            const reading = parseNtrMeter(localTrigger) || globalReading
            if (reading !== null) syncMeterContainer(meter, reading, visited)
          }

          // 2. Active conversation surfaces: session panel card, collapsed mini bar & hover dialog header
          if (globalReading !== null) {
            syncSessionPanelContext(globalReading, visited)
            syncContextHoverDialog(globalReading, visited)
          }

          tracker.restoreUnvisited(visited)
        } finally {
          isApplying = false
        }
      }

      function schedule() {
        if (disposed || isApplying || rafId !== null) return
        if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
          rafId = window.requestAnimationFrame(() => {
            rafId = null
            sync()
          })
        } else {
          rafId = setTimeout(() => {
            rafId = null
            sync()
          }, 0)
        }
      }

      function start() {
        sync()
        if (typeof MutationObserver === 'function' && doc && doc.documentElement) {
          observer = new MutationObserver(() => {
            if (isApplying || disposed) return
            const active = tracker.size() > 0 || Boolean(
              doc.body && doc.body.hasAttribute('data-dsh-claude-style') && (
                (doc.documentElement && doc.documentElement.hasAttribute('data-ntr-acp'))
                || (ntrMeters && ntrMeters.length > 0)
              ),
            )
            if (active) schedule()
          })
          observer.observe(doc.documentElement, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: [
              'data-ntr-acp',
              'data-dsh-claude-style',
              'data-ds-dark-theme',
              'data-dsh-claude-meter-pie',
              'data-dsh-claude-meter-hidden',
              'data-dsh-claude-context-panel',
              'data-dsh-claude-ramp',
              'data-dsh-claude-ramp-span',
              'aria-label',
              'stroke-dasharray',
            ],
          })
        }
      }

      function stop() {
        disposed = true
        if (rafId !== null) {
          if (typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
            window.cancelAnimationFrame(rafId)
          } else {
            clearTimeout(rafId)
          }
          rafId = null
        }
        if (observer !== null) {
          observer.disconnect()
          observer = null
        }
        isApplying = true
        try { tracker.restoreAll() } finally { isApplying = false }
      }

      return { start, sync, stop }
    }

    function mountStyle() {
      if (typeof document === 'undefined' || !document.head) return null
      let el = document.getElementById(STYLE_ID)
      if (!el) {
        el = document.createElement('style')
        el.id = STYLE_ID
        document.head.appendChild(el)
      }
      el.textContent = BRIDGE_CSS
      return el
    }

    const name = 'dsh-ntr-claude-bridge'
    const inject = []

    function apply(ctx) {
      const mount = () => {
        const el = mountStyle()
        const syncer = typeof document !== 'undefined' && document.documentElement
          ? createContextSyncer(document)
          : null
        syncer?.start()
        return () => {
          syncer?.stop()
          el?.remove()
        }
      }
      if (ctx && typeof ctx.effect === 'function') {
        ctx.effect(mount, 'dsh-ntr-claude-bridge: bridge')
      } else {
        mount()
      }
    }

    exports.name = name
    exports.inject = inject
    exports.apply = apply
    exports._internals = {
      parseCompactTokens,
      formatPanelPercent,
      formatPanelTokens,
      parseNtrMeter,
      buildPieImage,
      createContextSyncer,
    }
    return module.exports
  },
})
