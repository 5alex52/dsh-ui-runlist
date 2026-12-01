/**
 * Props of the sidebar running-Sessions section. The registrant's inject face
 * contributes the navigation callback; every read rides a framework hook.
 */
import type { createRunlistStore } from './stores.ts'
import type { SessionId, SessionListState, SessionStatus, Translate } from './types.ts'

type StoreHandle = ReturnType<typeof createRunlistStore>
type StoreInstance = StoreHandle['create'] extends (...args: never[]) => infer I ? I : never

/** Snapshot the store seat hands the component. */
export type RunlistStoreView = StoreInstance extends { getSnapshot(): infer T } ? T : never

/** Baked write set the store seat hands the component. */
export type RunlistStoreActions = StoreInstance extends { actions: infer A } ? A : never

/** Injected share of the running list. */
export interface RunlistInjected {
  /**
   * Show one Session's Conversation without moving or regrouping its row in
   * the browser.
   * @param sessionId - the Session to open.
   */
  openSession: (sessionId: SessionId) => void
}

/** Full props of the running-Sessions section. */
export interface RunlistSectionProps extends RunlistInjected {
  /** Owner column state: wide content versus the 56px rail. */
  readonly wide: boolean
  /** Ensure the sidebar is visible; unused by this section, kept by the seat. */
  readonly expandSidebar: () => void
  /** Locale seat of the `runlist` namespace. */
  readonly t: Translate
  /** Framework hook over the Session list snapshot. */
  useSessions: <S>(select: (state: SessionListState) => S) => S
  /** Framework hook over the unified Session status snapshot. */
  useSessionStatus: <S>(select: (state: ReadonlyMap<SessionId, SessionStatus>) => S) => S
  /** Framework hook over the declared store instance. */
  useStore: <S>(select: (state: RunlistStoreView) => S) => S
  /** Baked store write set. */
  readonly actions: RunlistStoreActions
}
