/**
 * Selection and ordering for the sidebar running list: which Sessions have
 * work in flight or wait for the human, and how their rows read. Pure data
 * over the Session list and Session-status snapshots — no React, no ctx.
 */
import type { SessionId, SessionListState, SessionStatus } from './types.ts'

/** Row state: waiting for the human takes precedence over still running. */
export type RunningState = 'pending' | 'running'

/** One reference to a Session with work in flight. */
export interface RunningRow {
  readonly id: SessionId
  /** Human-facing label taken from the Session list row. */
  readonly title: string
  readonly state: RunningState
}

/**
 * One row's state from its UI status.
 * @param status - the Session's current UI status, absent while unobserved.
 * @returns the row state, or undefined while the Session holds no work.
 */
function stateOf(status: SessionStatus | undefined): RunningState | undefined {
  if (status === undefined) return undefined
  if (status.pendingInteraction !== undefined) return 'pending'
  return status.running === true ? 'running' : undefined
}

/** Pending rows precede running rows. */
function rank(row: RunningRow): number {
  return row.state === 'pending' ? 0 : 1
}

/** Human-facing label: the list's resolved title, the durable title, then the id. */
function titleOf(summary: SessionListState['byId'][SessionId]): string {
  return summary.displayTitle ?? summary.title ?? summary.id
}

/**
 * Select the Sessions the running list shows. Subagent children and blank New
 * Session placeholders stay only in the browser; the remaining rows order by
 * state, then title, then identity, so a redraw never reshuffles the list
 * under the pointer.
 * @param byId - Session list rows indexed by identity.
 * @param status - current UI status per Session.
 * @returns rows for root Sessions with work in flight or a pending answer.
 */
export function selectRunning(
  byId: SessionListState['byId'],
  status: ReadonlyMap<SessionId, SessionStatus>,
): RunningRow[] {
  const rows: RunningRow[] = []
  for (const summary of Object.values(byId)) {
    if (summary.parentId !== undefined || summary.blank === true) continue
    const state = stateOf(status.get(summary.id))
    if (state === undefined) continue
    rows.push({ id: summary.id, title: titleOf(summary), state })
  }
  return rows.sort((left, right) => rank(left) - rank(right)
    || left.title.localeCompare(right.title)
    || left.id.localeCompare(right.id))
}

/**
 * Format an elapsed duration as `H:MM:SS` from one hour up, otherwise `MM:SS`.
 * @param ms - elapsed milliseconds; a negative value reads as zero.
 * @returns the compact clock text.
 */
export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1_000))
  const hours = Math.floor(total / 3_600)
  const minutes = Math.floor((total % 3_600) / 60)
  const seconds = total % 60
  const pad = (value: number): string => String(value).padStart(2, '0')
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`
}
