import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import type { SessionId, SessionListState, SessionStatus, Translate } from '../src/client/types.ts'
import type { RunlistSectionProps } from '../src/client/contract.ts'
import { RunlistSection } from '../src/client/RunlistSection.tsx'
import { en } from '../src/client/locales.ts'

/** English copy with the `{param}` placeholders filled. */
const t: Translate = (key, params = {}) => {
  const template = (en as Record<string, string>)[key] ?? key
  return template.replace(/\{(\w+)\}/g, (_match, name: string) => String(params[name] ?? ''))
}

/** One Session list row with the fields the section reads. */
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

/** One projected `sessionTimer` value as the plugin publishes it. */
function projected(rootId: string, activeMs: number, openSince: number | null) {
  return { rootId, startedAt: null, activeMs, openSince, turns: 1 }
}

interface Fixture {
  byId?: SessionListState['byId']
  status?: ReadonlyMap<SessionId, SessionStatus>
  collapsed?: boolean
}

/** Props for one render: plain stubs for the framework hooks and a real-shaped store seat. */
function props(fixture: Fixture = {}): RunlistSectionProps {
  const byId = fixture.byId ?? {}
  const statuses = fixture.status ?? new Map<SessionId, SessionStatus>()
  const collapsed = fixture.collapsed ?? false
  const state: SessionListState = { byId }
  function useSessions<T>(select: (value: SessionListState) => T): T { return select(state) }
  function useSessionStatus<T>(select: (value: ReadonlyMap<SessionId, SessionStatus>) => T): T {
    return select(statuses)
  }
  function useStore<T>(select: (value: { collapsed: boolean }) => T): T {
    return select({ collapsed })
  }
  return {
    wide: true,
    expandSidebar: () => {},
    t,
    useSessions,
    useSessionStatus,
    useStore,
    actions: { toggle: () => {} },
    openSession: () => {},
  }
}

describe('RunlistSection', () => {
  it('renders nothing while no Session holds work', () => {
    assert.equal(renderToStaticMarkup(<RunlistSection {...props()} />), '')
  })

  it('lists the running and pending Sessions under the count', () => {
    const markup = renderToStaticMarkup(<RunlistSection {...props({
      byId: index(summary('run', { displayTitle: 'Alpha' }), summary('wait', { displayTitle: 'Zulu' })),
      status: new Map<string, SessionStatus>([
        ['run', status({ running: true })],
        ['wait', status({ running: true, pendingInteraction: { key: 'ask-1' } })],
      ]),
    })} />)
    assert.match(markup, /aria-label="Collapse in-progress sessions"/)
    assert.match(markup, /aria-expanded="true"/)
    assert.match(markup, />In progress</)
    assert.match(markup, />2</)
    assert.match(markup, /aria-label="Open session Alpha"/)
    assert.match(markup, /aria-label="Open session Zulu, Waiting for you"/)
    assert.match(markup, /Waiting for you/)
  })

  it('draws fifty rows and counts the remainder on one line', () => {
    const rows = Array.from({ length: 51 }, (_, position) => summary(`s${String(position).padStart(2, '0')}`))
    const markup = renderToStaticMarkup(<RunlistSection {...props({
      byId: index(...rows),
      status: new Map<string, SessionStatus>(rows.map(row => [row.id, status({ running: true })])),
    })} />)
    assert.equal((markup.match(/aria-label="Open session /g) ?? []).length, 50)
    assert.match(markup, />1 more</)
  })

  it('falls back to an untitled label without a summary title', () => {
    const markup = renderToStaticMarkup(<RunlistSection {...props({
      byId: index(summary('run', { displayTitle: '' })),
      status: new Map<string, SessionStatus>([['run', status({ running: true })]]),
    })} />)
    assert.match(markup, /aria-label="Open session Untitled session"/)
  })

  it('starts folded when the stored state says so', () => {
    const markup = renderToStaticMarkup(<RunlistSection {...props({
      byId: index(summary('run', { displayTitle: 'Alpha' })),
      status: new Map<string, SessionStatus>([['run', status({ running: true })]]),
      collapsed: true,
    })} />)
    assert.match(markup, /aria-label="Expand in-progress sessions"/)
    assert.match(markup, /aria-expanded="false"/)
    assert.match(markup, /class="dsh-runlist-body" hidden=""/)
  })

  it('shows no time while the session-timer projection is absent', () => {
    const markup = renderToStaticMarkup(<RunlistSection {...props({
      byId: index(summary('run', { displayTitle: 'Alpha' })),
      status: new Map<string, SessionStatus>([['run', status({ running: true })]]),
    })} />)
    assert.doesNotMatch(markup, /1:01/)
  })

  it('shows the tree time when the projection is present', () => {
    const markup = renderToStaticMarkup(<RunlistSection {...props({
      byId: index(summary('run', {
        displayTitle: 'Alpha',
        projectionValues: { sessionTimer: projected('run', 61_000, null) },
      })),
      status: new Map<string, SessionStatus>([['run', status({ running: true })]]),
    })} />)
    assert.match(markup, />1:01</)
    assert.match(markup, /title="Running for 1:01"/)
  })
})
