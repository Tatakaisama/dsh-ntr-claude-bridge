/**
 * dsh-ntr-claude-bridge — browser half.
 *
 * Lightweight bridge between `dsh-ntr` and `dsh-claude-style` (no edits to
 * either plugin's source):
 *   1. Pure CSS alignment of `dsh-ntr` Ask / Elicitation and Permission
 *      Question cards with live `dsh-claude-style` & DSH theme CSS variables
 *      under `body[data-dsh-claude-style]`.
 *   2. Native mode selector and an independent ACP meter, scoped to their own composer.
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
body[data-dsh-claude-style] :is([data-ncb-mode-menu], [data-ncb-popup]) {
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

/* Keep both upstream controls mounted. Only suppress duplicates in this composer. */
body[data-dsh-claude-style] [data-composer-dock]:has([data-ncb-acp]) .ntr-acp-meter,
body[data-dsh-claude-style] [data-dsh-claude-meter-ring]:has(> [data-ncb-meter]) > button {
  display: none !important;
}
body[data-dsh-claude-style] [data-composer-dock] [data-dsh-claude-meter-hidden]:has([data-ncb-inline]) {
  display: contents !important;
}
body[data-dsh-claude-style] [data-composer-dock] [data-ncb-inline] {
  display: inline-flex !important;
}
body[data-dsh-claude-style] [data-dsh-claude-meter-pie] [data-ncb-meter]:not([data-ncb-pending]) circle,
body[data-dsh-claude-style][data-dsh-claude-context-display=pie] [data-ncb-inline] [data-ncb-meter]:not([data-ncb-pending]) circle {
  r: 4px;
  stroke-width: 8px;
}
body[data-dsh-claude-style] [data-ncb-meter] {
  display: inline-flex;
  align-items: center;
  flex: none;
}
body[data-dsh-claude-style] [data-ncb-meter] > button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 1px 0 1px 4px;
  min-height: 22px;
  cursor: pointer;
  border: none;
  border-radius: var(--dsw-radius-md, 6px);
  background: transparent;
  color: var(--dsw-alias-label-secondary, inherit);
  font: inherit;
  font-size: var(--dsw-font-size-sm, 12px);
  font-variant-numeric: tabular-nums;
}
body[data-dsh-claude-style] [data-ncb-meter] > button:is(:hover,:focus-visible,[aria-expanded=true]) {
  background: var(--dsh-claude-hover-bg, var(--dsw-alias-interactive-bg-hover, rgba(128,128,128,.12)));
}
body[data-dsh-claude-style]:is([data-dsh-claude-context-numbers=off], [data-dsh-claude-page-under-480]) [data-ncb-meter] > button > span {
  display: none;
}
body[data-dsh-claude-style] [data-ncb-meter] svg {
  flex: none;
  overflow: visible;
}
body[data-dsh-claude-style] [data-ncb-meter] .ncb-fill {
  stroke: var(--ncb-tone) !important;
}
body[data-dsh-claude-style] [data-ncb-popup] {
  box-sizing: border-box;
  position: fixed;
  z-index: 10000;
  margin: 0;
  padding: 14px;
  width: min(300px, calc(100vw - 16px));
  max-height: calc(100vh - 16px);
  overflow: auto;
  color: var(--dsw-alias-label-primary, inherit);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
body[data-dsh-claude-style] [data-ncb-popup] .dsh-claude-panel-context-head,
body[data-dsh-claude-style] [data-ncb-popup] .dsh-claude-panel-legend-row {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}
body[data-dsh-claude-style] [data-ncb-popup] :is(dd,dl,p) { margin: 0; }
body[data-dsh-claude-style] [data-ncb-popup] dt { flex: 1; }
body[data-dsh-claude-style] [data-ncb-popup] .dsh-claude-panel-bar {
  height: 6px;
  overflow: hidden;
  margin: 10px 0;
  border-radius: 4px;
  background: var(--dsw-alias-border-l1, rgba(128,128,128,.18));
}
body[data-dsh-claude-style] [data-ncb-popup] .is-used.dsh-claude-panel-segment {
  display: block;
  height: 100%;
  background: var(--ncb-tone);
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

    const DOCK = 'conversation.composer.dock'
    const INPUT = 'conversation.input.dock'
    const SECTION = 'conversation.session.panel.section'
    const ACTIONS = `${SECTION}.actions`
    const CONTEXT = 'claude-style-context'
    const PENDING = Object.freeze({ used: null, size: null })

    // A released row alone cannot establish that a conversation still uses ACP.
    function sessionRow(rows, id) {
      if (!Array.isArray(rows)) return
      const belongs = row => row && !row.closed && !row.hidden &&
        (row.dshSessionId == null || row.dshSessionId === id)
      return rows.find(row => belongs(row) && !row.released) ?? rows.find(belongs)
    }

    function readingOf(row) {
      const { used, size } = row?.usage ?? {}
      if (!Number.isFinite(used) || used < 0 || !Number.isFinite(size) || size <= 0) return PENDING
      const percent = Math.min(100, used / size * 100)
      return { used, size, percent, free: Math.max(0, size - used), released: !!row.released }
    }

    // null = ordinary conversation, PENDING = ACP awaiting its first sample.
    function occupancy(mode, sessions, id) {
      const row = sessionRow(sessions, id)
      if (mode === false || (mode !== true && (!row || row.released))) return null
      return readingOf(row)
    }

    // Only consult secondary snapshots for the SAME ACP binding. The global
    // sessions list can contain several unrelated conversations and helpers.
    function secondarySession(ui, id, row) {
      if (!ui || row?.released) return
      const sessions = Array.isArray(ui.sessions) ? ui.sessions : []
      const live = s => s && !s.closed && !s.hidden && !s.released
      if (!row?.sessionId) {
        const owned = sessions.filter(s => live(s) && s.dshSessionId === id)
        return owned.length === 1 ? owned[0] : undefined
      }
      const transcript = ui.chatTranscripts?.[row.sessionId]
      const matches = s => live(s) && s.sessionId === row.sessionId &&
        (s.dshSessionId == null || s.dshSessionId === id)
      if (transcript?.owner === id && matches(transcript.session) &&
          readingOf(transcript.session) !== PENDING) return transcript.session
      return sessions.find(matches)
    }

    function service(ctx, name) {
      try { return ctx.get?.(name) ?? ctx[name] } catch { return undefined }
    }

    function ntrEntry(slots) {
      return slots.entriesOfSlot(INPUT).find(e => e.options.id === 'acp-permissions')
        ?? slots.entriesOfSlot(DOCK).find(e => e.options.id === 'acp-context-meter')
    }

    // One subscription and at most one fallback request per mounted DSH
    // conversation. Calling NTR.loadChatSessions would switch its active chat.
    function createUsageSource(ctx, entry, id) {
      const listeners = new Set()
      const list = service(ctx, 'sessions')?.list
      let store
      try { store = entry?.inject?.(id)?.acp } catch { /* optional NTR face */ }
      let value = null, stopped = false, ticket = 0, fallback = false, timer, inFlight = false
      let lastMode, storeBinding, sampleBinding, secondary, unsubscribe, unlist

      function publish(next) {
        if (stopped || (value?.used === next?.used && value?.size === next?.size &&
            value?.released === next?.released && value?.stale === next?.stale)) return
        value = next
        for (const notify of listeners) notify()
      }

      function cancel() {
        ++ticket
        clearTimeout(timer)
        inFlight = fallback = false
      }

      function accept(next, binding) {
        if (next === PENDING && value && value !== PENDING &&
            (!binding || binding === sampleBinding)) {
          publish({ ...value, stale: true })
          return
        }
        sampleBinding = next && next !== PENDING ? binding : undefined
        publish(next)
      }

      async function refresh() {
        clearTimeout(timer)
        if (stopped || !fallback || inFlight || documentHidden()) return
        const rpc = service(ctx, 'connection')?.rpc
        const token = ++ticket
        const before = secondary
        inFlight = true
        try {
          if (!rpc?.call) {
            if (value) accept(PENDING, storeBinding)
            return
          }
          const result = await rpc.call('/acp', 'session/chat-list', { dshSessionId: id })
          if (token !== ticket || stopped || before !== secondary) return
          const data = result?.ok && result.value
          if (!data || !Array.isArray(data.sessions)) {
            if (value) accept(PENDING, storeBinding)
            return
          }
          const row = sessionRow(data.sessions, id)
          if (storeBinding && row && row.sessionId !== storeBinding) return
          accept(occupancy(lastMode ?? data.acpMode, data.sessions, id), row?.sessionId ?? storeBinding)
        } catch {
          if (token === ticket && before === secondary && value) accept(PENDING, storeBinding)
        } finally {
          if (token === ticket && !stopped) {
            inFlight = false
            if (value !== null && !documentHidden()) timer = setTimeout(refresh, 5000)
          }
        }
      }

      function documentHidden() {
        return typeof document !== 'undefined' && document.hidden
      }

      function sync() {
        if (stopped) return
        let ui, row
        try { ui = store?.getSnapshot() } catch { /* RPC fallback */ }
        try { row = list?.getSnapshot()?.byId?.[id] } catch { /* older shell */ }
        const preset = row?.agentPreset ?? row?.projectionValues?.agentPreset
        const mode = preset ? preset === 'acp' : ui?.acpMode?.[id]
        if (mode === false || row?.origin === 'subagent') {
          cancel()
          accept(null)
          return
        }
        const current = ui?.chatSessionsFor === id ? sessionRow(ui.chatSessions, id) : undefined
        const active = current && !current.released ? true : mode
        const binding = current?.sessionId
        if (active === true) {
          const sample = readingOf(current)
          if (sample !== PENDING) {
            if (fallback) cancel()
            accept(sample, binding)
            return
          }
        }
        // Secondary snapshots can lag the stream. Use changes immediately,
        // but never replay an unchanged snapshot over a newer RPC reading.
        const next = active === true ? secondarySession(ui, id, current) : undefined
        if (fallback && active === lastMode && binding === storeBinding) {
          if (next?.sessionId !== secondary?.sessionId || next?.usage?.used !== secondary?.usage?.used ||
              next?.usage?.size !== secondary?.usage?.size) {
            secondary = next
            accept(readingOf(next), binding ?? next?.sessionId)
          }
          return
        }
        cancel()
        lastMode = active
        storeBinding = binding
        secondary = next
        fallback = true
        accept(active === true ? readingOf(next) : null, binding ?? next?.sessionId)
        void refresh()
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

    function localize(ctx, zh, en) {
      return service(ctx, 'locale')?.resolveText?.({ zh, en }) ??
        (/^zh/i.test(document.documentElement.lang || navigator.language) ? zh : en)
    }

    function panelView(React, ctx, reading, mini) {
      const h = React.createElement
      const label = (zh, en) => localize(ctx, zh, en)
      if (reading === PENDING) {
        return mini ? null : h('p', { className: 'dsh-claude-panel-note', 'data-ncb-context': '' },
          label('等待 Agent 上报上下文用量', 'Waiting for agent context usage'))
      }
      const { used, size, free, percent, released } = reading
      const pct = `${formatPanelPercent(percent)}%`
      const exact = n => n.toLocaleString('en-US')
      const note = released ? label('会话已释放 · 上次上报', 'Released · last reported') :
        reading.stale ? label('上次上报 · 等待更新', 'Last reported · waiting for update') : ''
      const title = `${exact(used)} / ${exact(size)} tokens${note ? ' · ' + note : ''}`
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
        note && h('p', { className: 'dsh-claude-panel-note' }, note))
    }

    // Render only our own elements into Claude's footer. The DSH slot remains
    // the owner and doubles as the fallback if the footer changes or disappears.
    function createMeter(React, ctx, useReading) {
      const h = React.createElement
      let portal
      try { portal = require('react-dom')?.createPortal } catch { /* inline only */ }

      function Popup({ anchor, reading, tone, id, close }) {
        const panel = React.useRef(null)
        React.useLayoutEffect(() => {
          const el = panel.current
          function place() {
            const box = anchor.getBoundingClientRect()
            const { width, height } = el.getBoundingClientRect()
            const left = Math.max(8, Math.min(box.right - width, window.innerWidth - width - 8))
            const top = box.top >= height + 16 ? box.top - height - 8 :
              Math.max(8, Math.min(box.bottom + 8, window.innerHeight - height - 8))
            el.style.left = left + 'px'
            el.style.top = top + 'px'
          }
          function outside(event) {
            if (!anchor.contains(event.target) && !el.contains(event.target)) close()
          }
          function escape(event) {
            if (event.key !== 'Escape' || event.isComposing) return
            event.preventDefault()
            event.stopPropagation()
            close()
            anchor.focus()
          }
          const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(place) : null
          resize?.observe(el)
          place()
          document.addEventListener('keydown', escape, true)
          document.addEventListener('pointerdown', outside, true)
          document.addEventListener('focusin', outside, true)
          window.addEventListener('resize', place)
          window.addEventListener('scroll', place, true)
          return () => {
            resize?.disconnect()
            document.removeEventListener('keydown', escape, true)
            document.removeEventListener('pointerdown', outside, true)
            document.removeEventListener('focusin', outside, true)
            window.removeEventListener('resize', place)
            window.removeEventListener('scroll', place, true)
          }
        }, [anchor, close])
        const content = h('div', { role: 'dialog', ref: panel, id, 'data-ncb-popup': '',
          'aria-label': localize(ctx, '上下文', 'Context'), style: { '--ncb-tone': tone } },
          panelView(React, ctx, reading, false))
        return portal ? portal(content, document.body) : content
      }

      function Meter({ sessionId, reading }) {
        const slot = React.useRef(null)
        const [seat, setSeat] = React.useState(null)
        const [anchor, setAnchor] = React.useState(null)
        const close = React.useCallback(() => setAnchor(null), [])
        const panelId = React.useId()
        const form = themeForm(ctx)
        const [, repaint] = React.useReducer(n => n + 1, 0)
        React.useEffect(() => form?.subscribe?.(repaint), [form])
        React.useLayoutEffect(() => {
          const dock = slot.current.closest('[data-composer-dock]')
          if (!portal || !dock?.parentElement) return
          let target
          function locate() {
            const card = dock.previousElementSibling
            const ring = card?.matches('[data-composer-card]') ? card.querySelector(RING) : null
            const next = ring?.querySelector(':scope > button') ? ring : null
            if (next !== target) {
              target = next
              close()
              setSeat(next)
            }
          }
          locate()
          const observer = new MutationObserver(locate)
          observer.observe(dock.parentElement, { childList: true, subtree: true,
            attributes: true, attributeFilter: ['data-dsh-claude-meter-ring', 'data-composer-card'] })
          return () => observer.disconnect()
        }, [close])

        const pending = reading === PENDING
        const percent = pending ? null : reading.percent
        const tone = pending ? 'currentColor' : toneFor(percent, form)
        const text = pending ? '—' : formatPanelPercent(percent) + '%'
        const label = pending ? localize(ctx, '等待 Agent 上报上下文用量', 'Waiting for agent context usage') :
          localize(ctx, '上下文已用 ' + text, text + ' of context used') +
          (reading.stale || reading.released ? localize(ctx, ' · 上次上报', ' · last reported') : '')
        const circle = { cx: 8, cy: 8, r: 6, fill: 'none', strokeWidth: 2, pathLength: 100 }
        const meter = h('span', { 'data-ncb-meter': '', 'data-ncb-pending': pending ? '' : undefined,
          style: { '--ncb-tone': tone } },
          h('button', { type: 'button', title: label, 'aria-label': label, 'aria-haspopup': 'dialog',
            'aria-expanded': !!anchor, 'aria-controls': anchor ? panelId : undefined,
            onClick: event => setAnchor(anchor ? null : event.currentTarget) },
            h('svg', { width: 16, height: 16, viewBox: '0 0 16 16', 'aria-hidden': true },
              h('circle', { ...circle, stroke: 'currentColor', opacity: pending ? 0.5 : 0.2 }),
              !pending && h('circle', { ...circle, className: 'ncb-fill', transform: 'rotate(-90 8 8)',
                strokeDasharray: percent + ' ' + (100 - percent) })),
            !pending && h('span', null, text)))
        return h(React.Fragment, null,
          h('span', { ref: slot, 'data-ncb-acp': sessionId, hidden: !!seat,
            'data-ncb-inline': seat ? undefined : '' }, seat ? null : meter),
          seat && portal(meter, seat),
          anchor && h(Popup, { anchor, reading, tone, id: panelId, close }))
      }
      return function ContextMeter({ sessionId }) {
        const reading = useReading(sessionId)
        return reading ? h(Meter, { key: sessionId, sessionId, reading }) : null
      }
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
        const ContextMeter = createMeter(React, ctx, useReading)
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
          register({ name: DOCK, id: 'ntr-claude-context', order: 10, inject: id => ({ sessionId: String(id) }) }, ContextMeter)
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

    function installModeMenu(doc) {
      let active
      function sync() {
        const menu = modeMenu(doc)
        if (menu === active) return
        active?.removeAttribute('data-ncb-mode-menu')
        active = menu
        active?.setAttribute('data-ncb-mode-menu', '')
      }
      const observer = new MutationObserver(records => {
        for (const record of records) {
          if (record.type === 'attributes' && record.target.matches('button[data-ntr-selector="mode"]')) return sync()
          for (const node of [...record.addedNodes, ...record.removedNodes]) {
            if (node.nodeType === 1 && (node.matches(MENU) || node.querySelector(MENU) ||
                node.matches(MODE) || node.querySelector(MODE) || node.closest(MENU))) return sync()
          }
        }
      })
      observer.observe(doc.body, { subtree: true, childList: true, attributes: true,
        attributeFilter: ['aria-expanded', 'aria-controls'] })
      sync()
      return () => {
        observer.disconnect()
        active?.removeAttribute('data-ncb-mode-menu')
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
        let stopMenu, stopSlots, registry
        function toggle() {
          modelBridge.sync()
          const active = document.body.hasAttribute(SKIN)
          if (!active) {
            stopSlots?.()
            stopMenu?.()
            stopSlots = stopMenu = registry = undefined
            return
          }
          stopMenu ??= installModeMenu(document)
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
              console.warn('dsh-ntr-claude-bridge: context slots unavailable', error)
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
          stopMenu?.()
          style.remove()
        }
      }, 'dsh-ntr-claude-bridge: ACP controls and context')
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
