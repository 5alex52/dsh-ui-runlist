/**
 * The running list itself: state mark, title, pending label, elapsed time, and
 * the folded overflow line. Presentational and hook-free, so its markup can be
 * server-rendered by the tests and the footer owns placement and focus.
 */
import { forwardRef, type CSSProperties } from 'react'
import type { SessionId, Translate } from './types.ts'
import type { RunningState } from './rows.ts'
import { StateDot } from './StateDot.tsx'

/** Rows drawn before the list folds the remainder into one count line. */
export const MAX_ROWS = 50

/** One row as the surface draws it. */
export interface SurfaceRow {
  readonly id: SessionId
  /** Resolved label; an empty string renders as the untitled fallback. */
  readonly title: string
  readonly state: RunningState
  /** Preformatted elapsed time, or undefined while the timer plugin is absent. */
  readonly time: string | undefined
}

/** Props of the running-list surface. */
export interface RunlistSurfaceProps {
  /** Element id the trigger's `aria-controls` points at. */
  readonly id: string
  readonly rows: readonly SurfaceRow[]
  readonly t: Translate
  /** Open one Session; the footer closes the surface around this. */
  readonly onOpen: (sessionId: SessionId) => void
  /** Fixed offsets measured by the footer. */
  readonly style: CSSProperties
}

/** Render the anchored running list. */
export const RunlistSurface = forwardRef<HTMLElement, RunlistSurfaceProps>(function RunlistSurface(props, ref) {
  const { id, rows, t, onOpen, style } = props
  const visible = rows.slice(0, MAX_ROWS)
  const hidden = rows.length - visible.length
  return (
    <section
      ref={ref}
      id={id}
      className="dsh-runlist-surface"
      style={style}
      aria-label={t('section.title')}
    >
      <header className="dsh-runlist-surface-header">
        <span className="dsh-runlist-heading">{t('section.title')}</span>
        <span className="dsh-runlist-count">{t('section.count', { count: rows.length })}</span>
      </header>
      <div className="dsh-runlist-body">
        <ul className="dsh-runlist-list">
          {visible.map((row) => {
            const title = row.title === '' ? t('row.untitled') : row.title
            const label = row.state === 'pending'
              ? t('row.open', { title }) + ', ' + t('row.pending')
              : t('row.open', { title })
            return (
              <li key={row.id} className="dsh-runlist-item">
                <button
                  type="button"
                  className="dsh-runlist-row"
                  data-runlist-row=""
                  title={title}
                  aria-label={label}
                  onClick={() => { onOpen(row.id) }}
                >
                  <span className="dsh-runlist-mark">
                    <StateDot state={row.state === 'pending' ? 'warning' : 'ongoing'} />
                  </span>
                  <span className="dsh-runlist-title">{title}</span>
                  {row.state === 'pending' ? (
                    // A waiting row's message is the ask, not the clock: the
                    // elapsed time gives way so the label never squeezes the
                    // title, and the timer may be paused while it waits.
                    <span className="dsh-runlist-pending">{t('row.pending')}</span>
                  ) : row.time !== undefined && (
                    <span className="dsh-runlist-time" title={t('row.time', { duration: row.time })}>
                      {row.time}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
          {hidden > 0 && (
            <li className="dsh-runlist-more">{t('list.more', { count: hidden })}</li>
          )}
        </ul>
      </div>
    </section>
  )
})
