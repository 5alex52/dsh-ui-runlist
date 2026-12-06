/**
 * Props of the sidebar footer-action occupant. The registrant's inject face
 * contributes the navigation callback; every read rides a framework hook.
 */
import type { SessionId, SessionListState, SessionStatus, Translate } from './types.ts'

/** Injected share of the running list. */
export interface RunlistInjected {
  /**
   * Show one Session's Conversation without moving or regrouping its row in
   * the browser.
   * @param sessionId - the Session to open.
   */
  openSession: (sessionId: SessionId) => void
}

/** Full props of the footer occupant. */
export interface RunlistFooterProps extends RunlistInjected {
  /** Owner column state: wide content versus the 56px rail. */
  readonly wide: boolean
  /** Locale seat of the `runlist` namespace. */
  readonly t: Translate
  /** Framework hook over the Session list snapshot. */
  useSessions: <S>(select: (state: SessionListState) => S) => S
  /** Framework hook over the unified Session status snapshot. */
  useSessionStatus: <S>(select: (state: ReadonlyMap<SessionId, SessionStatus>) => S) => S
}
