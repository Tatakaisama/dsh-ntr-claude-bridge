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

// Host-side ACP sessionId guard tests (dependency-free Cordis bus simulation)
function createMockCordis() {
  const hooks = Object.create(null)
  const events = { _hooks: hooks }
  const bail = (thisArg, eventName, ...args) => {
    for (const hook of [...(hooks[eventName] || [])]) {
      if (hook.removed) continue
      const res = hook.callback.apply(thisArg, args)
      if (res !== null && res !== false && res !== undefined) return res
    }
  }
  const waterfall = (eventName, ...args) => {
    const list = [...(hooks[eventName] || [])]
    const inner = args.pop()
    let index = 0
    const dispatch = () => {
      while (list[index]?.removed) index++
      const hook = list[index++]
      if (!hook) return inner()
      let called = false
      const next = () => {
        if (called) throw new Error('next() called multiple times')
        called = true
        return dispatch()
      }
      return hook.callback.call(null, ...args, next)
    }
    return dispatch()
  }
  const makeCtx = (pluginName, parent = null) => {
    const disposers = []
    const fiber = { runtime: { name: pluginName }, name: pluginName, parent }
    const ctx = {
      fiber,
      events,
      llm: null,
      effect(fn) {
        const dispose = fn()
        if (typeof dispose === 'function') disposers.push(dispose)
        return () => { if (typeof dispose === 'function') dispose() }
      },
      on(eventName, listener, options) {
        const opts = typeof options === 'object' && options !== null ? options : { prepend: Boolean(options) }
        const bound = new Proxy(listener, { apply: (t, thisArg, a) => Reflect.apply(t, thisArg, a) })
        const bailed = bail(ctx, 'internal/listener', eventName, bound, opts)
        if (bailed) return bailed
        const list = (hooks[eventName] ??= [])
        const hook = { ctx, callback: bound, ...opts }
        list[opts.prepend ? 'unshift' : 'push'](hook)
        const dispose = () => {
          if (hook.removed) return false
          hook.removed = true
          const idx = list.indexOf(hook)
          if (idx >= 0) list.splice(idx, 1)
          return true
        }
        disposers.push(dispose)
        return dispose
      },
      disposeAll() {
        while (disposers.length) disposers.pop()()
      },
    }
    return ctx
  }
  const root = makeCtx('root')
  const seenStreams = []
  const llm = {
    stream(options) {
      return waterfall('llm/stream', options, () => {
        seenStreams.push(options)
        return { ok: true, sessionId: options.sessionId, tools: options.tools }
      })
    },
  }
  return { hooks, makeCtx, root, llm, seenStreams }
}

// 1) Bridge loads BEFORE ds-bot (internal/listener interception)
{
  const bus = createMockCordis()
  const bridgeCtx = bus.makeCtx('dsh-ntr-claude-bridge', bus.root)
  const botCtx = bus.makeCtx('ds-bot', bus.root)
  host.apply(bridgeCtx)

  const rewrittenMap = new WeakMap()
  let gateRan = 0
  let usageSeen = []
  botCtx.on('llm/stream', function cacheAffinitySession(options, next) {
    if (rewrittenMap.has(options)) return next()
    if (typeof options.sessionId !== 'string' || options.sessionId === '') return next()
    const hashed = `h:session:${options.sessionId}`
    if (!Object.isFrozen(options)) {
      rewrittenMap.set(options, options.sessionId)
      options.sessionId = hashed
      return next()
    }
    const rewritten = Object.freeze({ ...options, sessionId: hashed })
    rewrittenMap.set(rewritten, options.sessionId)
    return bus.llm.stream(rewritten)
  })
  botCtx.on('llm/stream', function gateSharedProvider(options, next) {
    gateRan++
    return next()
  })
  botCtx.on('llm/stream', (options, next) => {
    usageSeen.push(options.sessionId)
    return next()
  })

  const acpFrozen = bus.llm.stream(Object.freeze({ provider: 'acp', model: 'agy@opus', sessionId: 'sess-real-1', messages: [] }))
  assert.equal(acpFrozen.sessionId, 'sess-real-1', 'ACP frozen request must keep real sessionId')
  assert.equal(gateRan, 0, 'gateSharedProvider must be bypassed for ACP')
  assert.deepEqual(usageSeen, ['sess-real-1'], 'usage listener must still see real ACP sessionId')

  const chatgptFrozen = bus.llm.stream(Object.freeze({ provider: 'openai-chatgpt', model: 'gpt-5', sessionId: 'sess-gpt-1', messages: [] }))
  assert.equal(chatgptFrozen.sessionId, 'h:session:sess-gpt-1', 'non-ACP request must still get cache affinity hash')
  assert.equal(gateRan, 1, 'gateSharedProvider must still run for non-ACP')

  // Unload bridge -> original ds-bot behavior restored
  bridgeCtx.disposeAll()
  const afterDispose = bus.llm.stream(Object.freeze({ provider: 'acp', model: 'agy@opus', sessionId: 'sess-after', messages: [] }))
  assert.equal(afterDispose.sessionId, 'h:session:sess-after', 'teardown must restore original ds-bot hook behavior')
}

