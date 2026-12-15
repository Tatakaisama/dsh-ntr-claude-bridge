/**
 * Dependency-free smoke & DOM behavior test suite for dsh-ntr-claude-bridge.
 *
 * Verifies:
 *   1. Host entry exports `name`, `inject`, and `apply`.
 *   2. Client bundle registers with `window.__ModuleLoader__.load` under the
 *      exact package name (`dsh-ntr-claude-bridge`).
 *   3. `apply(ctx)` injects `#dsh-ntr-claude-bridge-style` into `document.head`
 *      and every CSS selector is strictly scoped to `body[data-dsh-claude-style]`.
 *   4. Injected CSS covers Ask/Question cards, NTR mode selector reveal &
 *      duplicate suppression, and hiding `.ntr-acp-meter`.
 *   5. Internal parsers/formatters (`parseCompactTokens`, `formatPanelPercent`,
 *      `formatPanelTokens`, `parseNtrMeter`, `buildPieImage`) match host and
 *      `dsh-claude-style` formatting contracts.
 *   6. Live DOM context sync accurately mirrors `.ntr-acp-meter` onto:
 *      - Footer `[data-dsh-claude-meter-ring]` (pie & ring modes, split-view isolated);
 *      - Session panel `.dsh-claude-panel-context` (header + `.is-free`, leaving
 *        the 7 category breakdown rows untouched) and `.dsh-claude-panel-context-mini`;
 *      - Hover/click `[data-dsh-claude-context-panel]` header (leaving `<dl>` and
 *        `[data-dsh-claude-context-stats]` untouched, preserving decimal format hints).
 *   7. Reversible restore when switching off NTR (without clobbering fresh React
 *      values), when disabling `data-dsh-claude-style`, and on `dispose()`.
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

/* ----------------------------------------------------- Minimal DOM engine -- */
function createStyleObj() {
  const vars = new Map()
  const obj = {
    backgroundImage: '',
    width: '',
    setProperty(name, value) {
      if (name.startsWith('--')) vars.set(name, String(value))
      else this[name] = String(value)
    },
    getPropertyValue(name) {
      if (name.startsWith('--')) return vars.get(name) || ''
      return this[name] || ''
    },
  }
  return obj
}

class FakeElement {
  constructor(tagName, doc) {
    this.tagName = tagName.toUpperCase()
    this._doc = doc
    this.attrs = new Map()
    this.children = []
    this.parentElement = null
    this._text = ''
    this.style = createStyleObj()
    this.classList = {
      contains: (cls) => this.className.split(/\s+/).filter(Boolean).includes(cls),
      add: (cls) => {
        const set = new Set(this.className.split(/\s+/).filter(Boolean))
        set.add(cls)
        this.className = [...set].join(' ')
      },
    }
  }

  get id() {
    return this.attrs.get('id') || ''
  }

  set id(val) {
    if (val) this.attrs.set('id', String(val))
    else this.attrs.delete('id')
  }

  get className() {
    return this.attrs.get('class') || ''
  }

  set className(val) {
    if (val) this.attrs.set('class', String(val))
    else this.attrs.delete('class')
  }

  get isConnected() {
    let cur = this
    while (cur) {
      if (cur === this._doc.documentElement) return true
      cur = cur.parentElement
    }
    return false
  }

  get firstElementChild() {
    return this.children[0] || null
  }

  get nextElementSibling() {
    if (!this.parentElement) return null
    const siblings = this.parentElement.children
    const idx = siblings.indexOf(this)
    return idx >= 0 && idx + 1 < siblings.length ? siblings[idx + 1] : null
  }

  get previousElementSibling() {
    if (!this.parentElement) return null
    const siblings = this.parentElement.children
    const idx = siblings.indexOf(this)
    return idx > 0 ? siblings[idx - 1] : null
  }

  get textContent() {
    if (this.children.length === 0) return this._text
    return this.children.map((c) => c.textContent).join('')
  }

  set textContent(val) {
    this.children = []
    this._text = String(val)
  }

  setAttribute(name, value) {
    this.attrs.set(name, String(value))
  }

