/**
 * dsh-ntr-claude-bridge — browser half.
 *
 * Pure CSS style bridge between `dsh-ntr` and `dsh-claude-style`:
 *   1. Aligns `dsh-ntr` Ask / Elicitation and Permission Question cards with
 *      live `dsh-claude-style` & DSH theme CSS variables under
 *      `body[data-dsh-claude-style]`.
 *   2. Restores `dsh-ntr`'s real agent mode selector (`plan` / `default` /
 *      `acceptEdits`, etc.) in `conversation.input.permission` when
 *      `dsh-claude-style` redraws the permission slot, hiding `dsh-claude-style`'s
 *      native DSH access control only for NTR seats and matching NTR's trigger
 *      and menu to `dsh-claude-style`'s footer control and popover aesthetic.
 *   3. Hides `dsh-ntr`'s standalone context meter (`.ntr-acp-meter`) below the
 *      composer when `dsh-claude-style` is active so no duplicate context row
 *      appears under the footer.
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
   prevents a duplicate context occupancy row below the composer.
   ========================================================================== */
body[data-dsh-claude-style] .ntr-acp-meter {
  display: none !important;
}
`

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
      if (ctx && typeof ctx.effect === 'function') {
        ctx.effect(() => {
          const el = mountStyle()
          return () => {
            el?.remove()
          }
        }, 'dsh-ntr-claude-bridge: style')
      } else {
        mountStyle()
      }
    }

    exports.name = name
    exports.inject = inject
    exports.apply = apply
    return module.exports
  },
})