// 2) Bridge loads AFTER ds-bot (_hooks patch + renamed/anonymous fallback + reload without stacking)
{
  const bus = createMockCordis()
  const botCtx = bus.makeCtx('ds-bot', bus.root)
  const rewrittenMap = new WeakMap()

  // Renamed/anonymous ds-bot listener simulating a future ds-bot refactor
  botCtx.on('llm/stream', (options, next) => {
    if (rewrittenMap.has(options)) return next()
    if (typeof options.sessionId !== 'string' || options.sessionId === '') return next()
    const hashed = `h:session:${options.sessionId}`
    if (!Object.isFrozen(options)) {
      rewrittenMap.set(options, options.sessionId)
      options.sessionId = hashed
      return next()
    }
    const rewritten = Object.freeze({ ...options, sessionId: hashed })
    rewrittenMap.set(rewritten, options.sessionId)
    return bus.llm.stream(rewritten)
  })
  // Legitimate ds-bot listener that re-enters llm.stream without changing sessionId
  botCtx.on('llm/stream', function filterBuiltinTools(options, next) {
    if (Array.isArray(options.tools) && options.tools.includes('hidden')) {
      return bus.llm.stream(Object.freeze({ ...options, tools: options.tools.filter(t => t !== 'hidden') }))
    }
    return next()
  })

  const bridgeCtx1 = bus.makeCtx('dsh-ntr-claude-bridge', bus.root)
  host.apply(bridgeCtx1)

  const r1 = bus.llm.stream(Object.freeze({ provider: 'acp', model: 'codex@gpt', sessionId: 'sess-anon-frozen', messages: [], tools: ['keep', 'hidden'] }))
  assert.equal(r1.sessionId, 'sess-anon-frozen', 'fallback guard must preserve frozen ACP sessionId even if ds-bot renames listener')
  assert.deepEqual(r1.tools, ['keep'], 'non-sessionId rewrites must still pass through')

  const mutable = { provider: 'acp', model: 'codex@gpt', sessionId: 'sess-anon-mut', messages: [] }
  const r2 = bus.llm.stream(mutable)
  assert.equal(r2.sessionId, 'sess-anon-mut', 'fallback guard must restore mutated non-frozen ACP sessionId')

  const nonAcp = bus.llm.stream(Object.freeze({ provider: 'openai-chatgpt', model: 'gpt-5', sessionId: 'sess-gpt-2', messages: [] }))
  assert.equal(nonAcp.sessionId, 'h:session:sess-gpt-2', 'fallback guard must not affect non-ACP providers')

  // Reload bridge -> restore & re-wrap cleanly
  bridgeCtx1.disposeAll()
  const bridgeCtx2 = bus.makeCtx('dsh-ntr-claude-bridge', bus.root)
  host.apply(bridgeCtx2)
  const r3 = bus.llm.stream(Object.freeze({ provider: 'acp', model: 'codex@gpt', sessionId: 'sess-reloaded', messages: [] }))
  assert.equal(r3.sessionId, 'sess-reloaded', 'reloaded bridge must continue preserving ACP sessionId')
  bridgeCtx2.disposeAll()
  const r4 = bus.llm.stream(Object.freeze({ provider: 'acp', model: 'codex@gpt', sessionId: 'sess-unloaded', messages: [] }))
  assert.equal(r4.sessionId, 'h:session:sess-unloaded', 'final teardown must restore original ds-bot listener')
}

console.log('OK: loader, ACP samples, session isolation, delayed RPC, ACP model bridge, host ACP sessionId guard, cleanup')