  getAttribute(name) {
    return this.attrs.has(name) ? this.attrs.get(name) : null
  }

  hasAttribute(name) {
    return this.attrs.has(name)
  }

  removeAttribute(name) {
    this.attrs.delete(name)
  }

  appendChild(child) {
    if (child.parentElement) child.remove()
    child.parentElement = this
    this.children.push(child)
    return child
  }

  remove() {
    if (!this.parentElement) return
    const idx = this.parentElement.children.indexOf(this)
    if (idx >= 0) this.parentElement.children.splice(idx, 1)
    this.parentElement = null
  }

  matches(selector) {
    return matchesSimpleSelector(this, selector)
  }

  closest(selector) {
    let cur = this
    while (cur) {
      if (cur.matches(selector)) return cur
      cur = cur.parentElement
    }
    return null
  }

  querySelectorAll(selector) {
    return queryAll(this, selector)
  }

  querySelector(selector) {
    return queryAll(this, selector)[0] || null
  }
}

function matchesSimpleSelector(el, raw) {
  let sel = raw.trim()
  if (!sel || sel === '*') return true

  // Handle :not([attr]) suffix
  const notMatches = [...sel.matchAll(/:not\(([^)]+)\)/g)]
  for (const m of notMatches) {
    if (matchesSimpleSelector(el, m[1])) return false
  }
  sel = sel.replace(/:not\([^)]+\)/g, '')

  // Extract attribute selectors [k] or [k="v"]
  const attrMatches = [...sel.matchAll(/\[([^\]=]+)(?:="([^"]*)")?\]/g)]
  for (const m of attrMatches) {
    const attrName = m[1].trim()
    if (!el.hasAttribute(attrName)) return false
    if (m[2] !== undefined && el.getAttribute(attrName) !== m[2]) return false
  }
  sel = sel.replace(/\[[^\]]+\]/g, '')

  // Extract classes
  const classes = [...sel.matchAll(/\.([a-zA-Z0-9_-]+)/g)].map((m) => m[1])
  for (const cls of classes) {
    if (!el.classList.contains(cls)) return false
  }
  sel = sel.replace(/\.[a-zA-Z0-9_-]+/g, '')

  // Extract id
  const idMatch = /#([a-zA-Z0-9_-]+)/.exec(sel)
  if (idMatch && el.id !== idMatch[1]) return false
  sel = sel.replace(/#[a-zA-Z0-9_-]+/g, '')

  // Remaining tag name
  const tag = sel.trim()
  if (tag && el.tagName !== tag.toUpperCase()) return false
  return true
}

function collectDescendants(root, out = []) {
  for (const child of root.children) {
    out.push(child)
    collectDescendants(child, out)
  }
  return out
}

function queryAll(root, selector) {
  const trimmed = selector.trim()
  if (trimmed.startsWith(':scope > ')) {
    const rest = trimmed.slice(':scope > '.length).trim()
    return root.children.filter((c) => matchesSimpleSelector(c, rest))
  }
  const parts = trimmed.split(/\s+/).filter(Boolean)
  const descendants = collectDescendants(root)
  if (parts.length === 1) {
    return descendants.filter((el) => matchesSimpleSelector(el, parts[0]))
  }
  // Multi-part descendant selector (e.g. ".ntr-acp-meter .ntr-acp-meter-trigger")
  const last = parts[parts.length - 1]
  return descendants.filter((el) => {
    if (!matchesSimpleSelector(el, last)) return false
    let cur = el.parentElement
    let idx = parts.length - 2
    while (cur && cur !== root && idx >= 0) {
      if (matchesSimpleSelector(cur, parts[idx])) idx -= 1
      cur = cur.parentElement
    }
    if (idx >= 0 && cur === root && matchesSimpleSelector(cur, parts[idx])) idx -= 1
    return idx < 0
  })
}

