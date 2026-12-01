/**
 * Structural DSH contracts this plugin consumes at runtime, declared locally
 * so the package builds and typechecks without a DSH dependency. Session
 * identities are opaque strings to this plugin; the Host list supplies them.
 */

/** Session identity as the Host Session list supplies it. */
export type SessionId = string

/** One Session list row, reduced to what the running list reads. */
export interface SessionSummary {
  readonly id: SessionId
  /** Human-facing label the list already resolved (title, project basename, id). */
  readonly displayTitle?: string
  /** Durable title projection, when the list row carries one. */
  readonly title?: string
  /** Parent identity marks a delegated Session, which stays out of this list. */
  readonly parentId?: SessionId
  /** Blank New Session placeholder, which stays out of this list too. */
  readonly blank?: boolean
  /** Summary projection values; only the optional timer adapter reads them. */
  readonly projectionValues?: Readonly<Record<string, unknown>>
}

/** Snapshot of the Host Session list. */
export interface SessionListState {
  readonly byId: Readonly<Record<SessionId, SessionSummary>>
}

/** Unified UI status for one Session (the `uiSession` status source). */
export interface SessionStatus {
  /** Latest known running state; absent until a baseline or event establishes it. */
  readonly running: boolean | undefined
  /** Any domain request awaiting the human; the value is opaque here. */
  readonly pendingInteraction: unknown
}

/** Translate one key of the plugin's dictionary namespace. */
export type Translate = (key: string, params?: Record<string, unknown>) => string
