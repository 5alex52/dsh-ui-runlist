/**
 * Node half of dsh-ui-runlist. The browser half in `src/client` owns the
 * contribution; this entry exists so the package appears as an ordinary
 * Loader row.
 * @module dsh-ui-runlist
 */

/** Loader-visible no-op body; the browser half carries the feature. */
export function apply(): void {}
