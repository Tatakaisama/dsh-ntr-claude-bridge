export const name = 'dsh-ntr-claude-bridge-client'
export const inject = []

const STYLE_ID = 'dsh-ntr-claude-bridge-style'

const BRIDGE_CSS = `
/* ==========================================================================
   dsh-ntr-claude-bridge
   Scoped strictly to body[data-dsh-claude-style] and driven by live CSS
   variables exposed by dsh-claude-style + DSH theme aliases so updates to
   dsh-claude-style propagate automatically without touching dsh-ntr source.
   ========================================================================== */

/* ---- Ask / Elicitation & Permission Question Cards ---- */
body[data-dsh-claude-style] .ntr-elicit-card,
body[data-dsh-claude-style] .ntr-permission-card {
  border-radius: 14px;
  border: 1px solid var(--dsw-alias-border-l1, var(--dsw-alias-border-l2, #d1d5db));
  background: var(--dsw-specific-input-major, var(--dsw-alias-bg-layer-1, #fff));
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 22px;
  transition: border-color var(--dsh-claude-timing-feedback, 120ms ease),
              background-color var(--dsh-claude-timing-feedback, 120ms ease);
}

body[data-dsh-claude-style] .ntr-elicit-card {
  padding: 0;
  gap: 0;
}

body[data-dsh-claude-style] .ntr-elicit-card::before {
  display: none;
}

body[data-dsh-claude-style] .ntr-permission-card {
  border-left: 1px solid var(--dsw-alias-border-l1, var(--dsw-alias-border-l2, #d1d5db));
  padding: 0;
  gap: 0;
  overflow: hidden;
}

body[data-dsh-claude-style]:not([data-ds-dark-theme]) .ntr-elicit-card,
body[data-dsh-claude-style]:not([data-ds-dark-theme]) .ntr-permission-card {
  box-shadow: 0 4px 12px #1414130a, 0 1px 3px #14141305;
}

body[data-dsh-claude-style][data-ds-dark-theme] .ntr-elicit-card,
body[data-dsh-claude-style][data-ds-dark-theme] .ntr-permission-card {
  box-shadow: 0 4px 12px #0000004d, 0 1px 3px #00000026;
}

/* ---- Card Header (matches questionCard table-head surface) ---- */
body[data-dsh-claude-style] .ntr-elicit-head {
  padding: 12px 16px;
  background: var(--dsh-claude-table-head, var(--dsw-alias-bg-layer-2, #f3f4f6));
  border-bottom: 1px solid var(--dsw-alias-border-l1, var(--dsw-alias-border-l2, #d1d5db));
}

body[data-dsh-claude-style] .ntr-permission-head {
  padding: 12px 16px;
  background: var(--dsh-claude-table-head, var(--dsw-alias-bg-layer-2, #f3f4f6));
  border-bottom: 1px solid var(--dsw-alias-border-l1, var(--dsw-alias-border-l2, #d1d5db));
}

body[data-dsh-claude-style] .ntr-elicit-title,
body[data-dsh-claude-style] .ntr-question-title {
  color: var(--dsw-alias-label-primary, inherit);
  font-size: var(--dsh-content-font-size, 14px);
  font-weight: 500;
  line-height: 22px;
}

body[data-dsh-claude-style] .ntr-elicit-step {
  background: var(--dsw-alias-bg-layer-1, #fff);
  border: 1px solid var(--dsh-claude-divider, var(--dsw-alias-border-l3, #e5e7eb));
  color: var(--dsw-alias-label-secondary, #6b7280);
}

/* ---- Form Body & Fields ---- */
body[data-dsh-claude-style] .ntr-elicit-fields,
body[data-dsh-claude-style] .ntr-question-body {
  padding: 10px 16px 12px;
  gap: 10px;
}

body[data-dsh-claude-style] .ntr-permission-card:not(.is-question) > .ntr-permission-actions {
  padding: 10px 16px 12px;
}

/* ---- Option Rows (edge-to-edge divider look + Claude hover/ring) ---- */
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
body[data-dsh-claude-style] .ntr-question-option.is-selected {
  background: color-mix(in srgb, var(--dsh-claude-field-ring, var(--dsw-alias-state-business-primary, #d97757)) 10%, transparent);
}

body[data-dsh-claude-style] .ntr-elicit-indicator.is-selected {
  color: var(--dsh-claude-field-ring, var(--dsw-alias-state-business-primary, #d97757));
}

body[data-dsh-claude-style] .ntr-elicit-rec-badge {
  color: var(--dsh-claude-field-ring, var(--dsw-alias-state-business-primary, #d97757));
  background: color-mix(in srgb, var(--dsh-claude-field-ring, var(--dsw-alias-state-business-primary, #d97757)) 12%, transparent);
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
  border: 1px solid var(--dsw-alias-border-l1, var(--dsw-alias-border-l2, #d1d5db));
  background: var(--dsw-alias-bg-base, var(--dsw-specific-input-major, #fff));
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 20px;
  padding: 8px 12px;
}

body[data-dsh-claude-style] .ntr-elicit-option:focus-visible,
body[data-dsh-claude-style] .ntr-elicit-submit:focus-visible,
body[data-dsh-claude-style] .ntr-elicit-secondary:focus-visible,
body[data-dsh-claude-style] .ntr-elicit-quiet:focus-visible,
body[data-dsh-claude-style] .ntr-elicit-input:focus-visible,
body[data-dsh-claude-style] .ntr-question-input:focus-visible,
body[data-dsh-claude-style] .ntr-permission-option:focus-visible,
body[data-dsh-claude-style] .ntr-permission-cancel:focus-visible,
body[data-dsh-claude-style] .ntr-nselect-trigger:focus-visible {
  outline: 2px solid var(--dsh-claude-field-ring, var(--dsw-alias-state-business-primary, #d97757));
  outline-offset: 2px;
}

/* ---- Footer Actions & Primary Submit ---- */
body[data-dsh-claude-style] .ntr-elicit-actions,
body[data-dsh-claude-style] .ntr-permission-actions.is-question {
  padding: 10px 16px 12px;
  border-top: 1px solid var(--dsh-claude-divider, var(--dsw-alias-border-l3, #e5e7eb));
}

body[data-dsh-claude-style] .ntr-elicit-submit,
body[data-dsh-claude-style] .ntr-question-submit {
  border-radius: 8px;
  border-color: var(--dsh-claude-field-ring, var(--dsw-alias-state-business-primary, #d97757));
  background: var(--dsh-claude-field-ring, var(--dsw-alias-state-business-primary, #d97757));
  color: var(--dsw-alias-label-primary-foreground, #fff);
  transition: opacity var(--dsh-claude-timing-feedback, 120ms ease),
              background-color var(--dsh-claude-timing-feedback, 120ms ease);
}

body[data-dsh-claude-style] .ntr-elicit-secondary,
body[data-dsh-claude-style] .ntr-question-nav-btn,
body[data-dsh-claude-style] .ntr-permission-option,
body[data-dsh-claude-style] .ntr-permission-cancel {
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l1, var(--dsw-alias-border-l2, #d1d5db));
  background: var(--dsw-alias-bg-layer-1, #fff);
  transition: background-color var(--dsh-claude-timing-feedback, 120ms ease);
}

body[data-dsh-claude-style] .ntr-elicit-secondary:hover:not(:disabled),
body[data-dsh-claude-style] .ntr-question-nav-btn:hover:not(:disabled),
body[data-dsh-claude-style] .ntr-permission-option:hover:not(:disabled),
body[data-dsh-claude-style] .ntr-permission-cancel:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, #00000008);
}

/* ---- Collapsed Dock Row ---- */
body[data-dsh-claude-style] .ntr-elicit-collapsed {
  border-radius: 12px;
  border: 1px solid var(--dsw-alias-border-l1, var(--dsw-alias-border-l2, #d1d5db));
  background: var(--dsw-specific-input-major, var(--dsw-alias-bg-layer-1, #fff));
  padding: 8px 12px;
}

/* ---- NTR Composer Mode Selector & Menu Alignment (plan / default / acceptEdits) ---- */
body[data-dsh-claude-style] .ntr-nselect-trigger.is-permission {
  border-radius: var(--dsw-radius-sm, 6px);
  color: var(--dsw-alias-label-secondary, #6b7280);
  transition: background-color var(--dsh-claude-timing-feedback, 120ms ease),
              color var(--dsh-claude-timing-feedback, 120ms ease);
}

body[data-dsh-claude-style] .ntr-nselect-trigger.is-permission:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, #00000008);
  color: var(--dsw-alias-label-primary, inherit);
}

body[data-dsh-claude-style] .ntr-nselect-menu {
  border: 1px solid var(--dsw-alias-border-l1, var(--dsw-alias-border-l2, #d1d5db));
  background: var(--dsw-menu-surface-fill, var(--dsw-specific-input-major, var(--dsw-alias-bg-layer-1, #fff)));
}
`

export function apply(ctx) {
  ctx.effect(() => {
    if (typeof document === 'undefined') return () => {}
    let el = document.getElementById(STYLE_ID)
    if (!el) {
      el = document.createElement('style')
      el.id = STYLE_ID
      document.head.appendChild(el)
    }
    el.textContent = BRIDGE_CSS
    return () => {
      el?.remove()
    }
  }, 'dsh-ntr-claude-bridge: style')
}
