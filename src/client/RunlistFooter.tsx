/**
 * The footer-action occupant: a trigger row in the sidebar foot that opens the
 * running-Sessions list in an anchored surface. The row carries the count so
 * the sidebar answers "is anything running?" without opening anything; a row
 * only opens its Session — the browser keeps the original row where it is.
 *
 * The surface is position: fixed because the sidebar clips overflow, so it
 * hugs the trigger through offsets measured before paint and clamped to the
 * viewport. Opening via the keyboard moves focus into the list; Escape closes
 * it and returns focus to the trigger. With nothing to show the occupant
 * renders nothing, so the foot has no empty row.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import type { SessionId } from './types.ts'
import type { RunlistFooterProps } from './contract.ts'
import { formatDuration, selectRunning } from './rows.ts'
import { readTreeClock, timerValue, type TreeClock } from './timer.ts'
import { RunlistSurface, type SurfaceRow } from './RunlistSurface.tsx'
import { placeSurface } from './layout.ts'
import { IconRunlist } from './icons.tsx'

/** How often an open surface advances its clocks between Host publications. */
const TICK_MS = 1_000

/** Measure before paint in the browser; the tests server-render this component. */
const useMeasurementEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** Join class names, dropping the absent ones. */
function cx(...names: (string | false | undefined)[]): string {
  return names.filter(name => name !== false && name !== undefined && name !== '').join(' ')
}

/** The row buttons of one surface, in visual order. */
function rowButtons(surface: HTMLElement | null): HTMLButtonElement[] {
  return surface === null
    ? []
    : Array.from(surface.querySelectorAll<HTMLButtonElement>('button[data-runlist-row]'))
}

/**
 * Dismiss the surface on a pointer outside it and the trigger, or on Escape.
 * @param root - element wrapping the trigger and the surface.
 * @param open - whether the surface is showing.
 * @param onDismiss - hides the surface; `true` asks it to return focus.
 */
function useDismiss(
  root: { current: HTMLElement | null },
  open: boolean,
  onDismiss: (restoreFocus: boolean) => void,
): void {
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target
      if (target instanceof Node && root.current?.contains(target) !== true) onDismiss(false)
    }
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') onDismiss(true)
    }
    window.addEventListener('pointerdown', onPointerDown, true)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onDismiss, root])
}

/**
 * Render the running-Sessions trigger and its list.
 * @param props - owner column state, the Session hooks, the injected navigation callback, and `t`.
 * @returns the trigger; the surface appears only while open and non-empty.
 */
export function RunlistFooter(props: RunlistFooterProps) {
  const { t, wide, openSession } = props
  const byId = props.useSessions(snapshot => snapshot.byId)
  const status = props.useSessionStatus(snapshot => snapshot)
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
  const [focusAfterOpen, setFocusAfterOpen] = useState(false)
  const [anchor, setAnchor] = useState<{ left: number; bottom: number }>()
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const surfaceRef = useRef<HTMLElement>(null)
  const surfaceId = useId()

  // The local tick only carries the open interval between Host publications,
  // so it runs while the surface is open and stops when it closes.
  useEffect(() => {
    if (!open || clocks.size === 0) return
    setNow(Date.now())
    const timer = setInterval(() => { setNow(Date.now()) }, TICK_MS)
    return () => { clearInterval(timer) }
  }, [open, clocks])

  // The surface is fixed, so it hugs the trigger through a measured offset.
  // Re-place on resize and whenever the sidebar changes width.
  useMeasurementEffect(() => {
    if (!open) return
    const place = (): void => {
      const rect = rootRef.current?.getBoundingClientRect()
      if (rect === undefined) return
      const next = placeSurface(
        { left: rect.left, top: rect.top },
        { width: window.innerWidth, height: window.innerHeight },
      )
      setAnchor(current => current !== undefined
        && current.left === next.left
        && current.bottom === next.bottom
        ? current
        : next)
    }
    place()
    window.addEventListener('resize', place)
    return () => { window.removeEventListener('resize', place) }
  }, [open, wide])

  const focusRow = useCallback((index: number): void => {
    const buttons = rowButtons(surfaceRef.current)
    if (buttons.length === 0) return
    const target = buttons[(index + buttons.length) % buttons.length]
    target?.focus()
  }, [])

  const close = useCallback((restoreFocus: boolean): void => {
    const shouldRestore = restoreFocus
      && surfaceRef.current?.contains(document.activeElement) === true
    setOpen(false)
    if (shouldRestore) triggerRef.current?.focus()
  }, [])

  const dismiss = useCallback((restoreFocus: boolean): void => { close(restoreFocus) }, [close])
  useDismiss(rootRef, open, dismiss)

  // An empty list closes the surface: there is nothing left to show, and a
  // surface that outlives its rows is just a dead panel.
  useEffect(() => {
    if (rows.length === 0) setOpen(false)
  }, [rows.length])

  // Keyboard opening asks for focus, but the surface mounts a frame later than
  // the state change; move the caret once the anchored surface exists.
  useEffect(() => {
    if (!open || !focusAfterOpen || anchor === undefined) return
    setFocusAfterOpen(false)
    focusRow(0)
  }, [open, focusAfterOpen, anchor, focusRow])

  const openSurface = (focusRows: boolean): void => {
    setFocusAfterOpen(focusRows)
    setOpen(true)
  }

  const onTriggerClick = (): void => {
    if (open) close(false)
    else openSurface(false)
  }

  const onTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>): void => {
    if (event.key !== 'ArrowDown') return
    event.preventDefault()
    // The root's row navigation also sees this key; the trigger owns its own
    // Arrow Down so opening cannot skip the first row.
    event.stopPropagation()
    if (open) focusRow(0)
    else openSurface(true)
  }

  const onSurfaceKeyDown = (event: ReactKeyboardEvent<HTMLElement>): void => {
    const buttons = rowButtons(surfaceRef.current)
    if (buttons.length === 0) return
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement)
    let next: number | undefined
    switch (event.key) {
      case 'ArrowDown': next = current < 0 ? 0 : current + 1; break
      case 'ArrowUp': next = current < 0 ? buttons.length - 1 : current - 1; break
      case 'Home': next = 0; break
      case 'End': next = buttons.length - 1; break
      default: return
    }
    event.preventDefault()
    focusRow(next)
  }

  const surfaceRows: SurfaceRow[] = useMemo(() => rows.map((row) => {
    const clock = clocks.get(row.id)
    return {
      id: row.id,
      title: row.title,
      state: row.state,
      time: clock === undefined ? undefined : formatDuration(timerValue(clock, now)),
    }
  }), [rows, clocks, now])

  if (rows.length === 0) return null

  return (
    <div
      ref={rootRef}
      className={cx('dsh-runlist-layer', !wide && 'dsh-runlist-layer-rail')}
      onKeyDown={open ? onSurfaceKeyDown : undefined}
    >
      {open && anchor !== undefined && (
        <RunlistSurface
          ref={surfaceRef}
          id={surfaceId}
          rows={surfaceRows}
          t={t}
          onOpen={(sessionId) => {
            openSession(sessionId)
            close(false)
          }}
          style={{ left: anchor.left, bottom: anchor.bottom }}
        />
      )}
      <div className="dsh-runlist-trigger-row">
        <button
          ref={triggerRef}
          type="button"
          className="dsh-runlist-trigger"
          aria-label={t('trigger.label', { count: rows.length })}
          aria-expanded={open}
          aria-controls={open ? surfaceId : undefined}
          onClick={onTriggerClick}
          onKeyDown={onTriggerKeyDown}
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
