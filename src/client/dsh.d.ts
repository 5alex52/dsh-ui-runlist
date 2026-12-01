/**
 * Ambient declaration for the one DSH module this plugin loads as a shared
 * platform value. The shell seeds it in its module table, so the browser half
 * requires it at runtime and this declaration supplies the types it uses.
 */

declare module '@deepseek-ai/dsh-client-store' {
  /** Draft-stripped callbacks the renderer hands the component. */
  export type BakedActions<T, A extends Record<string, (draft: T, ...params: any[]) => void>> = {
    [K in keyof A]: A[K] extends (draft: T, ...params: infer P) => void ? (...params: P) => void : never
  }

  /** Live store instance: snapshot reads, subscription, and the baked write set. */
  export interface StoreInstance<T, A extends Record<string, (draft: T, ...params: any[]) => void>> {
    readonly actions: BakedActions<T, A>
    getSnapshot(): T
    subscribe(listener: () => void): () => void
  }

  /** Declared store handle; the identity the renderer keys instances on. */
  export interface StoreHandle<T, A extends Record<string, (draft: T, ...params: any[]) => void>> {
    readonly spec: { init: () => T; persist?: string; actions: A }
    create(scopeKey?: string): StoreInstance<T, A>
  }

  /** Declare initial state, an optional persistence key, and the complete write set. */
  export function defineStore<T, A extends Record<string, (draft: T, ...params: any[]) => void>>(
    decl: { init: () => T; persist?: string; actions: A },
  ): StoreHandle<T, A>
}
