/**
 * Dependency-free smoke test for dsh-ntr-claude-bridge.
 *
 * Verifies:
 *   1. Host entry exports `name`, `inject`, and `apply`.
 *   2. Client bundle registers with `window.__ModuleLoader__.load` under the
 *      exact package name (`dsh-ntr-claude-bridge`).
 *   3. `apply(ctx)` injects `#dsh-ntr-claude-bridge-style` into `document.head`.
 *   4. Injected CSS covers:
 *      - Ask / Elicitation & Permission Question cards strictly under `body[data-dsh-claude-style]`,
 *        including `.ntr-question-option.is-picked` and `.ntr-elicit-option.is-selected`;
 *      - NTR mode trigger unhiding (`button.ntr-nselect-trigger.is-permission[data-ntr-selector="mode"]`);
 *      - Suppression of `dsh-claude-style`'s `.dsh-claude-perm-container` and `[data-composer-segments]`
 *        for NTR seats only;
 *      - Styling for `.ntr-nselect-menu` across light, dark, and host palettes.
 *   5. Effect teardown removes the injected `<style>` element cleanly, and
 *      re-applying reuses/updates without duplicating `<style>` nodes.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as hostEntry from '../index.js'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const clientSource = readFileSync(join(root, 'client.js'), 'utf8')

/* ----------------------------------------------------------- Host entry ---- */
assert.equal(hostEntry.name, pkg.name)
assert.deepEqual(hostEntry.inject, [])
assert.equal(typeof hostEntry.apply, 'function')
hostEntry.apply()

/* ----------------------------------------------------------- DOM stubs ----- */
const nodesById = new Map()
const head = {
  children: [],
  appendChild(node) {
    this.children.push(node)
    node.isConnected = true
    if (node.id) nodesById.set(node.id, node)
    return node
  },
}
const document = {
  head,
  getElementById: (id) => nodesById.get(id) ?? null,
  createElement: (tag) => ({
    tagName: tag.toUpperCase(),
    id: '',
    textContent: '',
    isConnected: false,
    remove() {
      this.isConnected = false
      nodesById.delete(this.id)
      head.children = head.children.filter((child) => child !== this)
    },
  }),
}

/* -------------------------------------------------------- Module loader ---- */
let registration
const window = {
  __ModuleLoader__: {
    load(definition) {
      registration = definition
    },
  },
}

// Execute as a classic browser script (same as DSH's client module loader).
new Function('window', 'document', clientSource)(window, document)

assert.ok(registration, 'client.js did not call window.__ModuleLoader__.load')
assert.equal(registration.id, pkg.name, 'ModuleLoader id must match package.json name')
assert.equal(typeof registration.factory, 'function', 'ModuleLoader factory must be a function')

const clientExports = registration.factory(() => {
  throw new Error('client.js should not require any external browser modules')
})

assert.equal(clientExports.name, pkg.name)
assert.deepEqual(clientExports.inject, [])
assert.equal(typeof clientExports.apply, 'function')
assert.equal(clientExports[Symbol.toStringTag], 'Module')

/* ----------------------------------------------------- Lifecycle & CSS ----- */
const disposers = []
const ctx = {
  effect(fn) {
    const dispose = fn()
    if (typeof dispose === 'function') disposers.push(dispose)
    return dispose
  },
}

clientExports.apply(ctx)

const styleEl = document.getElementById('dsh-ntr-claude-bridge-style')
assert.ok(styleEl, 'apply(ctx) did not inject #dsh-ntr-claude-bridge-style')
assert.equal(head.children.length, 1)

const css = styleEl.textContent

// Every selector block must be scoped to body[data-dsh-claude-style]
const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '').trim()
const ruleHeads = [...stripped.matchAll(/([^{}]+)\{/g)].map((m) => m[1].trim())
assert.ok(ruleHeads.length > 20, 'expected substantial CSS rules')
for (const headSelectors of ruleHeads) {
  for (const sel of headSelectors.split(',')) {
    const trimmed = sel.trim()
    assert.ok(
      trimmed.includes('body[data-dsh-claude-style]'),
      `unscoped CSS selector found: ${trimmed}`,
    )
  }
}

// Balanced braces check
const openBraces = (stripped.match(/\{/g) || []).length
const closeBraces = (stripped.match(/\}/g) || []).length
assert.equal(openBraces, closeBraces, 'unbalanced CSS braces')

// Feature A: Ask / Permission Question cards using live dsh-claude-style variables
assert.match(css, /\.ntr-elicit-card/)
assert.match(css, /\.ntr-permission-card\.is-question/)
assert.match(css, /\.ntr-elicit-option\.is-selected/)
assert.match(css, /\.ntr-question-option\.is-picked/)
assert.match(css, /var\(--dsw-specific-input-major/)
assert.match(css, /var\(--dsh-claude-table-head/)
assert.match(css, /var\(--dsh-claude-divider/)
assert.match(css, /var\(--dsh-claude-field-ring/)
assert.match(css, /var\(--dsh-claude-inverse-fill/)
assert.match(css, /var\(--dsh-content-font-size/)
assert.match(css, /var\(--dsh-claude-timing-feedback/)

// Feature B: NTR mode selector reveal + dsh-claude-style duplicate suppression + styling
assert.match(
  css,
  /body\[data-dsh-claude-style\]\[data-dsh-claude-composer-active\]\[data-dsh-claude-permissions\] button\.ntr-nselect-trigger\.is-permission\[data-ntr-selector="mode"\]\s*\{\s*display:\s*inline-flex\s*!important;/,
)
assert.match(css, /:has\(> button\[data-ntr-selector="mode"\]\) > \.dsh-claude-perm-container/)
assert.match(css, /:has\(> button\[data-ntr-selector="mode"\]\) > \[data-composer-segments\]/)
assert.match(css, /html\[data-ntr-acp\] body\[data-dsh-claude-style\] \[data-dsh-claude-part~="modes"\] > \.dsh-claude-perm-container/)
assert.match(css, /body\[data-dsh-claude-style\]\[data-ds-dark-theme\] \.ntr-nselect-menu/)
assert.match(css, /body\[data-dsh-claude-style\]\[data-dsh-claude-palette="host"\] \.ntr-nselect-menu/)

// Feature C: Hide dsh-ntr's duplicate context meter under Claude Style
assert.match(
  css,
  /body\[data-dsh-claude-style\] \.ntr-acp-meter\s*\{\s*display:\s*none\s*!important;/,
)

// Idempotent mount check (calling apply again must not duplicate <style>)
clientExports.apply(ctx)
assert.equal(head.children.length, 1, 're-applying must reuse the existing <style> element')

// Teardown check
for (const dispose of disposers) dispose()
assert.equal(document.getElementById('dsh-ntr-claude-bridge-style'), null, 'teardown must remove <style>')
assert.equal(head.children.length, 0)

console.log('smoke: ok')