function createFakeEnv() {
  const doc = {
    documentElement: null,
    head: null,
    body: null,
    createElement(tag) {
      return new FakeElement(tag, doc)
    },
    getElementById(id) {
      return collectDescendants(doc.documentElement).find((el) => el.id === id) || null
    },
    querySelectorAll(sel) {
      return doc.documentElement.querySelectorAll(sel)
    },
    querySelector(sel) {
      return doc.documentElement.querySelector(sel)
    },
    getElementsByClassName(cls) {
      return {
        get length() {
          return collectDescendants(doc.documentElement).filter((el) => el.classList.contains(cls)).length
        },
      }
    },
  }
  doc.documentElement = new FakeElement('html', doc)
  doc.head = new FakeElement('head', doc)
  doc.body = new FakeElement('body', doc)
  doc.documentElement.appendChild(doc.head)
  doc.documentElement.appendChild(doc.body)

  const observers = []
  class FakeMutationObserver {
    constructor(cb) {
      this._cb = cb
      this.connected = false
      this.options = null
      observers.push(this)
    }

    observe(target, options) {
      this.target = target
      this.options = options
      this.connected = true
    }

    disconnect() {
      this.connected = false
    }

    trigger(records = [{}]) {
      if (this.connected) this._cb(records, this)
    }
  }

  let nextRafId = 1
  const rafQueue = new Map()
  let registration = null
  const win = {
    __ModuleLoader__: {
      load(definition) {
        registration = definition
      },
    },
    requestAnimationFrame(fn) {
      const id = nextRafId++
      rafQueue.set(id, fn)
      return id
    },
    cancelAnimationFrame(id) {
      rafQueue.delete(id)
    },
    getComputedStyle(el) {
      return {
        getPropertyValue: (prop) => el.style.getPropertyValue(prop),
      }
    },
  }

  function flushRaf() {
    while (rafQueue.size > 0) {
      const entries = [...rafQueue.entries()]
      rafQueue.clear()
      for (const [, fn] of entries) fn()
    }
  }

  function notifyObservers() {
    for (const obs of observers) obs.trigger()
    flushRaf()
  }

  new Function('window', 'document', 'MutationObserver', clientSource)(win, doc, FakeMutationObserver)
  assert.ok(registration, 'client.js did not call window.__ModuleLoader__.load')
  assert.equal(registration.id, pkg.name, 'ModuleLoader id must match package.json name')
  assert.equal(typeof registration.factory, 'function', 'ModuleLoader factory must be a function')

  const exports = registration.factory(() => {
    throw new Error('client.js should not require any external browser modules')
  })

  return { doc, win, exports, observers, flushRaf, notifyObservers }
}

/* ----------------------------------------------------- Lifecycle & CSS ----- */
const env = createFakeEnv()
const { doc, exports: clientExports, observers, notifyObservers } = env

assert.equal(clientExports.name, pkg.name)
assert.deepEqual(clientExports.inject, [])
assert.equal(typeof clientExports.apply, 'function')
assert.equal(clientExports[Symbol.toStringTag], 'Module')

const disposers = []
const ctx = {
  effect(fn) {
    const dispose = fn()
    if (typeof dispose === 'function') disposers.push(dispose)
    return dispose
  },
}

clientExports.apply(ctx)

const styleEl = doc.getElementById('dsh-ntr-claude-bridge-style')
assert.ok(styleEl, 'apply(ctx) did not inject #dsh-ntr-claude-bridge-style')
assert.equal(doc.head.children.length, 1)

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

// Idempotent style mount check (re-applying must reuse the single <style> element)
clientExports.apply(ctx)
assert.equal(doc.head.children.length, 1, 're-applying must reuse the existing <style> element')
// Clean up the extra second instance before running DOM sync tests on a single active instance
disposers.pop()()
assert.equal(doc.head.children.length, 0, 'disposing removes shared style')
disposers.pop()()

/* ------------------------------------------- Internal parser & formatter --- */
const {
  parseCompactTokens,
  formatPanelPercent,
  formatPanelTokens,
  parseNtrMeter,
  buildPieImage,
} = clientExports._internals

assert.equal(parseCompactTokens('9.5K'), 9500)
assert.equal(parseCompactTokens('1M'), 1000000)
assert.equal(parseCompactTokens('860'), 860)
assert.equal(parseCompactTokens('2.5B'), 2.5e9)
assert.equal(parseCompactTokens('invalid'), null)

