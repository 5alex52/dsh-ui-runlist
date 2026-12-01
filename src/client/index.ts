/**
 * Browser half of dsh-ui-runlist: one `sidebar.running` occupant that reads
 * the global Session list and status hooks and calls the `uiWorkspace` service
 * to open a row's Session. The Host half contributes nothing.
 */
import { RunlistSection } from './RunlistSection.tsx'
import type { RunlistInjected } from './contract.ts'
import { createRunlistStore } from './stores.ts'
import { en, ja, es, fr, de, ru, pt, NS, zh } from './locales.ts'

/** One registered slot entry as this plugin needs it. */
export interface SlotRegistry {
  /** Wait for a slot declaration, then register into it. */
  inject(slot: string, register: () => (() => void) | void): void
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

/**
 * Client plugin body: register the dictionaries and the running list.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en, ja, es, fr, de, ru, pt }), 'ui-runlist: dictionaries')
  const runlistStore = createRunlistStore()
  ctx.slots.inject('sidebar.running', () => ctx.slots.register({
    name: 'sidebar.running',
    locale: NS,
    store: runlistStore,
    inject: (): RunlistInjected => ({
      openSession: (sessionId) => { ctx.uiWorkspace.openSession(sessionId) },
    }),
  }, RunlistSection))
}
