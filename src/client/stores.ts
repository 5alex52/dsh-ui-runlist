/**
 * The running list's own viewing state: whether the section is folded. The
 * collapse outlives a remount and a reload, so the shared store engine
 * persists it by key; no component touches storage.
 */
import { defineStore, type StoreHandle } from '@deepseek-ai/dsh-client-store'

/** View state the section persists. */
export interface RunlistViewState {
  /** Whether the body is folded away. */
  readonly collapsed: boolean
}

/** Write set of the section's view state. */
export type RunlistViewActions = {
  /** Fold the section, or unfold it when it is folded. */
  toggle: (draft: { collapsed: boolean }) => void
}

/**
 * Declare the section's store handle.
 * @returns a fresh handle, created by `apply` and shared with the registration.
 */
export function createRunlistStore(): StoreHandle<RunlistViewState, RunlistViewActions> {
  return defineStore({
    init: (): RunlistViewState => ({ collapsed: false }),
    persist: 'runlist.view',
    actions: {
      toggle: (draft: { collapsed: boolean }) => { draft.collapsed = !draft.collapsed },
    },
  })
}
