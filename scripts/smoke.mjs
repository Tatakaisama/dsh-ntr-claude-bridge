/** Dependency-free tests for the wire and session contracts. See browser.mjs for layout/React. */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as host from '../index.js'

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8')
const pkg = JSON.parse(read('package.json'))
let bundle
Function('window', read('client.js'))({ __ModuleLoader__: { load: row => { bundle = row } } })
const client = bundle.factory()
assert.equal(host.name, pkg.name)
assert.equal(client.name, pkg.name)
assert.equal(bundle.id, pkg.name)
assert.deepEqual(client.inject, [])
assert.equal(typeof client.apply, 'function')
assert.equal(typeof host.apply, 'function')
const {
  occupancy, PENDING, formatPanelPercent, formatPanelTokens, createUsageSource, toneFor,
  acpModelOf, overlayModelSnapshot, installModelBridge,
} = client._internals

const row = (used, size, released = false) => ({ usage: { used, size }, released })
assert.equal(occupancy(false, [row(1, 2)]), null)
assert.equal(occupancy(undefined, [row(1, 2, true)]), null)
assert.equal(occupancy(true, [row(1, 2, true)]).released, true)
assert.equal(occupancy(true, []), PENDING)
for (const [used, size] of [[0, 0], [-1, 50], [5, NaN], [Infinity, 100], ['42', 100]]) {
  assert.equal(occupancy(true, [row(used, size)]), PENDING)
}
assert.equal(occupancy(true, [row(0, 50)]).percent, 0)
assert.equal(occupancy(true, [row(120, 100)]).free, 0)
const real = occupancy(undefined, [row(15, 50, true), row(104567, 1048576)])
assert.equal(real.free, 944009)
assert.equal(real.percent, 104567 / 1048576 * 100)
assert.equal(formatPanelPercent(52.4), '52.4')
assert.equal(formatPanelTokens(104567), '104.6k')
assert.equal(formatPanelTokens(999999), '1M')
assert.equal(toneFor(100, { getSnapshot: () => ({ value: {
  contextRampMode: 'custom', contextRamp: '25:#aabbcc,85:#112233',
} }) }), '#112233')

let state = { acpMode: { a: true, b: true }, chatSessionsFor: 'a', chatSessions: [row(104800, 200000)] }
const listeners = new Set(), requests = []
const store = {
  getSnapshot: () => state,
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) },
}
const update = next => { state = { ...state, ...next }; for (const fn of listeners) fn() }
const entry = { inject: () => ({ acp: store }) }
const ctx = { connection: { rpc: { call(channel, endpoint, args) {
  assert.equal(channel, '/acp')
  assert.equal(endpoint, 'session/chat-list')
  return new Promise(resolve => requests.push({ id: args.dshSessionId, resolve }))
} } } }
const a = createUsageSource(ctx, entry, 'a')
assert.equal(a.snapshot().free, 95200)
assert.equal(requests.length, 0)
let renders = 0
a.listeners.add(() => renders++)
update({ unrelated: 'stream text' })
assert.equal(renders, 0)
update({ chatSessions: [row(2100, 200000)] }) // compaction is not monotonic
assert.equal(renders, 1)
assert.equal(a.snapshot().used, 2100)
const b = createUsageSource(ctx, entry, 'b')
assert.equal(requests[0].id, 'b')
assert.equal(b.snapshot(), PENDING)
update({ chatSessionsFor: 'b', chatSessions: [row(42, 512)] })
requests[0].resolve({ ok: true, value: { sessions: [row(99, 100)] } })
await Promise.resolve()
assert.equal(b.snapshot().used, 42, 'late RPC must not overwrite a fresh Store sample')
assert.equal(requests[1].id, 'a')
requests[1].resolve({ ok: true, value: { sessions: [row(21, 512)] } })
await Promise.resolve()
assert.equal(a.snapshot().used, 21)
update({ acpMode: { a: false, b: false } })
assert.equal(a.snapshot(), null)
assert.equal(b.snapshot(), null)
a.stop(); b.stop()
assert.equal(listeners.size, 0)
const c = createUsageSource(ctx, { inject() { throw Error('no face') } }, 'c')
assert.equal(requests[2].id, 'c')
c.stop()
requests[2].resolve({ ok: true, value: { acpMode: true, sessions: [row(10, 12)] } })
await Promise.resolve()
assert.equal(c.snapshot(), null)

