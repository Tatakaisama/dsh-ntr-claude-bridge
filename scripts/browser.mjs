/** Headless Chromium integration: DSH SlotCore, real React roots, two concurrent sessions. */
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
const require = createRequire(import.meta.url)
const browser = await chromium.launch(process.env.CHROME_PATH
  ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' })
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', msg => { if (['error', 'warning'].includes(msg.type())) errors.push(msg.text()) })
  page.setDefaultTimeout(4000)
  await page.setContent(`<!doctype html><html lang="zh"><head><style>
    body { --dsh-claude-tone-green: green; --dsh-claude-tone-red: red; --dsh-claude-tone-orange: orange;
      --dsh-claude-pie-rest: silver; --dsh-claude-card: rgb(15, 25, 35); --dsw-specific-input-major: beige; }
    [data-composer-card] { display:flex; justify-content:end; margin:90px 45px 0; }
    [data-composer-dock] { display:flex; justify-content:center; min-height:30px; }
    [data-dsh-claude-meter-ring] {display:inline-flex}
    [data-dsh-claude-meter-ring] button {padding:1px 5px; display:flex; gap:7px; height:24px; border:0; background-size:16px 16px;}
    [data-dsh-claude-meter-hidden] {display:none !important}
    [data-slot], [data-slot-item] {display:contents}
    [data-dsh-claude-context-numbers=off] [data-dsh-claude-meter-ring] button span {display:none}
    .ntr-acp-meter {display:inline-flex}
    .ntr-acp-meter-trigger {display:inline-flex; align-items:center; border:none}
    .dsh-claude-panel-section-reading {display:none}
    .ntr-acp-meter-panel {position:fixed}
  </style></head><body data-dsh-claude-style data-dsh-claude-composer-active>
    <main></main><div class="ntr-elicit-card"><button>Ask</button></div>
    <div data-slot="conversation.input.permission"><button data-ntr-selector="mode" aria-expanded="true" aria-label="agent 模式：plan">plan</button><span class="dsh-claude-perm-container">access</span></div>
    <div id="mode" class="ntr-nselect-menu"><div role="menu" aria-label="agent 模式"></div></div>
    <div id="model" class="ntr-nselect-menu"><div role="menu" aria-label="模型"></div></div>
  </body></html>`)
  await page.evaluate(() => {
    window.modules = {}
    window.__ModuleLoader__ = { load({ id, factory }) { modules[id] = factory(key => ({ react: React, 'react-dom': ReactDOM })[key]) } }
  })
  for (const key of ['react', 'react-dom']) {
    await page.addScriptTag({ path: join(dirname(require.resolve(key)), `umd/${key}.development.js`) })
  }
  await page.addScriptTag({ path: require.resolve('@deepseek-ai/dsh-client-ui-slots/client') })
  await page.addScriptTag({ path: fileURLToPath(new URL('../client.js', import.meta.url)) })
  // Optional local test harness providing the upstream React meter (never shipped).
  if (process.env.NTR_METER_FIXTURE) await page.addScriptTag({ path: process.env.NTR_METER_FIXTURE })
  await page.evaluate(() => {
    const { SlotCore } = modules['@deepseek-ai/dsh-client-ui-slots']
    const core = new SlotCore()
    const input = 'conversation.input.dock', dock = 'conversation.composer.dock'
    const section = 'conversation.session.panel.section', actions = section + '.actions'
    const id = 'claude-style-context', h = React.createElement
    core.inject = (_, run) => run()
    core.register({ name: 'root', children: Object.fromEntries([input, dock, section, actions].map(name =>
      [name, { kind: name === actions ? 'keyed' : 'list', scope: 'session' }])) }, () => null)
    let state = {
      agents: [{ id: 'agy' }, { id: 'codex' }],
      autoDefault: { agentId: 'agy', modelId: 'agy@claude-opus-5-5' },
      acpMode: { a: true, b: false },
      chatBoundAgent: {},
      chatLockedAgent: {},
      chatChoice: {},
      chatSessionsFor: 'a',
      chatSessions: [{ agentId: 'agy', modelId: 'agy@claude-opus-5-5', usage: { used: 104800, size: 200000 } }],
    }
    const subs = new Set()
    const acp = { getSnapshot: () => state, subscribe(fn) { subs.add(fn); return () => subs.delete(fn) },
      label: zh => zh, loadChatSessions() {} }
    window.update = (active, usage) => {
      state = { ...state, acpMode: { a: active, b: false }, chatSessions: [{ agentId: 'agy', modelId: 'agy@claude-opus-5-5', usage }] }
      for (const fn of subs) fn()
    }
    window.updateModel = (agentId, modelId) => {
      state = {
        ...state,
        chatBoundAgent: { ...state.chatBoundAgent, a: agentId },
        chatChoice: { ...state.chatChoice, a: { agentId, modelId } },
        chatSessions: [{ ...state.chatSessions[0], agentId, modelId }],
      }
      for (const fn of subs) fn()
    }
    const nativeSnap = { status: 'ready', current: { provider: 'self', model: 'Deepseek v4.1 Flash' },
      groups: [{ id: 'self', name: 'Self', models: [{ id: 'Deepseek v4.1 Flash', name: 'Deepseek v4.1 Flash' }] }] }
    const rawDirs = new Map()
    const origDirFor = key => {
      if (!rawDirs.has(key)) rawDirs.set(key, { store: { getSnapshot: () => nativeSnap, subscribe: () => () => {} }, load() { return Promise.resolve() } })
      return rawDirs.get(key)
    }
    const modelDirectories = { directoryFor: origDirFor }
    window.modelDirectories = modelDirectories
    window.origDirFor = origDirFor
    const original = props => h('em', null, 'original:' + props.sessionId)
    const install = () => core.register({ name: section, id, order: 10, label: () => '上下文' }, original)
    let release = install()
    window.reloadSection = () => { release(); release = install() }
    core.register({ name: actions, key: id }, original)
    const registerInput = () => core.register({ name: input, id: 'acp-permissions', inject: sessionId => ({ acp, sessionId }) }, () => null)
    let removeInput = registerInput()
    const DefaultMeter = ({ sessionId }) => {
      const snap = React.useSyncExternalStore(acp.subscribe, acp.getSnapshot)
      const [open, setOpen] = React.useState(false)
      const u = snap.chatSessions[0]?.usage
      if (!snap.acpMode[sessionId] || !u?.size) return null
      const pct = Math.round(u.used / u.size * 100)
      return h('span', { className: 'ntr-acp-meter' },
        h('button', { className: 'ntr-acp-meter-trigger', onClick: () => setOpen(!open) },
          h('svg', { width: 14, height: 14 }, h('circle', { className: 'ntr-acp-meter-fill', strokeDasharray: `${pct} 100` })),
          h('span', null, pct + '%')),
        open && ReactDOM.createPortal(h('div', { className: 'ntr-acp-meter-panel' }, pct + '%'), document.body))
    }
    const registerMeter = () => core.register({ name: dock, id: 'acp-context-meter', inject: sessionId => ({ acp, sessionId, useSession: () => false }) }, window.NativeMeter ?? DefaultMeter)
    let removeMeter = registerMeter()
    window.unloadNtr = () => { removeInput(); removeMeter() }
    window.loadNtr = () => { removeInput = registerInput(); removeMeter = registerMeter() }
    window.removeNative = () => removeMeter()
    window.rpcRequests = []
    const connection = { rpc: { call: (channel, endpoint, args) => new Promise(resolve => {
      rpcRequests.push({ args, resolve })
    }) } }
    const ctx = { slots: core, modelDirectories, connection, effect(fn) { window.dispose = fn() } }
    modules['dsh-ntr-claude-bridge'].apply(ctx)
    const root = ReactDOM.createRoot(document.querySelector('main'))
    const cells = (name, sessionId) => core.entriesOfSlot(name).map(e => h(e.component,
      { key: e.options.id ?? e.options.key, sessionId, ...e.inject?.(sessionId) }))
    const render = () => root.render(['a', 'b'].map(sessionId => h('div', { key: sessionId, id: sessionId },
      h('div', { 'data-composer-card': '' }, h('span', { 'data-dsh-claude-meter-ring': '' },
        h('button', null, h('svg', { width: 14, height: 14 }), h('span', null, '9%')))),
      h('div', { 'data-composer-dock': '' }, h('div', { 'data-slot': dock },
        cells(dock, sessionId).map(cell => h('div', { key: cell.key, 'data-slot-item': '' }, cell)))),
      h('section', { 'data-session-panel-section': id, 'data-section-collapsed': '' }, cells(actions, sessionId), cells(section, sessionId)))))
    for (const key of [dock, section, actions]) core.subscribe(key, render)
    render()
  })
  const wait = fn => page.waitForFunction(fn)
  const q = selector => page.locator(selector)
  const seated = () => document.querySelector('#a [data-dsh-claude-meter-ring] > [data-ncb-meter]')
  await wait(seated)
  await wait(() => document.querySelector('#a [data-ncb-context]'))
  assert.equal(await page.evaluate(() => window.modelDirectories.directoryFor('a').store.getSnapshot().current.model), 'agy@claude-opus-5-5')
  assert.equal(await page.evaluate(() => window.modelDirectories.directoryFor('b').store.getSnapshot().current.model), 'Deepseek v4.1 Flash')
  await page.evaluate(() => {
    window.modelNotifications = 0
    window.offModel = window.modelDirectories.directoryFor('a').store.subscribe(() => { window.modelNotifications++ })
    window.updateModel('codex', 'codex@gpt-6-luna')
  })
  assert.equal(await page.evaluate(() => window.modelNotifications), 1)
  assert.equal(await page.evaluate(() => window.modelDirectories.directoryFor('a').store.getSnapshot().current.model), 'codex@gpt-6-luna')
  await page.evaluate(() => window.offModel())
  assert.equal(await q('#a .dsh-claude-panel-figures').getAttribute('title'), '104,800 / 200,000 tokens')
  assert.equal(await q('#a .dsh-claude-panel-legend-row').count(), 2)
  assert.equal(await q('#a .is-free dd').first().getAttribute('title'), '95,200 tokens')
  assert.equal(await q('#a [data-ncb-summary]').textContent(), '52.4%')
  assert.equal(await q('#b em').count(), 2)
  assert.equal(await q('#b [data-ncb-meter]').count(), 0)
  assert.equal(await q('#mode[data-ncb-mode-menu]').count(), 1)
  assert.equal(await q('#model[data-ncb-mode-menu]').count(), 0)
  assert.equal(await q('.dsh-claude-perm-container').isVisible(), false)
  await wait(() => getComputedStyle(document.querySelector('.ntr-elicit-card')).backgroundColor === 'rgb(245, 245, 220)')
  const trigger = q('#a [data-ncb-meter] > button')
  const popup = q('[data-ncb-popup]')
  assert.equal(await trigger.textContent(), '52.4%')
  assert.equal(await q('#a .ntr-acp-meter').isVisible(), false)
  assert.equal(await q('#a [data-dsh-claude-meter-ring] > button').isVisible(), false)
  assert.equal(await q('#b [data-dsh-claude-meter-ring] > button').isVisible(), true)
  await trigger.click()
  await popup.waitFor({ state: 'visible' })
  assert.equal(await popup.locator('.dsh-claude-panel-figures').getAttribute('title'), '104,800 / 200,000 tokens')
  await page.keyboard.press('Escape')
  await popup.waitFor({ state: 'detached' })
  await page.evaluate(() => {
    removeNative()
    document.querySelector('#a [data-dsh-claude-meter-ring]').setAttribute('data-dsh-claude-meter-pie', '')
    document.body.setAttribute('data-dsh-claude-context-numbers', 'off')
    update(true, { used: 2000, size: 1048576 })
  })
  await wait(() => document.querySelector('#a [data-ncb-summary]')?.textContent === '0.2%')
  assert.equal(await trigger.locator('span').isVisible(), false)
  assert.equal(await trigger.locator('circle').first().evaluate(el => getComputedStyle(el).strokeWidth), '8px')
  await page.setViewportSize({ width: 390, height: 600 })
  await trigger.click()
  await popup.waitFor({ state: 'visible' })
  const bounds = await popup.boundingBox()
  assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= 390)
  await page.mouse.click(1, 1)
  await popup.waitFor({ state: 'detached' })

  // Empty matching Store, no NTR button. A single RPC must repair all views.
  await page.evaluate(() => {
    document.body.removeAttribute('data-dsh-claude-context-numbers')
    update(false)
  })
  await wait(() => document.querySelectorAll('#a em').length === 2 && !document.querySelector('[data-ncb-meter]'))
  await page.evaluate(() => update(true))
  await wait(() => document.querySelector('#a [data-ncb-pending]') &&
    document.querySelector('#a [data-ncb-context]')?.textContent.includes('等待'))
  assert.equal(await trigger.textContent(), '')
  assert.equal(await page.evaluate(() => rpcRequests.length), 1)
  await trigger.click()
  await page.evaluate(() => rpcRequests[0].resolve({ ok: true, value: {
    sessions: [{ sessionId: 'only-a', usage: { used: 96, size: 100 } }],
  } }))
  await wait(() => document.querySelector('#a [data-ncb-summary]')?.textContent === '96%')
  assert.equal(await trigger.textContent(), '96%')
  assert.match(await popup.textContent(), /96%/)
  assert.equal(await q('#b em').count(), 2)
  await page.evaluate(() => update(true, { used: 0, size: 1000 }))
  await wait(() => document.querySelector('#a [data-ncb-summary]')?.textContent === '0%')
  assert.equal(await trigger.textContent(), '0%')
  await page.evaluate(() => update(true))
  await wait(() => document.querySelector('#a [data-ncb-context]')?.textContent.includes('上次上报'))
  await page.evaluate(() => { update(true, { used: 960, size: 1000 }); reloadSection() })
  await wait(seated)
  await popup.waitFor({ state: 'detached' })
  await page.evaluate(() => {
    window.seat = document.querySelector('#a [data-dsh-claude-meter-ring]')
    window.seat.remove()
  })
  await wait(() => document.querySelector('#a [data-ncb-inline] [data-ncb-meter]'))
  assert.equal(await trigger.isVisible(), true)
  assert.equal(await trigger.textContent(), '96%')
  await page.evaluate(() => document.querySelector('#a [data-composer-card]').appendChild(window.seat))
  await wait(seated)
  await page.evaluate(() => document.body.removeAttribute('data-dsh-claude-style'))
  await wait(() => document.querySelectorAll('#a em').length === 2 && !document.querySelector('[data-ncb-meter]'))
  await page.evaluate(() => document.body.setAttribute('data-dsh-claude-style', ''))
  await wait(seated)
  await page.evaluate(() => unloadNtr())
  await wait(() => document.querySelectorAll('#a em').length === 2 && !document.querySelector('[data-ncb-meter]'))
  await page.evaluate(() => loadNtr())
  await wait(seated)
  await trigger.click()
  await popup.waitFor({ state: 'visible' })
  await page.evaluate(() => dispose())
  await wait(() => document.querySelectorAll('#a em').length === 2 && !document.querySelector('[data-ncb-meter]'))
  assert.equal(await page.evaluate(() => window.modelDirectories.directoryFor === window.origDirFor), true)
  assert.equal(await page.evaluate(() => window.modelDirectories.directoryFor('a').store.getSnapshot().current.model), 'Deepseek v4.1 Flash')
  assert.equal(await q('[data-ncb-mode-menu], [data-ncb-acp], [data-ncb-popup], #dsh-ntr-claude-bridge-style').count(), 0)
  assert.equal(await q('#a .ntr-acp-meter').isVisible(), true)
  assert.deepEqual(errors, [])
  console.log('OK: Chromium, React, DSH SlotCore, independent meter, RPC, popup, layout, split sessions, reload and disposal')
} finally {
  await browser.close()
}
