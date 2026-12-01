/**
 * Optional tree clock read from the session-timer plugin's `sessionTimer`
 * projection. The value belongs to another package at a durable boundary, so
 * every field used here is validated: a wrong projection means no time rather
 * than a failure. The clock is per Session tree, not per Session, so rows of
 * one tree read the same number.
 */
import type { SessionId, SessionListState, SessionSummary } from './types.ts'

/** One Session tree's clock: accumulated active time plus an optional open interval. */
export interface TreeClock {
  /** Accumulated active milliseconds the Host recorded for the tree. */
  readonly activeMs: number
  /** Epoch milliseconds the current active interval opened, or null while paused. */
  readonly openSince: number | null
}

/** The validated fields this plugin reads from the projection. */
interface ProjectedTimer {
  readonly rootId: SessionId
  readonly activeMs: number
  readonly openSince: number | null
}

/**
 * Read one projection value without asserting the other package's shape.
 * @param summary - one Session list row.
 * @returns the raw `sessionTimer` value, or undefined when absent.
 */
function projectionOf(summary: SessionSummary): unknown {
  const values: unknown = summary.projectionValues
  return typeof values !== 'object' || values === null
    ? undefined
    : Reflect.get(values, 'sessionTimer')
}

/**
 * Validate one projected timer.
 * @param value - raw projection value.
 * @returns the fields this plugin uses, or undefined for a wrong shape.
 */
function readTimer(value: unknown): ProjectedTimer | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const rootId: unknown = Reflect.get(value, 'rootId')
  const activeMs: unknown = Reflect.get(value, 'activeMs')
  const openSince: unknown = Reflect.get(value, 'openSince')
  if (typeof rootId !== 'string' || rootId === '') return undefined
  if (typeof activeMs !== 'number' || !Number.isFinite(activeMs) || activeMs < 0) return undefined
  if (openSince !== null && (typeof openSince !== 'number' || !Number.isFinite(openSince))) return undefined
  return { rootId, activeMs, openSince }
}

/**
 * Read one Session tree's clock from the rows that report it. A greater
 * accumulated total is always the newer reading; on an equal total, the first
 * row that observed an open interval decides it, because that row advanced
 * without adding accumulated time.
 * @param byId - Session list rows indexed by identity.
 * @param sessionId - any Session of the tree; its own projection names the root.
 * @returns the freshest clock of that tree, or undefined while it reports none.
 */
export function readTreeClock(
  byId: SessionListState['byId'],
  sessionId: SessionId,
): TreeClock | undefined {
  const own = byId[sessionId]
  const rootId = (own === undefined ? undefined : readTimer(projectionOf(own)))?.rootId ?? sessionId
  let found = false
  let activeMs = 0
  let openSince: number | null = null
  for (const summary of Object.values(byId)) {
    const timer = readTimer(projectionOf(summary))
    if (timer === undefined || timer.rootId !== rootId) continue
    found = true
    if (timer.activeMs > activeMs) {
      activeMs = timer.activeMs
      openSince = timer.openSince
      continue
    }
    if (timer.activeMs === activeMs && openSince === null && timer.openSince !== null) {
      openSince = timer.openSince
    }
  }
  return found ? { activeMs, openSince } : undefined
}

/**
 * Advance one clock to a wall-clock instant.
 * @param clock - the tree clock.
 * @param now - current epoch milliseconds.
 * @returns the elapsed active milliseconds.
 */
export function timerValue(clock: TreeClock, now: number): number {
  return clock.openSince !== null && now > clock.openSince
    ? clock.activeMs + (now - clock.openSince)
    : clock.activeMs
}
