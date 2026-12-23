export const name = 'dsh-ntr-claude-bridge'
export const inject = []

const ACP_PROVIDER = 'acp'
const BYPASS_LISTENERS = new Set(['cacheAffinitySession', 'gateSharedProvider'])
const ORIGINAL_LISTENER = Symbol.for('dsh-ntr-claude-bridge.acp-guard-original')

function isDsBotContext(targetCtx) {
  let fiber = targetCtx?.fiber
  const seen = new Set()
  while (fiber && !seen.has(fiber)) {
    seen.add(fiber)
    const pluginName = fiber.runtime?.name ?? fiber.name
    if (pluginName === 'ds-bot') return true
    const parent = fiber.parent?.fiber
    if (!parent || parent === fiber) break
    fiber = parent
  }
  return false
}

function listenerNameOf(fn) {
  try {
    return typeof fn?.name === 'string' ? fn.name : ''
  } catch {
    return ''
  }
}

function unwrapOriginal(fn) {
  let current = fn
  const seen = new Set()
  while (typeof current === 'function' && !seen.has(current)) {
    seen.add(current)
    const original = current[ORIGINAL_LISTENER]
    if (typeof original !== 'function') break
    current = original
  }
  return current
}

function wrapDsBotStreamListener(listener, activeRef, activeFrames) {
  const base = unwrapOriginal(listener)
  const baseName = listenerNameOf(base)
  let wrapped

  if (BYPASS_LISTENERS.has(baseName)) {
    wrapped = function acpBypassListener(options, next) {
      if (activeRef.current && options?.provider === ACP_PROVIDER) return next()
      return base.call(this, options, next)
    }
  } else {
    wrapped = function acpSessionPreservingListener(options, next) {
      if (
        !activeRef.current
        || options?.provider !== ACP_PROVIDER
        || typeof options.sessionId !== 'string'
        || options.sessionId === ''
      ) {
        return base.call(this, options, next)
      }
      const originalSessionId = options.sessionId
      const guardedNext = () => {
        if (!Object.isFrozen(options) && options.sessionId !== originalSessionId) {
          options.sessionId = originalSessionId
        }
        return next()
      }
      const frame = { originalSessionId, next: guardedNext, intercepted: false }
      activeFrames.push(frame)
      try {
        return base.call(this, options, guardedNext)
      } finally {
        activeFrames.pop()
      }
    }
  }

  wrapped[ORIGINAL_LISTENER] = base
  if (baseName !== '') {
    try {
      Object.defineProperty(wrapped, 'name', { value: baseName, configurable: true })
    } catch { /* ignore read-only name */ }
  }
  return wrapped
}

// Keep NTR's real DSH `sessionId` intact on `provider === 'acp'` streams when
// `ds-bot` is installed, without modifying `ds-bot` itself. `ds-bot`'s
// `cacheAffinitySession` only skips its own local-agent routes and otherwise
// hashes `options.sessionId` (breaking NTR task/ask session matching).
export function installAcpSessionGuard(ctx) {
  if (!ctx || typeof ctx.on !== 'function') return () => {}

  const activeRef = { current: true }
  const activeFrames = []
  const patchedHooks = new Map()
  let bypassing = false

  // Fallback for renamed/anonymous ds-bot listeners that re-enter `llm.stream()`
  // with a rewritten `sessionId` on a frozen ACP request: short-circuit back into
  // the original waterfall continuation with the untouched `sessionId`.
  const disposeRewriteGuard = ctx.on('llm/stream', function acpSessionRewriteGuard(options, next) {
    if (activeRef.current && options?.provider === ACP_PROVIDER && activeFrames.length > 0) {
      const frame = activeFrames[activeFrames.length - 1]
      if (
        !frame.intercepted
        && typeof options.sessionId === 'string'
        && options.sessionId !== frame.originalSessionId
      ) {
        frame.intercepted = true
        return frame.next()
      }
    }
    return next()
  }, { prepend: true, global: true })

  // Intercept ds-bot `llm/stream` listeners registered after this bridge starts
  // (including across ds-bot updates or in-place HMR reloads).
  const disposeListenerHook = ctx.on('internal/listener', function interceptDsBotLlmStream(eventName, listener, options) {
    if (!activeRef.current || bypassing || eventName !== 'llm/stream') return
    if (typeof listener !== 'function' || !isDsBotContext(this)) return
    const wrapped = wrapDsBotStreamListener(listener, activeRef, activeFrames)
    bypassing = true
    try {
      return this.on(eventName, wrapped, options)
    } finally {
      bypassing = false
    }
  }, { global: true })

  // Patch any ds-bot `llm/stream` listeners that were already registered
  // before this bridge activated.
  let hooks
  try {
    hooks = ctx.events?._hooks?.['llm/stream']
  } catch {
    hooks = undefined
  }
  if (Array.isArray(hooks)) {
    for (const hook of hooks) {
      if (!hook || typeof hook.callback !== 'function' || !isDsBotContext(hook.ctx)) continue
      const base = unwrapOriginal(hook.callback)
      const wrapped = wrapDsBotStreamListener(base, activeRef, activeFrames)
      patchedHooks.set(hook, { base, wrapped })
      hook.callback = wrapped
    }
  }

  let disposed = false
  return () => {
    if (disposed) return
    disposed = true
    activeRef.current = false
    for (const [hook, { base, wrapped }] of patchedHooks) {
      if (hook.callback === wrapped) hook.callback = base
    }
    patchedHooks.clear()
    disposeListenerHook?.()
    disposeRewriteGuard?.()
  }
}

export function apply(ctx) {
  if (!ctx || typeof ctx.on !== 'function') return
  const stop = installAcpSessionGuard(ctx)
  if (typeof ctx.effect === 'function') {
    ctx.effect(() => stop, 'dsh-ntr-claude-bridge: preserve ACP sessionId across ds-bot llm/stream hooks')
  }
}
