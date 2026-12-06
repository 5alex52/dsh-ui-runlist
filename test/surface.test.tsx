import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import type { Translate } from '../src/client/types.ts'
import { en } from '../src/client/locales.ts'
import { MAX_ROWS, RunlistSurface, type SurfaceRow } from '../src/client/RunlistSurface.tsx'

/** Resolve a dictionary key the way the locale seat does. */
const t: Translate = (key, params) => {
  const template = (en as Record<string, string>)[key] ?? key
  return template.replace(/\{(\w+)\}/g, (_match, name: string) => String(params?.[name] ?? ''))
}

/** One surface row. */
function row(id: string, title: string, over: Partial<SurfaceRow> = {}): SurfaceRow {
  return { id, title, state: 'running', time: undefined, ...over }
}

/** Render the surface with fixed offsets. */
function render(rows: readonly SurfaceRow[]): string {
  return renderToStaticMarkup(
    <RunlistSurface
      id="runlist-surface"
      rows={rows}
      t={t}
      onOpen={() => {}}
      style={{ left: 12, bottom: 34 }}
    />,
  )
}

/** Count the rendered row buttons. */
function rowCount(markup: string): number {
  return markup.match(/data-runlist-row/g)?.length ?? 0
}

describe('RunlistSurface', () => {
  it('renders the heading, the full count, and one row button per Session', () => {
    const markup = render([row('a', 'Alpha'), row('b', 'Beta')])
    assert.match(markup, /class="dsh-runlist-surface"/)
    assert.match(markup, /aria-label="In progress"/)
    assert.match(markup, /style="left:12px;bottom:34px"/)
    assert.match(markup, />In progress</)
    assert.match(markup, />2</)
    assert.equal(rowCount(markup), 2)
    assert.match(markup, />Alpha</)
    assert.match(markup, />Beta</)
  })

  it('marks a pending Session with the attention label and an aria label', () => {
    const markup = render([row('p', 'Needs input', { state: 'pending' })])
    assert.match(markup, />Waiting for you</)
    assert.match(markup, /aria-label="Open session Needs input, Waiting for you"/)
  })

  it('gives the waiting label the row instead of a running clock', () => {
    const markup = render([row('p', 'Needs input', { state: 'pending', time: '1:23' })])
    assert.match(markup, />Waiting for you</)
    assert.doesNotMatch(markup, />1:23</)
    assert.doesNotMatch(markup, /Running for/)
  })

  it('shows the preformatted elapsed time beside the title', () => {
    const markup = render([row('a', 'Alpha', { time: '1:23' })])
    assert.match(markup, /title="Running for 1:23"/)
    assert.match(markup, />1:23</)
  })

  it('falls back to the untitled label for a blank title', () => {
    const markup = render([row('a', '')])
    assert.match(markup, />Untitled session</)
    assert.match(markup, /aria-label="Open session Untitled session"/)
  })

  it('draws the first 50 rows and folds the rest into one count line', () => {
    const rows = Array.from({ length: MAX_ROWS + 3 }, (_unused, index) => row('s' + index, 'Session ' + index))
    const markup = render(rows)
    assert.equal(rowCount(markup), MAX_ROWS)
    assert.match(markup, />3 more</)
    assert.match(markup, />53</)
  })
})