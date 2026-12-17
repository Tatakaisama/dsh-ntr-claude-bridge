/**
 * dsh-ntr-claude-bridge — browser half.
 *
 * Lightweight bridge between `dsh-ntr` and `dsh-claude-style` (no edits to
 * either plugin's source):
 *   1. Pure CSS alignment of `dsh-ntr` Ask / Elicitation and Permission
 *      Question cards with live `dsh-claude-style` & DSH theme CSS variables
 *      under `body[data-dsh-claude-style]`.
 *   2. Native mode selector and ACP meter, scoped to their own composer.
 *   3. Session-bound occupancy sections backed by NTR Store / RPC samples.
 *
 * Loaded by DSH's browser module loader via `window.__ModuleLoader__.load`.
 */
window.__ModuleLoader__.load({
  id: 'dsh-ntr-claude-bridge',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    const STYLE_ID = 'dsh-ntr-claude-bridge-style'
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
body[data-dsh-claude-style] [data-dsh-claude-part~="modes"]:has(button[data-ntr-selector="mode"]) > .dsh-claude-perm-container,
body[data-dsh-claude-style] [data-dsh-claude-part~="modes"]:has(button[data-ntr-selector="mode"]) > [data-composer-segments] {
  display: none !important;
}

body[data-dsh-claude-style] button.ntr-nselect-trigger.is-permission[data-ntr-selector="mode"] {
  height: var(--dsh-claude-footer-control-height, 28px);
  padding: 0 var(--dsh-claude-footer-control-pad, 6px);
  border: none;
  border-radius: var(--dsw-radius-sm, 7px);
  background: transparent;
  color: var(--dsw-alias-label-primary, inherit);
  font-family: var(--dsw-font-family, inherit);
  font-size: calc(var(--dsh-content-font-size-secondary, 13px) * var(--dsh-claude-interface-font-scale, 1));
  font-weight: 500;
  line-height: var(--dsw-line-height-sm, 20px);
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

/* Only the menu associated with a real mode trigger, never model/effort menus. */
body[data-dsh-claude-style] :is([data-ncb-mode-menu], .ntr-acp-meter-panel) {
  background: var(--dsh-claude-card, var(--dsw-specific-menu, var(--dsw-alias-bg-overlay)));
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-lg);
  box-shadow: var(--dsw-elevation-prominent);
  backdrop-filter: var(--dsw-menu-backdrop-filter);
  font-family: var(--dsw-font-family, inherit);
}
body[data-dsh-claude-style] [data-ncb-mode-menu] .ntr-nselect-option:is(:hover,:focus-visible,.is-active):not(:disabled) {
  background: var(--dsh-claude-hover-bg, var(--dsw-alias-interactive-bg-hover));
}
body[data-dsh-claude-style] [data-ncb-mode-menu] .ntr-nselect-check {
  color: var(--dsh-claude-field-ring, var(--dsw-alias-label-primary));
}

/* Keep Claude's flex slot in the layout. NTR owns its button, SVG, focus and
   portaled dialog. Never move a React node to a different parent. */
body[data-dsh-claude-style] [data-ncb-seat] {
  visibility: hidden !important;
  pointer-events: none !important;
  min-inline-size: var(--ncb-width, auto) !important;
  anchor-name: var(--ncb-anchor);
}
body[data-dsh-claude-style] [data-ncb-empty] { display: none !important; }
body[data-dsh-claude-style] [data-dsh-claude-meter-hidden][data-ncb-wrapper] {
  display: contents !important;
}
body[data-dsh-claude-style] .ntr-acp-meter[data-ncb-native] {
  display: inline-flex !important;
}
body[data-dsh-claude-style] .ntr-acp-meter[data-ncb-native=placed] {
  position: fixed !important;
  left: var(--ncb-x);
  top: var(--ncb-y);
  transform: translate(-50%, -50%);
  z-index: 1;
  width: max-content;
}
body[data-dsh-claude-style] .ntr-acp-meter[data-ncb-native=placed][data-ncb-anchored] {
  position-anchor: var(--ncb-anchor);
  position-visibility: always;
  left: anchor(center);
  top: anchor(center);
}
body[data-dsh-claude-style] [data-ncb-native] > button.ntr-acp-meter-trigger {
  gap: var(--ncb-gap);
  height: var(--ncb-height, auto);
  padding: var(--ncb-padding, 0);
  font-family: var(--ncb-font-family, inherit);
  font-size: var(--ncb-font-size, inherit);
  font-weight: var(--ncb-font-weight, inherit);
  line-height: var(--ncb-line-height, normal);
  font-variant-numeric: tabular-nums;
  background-image: var(--ncb-image, none) !important;
  background-repeat: no-repeat;
  background-position: var(--ncb-position);
  background-size: var(--ncb-size);
  background-origin: content-box;
}
body[data-dsh-claude-style] [data-ncb-native] .ntr-acp-meter-trigger > span {
  color: var(--dsw-alias-label-secondary, inherit) !important;
}
body[data-dsh-claude-style] [data-ncb-native] .ntr-acp-meter-trigger > svg {
  visibility: visible !important;
}
body[data-dsh-claude-style] [data-ncb-native][data-ncb-pie] .ntr-acp-meter-trigger > svg {
  visibility: hidden !important;
}
body[data-dsh-claude-style] [data-ncb-native][data-ncb-icon-only] .ntr-acp-meter-trigger > span {
  display: none !important;
}
body[data-dsh-claude-style] [data-ncb-native] .ntr-acp-meter-fill {
  stroke: var(--ncb-tone, var(--dsh-claude-context-messages, currentColor)) !important;
}
body[data-dsh-claude-style] .ntr-acp-meter-panel .ntr-acp-meter-segment {
  background: var(--dsh-claude-context-messages, var(--dsw-alias-label-secondary));
}
body[data-dsh-claude-style] [data-section-collapsed] .dsh-claude-panel-section-reading[data-ncb-summary] {
  display: inline-flex;
}
`

    function formatPanelPercent(pct) {
      if (!Number.isFinite(pct) || pct <= 0) return '0'
      const clamped = Math.max(0, Math.min(100, pct))
      return String(Math.round(clamped * 10) / 10)
    }

    /** Matches dsh-claude-style's lowercase-k / uppercase-M compact token format. */
    const COMPACT_BASES = [1e3, 1e6, 1e9, 1e12]
    const COMPACT_UNITS = ['k', 'M', 'B', 'T']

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

    function round2(n) {
      return Math.round(n * 100) / 100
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

    const DOCK = 'conversation.composer.dock'
    const INPUT = 'conversation.input.dock'
    const SECTION = 'conversation.session.panel.section'
    const ACTIONS = `${SECTION}.actions`
    const CONTEXT = 'claude-style-context'
    const PENDING = Object.freeze({ used: null, size: null })

    // null = not an ACP conversation; PENDING = ACP, no valid reading yet.
    // A parked session alone isn't proof of ACP mode. Match NTR's own precedence.
    function occupancy(mode, sessions) {
      if (mode === false) return null
      const rows = Array.isArray(sessions) ? sessions : []
      const live = rows.find(row => row && !row.released)
      if (!live && mode !== true) return null
      const row = live ?? rows[0]
      const { used, size } = row?.usage ?? {}
      if (!Number.isFinite(used) || used < 0 || !Number.isFinite(size) || size <= 0) return PENDING
      const percent = Math.min(100, used / size * 100)
      return { used, size, percent, free: Math.max(0, size - used), released: !!row.released }
    }

    function service(ctx, name) {
      try { return ctx.get?.(name) ?? ctx[name] } catch { return undefined }
    }

    function ntrEntry(slots) {
      return slots.entriesOfSlot(INPUT).find(e => e.options.id === 'acp-permissions')
        ?? slots.entriesOfSlot(DOCK).find(e => e.options.id === 'acp-context-meter')
    }

    // One subscription per DSH session, shared by the dock, panel and collapsed summary.
    // Never call NTR's loadChatSessions: doing so would change its active chat in split view.
    function createUsageSource(ctx, entry, id) {
      const listeners = new Set()
      const list = service(ctx, 'sessions')?.list
      const rpc = service(ctx, 'connection')?.rpc
      let store
      try { store = entry.inject?.(id)?.acp } catch { /* optional NTR face */ }
      let value = null, stopped = false, ticket = 0, fallback = false, timer, inFlight = false
      let lastMode, unsubscribe, unlist

      function publish(next) {
        if (stopped || (value?.used === next?.used && value?.size === next?.size &&
            value?.released === next?.released)) return
        value = next
        for (const notify of listeners) notify()
      }

      function cancel() {
        ++ticket
        clearTimeout(timer)
        inFlight = fallback = false
      }

      async function fetchUsage() {
        if (stopped || !fallback || inFlight || !rpc?.call) return
        const token = ++ticket
        inFlight = true
        try {
          const result = await rpc.call('/acp', 'session/chat-list', { dshSessionId: id })
          if (token !== ticket || stopped) return
          const data = result?.ok ? result.value : undefined
          if (data) publish(occupancy(lastMode ?? data.acpMode, data.sessions))
        } catch { /* retain the last good sample on a transient transport failure */ }
        finally {
          if (token === ticket && !stopped) {
            inFlight = false
            // Only a visible ACP scope without a matching live Store needs refreshes.
            if (value !== null) timer = setTimeout(refresh, 5000)
          }
        }
      }

      function refresh() {
        clearTimeout(timer)
        if (typeof document !== 'undefined' && document.hidden) return
        void fetchUsage()
      }

      function sync() {
        if (stopped) return
        let ui, row
        try { ui = store?.getSnapshot() } catch { /* RPC fallback */ }
        try { row = list?.getSnapshot()?.byId?.[id] } catch { /* older shell */ }
        const preset = row?.agentPreset ?? row?.projectionValues?.agentPreset
        const mode = preset ? preset === 'acp' : ui?.acpMode?.[id]
        if (mode === false || row?.origin === 'subagent' ||
            (ui?.chatSessionsFor === id && Array.isArray(ui.chatSessions))) {
          if (fallback) cancel()
          lastMode = mode
          publish(row?.origin === 'subagent' ? null : occupancy(mode, ui?.chatSessions))
          return
        }
        if (fallback && mode === lastMode) return
        cancel()
        lastMode = mode
        fallback = true
        publish(mode === true ? PENDING : null)
        refresh()
      }

      try { unsubscribe = store?.subscribe(sync) } catch { store = undefined }
      try { unlist = list?.subscribe?.(sync) } catch { /* optional */ }
      sync()
      return {
        snapshot: () => value,
        listeners,
        refresh,
        stop() {
          stopped = true
          cancel()
          unsubscribe?.()
          unlist?.()
          listeners.clear()
        },
      }
    }

    function panelView(React, ctx, reading, mini) {
      const h = React.createElement
      const locale = service(ctx, 'locale')
      const label = (zh, en) => locale?.resolveText?.({ zh, en }) ??
        (/^zh/i.test(document.documentElement.lang || navigator.language) ? zh : en)
      if (reading === PENDING) {
        return mini ? null : h('p', { className: 'dsh-claude-panel-note', 'data-ncb-context': '' },
          label('暂无上下文数据', 'No context data yet'))
      }
      const { used, size, free, percent, released } = reading
      const pct = `${formatPanelPercent(percent)}%`
      const exact = n => n.toLocaleString('en-US')
      const title = `${exact(used)} / ${exact(size)} tokens`
      const style = { width: `${percent}%` }
      if (mini) return h('span', { className: 'dsh-claude-panel-section-reading', 'data-ncb-summary': '', title },
        h('span', null, pct), h('span', { className: 'dsh-claude-panel-context-mini', 'aria-hidden': true },
          h('span', { style })))
      const headline = label(`已使用 ${pct}`, `${pct} used`)
      const row = (name, amount, share, kind) => h('div', { className: `dsh-claude-panel-legend-row is-${kind}` },
        h('dt', null, h('i', { className: `dsh-claude-panel-dot is-${kind === 'used' ? 'conversation' : 'free'}`, 'aria-hidden': true }), name),
        h('dd', { title: `${exact(amount)} tokens` }, formatPanelTokens(amount)),
        h('dd', { className: 'dsh-claude-panel-share' }, `${share.toFixed(1)}%`))
      return h('div', { className: 'dsh-claude-panel-context', 'data-ncb-context': '' },
        h('div', { className: 'dsh-claude-panel-context-head' },
          h('span', { className: 'dsh-claude-panel-percent' }, headline),
          h('span', { className: 'dsh-claude-panel-figures', title }, `${formatPanelTokens(used)} / ${formatPanelTokens(size)}`)),
        h('div', { className: 'dsh-claude-panel-bar', role: 'img', 'aria-label': headline },
          h('span', { className: 'dsh-claude-panel-segment is-used', style })),
        h('dl', { className: 'dsh-claude-panel-legend' },
          row(label('已使用', 'Used'), used, percent, 'used'),
          row(label('剩余空间', 'Free space'), free, 100 - percent, 'free')),
        released && h('p', { className: 'dsh-claude-panel-note' }, label('会话已释放 · 上次上报', 'Released · last reported')))
    }

    // Wrap only the two Claude context cells. A normal session renders the original
    // component with its original props. Other sections and their statistics stay live.
    function installSlots(ctx, React, slots) {
      let disposed = false, scheduled = false, binding = null
      const owned = new WeakSet()
      const watched = [INPUT, DOCK, SECTION, ACTIONS]
      function bind(entry, section, actions) {
        const sources = new Map(), stops = []
        let closed = false
        function useReading(id) {
          const subscribe = React.useCallback(notify => {
            if (closed || !id) return () => {}
            let source = sources.get(id)
            if (!source) {
              source = createUsageSource(ctx, entry, id)
              sources.set(id, source)
            }
            source.listeners.add(notify)
            return () => {
              source.listeners.delete(notify)
              if (!source.listeners.size && sources.get(id) === source) {
                sources.delete(id)
                source.stop()
              }
            }
          }, [id])
          return React.useSyncExternalStore(subscribe, () => sources.get(id)?.snapshot())
        }
        function Marker({ sessionId }) {
          const reading = useReading(sessionId)
          return !reading ? null : React.createElement('span', { hidden: true, 'data-ncb-acp': sessionId })
        }
        function wrap(original, mini) {
          return function Context(props) {
            const reading = useReading(props.sessionId)
            // Wait one subscription turn instead of mounting a DSH projection
            // (and its own host polling) transiently in a known ACP session.
            if (props.sessionId && reading === undefined) return null
            return reading ? panelView(React, ctx, reading, mini) : React.createElement(original.component, props)
          }
        }
        function register(options, component) {
          owned.add(component)
          stops.push(slots.inject(options.name, () => slots.register(options, component)))
        }
        function refresh() { for (const source of sources.values()) source.refresh() }
        function close() {
          closed = true
          document.removeEventListener('visibilitychange', refresh)
          for (const source of sources.values()) source.stop()
          sources.clear()
          for (const stop of stops.reverse()) stop?.()
        }
        try {
          register({ name: DOCK, id: 'ntr-claude-scope', inject: id => ({ sessionId: String(id) }) }, Marker)
          for (const [name, original] of [[SECTION, section], [ACTIONS, actions]]) {
            if (!original) continue
            register({ ...original.options, name, priority: (original.options.priority ?? 0) - 1 }, wrap(original, name === ACTIONS))
          }
          document.addEventListener('visibilitychange', refresh)
        } catch (error) {
          close()
          throw error
        }
        return { entry, section, actions, close }
      }
      function sync() {
        scheduled = false
        if (disposed) return
        const entry = ntrEntry(slots)
        // entries() includes shadowed registrations, so an upstream unload is visible.
        const cell = (key, field) => slots.entries(key).find(e => e.options[field] === CONTEXT && !owned.has(e.component) &&
          (!e.module || e.module === 'dsh-claude-style') && e.component && !e.inject && !e.store && !e.locale)
        const section = cell(SECTION, 'id')
        const actions = section && cell(ACTIONS, 'key')
        if (binding && entry === binding.entry && section === binding.section && actions === binding.actions) return
        binding?.close()
        binding = null
        if (entry) binding = bind(entry, section, actions)
      }
      // Registration itself emits a synchronous change. Defer and coalesce it;
      // never enter a registration loop on an unsupported slot contract.
      function schedule() {
        if (scheduled || disposed) return
        scheduled = true
        queueMicrotask(() => {
          try { sync() } catch (error) {
            stop()
            console.warn('dsh-ntr-claude-bridge: session slots unavailable', error)
          }
        })
      }
      const unwatch = []
      try {
        for (const key of watched) unwatch.push(slots.subscribe(key, schedule))
      } catch (error) {
        stop()
        throw error
      }
      function stop() {
        disposed = true
        for (const off of unwatch) off()
        binding?.close()
        binding = null
      }
      schedule()
      return stop
    }
    const RING = '[data-dsh-claude-meter-ring]'
    const METER = '.ntr-acp-meter'
    const MODE = 'button[data-ntr-selector="mode"][aria-expanded="true"]'
    const MENU = '.ntr-nselect-menu'
    const SKIN = 'data-dsh-claude-style'

    function modeMenu(doc) {
      const buttons = doc.querySelectorAll(MODE)
      if (buttons.length !== 1) return null
      const button = buttons[0]
      const controlled = button.getAttribute('aria-controls')
      if (controlled) return doc.getElementById(controlled)?.closest(MENU) ?? null
      // NTR 0.7.1 portals the menu without aria-controls. Its list label is
      // the same localized prefix as the trigger; never guess from menu order.
      const title = button.getAttribute('aria-label') ?? ''
      const menus = [...doc.querySelectorAll(MENU)].filter(menu => {
        const label = menu.querySelector('[role="menu"][aria-label]')?.getAttribute('aria-label')
        return label && (title.startsWith(label + '：') || title.startsWith(label + ':'))
      })
      return menus.length === 1 ? menus[0] : null
    }

    function themeForm(ctx) {
      try {
        const forms = service(ctx, 'configForms')
        const names = forms?.describe?.()?.getSnapshot?.()?.view?.namespaces
        const ns = names?.find(row => ['dsh-claude-style', 'ui-skin-claude-style'].includes(row.ns))?.ns
        return ns && forms.get(ns)
      } catch { return undefined }
    }

    // The fallback follows Claude's ramp thresholds with live theme tokens.
    // Never use the DSH colour for a different ACP percentage.
    function toneFor(percent, form) {
      let prefs
      try { prefs = form?.getSnapshot?.()?.value } catch { /* theme was unloaded */ }
      const custom = prefs?.contextRampMode === 'custom' && typeof prefs.contextRamp === 'string'
        ? prefs.contextRamp.split(',').flatMap(item => {
            const m = /^\s*(\d+(?:\.\d+)?)\s*:\s*(#[\da-f]{6})\s*$/i.exec(item)
            return m ? [[Number(m[1]), m[2]]] : []
          }).sort((a, b) => a[0] - b[0]) : []
      const theme = key => `var(--dsh-claude-${key}, var(--dsw-alias-label-secondary, currentColor))`
      const stops = custom.length >= 2 ? custom : prefs?.contextRampMode === 'classic'
        ? [[55, theme('context-messages')], [78, theme('tone-yellow')], [90, theme('tone-red')]]
        : [[40, theme('tone-green')], [62, theme('tone-orange')], [80, theme('tone-red')]]
      const right = stops.findIndex(([at]) => at >= percent)
      if (right < 0) return stops.at(-1)[1]
      if (right === 0) return stops[0][1]
      const [lo, a] = stops[right - 1], [hi, b] = stops[right]
      if (typeof CSS !== 'undefined' && !CSS.supports('color', 'color-mix(in oklch, red, blue)')) return a
      return `color-mix(in oklch, ${a}, ${100 * (percent - lo) / (hi - lo)}% ${b})`
    }

    function prop(el, key, value) {
      const name = `--ncb-${key}`
      if (!value) el.style.removeProperty(name)
      else if (el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value)
    }

    const METRICS = ['gap', 'padding', 'height', 'font-family', 'font-size', 'font-weight', 'line-height']
    function skinMeter(meter, ring, form) {
      const button = ring?.querySelector('button')
      const native = meter.querySelector('.ntr-acp-meter-trigger')
      const fill = native?.querySelector('.ntr-acp-meter-fill')
      if (!button || !fill) return false
      const face = getComputedStyle(button)
      for (const key of METRICS) prop(meter, key, face.getPropertyValue(key))
      const number = button.querySelector('span')
      meter.toggleAttribute('data-ncb-icon-only', !!number && getComputedStyle(number).display === 'none')
      // This value is only for painting the native icon. Panel numbers never
      // come from rounded DOM text, SVG geometry or localized tooltips.
      const [filled, total] = (fill.getAttribute('stroke-dasharray') ?? '').split(/[,\s]+/).map(Number)
      const percent = Math.round(100 * filled / total)
      const valid = Number.isFinite(percent) && percent >= 0 && percent <= 100
      const matching = number?.textContent.trim() === `${percent}%`
      const color = matching && getComputedStyle(ring).getPropertyValue('--dsh-claude-context-graphic').trim()
      prop(meter, 'tone', valid ? color || toneFor(percent, form) : '')
      const rest = face.getPropertyValue('--dsh-claude-pie-rest').trim()
      const pie = valid && !!rest && ring.hasAttribute('data-dsh-claude-meter-pie')
      meter.toggleAttribute('data-ncb-pie', pie)
      prop(meter, 'image', pie ? buildPieImage(percent, getComputedStyle(fill).stroke, rest) : '')
      prop(meter, 'position', pie ? face.backgroundPosition : '')
      prop(meter, 'size', pie ? face.backgroundSize : '')
      return true
    }

    function clearMeter(meter) {
      for (const attr of ['native', 'anchored', 'icon-only', 'pie']) meter.removeAttribute(`data-ncb-${attr}`)
      for (const key of ['x', 'y', 'anchor', ...METRICS, 'tone', 'image', 'position', 'size']) {
        prop(meter, key, '')
      }
    }

    function clearSeat(ring) {
      ring.removeAttribute('data-ncb-seat')
      ring.removeAttribute('data-ncb-empty')
      prop(ring, 'anchor', '')
      prop(ring, 'width', '')
    }

    function place(meter, ring, anchor) {
      const center = el => {
        const r = el.getBoundingClientRect()
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, width: r.width, height: r.height }
      }
      const aligned = (a, b) => a.width > 0 && a.height > 0 && Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1
      meter.setAttribute('data-ncb-native', 'placed')
      ring.setAttribute('data-ncb-seat', '')
      prop(ring, 'width', `${meter.getBoundingClientRect().width}px`)
      const target = center(ring)
      if (!target.width || !target.height) return false
      if (window.CSS?.supports('left: anchor(center)')) {
        prop(ring, 'anchor', anchor)
        prop(meter, 'anchor', anchor)
        meter.setAttribute('data-ncb-anchored', '')
        if (aligned(center(meter), target)) return true
      }
      // Older WebViews or a transformed containing block: measure the origin
      // in the same coordinate space, then verify before hiding the original.
      meter.removeAttribute('data-ncb-anchored')
      const x = parseFloat(meter.style.getPropertyValue('--ncb-x')) || 0
      const y = parseFloat(meter.style.getPropertyValue('--ncb-y')) || 0
      prop(meter, 'x', x + 'px')
      prop(meter, 'y', y + 'px')
      const origin = center(meter)
      prop(meter, 'x', `${x + target.x - origin.x}px`)
      prop(meter, 'y', `${y + target.y - origin.y}px`)
      return aligned(center(meter), target)
    }

    function installLayout(ctx, doc) {
      const watched = new Set(), anchors = new WeakMap()
      let frame = null, nextId = 0, form, offForm, disposed = false, needsTracking = false
      const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null
      function schedule() {
        if (!disposed && frame === null) frame = window.requestAnimationFrame(sync)
      }
      function sync() {
        frame = null
        const current = new Set()
        const active = !disposed && doc.body.hasAttribute(SKIN)
        const menu = active ? modeMenu(doc) : null
        for (const old of doc.querySelectorAll('[data-ncb-mode-menu]')) {
          if (old !== menu) old.removeAttribute('data-ncb-mode-menu')
        }
        menu?.setAttribute('data-ncb-mode-menu', '')
        const nextForm = active && doc.querySelector(METER) ? themeForm(ctx) : null
        if (form !== nextForm) {
          offForm?.()
          form = nextForm
          offForm = form?.subscribe?.(schedule)
        }
        needsTracking = false
        const pairs = [], empty = new Set(), wrappers = new Set()
        if (active) {
          for (const dock of doc.querySelectorAll('[data-composer-dock]')) {
            const card = dock.previousElementSibling
            const ring = card?.matches('[data-composer-card]') ? card.querySelector(RING) : null
            const meter = dock.querySelector(METER)
            if (!meter) {
              if (ring && dock.querySelector('[data-ncb-acp]')) empty.add(ring)
              continue
            }
            const wrapper = meter.parentElement?.closest('[data-dsh-claude-meter-hidden]')
            if (wrapper && dock.contains(wrapper)) wrappers.add(wrapper)
            pairs.push({ meter, ring })
            current.add(meter)
            if (ring) {
              current.add(ring)
              current.add(card)
              current.add(ring.parentElement)
            }
          }
        }
        for (const el of doc.querySelectorAll('[data-ncb-wrapper]')) {
          if (!wrappers.has(el)) el.removeAttribute('data-ncb-wrapper')
        }
        for (const wrapper of wrappers) wrapper.setAttribute('data-ncb-wrapper', '')
        for (const ring of doc.querySelectorAll('[data-ncb-seat],[data-ncb-empty]')) {
          if (!current.has(ring) && !empty.has(ring)) clearSeat(ring)
        }
        for (const ring of empty) {
          if (ring.hasAttribute('data-ncb-seat')) clearSeat(ring)
          ring.setAttribute('data-ncb-empty', '')
        }
        for (const el of watched) {
          if (!current.has(el)) {
            resize?.unobserve(el)
            watched.delete(el)
            if (el.hasAttribute('data-ncb-native')) clearMeter(el)
            if (el.hasAttribute('data-ncb-seat')) clearSeat(el)
          }
        }
        for (const { meter, ring } of pairs) {
          if (!ring?.querySelector('button')) {
            if (ring) clearSeat(ring)
            clearMeter(meter)
            meter.setAttribute('data-ncb-native', 'inline')
            continue
          }
          ring.removeAttribute('data-ncb-empty')
          if (!anchors.has(ring)) anchors.set(ring, `--ncb-meter-${++nextId}`)
          if (!skinMeter(meter, ring, form) || !place(meter, ring, anchors.get(ring))) {
            clearSeat(ring)
            clearMeter(meter)
            meter.setAttribute('data-ncb-native', 'inline')
          } else if (!meter.hasAttribute('data-ncb-anchored')) {
            needsTracking = true
          }
        }
        for (const el of current) {
          if (watched.has(el)) continue
          watched.add(el)
          resize?.observe(el)
        }
      }
      const interesting = `${METER},${RING},${MENU},[data-ncb-acp],[data-composer-card],[data-composer-dock]`
      const observer = new MutationObserver(records => {
        for (const record of records) {
          if (record.type === 'attributes') {
            if (record.target === doc.body || record.target.matches(`${METER},${RING},.ntr-acp-meter-fill,button[data-ntr-selector="mode"]`)
                || record.attributeName === 'data-dsh-claude-meter-hidden') return schedule()
          } else if (record.target.closest?.(`${METER},${RING}`)) return schedule()
          else for (const node of [...record.addedNodes, ...record.removedNodes]) {
            if (node.nodeType === 1 && (node.matches(interesting) || node.querySelector(interesting))) return schedule()
          }
        }
      })
      observer.observe(doc.body, { subtree: true, childList: true, attributes: true, attributeFilter: [
        'stroke-dasharray', 'aria-expanded', 'data-dsh-claude-meter-hidden', 'data-dsh-claude-meter-pie',
        'data-ds-dark-theme', 'data-dsh-claude-palette', 'data-dsh-claude-context-numbers',
        'data-dsh-claude-context-display', 'data-dsh-claude-composer-active', 'data-dsh-claude-page-under-480',
      ] })
      function onScroll() { if (needsTracking) schedule() }
      window.addEventListener('resize', schedule)
      window.addEventListener('scroll', onScroll, true)
      schedule()
      return () => {
        disposed = true
        observer.disconnect()
        resize?.disconnect()
        window.removeEventListener('resize', schedule)
        window.removeEventListener('scroll', onScroll, true)
        if (frame !== null) window.cancelAnimationFrame(frame)
        sync()
      }
    }

    function acpModelOf(ui, sessionId, preset) {
      if (!ui || !sessionId) return null
      const mode = preset ? preset === 'acp' : ui.acpMode?.[sessionId]
      if (mode !== true) return null
      const rows = ui.chatSessionsFor === sessionId && Array.isArray(ui.chatSessions) ? ui.chatSessions : []
      const bound = rows.find(row => row && !row.released) ?? rows[0]
      const agents = Array.isArray(ui.agents) ? ui.agents : []
      const hasAgent = id => typeof id === 'string' && agents.some(agent => agent?.id === id)
      const lockedTo = ui.chatLockedAgent?.[sessionId] ?? bound?.agentId ?? ui.chatPendingLock?.[sessionId]
      const defaultAgent = ui.defaultAgent ?? ui.autoDefault?.agentId
      const boundAgent = ui.chatBoundAgent?.[sessionId]
      const agentId = lockedTo
        ?? (hasAgent(boundAgent) ? boundAgent : bound?.agentId ?? (hasAgent(defaultAgent) ? defaultAgent : undefined))
      const record = ui.chatChoice?.[sessionId]
      const auto = rows.length === 0 && ui.autoDefault?.agentId === agentId && ui.autoDefault?.modelId
        ? { agentId: ui.autoDefault.agentId, modelId: ui.autoDefault.modelId }
        : undefined
      const choice = !record ? auto
        : !auto || record.agentId !== auto.agentId ? record
        : { ...auto, ...record, modelId: record.modelId ?? auto.modelId }
      const pick = choice && choice.agentId === agentId ? choice : undefined
      const modelId = bound?.released === true
        ? (pick?.modelId ?? bound?.modelId)
        : (bound?.modelId ?? pick?.modelId)
      if (typeof modelId === 'string' && modelId) return modelId
      const currentVal = agentId ? ui.seatCatalogs?.[agentId]?.currentModel?.value : undefined
      if (agentId && typeof currentVal === 'string' && currentVal) return `${agentId}@${currentVal}`
      return typeof agentId === 'string' && agentId ? agentId : null
    }

    function overlayModelSnapshot(origSnap, acpModel) {
      if (!acpModel) return origSnap
      const groups = Array.isArray(origSnap?.groups) ? origSnap.groups.filter(g => g?.id !== 'acp') : []
      return {
        ...(origSnap && typeof origSnap === 'object' ? origSnap : { status: 'ready' }),
        current: {
          ...(origSnap?.current && typeof origSnap.current === 'object' ? origSnap.current : {}),
          provider: 'acp',
          model: acpModel,
        },
        groups: [...groups, { id: 'acp', name: 'NTR', models: [{ id: acpModel, name: acpModel }] }],
      }
    }

    // Read-only view over DSH's modelDirectories so Claude Style's mascot
    // follows live NTR model picks immediately (including in new windows before
    // the first turn) without mutating either upstream plugin or routing state.
    function installModelBridge(ctx, doc) {
      let disposed = false, dirs, origDirectoryFor, slots, acpStore, offAcp, offList, list
      let offSlots = [], activeHandles = new Set(), wrapped = new WeakMap()
      let timers = [], lastReload = 0

      function resolveSessionId(key) {
        try {
          const bound = service(ctx, 'sessions')?.binding?.(key)?.session
          return typeof bound === 'string' && bound ? bound : String(key)
        } catch {
          return String(key)
        }
      }

      function currentAcpModel(key) {
        if (disposed || !doc.body?.hasAttribute(SKIN) || !acpStore) return null
        let ui, row
        const sessionId = resolveSessionId(key)
        try { ui = acpStore.getSnapshot?.() } catch { return null }
        try { row = list?.getSnapshot?.()?.byId?.[sessionId] } catch { /* optional */ }
        if (row?.origin === 'subagent') return null
        const preset = row?.agentPreset ?? row?.projectionValues?.agentPreset
        return acpModelOf(ui, sessionId, preset)
      }

      function notifyAll() {
        for (const handle of activeHandles) handle.notify()
      }

      function syncAcpStore() {
        const nextSlots = service(ctx, 'slots')
        if (nextSlots !== slots) {
          for (const off of offSlots) off?.()
          offSlots = []
          slots = nextSlots
          if (slots?.subscribe) {
            try {
              for (const key of [INPUT, DOCK]) offSlots.push(slots.subscribe(key, syncAcpStore))
            } catch { /* optional */ }
          }
        }
        let nextStore
        try {
          const entry = slots?.entriesOfSlot ? ntrEntry(slots) : undefined
          if (entry?.inject) nextStore = entry.inject('__ncb__')?.acp
        } catch { /* optional */ }
        if (nextStore !== acpStore) {
          offAcp?.()
          offAcp = undefined
          acpStore = nextStore
          try { offAcp = acpStore?.subscribe?.(notifyAll) } catch { offAcp = undefined }
          notifyAll()
        }
        const nextList = service(ctx, 'sessions')?.list
        if (nextList !== list) {
          offList?.()
          offList = undefined
          list = nextList
          try { offList = list?.subscribe?.(notifyAll) } catch { offList = undefined }
          notifyAll()
        }
      }

      function wrapDirectory(key, origDir) {
        if (!origDir || typeof origDir !== 'object' || !origDir.store?.getSnapshot) return origDir
        const existing = wrapped.get(origDir)
        if (existing) return existing
        const listeners = new Set()
        let offOrig, lastOrig, lastModel = null, lastOverlay
        function getSnapshot() {
          const origSnap = origDir.store.getSnapshot()
          const model = currentAcpModel(key)
          if (!model) {
            lastOrig = origSnap
            lastModel = null
            lastOverlay = origSnap
            return origSnap
          }
          if (origSnap === lastOrig && model === lastModel && lastOverlay !== undefined) return lastOverlay
          lastOrig = origSnap
          lastModel = model
          lastOverlay = overlayModelSnapshot(origSnap, model)
          return lastOverlay
        }
        function emit() {
          for (const fn of [...listeners]) {
            try { fn() } catch { /* isolate consumer errors */ }
          }
        }
        const handle = {
          origDir,
          notify() {
            if (!listeners.size) return
            const prevModel = lastModel
            const nextModel = currentAcpModel(key)
            if (nextModel !== prevModel) {
              lastOverlay = undefined
              emit()
            }
          },
        }
        function subscribe(fn) {
          if (typeof fn !== 'function') return () => {}
          if (!listeners.size) {
            activeHandles.add(handle)
            try { offOrig = origDir.store.subscribe?.(emit) } catch { offOrig = undefined }
          }
          listeners.add(fn)
          return () => {
            listeners.delete(fn)
            if (!listeners.size) {
              activeHandles.delete(handle)
              offOrig?.()
              offOrig = undefined
            }
          }
        }
        const storeProxy = new Proxy(origDir.store, {
          get(target, prop, receiver) {
            if (prop === 'getSnapshot') return getSnapshot
            if (prop === 'subscribe') return subscribe
            const val = Reflect.get(target, prop, receiver)
            return typeof val === 'function' ? val.bind(target) : val
          },
        })
        const dirProxy = new Proxy(origDir, {
          get(target, prop, receiver) {
            if (prop === 'store') return storeProxy
            const val = Reflect.get(target, prop, receiver)
            return typeof val === 'function' ? val.bind(target) : val
          },
        })
        wrapped.set(origDir, dirProxy)
        return dirProxy
      }

      function attach() {
        syncAcpStore()
        const nextDirs = service(ctx, 'modelDirectories')
        if (nextDirs === dirs) return
        if (dirs && origDirectoryFor) {
          try { dirs.directoryFor = origDirectoryFor } catch { /* read-only */ }
        }
        dirs = nextDirs
        origDirectoryFor = undefined
        if (!dirs || typeof dirs.directoryFor !== 'function') return
        const orig = dirs.directoryFor
        try {
          dirs.directoryFor = function directoryFor(key) {
            const origDir = orig.apply(this, arguments)
            return disposed ? origDir : wrapDirectory(key, origDir)
          }
          origDirectoryFor = orig
        } catch {
          dirs = undefined
        }
      }

      function clearTimers() {
        for (const id of timers) clearTimeout(id)
        timers.length = 0
      }

      function reloadActiveDirectories() {
        if (disposed || !doc.body?.hasAttribute(SKIN)) return
        const now = Date.now()
        if (now - lastReload < 250) return
        lastReload = now
        for (const handle of activeHandles) {
          try {
            const p = handle.origDir.load?.()
            if (p && typeof p.catch === 'function') p.catch(() => {})
          } catch { /* optional */ }
        }
        notifyAll()
      }

      function bumpOnSend() {
        if (disposed || !doc.body?.hasAttribute(SKIN)) return
        clearTimers()
        reloadActiveDirectories()
        for (const ms of [350, 1200]) {
          const id = setTimeout(() => {
            timers = timers.filter(t => t !== id)
            reloadActiveDirectories()
          }, ms)
          timers.push(id)
        }
      }

      function onSubmit() { bumpOnSend() }
      function onKeyDown(ev) {
        if (ev.isComposing || ev.key !== 'Enter' || ev.shiftKey || ev.ctrlKey || ev.metaKey || ev.altKey) return
        const target = ev.target
        if (!target || typeof target.tagName !== 'string') return
        if (target.tagName === 'TEXTAREA' || target.isContentEditable) bumpOnSend()
      }
      function onClick(ev) {
        const target = ev.target
        if (!target || typeof target.closest !== 'function') return
        if (target.closest('button[type="submit"],[data-slot*="send"],button[aria-label*="发送" i],button[aria-label*="Send" i]')) {
          bumpOnSend()
        }
      }

      doc.addEventListener('submit', onSubmit, true)
      doc.addEventListener('keydown', onKeyDown, true)
      doc.addEventListener('click', onClick, true)
      attach()

      return {
        sync() { attach(); notifyAll() },
        stop() {
          disposed = true
          clearTimers()
          doc.removeEventListener('submit', onSubmit, true)
          doc.removeEventListener('keydown', onKeyDown, true)
          doc.removeEventListener('click', onClick, true)
          offAcp?.()
          offList?.()
          for (const off of offSlots) off?.()
          offSlots = []
          if (dirs && origDirectoryFor) {
            try { dirs.directoryFor = origDirectoryFor } catch { /* read-only */ }
          }
          notifyAll()
          activeHandles.clear()
          acpStore = list = slots = dirs = origDirectoryFor = undefined
        },
      }
    }

    function apply(ctx) {
      ctx.effect(() => {
        const style = document.createElement('style')
        style.id = STYLE_ID
        style.textContent = BRIDGE_CSS
        document.head.appendChild(style)
        const modelBridge = installModelBridge(ctx, document)
        let stopLayout, stopSlots, registry
        function toggle() {
          modelBridge.sync()
          const active = document.body.hasAttribute(SKIN)
          if (!active) {
            stopSlots?.()
            stopLayout?.()
            stopSlots = stopLayout = registry = undefined
            return
          }
          stopLayout ??= installLayout(ctx, document)
          const slots = service(ctx, 'slots')
          if (registry === slots) return
          stopSlots?.()
          stopSlots = undefined
          registry = slots
          if (slots?.entries && slots.entriesOfSlot && slots.subscribe && slots.inject) {
            try {
              const React = require('react')
              if (React?.useSyncExternalStore) stopSlots = installSlots(ctx, React, slots)
            } catch (error) {
              console.warn('dsh-ntr-claude-bridge: keeping native layout only', error)
            }
          }
        }
        const observer = new MutationObserver(toggle)
        observer.observe(document.body, { attributes: true, attributeFilter: [SKIN] })
        const off = ctx.on?.('internal/service', toggle)
        toggle()
        return () => {
          observer.disconnect()
          off?.()
          modelBridge.stop()
          stopSlots?.()
          stopLayout?.()
          style.remove()
        }
      }, 'dsh-ntr-claude-bridge: native ACP surfaces')
    }

    exports.name = 'dsh-ntr-claude-bridge'
    exports.inject = []
    exports.apply = apply
    exports._internals = {
      occupancy, createUsageSource, formatPanelTokens, formatPanelPercent, PENDING, toneFor,
      acpModelOf, overlayModelSnapshot, installModelBridge,
    }
    return module.exports
  },
})