assert.equal(formatPanelPercent(0), '0')
assert.equal(formatPanelPercent(0.95), '1')
assert.equal(formatPanelPercent(1.78), '1.8')
assert.equal(formatPanelPercent(12.4), '12')
assert.equal(formatPanelPercent(99.96), '100')

assert.equal(formatPanelTokens(860), '860')
assert.equal(formatPanelTokens(9500), '9.5k')
assert.equal(formatPanelTokens(990500), '990.5k')
assert.equal(formatPanelTokens(999990), '1M')
assert.equal(formatPanelTokens(1029876), '1M')

function makeNtrTrigger(ariaLabel, spanText) {
  const wrap = doc.createElement('span')
  wrap.className = 'ntr-acp-meter'
  const btn = doc.createElement('button')
  btn.className = 'ntr-acp-meter-trigger'
  if (ariaLabel !== null) btn.setAttribute('aria-label', ariaLabel)
  const sp = doc.createElement('span')
  sp.textContent = spanText
  btn.appendChild(sp)
  wrap.appendChild(btn)
  return { wrap, btn, sp }
}

const zhReading = parseNtrMeter(makeNtrTrigger('上下文已用 1% · 9.5K / 1M', '1%').btn)
assert.equal(zhReading.percent, 1)
assert.equal(zhReading.panelPercent, '1')
assert.equal(zhReading.panelFigures, '9.5k / 1M')
assert.equal(zhReading.dialogFigures, '9.5K / 1M')
assert.equal(zhReading.freeTokens, '990.5k')
assert.equal(zhReading.freeShare, '99.0%')

const enReading = parseNtrMeter(makeNtrTrigger('12% of context used · 24.5K / 200K', '12%').btn)
assert.equal(enReading.percent, 12)
assert.equal(enReading.panelPercent, '12')
assert.equal(enReading.panelFigures, '24.5k / 200k')
assert.equal(enReading.dialogFigures, '24.5K / 200K')
assert.equal(enReading.freeTokens, '175.5k')
assert.equal(enReading.freeShare, '88.0%')

assert.equal(parseNtrMeter(makeNtrTrigger('no percent here', '').btn), null)
assert.equal(parseNtrMeter(null), null)

