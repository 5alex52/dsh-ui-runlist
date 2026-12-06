/**
 * Browser half of dsh-ui-runlist: one `sidebar.footer.action` occupant that
 * reads the global Session list and status hooks and calls the `uiWorkspace`
 * service to open a row's Session. The Host half contributes nothing.
 *
 * The seat is chosen for what the OFFICIAL release ships. `sidebar.running` —
 * an unpinned seat between the browser and the foot — exists only in a local
 * ui-sidebar source tree, and neither the published npm package nor the
 * desktop application declares it, so a plugin bound there mounts nowhere.
 * `sidebar.footer.action` is declared by every shipped ui-sidebar and already
 * hosts the Cordis panel as a trigger row, so this plugin follows that shape:
 * one row in the foot that opens the list in an anchored surface.
 */
import { RunlistFooter } from './RunlistFooter.tsx'
import type { RunlistInjected } from './contract.ts'
import { createRunlistStore } from './stores.ts'
import { en, ja, es, fr, de, ru, pt, NS, zh } from './locales.ts'

/** One registered slot entry as this plugin needs it. */
export interface SlotRegistry {
  /** Wait for a slot declaration, then register into it. */
  inject(slot: string, register: () => (() => void) | void): (() => void) | void
  /** Contribute one component; returns its disposer. */
  register(options: Record<string, unknown>, component: unknown): () => void
}

/** Locale service face used by this plugin. */
export interface LocaleService {
  /** Install dictionaries under one namespace; returns their disposer. */
  register(namespace: string, dictionaries: Record<string, Record<string, string>>): () => void
}

/** Navigation face used by this plugin. */
export interface WorkspaceService {
  /** Select a Session and show its Conversation. */
  openSession(sessionId: string): void
}

/** The client context surface this plugin binds. */
export interface ClientContext {
  readonly slots: SlotRegistry
  readonly locale: LocaleService
  readonly uiWorkspace: WorkspaceService
  /** Cordis effect scope: the callback's disposer runs with the fiber. */
  effect(execute: () => (() => void) | void, label?: string): void
}

/** Required services: the slot registry, Session navigation, and dictionaries. */
export const inject = ['slots', 'uiWorkspace', 'locale']

/** The sidebar foot seat this plugin occupies. */
export const FOOTER_SEAT = 'sidebar.footer.action'

/**
 * Client plugin body: register the dictionaries and the running list.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en, ja, es, fr, de, ru, pt }), 'ui-runlist: dictionaries')
  const runlistStore = createRunlistStore()
  const { slots } = ctx

  ctx.effect(() => slots.inject(FOOTER_SEAT, () => slots.register({
    name: FOOTER_SEAT,
    id: 'ui-runlist',
    locale: NS,
    store: runlistStore,
    inject: (): RunlistInjected => ({
      openSession: (sessionId) => { ctx.uiWorkspace.openSession(sessionId) },
    }),
  }, RunlistFooter)))
}
