import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { SessionListState, SessionStatus } from '../src/client/types.ts'
import { formatDuration, selectRunning } from '../src/client/rows.ts'

/** One Session list row with the fields the selection reads. */
function summary(id: string, over: Record<string, unknown> = {}) {
  return { id, displayTitle: id, ...over }
}

/** Index rows the way the Session list does. */
function index(...rows: ReturnType<typeof summary>[]): SessionListState['byId'] {
  return Object.fromEntries(rows.map(row => [row.id, row]))
}

/** One UI status with everything but the asserted facts idle. */
function status(over: Partial<SessionStatus> = {}): SessionStatus {
  return { running: false, pendingInteraction: undefined, ...over }
}

describe('selectRunning', () => {
  it('keeps Sessions that run or wait for the human and drops idle ones', () => {
    const byId = index(summary('running'), summary('pending'), summary('idle'))
    const statuses = new Map<string, SessionStatus>([
      ['running', status({ running: true })],
      ['pending', status({ running: true, pendingInteraction: { key: 'ask-1' } })],
      ['idle', status()],
    ])
    assert.deepEqual(selectRunning(byId, statuses), [
      { id: 'pending', title: 'pending', state: 'pending' },
      { id: 'running', title: 'running', state: 'running' },
    ])
  })

  it('leaves out subagent children and blank New Session placeholders', () => {
    const byId = index(
      summary('root'),
      summary('child', { parentId: 'root' }),
      summary('blank', { blank: true }),
    )
    const statuses = new Map<string, SessionStatus>([
      ['root', status({ running: true })],
      ['child', status({ running: true })],
      ['blank', status({ running: true })],
    ])
    assert.deepEqual(selectRunning(byId, statuses).map(row => row.id), ['root'])
  })

  it('orders pending rows first, then by title, then by identity', () => {
    const byId = index(
      summary('b', { displayTitle: 'Beta' }),
      summary('a', { displayTitle: 'Alpha' }),
      summary('c', { displayTitle: 'Alpha' }),
      summary('p', { displayTitle: 'Zulu' }),
    )
    const statuses = new Map<string, SessionStatus>([
      ['a', status({ running: true })],
      ['b', status({ running: true })],
      ['c', status({ running: true })],
      ['p', status({ running: true, pendingInteraction: { key: 'ask-1' } })],
    ])
    assert.deepEqual(selectRunning(byId, statuses).map(row => row.id), ['p', 'a', 'c', 'b'])
  })

  it('falls back from the resolved title to the durable title to the identity', () => {
    const byId = index(
      summary('resolved', { displayTitle: 'Refactor the parser' }),
      summary('durable', { displayTitle: undefined, title: 'Durable title' }),
      summary('bare', { displayTitle: undefined, title: undefined }),
    )
    const statuses = new Map<string, SessionStatus>([
      ['resolved', status({ running: true })],
      ['durable', status({ running: true })],
      ['bare', status({ running: true })],
    ])
    assert.deepEqual(selectRunning(byId, statuses).map(row => row.title), [
      'bare', 'Durable title', 'Refactor the parser',
    ])
  })

  it('skips a Session whose status was never observed', () => {
    const byId = index(summary('known'), summary('unknown'))
    const statuses = new Map<string, SessionStatus>([['known', status({ running: true })]])
    assert.deepEqual(selectRunning(byId, statuses).map(row => row.id), ['known'])
  })
})

describe('formatDuration', () => {
  it('renders sub-hour durations as MM:SS', () => {
    assert.equal(formatDuration(0), '0:00')
    assert.equal(formatDuration(59_000), '0:59')
    assert.equal(formatDuration(61_000), '1:01')
  })

  it('renders an hour and more as H:MM:SS', () => {
    assert.equal(formatDuration(3_600_000), '1:00:00')
    assert.equal(formatDuration(3_661_000), '1:01:01')
  })

  it('reads a negative duration as zero', () => {
    assert.equal(formatDuration(-5_000), '0:00')
  })
})