for (const pct of [0, 1, 50, 75, 100]) {
  const img = buildPieImage(pct, 'rgb(91, 185, 140)', 'rgba(250, 249, 245, 0.18)')
  assert.match(img, /^url\("data:image\/svg\+xml,/)
}

/* ------------------------------------------- Live DOM sync & edge cases ---- */
const env2 = createFakeEnv()
const { doc: d2, exports: exp2, observers: obs2, notifyObservers: notify2 } = env2

d2.documentElement.setAttribute('data-ntr-acp', '')
d2.body.setAttribute('data-dsh-claude-style', '')
d2.body.setAttribute('data-ds-dark-theme', '')

function buildMeterRing(docRef, { percentText, ariaLabel, pie, dash, bgImage }) {
  const ring = docRef.createElement('span')
  ring.setAttribute('data-dsh-claude-meter-ring', '')
  ring.style.setProperty('--dsh-claude-context-graphic', 'rgb(91, 185, 140)')
  if (pie) ring.setAttribute('data-dsh-claude-meter-pie', '')
  const btn = docRef.createElement('button')
  btn.setAttribute('aria-label', ariaLabel)
  btn.style.setProperty('--dsh-claude-pie-rest', 'rgba(250, 249, 245, 0.18)')
  if (bgImage) btn.style.backgroundImage = bgImage
  const svg = docRef.createElement('svg')
  const circle = docRef.createElement('circle')
  circle.className = 'dsh-claude-meter-ring-fill'
  circle.setAttribute('stroke-dasharray', dash)
  svg.appendChild(circle)
  const val = docRef.createElement('span')
  val.className = 'dsh-claude-meter-ring-value'
  val.textContent = percentText
  btn.appendChild(svg)
  btn.appendChild(val)
  ring.appendChild(btn)
  return { ring, btn, circle, val }
}

// Card 1: NTR conversation composer + dock with .ntr-acp-meter
const pane1 = d2.createElement('div')
const card1 = d2.createElement('div')
card1.setAttribute('data-composer-card', '')
const origPieBg = buildPieImage(2, 'rgb(91, 185, 140)', 'rgba(250, 249, 245, 0.18)')
const ring1 = buildMeterRing(d2, {
  percentText: '2%',
  ariaLabel: '上下文已用 2% · 18.7K / 1M',
  pie: true,
  dash: '0.69 34.56',
  bgImage: origPieBg,
})
card1.appendChild(ring1.ring)
const dock1 = d2.createElement('div')
const ntrWrap = d2.createElement('span')
ntrWrap.className = 'ntr-acp-meter'
const ntrBtn = d2.createElement('button')
ntrBtn.className = 'ntr-acp-meter-trigger'
ntrBtn.setAttribute('aria-label', '上下文已用 1% · 9.5K / 1M')
const ntrSpan = d2.createElement('span')
ntrSpan.textContent = '1%'
ntrBtn.appendChild(ntrSpan)
ntrWrap.appendChild(ntrBtn)
dock1.appendChild(ntrWrap)
pane1.appendChild(card1)
pane1.appendChild(dock1)
d2.body.appendChild(pane1)

// Card 2: Native non-NTR split pane (must NOT be modified!)
const pane2 = d2.createElement('div')
const card2 = d2.createElement('div')
card2.setAttribute('data-composer-card', '')
const ring2 = buildMeterRing(d2, {
  percentText: '35%',
  ariaLabel: '上下文已用 35% · 70K / 200K',
  pie: false,
  dash: '12.1 34.56',
  bgImage: '',
})
card2.appendChild(ring2.ring)
const dock2 = d2.createElement('div')
pane2.appendChild(card2)
pane2.appendChild(dock2)
d2.body.appendChild(pane2)

// Session panel context card (Screenshot 2 layout: header + bar + 7 categories + free row)
const panelCard = d2.createElement('div')
panelCard.className = 'dsh-claude-panel-context'
const panelHead = d2.createElement('div')
panelHead.className = 'dsh-claude-panel-context-head'
const panelPct = d2.createElement('span')
panelPct.className = 'dsh-claude-panel-percent'
panelPct.textContent = '已用 1.8%'
const panelFigs = d2.createElement('span')
panelFigs.className = 'dsh-claude-panel-figures'
panelFigs.textContent = '18.7k / 1M'
panelHead.appendChild(panelPct)
panelHead.appendChild(panelFigs)
panelCard.appendChild(panelHead)

const panelBar = d2.createElement('div')
panelBar.className = 'dsh-claude-panel-bar'
panelBar.setAttribute('aria-label', '已用 1.8%')
panelCard.appendChild(panelBar)

const legend = d2.createElement('dl')
legend.className = 'dsh-claude-panel-legend'
const breakdownSpecs = [
  ['系统工具', '9.9k', '0.9%'],
  ['执行过程', '2.5k', '0.2%'],
  ['对话正文', '2k', '0.2%'],
  ['系统提示', '1.7k', '0.2%'],
  ['上下文注入', '1.4k', '0.1%'],
  ['工具结果', '860', '0.1%'],
  ['推理过程', '246', '0.0%'],
]
const breakdownRows = breakdownSpecs.map(([label, tokens, share]) => {
  const row = d2.createElement('div')
  row.className = 'dsh-claude-panel-legend-row'
  const dt = d2.createElement('dt')
  dt.textContent = label
  const dd1 = d2.createElement('dd')
  dd1.textContent = tokens
  const dd2 = d2.createElement('dd')
  dd2.className = 'dsh-claude-panel-share'
  dd2.textContent = share
  row.appendChild(dt)
  row.appendChild(dd1)
  row.appendChild(dd2)
  legend.appendChild(row)
  return { row, dt, dd1, dd2, label, tokens, share }
})
const freeRow = d2.createElement('div')
freeRow.className = 'dsh-claude-panel-legend-row is-free'
const freeDt = d2.createElement('dt')
freeDt.textContent = '剩余空间'
const freeTokensEl = d2.createElement('dd')
freeTokensEl.textContent = '1M'
const freeShareEl = d2.createElement('dd')
freeShareEl.className = 'dsh-claude-panel-share'
freeShareEl.textContent = '98.2%'
freeRow.appendChild(freeDt)
freeRow.appendChild(freeTokensEl)
freeRow.appendChild(freeShareEl)
legend.appendChild(freeRow)
panelCard.appendChild(legend)
d2.body.appendChild(panelCard)

// Collapsed mini summary in session panel
const miniWrap = d2.createElement('div')
const miniPct = d2.createElement('span')
miniPct.textContent = '1.8%'
const miniBar = d2.createElement('span')
miniBar.className = 'dsh-claude-panel-context-mini'
const miniBarFill = d2.createElement('span')
miniBarFill.style.width = '1.8%'
miniBar.appendChild(miniBarFill)
miniWrap.appendChild(miniPct)
miniWrap.appendChild(miniBar)
d2.body.appendChild(miniWrap)

// Hover/click context dialog ([data-dsh-claude-context-panel])
const hoverDialog = d2.createElement('div')
hoverDialog.setAttribute('role', 'dialog')
hoverDialog.setAttribute('data-dsh-claude-context-panel', '')
const hoverHeader = d2.createElement('div')
const hoverTitle = d2.createElement('span')
hoverTitle.textContent = '上下文已用'
const hoverPct = d2.createElement('span')
hoverPct.textContent = '1.8%'
const hoverFigs = d2.createElement('span')
hoverFigs.textContent = '18.7K / 1M'
hoverHeader.appendChild(hoverTitle)
hoverHeader.appendChild(hoverPct)
hoverHeader.appendChild(hoverFigs)
const hoverDl = d2.createElement('dl')
const hoverDlDd = d2.createElement('dd')
hoverDlDd.textContent = '9.9k'
hoverDl.appendChild(hoverDlDd)
const hoverStats = d2.createElement('div')
hoverStats.setAttribute('data-dsh-claude-context-stats', '')
const hoverStatsVal = d2.createElement('span')
hoverStatsVal.textContent = '18.7K / 1M'
hoverStats.appendChild(hoverStatsVal)
hoverDialog.appendChild(hoverHeader)
hoverDialog.appendChild(hoverDl)
hoverDialog.appendChild(hoverStats)
d2.body.appendChild(hoverDialog)

// Mount plugin
let dispose2 = null
exp2.apply({
  effect(fn) {
    dispose2 = fn()
    return dispose2
  },
})

// 1. Card 1 footer meter synced to 1% (including pie SVG), Card 2 untouched at 35%
assert.equal(ring1.val.textContent, '1%')
assert.equal(ring1.btn.getAttribute('aria-label'), '上下文已用 1% · 9.5K / 1M')
assert.equal(ring1.circle.getAttribute('stroke-dasharray'), '0.35 34.56')
assert.notEqual(ring1.btn.style.backgroundImage, origPieBg, 'pie SVG must update from 2% to 1%')
assert.equal(
  ring1.btn.style.backgroundImage,
  buildPieImage(1, 'rgb(91, 185, 140)', 'rgba(250, 249, 245, 0.18)'),
)
assert.equal(ring2.val.textContent, '35%', 'sibling non-NTR card must remain untouched')
assert.equal(ring2.circle.getAttribute('stroke-dasharray'), '12.1 34.56')

// 2. Session panel context card header & free row synced, 7 breakdown rows untouched
assert.equal(panelPct.textContent, '已用 1%')
assert.equal(panelFigs.textContent, '9.5k / 1M')
assert.equal(panelBar.getAttribute('aria-label'), '已用 1%')
assert.equal(freeTokensEl.textContent, '990.5k')
assert.equal(freeShareEl.textContent, '99.0%')
for (const b of breakdownRows) {
  assert.equal(b.dt.textContent, b.label, `breakdown row ${b.label} label must stay untouched`)
  assert.equal(b.dd1.textContent, b.tokens, `breakdown row ${b.label} tokens must stay untouched`)
  assert.equal(b.dd2.textContent, b.share, `breakdown row ${b.label} share must stay untouched`)
}

// 3. Collapsed mini bar synced
assert.equal(miniPct.textContent, '1%')
assert.equal(miniBarFill.style.width, '0.95%')

// 4. Hover dialog header synced; <dl> and [data-dsh-claude-context-stats] untouched
assert.equal(hoverTitle.textContent, '上下文已用')
assert.equal(hoverPct.textContent, '1%')
assert.equal(hoverFigs.textContent, '9.5K / 1M')
assert.equal(hoverDlDd.textContent, '9.9k', '<dl> breakdown inside dialog must stay untouched')
assert.equal(hoverStatsVal.textContent, '18.7K / 1M', 'session stats footer inside dialog must stay untouched')

// 5. Live NTR update (15.2K / 1M -> 1.5% in panel/decimal dialog, 2% in footer ring)
ntrBtn.setAttribute('aria-label', '上下文已用 2% · 15.2K / 1M')
ntrSpan.textContent = '2%'
notify2()

assert.equal(ring1.val.textContent, '2%')
assert.equal(panelPct.textContent, '已用 1.5%')
assert.equal(panelFigs.textContent, '15.2k / 1M')
assert.equal(hoverPct.textContent, '1.5%', 'decimal format hint must survive integer intermediate state')
assert.equal(hoverFigs.textContent, '15.2K / 1M')

// 6. Switch off NTR: unchanged cached nodes restore originals; React-updated node is NOT clobbered
d2.documentElement.removeAttribute('data-ntr-acp')
ntrWrap.remove()
// Simulate React updating panelFigs for a newly opened native conversation before our restore pass
panelFigs.textContent = '42k / 200k'
notify2()

assert.equal(ring1.val.textContent, '2%', 'ring1 text restored cleanly')
assert.equal(ring1.btn.getAttribute('aria-label'), '上下文已用 2% · 18.7K / 1M')
assert.equal(ring1.btn.style.backgroundImage, origPieBg, 'ring1 pie SVG restored cleanly')
assert.equal(panelPct.textContent, '已用 1.8%', 'unmodified panelPct restored to original')
assert.equal(panelFigs.textContent, '42k / 200k', 'fresh React value must NOT be overwritten on restore')
assert.equal(hoverPct.textContent, '1.8%')
assert.equal(hoverFigs.textContent, '18.7K / 1M')

// 7. Re-enter NTR, then disable data-dsh-claude-style on body -> must immediately restoreAll()
d2.documentElement.setAttribute('data-ntr-acp', '')
dock1.appendChild(ntrWrap)
ntrBtn.setAttribute('aria-label', '上下文已用 1% · 9.5K / 1M')
ntrSpan.textContent = '1%'
notify2()
assert.equal(ring1.val.textContent, '1%')
assert.equal(panelPct.textContent, '已用 1%')

d2.body.removeAttribute('data-dsh-claude-style')
notify2()
assert.equal(ring1.val.textContent, '2%', 'disabling claude-style must restore footer ring')
assert.equal(panelPct.textContent, '已用 1.8%', 'disabling claude-style must restore panel percent')

// 8. Re-enable and verify dispose() disconnects observer, removes style, and restores all
d2.body.setAttribute('data-dsh-claude-style', '')
notify2()
assert.equal(ring1.val.textContent, '1%')
assert.equal(obs2.some((o) => o.connected), true)

dispose2()
assert.equal(obs2.some((o) => o.connected), false, 'dispose must disconnect MutationObserver')
assert.equal(d2.getElementById('dsh-ntr-claude-bridge-style'), null, 'dispose must remove <style>')
assert.equal(ring1.val.textContent, '2%', 'dispose must restore patched DOM')
assert.equal(panelPct.textContent, '已用 1.8%', 'dispose must restore panel DOM')

console.log('smoke: ok')
