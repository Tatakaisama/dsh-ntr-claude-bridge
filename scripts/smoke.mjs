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

requests.length = 0
// Matching chatSessionsFor must not disable recovery. A missing or degenerate
// sample is different from zero used tokens in a real window.
for (const rows of [[], [{}], [row(0, 0)], [row('50', 100)]]) {
  update({ chatSessionsFor: 'a', acpMode: { a: true }, chatSessions: rows })
  const source = createUsageSource(ctx, entry, 'a')
  assert.equal(source.snapshot(), PENDING)
  assert.equal(requests.length, 1)
  const pending = requests.pop()
  assert.equal(pending.id, 'a')
  update({ unrelated: 'new stream event' })
  source.refresh()
  assert.equal(requests.length, 0, 'deduplicate in-flight reads')
  pending.resolve({ ok: true, value: { sessions: [row(32, 100)] } })
  await Promise.resolve()
  assert.equal(source.snapshot().percent, 32)
  update({ chatSessions: [row(0, 100)] })
  assert.equal(source.snapshot().percent, 0)
  source.refresh()
  assert.equal(requests.length, 0, 'healthy Store stops polling')
  source.stop()
}

// A new binding must clear the cached number even when the DSH id is unchanged.
const bound = (sessionId, used) => ({ sessionId, ...row(used, 100) })
update({ chatSessions: [bound('a1', 70)] })
const recovery = createUsageSource(ctx, entry, 'a')
update({ chatSessions: [] })
assert.equal(recovery.snapshot().stale, true)
assert.equal(recovery.snapshot().used, 70)
const old = requests.pop()
update({ chatSessions: [bound('a2')] })
assert.equal(recovery.snapshot(), PENDING)
old.resolve({ ok: true, value: { sessions: [bound('a1', 90)] } })
await Promise.resolve()
assert.equal(recovery.snapshot(), PENDING)
requests.pop().resolve({ ok: true, value: { sessions: [bound('a1', 82)] } })
await Promise.resolve()
assert.equal(recovery.snapshot(), PENDING, 'reject RPC row for a different ACP binding')
recovery.refresh()
const late = requests.pop()
update({ chatSessions: [bound('a2', 7)] })
late.resolve({ ok: true, value: { sessions: [bound('a2', 94)] } })
await Promise.resolve()
assert.equal(recovery.snapshot().used, 7)
update({ acpMode: { a: false } })
assert.equal(recovery.snapshot(), null)
update({ acpMode: { a: true }, chatSessions: [] })
assert.equal(recovery.snapshot(), PENDING, 'switching out of ACP clears the cache')
recovery.stop()
requests.pop().resolve({ ok: true, value: { sessions: [bound('a2', 98)] } })
await Promise.resolve()
assert.equal(recovery.snapshot(), PENDING)
assert.equal(listeners.size, 0)

// Secondary samples are usable only with an unambiguous owner.
update({
  chatSessions: [bound('a3')],
  chatTranscripts: { a3: { owner: 'b', session: bound('a3', 99) } },
  sessions: [{ ...bound('a3', 11), dshSessionId: 'a' }],
})
const secondary = createUsageSource(ctx, entry, 'a')
assert.equal(secondary.snapshot().used, 11)
requests.pop().resolve({ ok: true, value: { sessions: [bound('a3', 12)] } })
await Promise.resolve()
update({ unrelated: 'do not replay previous global session snapshot' })
assert.equal(secondary.snapshot().used, 12)
secondary.refresh()
update({ chatTranscripts: { a3: { owner: 'a', session: bound('a3', 5) } } })
assert.equal(secondary.snapshot().used, 5, 'fresh transcript follows compaction')
requests.pop().resolve({ ok: true, value: { sessions: [bound('a3', 50)] } })
await Promise.resolve()
assert.equal(secondary.snapshot().used, 5, 'discard RPC older than the transcript')
secondary.refresh()
requests.pop().resolve({ ok: false })
await Promise.resolve()
assert.equal(secondary.snapshot().stale, true)
secondary.stop()
update({ chatTranscripts: {}, sessions: [{ ...bound('a3', 13), dshSessionId: 'b' }] })
const unrelated = createUsageSource(ctx, entry, 'a')
assert.equal(unrelated.snapshot(), PENDING)
requests.pop().resolve({ ok: true, value: { sessions: [{ ...bound('a3', 30), dshSessionId: 'b' }] } })
await Promise.resolve()
assert.equal(unrelated.snapshot(), PENDING)
unrelated.stop()
assert.equal(listeners.size, 0)
assert.equal(requests.length, 0)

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
