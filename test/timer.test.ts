import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { SessionListState } from '../src/client/types.ts'
import { readTreeClock, timerValue } from '../src/client/timer.ts'

/** One projected `sessionTimer` value as the plugin publishes it. */
function projected(rootId: string, activeMs: number, openSince: number | null) {
  return { rootId, startedAt: null, activeMs, openSince, turns: 1 }
}

/** One Session list row; `sessionTimer` stands in for the foreign projection. */
function summary(id: string, sessionTimer?: unknown) {
  const row: { id: string; projectionValues?: Record<string, unknown> } = { id }
  if (sessionTimer !== undefined) row.projectionValues = { sessionTimer }
  return row
}

/** Index rows the way the Session list does. */
function index(...rows: ReturnType<typeof summary>[]): SessionListState['byId'] {
  return Object.fromEntries(rows.map(row => [row.id, row]))
}

describe('readTreeClock', () => {
  it('reports no clock while the projection is absent', () => {
    assert.equal(readTreeClock(index(summary('root')), 'root'), undefined)
  })

  it('ignores a projection whose fields are not the expected types', () => {
    const byId = index(
      summary('a', 'nope'),
      summary('b', { rootId: 42, activeMs: 1, openSince: null }),
      summary('c', { rootId: 'c', activeMs: Number.NaN, openSince: null }),
      summary('d', { rootId: 'd', activeMs: -1, openSince: null }),
      summary('e', { rootId: 'e', activeMs: 1, openSince: 'soon' }),
      summary('f', { rootId: '', activeMs: 1, openSince: null }),
      summary('g', { rootId: 'g', activeMs: '1', openSince: null }),
      summary('h', null),
    )
    assert.equal(readTreeClock(byId, 'a'), undefined)
    assert.equal(readTreeClock(byId, 'e'), undefined)
  })

  it('takes the greatest accumulated total across the tree', () => {
    const byId = index(
      summary('root', projected('root', 1_000, 500)),
      summary('child', projected('root', 9_000, null)),
      summary('other', projected('other', 50_000, null)),
    )
    assert.deepEqual(readTreeClock(byId, 'root'), { activeMs: 9_000, openSince: null })
  })

  it('takes the open interval from the first tied row that reports one', () => {
    const byId = index(
      summary('root', projected('root', 2_000, null)),
      summary('child', projected('root', 2_000, 7_000)),
      summary('grandchild', projected('root', 2_000, 8_000)),
    )
    assert.deepEqual(readTreeClock(byId, 'root'), { activeMs: 2_000, openSince: 7_000 })
  })

  it('follows the tree root named by the row projection', () => {
    const byId = index(
      summary('leaf', projected('tree', 3_000, 4_000)),
      summary('tree', projected('tree', 3_000, 4_000)),
      summary('unrelated', projected('other', 1, null)),
    )
    assert.deepEqual(readTreeClock(byId, 'leaf'), { activeMs: 3_000, openSince: 4_000 })
  })

  it('treats the identity as its own root when the row is not listed', () => {
    assert.equal(readTreeClock(index(summary('a', projected('a', 2, null))), 'missing'), undefined)
    assert.deepEqual(
      readTreeClock(index(summary('a', projected('missing', 2, null))), 'missing'),
      { activeMs: 2, openSince: null },
    )
  })
})

describe('timerValue', () => {
  it('adds the open interval to the accumulated total', () => {
    assert.equal(timerValue({ activeMs: 1_000, openSince: 5_000 }, 8_000), 4_000)
  })

  it('stays at the accumulated total while paused', () => {
    assert.equal(timerValue({ activeMs: 1_000, openSince: null }, 8_000), 1_000)
  })

  it('does not subtract when the interval opens after the current reading', () => {
    assert.equal(timerValue({ activeMs: 1_000, openSince: 9_000 }, 8_000), 1_000)
  })
})
