import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import type { RunlistFooterProps } from '../src/client/contract.ts'
import type { SessionListState, SessionStatus, Translate } from '../src/client/types.ts'
import { en } from '../src/client/locales.ts'
import { RunlistFooter } from '../src/client/RunlistFooter.tsx'

/** Resolve a dictionary key the way the locale seat does. */
const t: Translate = (key, params) => {
  const template = (en as Record<string, string>)[key] ?? key
  return template.replace(/\{(\w+)\}/g, (_match, name: string) => String(params?.[name] ?? ''))
}

/** Two root Sessions, one running and one waiting for the human. */
const byId: SessionListState['byId'] = {
  running: { id: 'running', displayTitle: 'Refactor the parser' },
  pending: { id: 'pending', displayTitle: 'Deploy check' },
}

/** Statuses for the two rows. */
const statuses = new Map<string, SessionStatus>([
  ['running', { running: true, pendingInteraction: undefined }],
  ['pending', { running: true, pendingInteraction: { key: 'ask-1' } }],
])

/** Props with the two Sessions; overrides may replace either hook. */
function props(over: Partial<RunlistFooterProps> = {}): RunlistFooterProps {
  return {
    wide: true,
    t,
    openSession: () => {},
    useSessions: <S,>(select: (state: SessionListState) => S): S => select({ byId }),
    useSessionStatus: <S,>(select: (state: ReadonlyMap<string, SessionStatus>) => S): S => select(statuses),
    ...over,
  }
}

describe('RunlistFooter', () => {
  it('renders nothing while no Session holds work', () => {
    const markup = renderToStaticMarkup(
      <RunlistFooter
        {...props({
          useSessionStatus: <S,>(select: (state: ReadonlyMap<string, SessionStatus>) => S): S => select(new Map()),
        })}
      />,
    )
    assert.equal(markup, '')
  })

  it('draws a collapsed disclosure trigger with the label and count', () => {
    const markup = renderToStaticMarkup(<RunlistFooter {...props()} />)
    assert.match(markup, /class="dsh-runlist-layer"/)
    assert.match(markup, /class="dsh-runlist-trigger"/)
    assert.match(markup, /aria-label="In-progress sessions, 2"/)
    assert.match(markup, /aria-expanded="false"/)
    assert.match(markup, />In progress</)
    assert.match(markup, /class="dsh-runlist-trigger-count">2</)
    assert.doesNotMatch(markup, /dsh-runlist-surface/)
  })

  it('collapses the trigger to the icon in the rail', () => {
    const markup = renderToStaticMarkup(<RunlistFooter {...props({ wide: false })} />)
    assert.match(markup, /dsh-runlist-layer dsh-runlist-layer-rail/)
    assert.match(markup, /aria-label="In-progress sessions, 2"/)
    assert.doesNotMatch(markup, /dsh-runlist-trigger-label/)
    assert.doesNotMatch(markup, /dsh-runlist-trigger-count/)
  })
})
