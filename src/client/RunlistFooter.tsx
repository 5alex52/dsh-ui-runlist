/**
 * The footer-action occupant: a trigger row in the sidebar foot that opens the
 * running-Sessions list in an anchored surface. The row carries the count so
 * the sidebar answers "is anything running?" without opening anything; a row
 * only opens its Session — the browser keeps the original row where it is.
 *
 * The surface is position: fixed because the sidebar clips overflow, so it
 * hugs the trigger through an offset measured before paint, as the Cordis
 * panel does.
 */
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { SessionId } from './types.ts'
import type { RunlistFooterProps } from './contract.ts'
import { formatDuration, selectRunning } from './rows.ts'
import { readTreeClock, timerValue, type TreeClock } from './timer.ts'
import { StateDot } from './StateDot.tsx'
import { IconRunlist } from './icons.tsx'

/** Rows drawn before the list folds the remainder into one count line. */
const MAX_ROWS = 50

/** How often an open timer advances between Host publications. */
const TICK_MS = 1_000

/** Join class names, dropping the absent ones. */
function cx(...names: (string | false | undefined)[]): string {
  return names.filter(name => name !== false && name !== undefined && name !== '').join(' ')
}

/**
 * Dismiss the surface on a pointer outside it and the trigger, or on Escape.
 * @param root - element wrapping the trigger and the surface.
 * @param open - whether the surface is showing.
 * @param onClose - hides the surface.
 */
function useDismiss(root: { current: HTMLElement | null }, open: boolean, onClose: () => void): void {
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target
      if (target instanceof Node && root.current?.contains(target) !== true) onClose()
    }
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('pointerdown', onPointerDown, true)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose, root])
}

/**
 * Render the running-Sessions trigger and its list.
 * @param props - owner column state, the store share, the injected navigation callback, and `t`.
 * @returns the trigger; the surface appears only while open.
 */
export function RunlistFooter(props: RunlistFooterProps) {
  const { t, actions, wide } = props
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
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const [anchor, setAnchor] = useState<{ left: number; bottom: number }>()

  useEffect(() => {
    // A list with no tree clock has nothing to advance; the local tick only
    // carries the open interval between Host publications.
    if (clocks.size === 0) return
    setNow(Date.now())
    const timer = setInterval(() => { setNow(Date.now()) }, TICK_MS)
    return () => { clearInterval(timer) }
  }, [clocks])

  // The surface is fixed, so it hugs the trigger through a measured offset.
  useLayoutEffect(() => {
    if (!open) return
    const place = (): void => {
      const rect = rootRef.current?.getBoundingClientRect()
      if (rect !== undefined) setAnchor({ left: rect.left, bottom: window.innerHeight - rect.top + 8 })
    }
    place()
    window.addEventListener('resize', place)
    return () => { window.removeEventListener('resize', place) }
  }, [open])

  const close = useMemo(() => () => { setOpen(false) }, [])
  useDismiss(rootRef, open, close)

  // An empty list closes the surface: there is nothing left to show, and a
  // surface that outlives its rows is just a dead panel.
  useEffect(() => {
    if (rows.length === 0 && open) setOpen(false)
  }, [rows.length, open])

  const listId = useId()
  const visible = rows.slice(0, MAX_ROWS)
  const hidden = rows.length - visible.length

  return (
    <div ref={rootRef} className={cx('dsh-runlist-layer', !wide && 'dsh-runlist-layer-rail')}>
      {open && anchor !== undefined && (
        <section
          className="dsh-runlist-surface"
          style={{ left: anchor.left, bottom: anchor.bottom }}
          aria-label={t('section.title')}
        >
          <header className="dsh-runlist-surface-header">
            <span className="dsh-runlist-heading">{t('section.title')}</span>
            <span className="dsh-runlist-count">{t('section.count', { count: rows.length })}</span>
          </header>
          <div id={listId} className="dsh-runlist-body" hidden={collapsed}>
            <ul className="dsh-runlist-list">
              {visible.map((row) => {
                const title = row.title === '' ? t('row.untitled') : row.title
                const clock = clocks.get(row.id)
                const time = clock === undefined ? undefined : formatDuration(timerValue(clock, now))
                const label = row.state === 'pending'
                  ? t('row.open', { title }) + ', ' + t('row.pending')
                  : t('row.open', { title })
                return (
                  <li key={row.id} className="dsh-runlist-item">
                    <button
                      type="button"
                      className="dsh-runlist-row"
                      title={title}
                      aria-label={label}
                      onClick={() => {
                        props.openSession(row.id)
                        setOpen(false)
                      }}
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
      )}
      <div className="dsh-runlist-trigger-row">
        <button
          type="button"
          className="dsh-runlist-trigger"
          aria-label={t('trigger.label', { count: rows.length })}
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          data-empty={rows.length === 0 || undefined}
          onClick={() => { actions.toggle(); setOpen(value => !value) }}
        >
          <IconRunlist size={wide ? 16 : 18} />
          {wide && (
            <>
              <span className="dsh-runlist-trigger-label">{t('section.title')}</span>
              <span className="dsh-runlist-trigger-count">{rows.length}</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}
