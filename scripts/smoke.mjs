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
const { occupancy, PENDING, formatPanelPercent, formatPanelTokens, createUsageSource, toneFor } = client._internals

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
console.log('OK: loader, ACP samples, session isolation, delayed RPC, cleanup')
