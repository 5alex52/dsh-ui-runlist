/**
 * The sidebar running-Sessions section: a foldable list of reference links to
 * the Sessions with work in flight or a pending human answer. A row only opens
 * its Session — the browser keeps the original row where it is.
 */
import { useEffect, useId, useMemo, useState } from 'react'
import type { SessionId } from './types.ts'
import type { RunlistSectionProps } from './contract.ts'
import { formatDuration, selectRunning } from './rows.ts'
import { readTreeClock, timerValue, type TreeClock } from './timer.ts'
import { StateDot } from './StateDot.tsx'
import { ChevronRight } from './icons.tsx'

/** Rows drawn before the list folds the remainder into one count line. */
const MAX_ROWS = 50

/** How often an open timer advances between Host publications. */
const TICK_MS = 1_000

/** Join class names, dropping the absent ones. */
function cx(...names: (string | false | undefined)[]): string {
  return names.filter(name => name !== false && name !== undefined && name !== '').join(' ')
}

/**
 * Render the running-Sessions section.
 * @param props - owner column state, the store share, the injected navigation callback, and `t`.
 * @returns the section, or null while no Session holds work.
 */
export function RunlistSection(props: RunlistSectionProps) {
  const { t, actions } = props
  const byId = props.useSessions(snapshot => snapshot.byId)
  const status = props.useSessionStatus(snapshot => snapshot)
  const collapsed = props.useStore(state => state.collapsed)
  const rows = useMemo(() => selectRunning(byId, status), [byId, status])
  const clocks = useMemo(() => {
    const found = new Map<SessionId, TreeClock>()
    for (const row of rows) {
      const clock = readTreeClock(byId, row.id)
      if (clock !== undefined) found.set(row.id, clock)
    }
    return found
  }, [byId, rows])
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    // A list with no tree clock has nothing to advance; the local tick only
    // carries the open interval between Host publications.
    if (clocks.size === 0) return
    // The first tick is a second away and the state still holds the instant of
    // the last mount: refresh it now, so a clock that appeared after the
    // previous tick is not read against a stale instant.
    setNow(Date.now())
    const timer = setInterval(() => { setNow(Date.now()) }, TICK_MS)
    return () => { clearInterval(timer) }
  }, [clocks])
  const bodyId = useId()
  if (rows.length === 0) return null
  const visible = rows.slice(0, MAX_ROWS)
  const hidden = rows.length - visible.length
  return (
    <section className="dsh-runlist-section">
      <button
        type="button"
        className="dsh-runlist-header"
        aria-expanded={!collapsed}
        aria-controls={bodyId}
        aria-label={t(collapsed ? 'section.expand' : 'section.collapse')}
        onClick={() => { actions.toggle() }}
      >
        <ChevronRight className={cx('dsh-runlist-chevron', !collapsed && 'dsh-runlist-chevron-open')} />
        <span className="dsh-runlist-heading">{t('section.title')}</span>
        <span className="dsh-runlist-count">{t('section.count', { count: rows.length })}</span>
      </button>
      <div id={bodyId} className="dsh-runlist-body" hidden={collapsed}>
        <ul className="dsh-runlist-list">
          {visible.map((row) => {
            const title = row.title === '' ? t('row.untitled') : row.title
            const clock = clocks.get(row.id)
            const time = clock === undefined ? undefined : formatDuration(timerValue(clock, now))
            const label = row.state === 'pending'
              ? `${t('row.open', { title })}, ${t('row.pending')}`
              : t('row.open', { title })
            return (
              <li key={row.id} className="dsh-runlist-item">
                <button
                  type="button"
                  className="dsh-runlist-row"
                  title={title}
                  aria-label={label}
                  onClick={() => { props.openSession(row.id) }}
                >
                  <span className="dsh-runlist-mark">
                    <StateDot state={row.state === 'pending' ? 'warning' : 'ongoing'} />
                  </span>
                  <span className="dsh-runlist-title">{title}</span>
                  {row.state === 'pending' && (
                    <span className="dsh-runlist-pending">{t('row.pending')}</span>
                  )}
                  {time !== undefined && (
                    <span className="dsh-runlist-time" title={t('row.time', { duration: time })}>
                      {time}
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
}