// ACP model directory bridge tests (pure helpers + live proxy + teardown)
const baseUi = {
  agents: [{ id: 'agy' }, { id: 'codex' }, { id: 'claude' }],
  autoDefault: { agentId: 'agy', modelId: 'agy@gemini-pro-orchestrator-neon' },
  acpMode: { draft: true, live: true, rel: true, plain: false },
  chatBoundAgent: {},
  chatLockedAgent: {},
  chatPendingLock: {},
  chatChoice: {},
  seatCatalogs: { claude: { currentModel: { value: 'sonnet' } } },
  chatSessionsFor: 'live',
  chatSessions: [{ agentId: 'agy', modelId: 'agy@claude-opus-5-5', released: false }],
}
assert.equal(acpModelOf(baseUi, 'plain'), null)
assert.equal(acpModelOf(baseUi, 'draft', 'standard'), null)
assert.equal(acpModelOf(baseUi, 'draft'), 'agy@gemini-pro-orchestrator-neon')
assert.equal(acpModelOf({
  ...baseUi,
  chatBoundAgent: { draft: 'codex' },
  chatChoice: { draft: { agentId: 'codex', modelId: 'codex@gpt-6-luna' } },
}, 'draft'), 'codex@gpt-6-luna')
assert.equal(acpModelOf(baseUi, 'live'), 'agy@claude-opus-5-5')
assert.equal(acpModelOf({
  ...baseUi,
  chatSessionsFor: 'rel',
  chatSessions: [{ agentId: 'codex', modelId: 'codex@gpt-5.6-terra', released: true }],
  chatChoice: { rel: { agentId: 'codex', modelId: 'codex@gpt-6.3-astra' } },
}, 'rel'), 'codex@gpt-6.3-astra')
assert.equal(acpModelOf({
  ...baseUi,
  chatBoundAgent: { draft: 'claude' },
}, 'draft'), 'claude@sonnet')

const nativeSnap = {
  status: 'ready',
  current: { provider: 'self', model: 'Deepseek v4.1 Flash' },
  groups: [{ id: 'self', name: 'Self', models: [{ id: 'Deepseek v4.1 Flash', name: 'Deepseek v4.1 Flash' }] }],
}
assert.equal(overlayModelSnapshot(nativeSnap, null), nativeSnap)
const overlaid = overlayModelSnapshot(nativeSnap, 'codex@gpt-6-luna')
assert.equal(overlaid.current.provider, 'acp')
assert.equal(overlaid.current.model, 'codex@gpt-6-luna')
assert.equal(overlaid.groups.find(g => g.id === 'acp')?.models[0]?.id, 'codex@gpt-6-luna')
assert.equal(nativeSnap.current.model, 'Deepseek v4.1 Flash')

let bridgeUi = { ...baseUi }
const acpSubs = new Set(), dirSubs = new Set(), docListeners = new Map()
const acpMock = {
  getSnapshot: () => bridgeUi,
  subscribe(fn) { acpSubs.add(fn); return () => acpSubs.delete(fn) },
}
let loadCalls = 0
const origDirDraft = {
  store: { getSnapshot: () => nativeSnap, subscribe(fn) { dirSubs.add(fn); return () => dirSubs.delete(fn) } },
  load() { loadCalls++; return Promise.resolve() },
}
const origDirPlain = {
  store: { getSnapshot: () => nativeSnap, subscribe: () => () => {} },
  load() { return Promise.resolve() },
}
const origDirectoryFor = key => (key === 'draft' ? origDirDraft : origDirPlain)
const modelDirectories = { directoryFor: origDirectoryFor }
let skinOn = true
const mockDoc = {
  body: { hasAttribute: attr => attr === 'data-dsh-claude-style' && skinOn },
  addEventListener(type, fn) { docListeners.set(type, fn) },
  removeEventListener(type, fn) { if (docListeners.get(type) === fn) docListeners.delete(type) },
}
const mockCtx = {
  modelDirectories,
  slots: {
    entriesOfSlot: name => name === 'conversation.input.dock'
      ? [{ options: { id: 'acp-permissions' }, inject: () => ({ acp: acpMock }) }] : [],
    subscribe: () => () => {},
  },
}
const bridge = installModelBridge(mockCtx, mockDoc)
const wrappedDraft = modelDirectories.directoryFor('draft')
assert.equal(modelDirectories.directoryFor('draft'), wrappedDraft, 'same origDir must keep wrapper identity')
assert.equal(modelDirectories.directoryFor('plain').store.getSnapshot(), nativeSnap, 'non-ACP keeps untouched snapshot')
const snap1 = wrappedDraft.store.getSnapshot()
assert.equal(snap1.current.model, 'agy@gemini-pro-orchestrator-neon')
assert.equal(wrappedDraft.store.getSnapshot(), snap1, 'snapshot must remain referentially stable')
let dirNotified = 0
const offDir = wrappedDraft.store.subscribe(() => dirNotified++)
bridgeUi = {
  ...bridgeUi,
  chatBoundAgent: { draft: 'codex' },
  chatChoice: { draft: { agentId: 'codex', modelId: 'codex@gpt-6-luna' } },
}
for (const fn of acpSubs) fn()
assert.equal(dirNotified, 1)
assert.equal(wrappedDraft.store.getSnapshot().current.model, 'codex@gpt-6-luna')
docListeners.get('keydown')({ key: 'Enter', target: { tagName: 'TEXTAREA' } })
assert.equal(loadCalls, 1, 'sending via Enter triggers a read-only reload')
skinOn = false
bridge.sync()
assert.equal(wrappedDraft.store.getSnapshot(), nativeSnap, 'disabled Claude Style passes through native snapshot')
offDir()
bridge.stop()
assert.equal(modelDirectories.directoryFor, origDirectoryFor, 'stop restores original directoryFor')
assert.equal(acpSubs.size, 0)
assert.equal(dirSubs.size, 0)
assert.equal(docListeners.size, 0)
console.log('OK: loader, ACP samples, session isolation, delayed RPC, ACP model bridge, cleanup')
