/**
 * Placement for the running-list surface. The surface is fixed above the
 * trigger; these numbers keep it inside the viewport with an even margin, so a
 * narrow window, a moved sidebar, or a rail-to-wide toggle never pushes it
 * off-screen. Pure arithmetic, so the rule is tested without a DOM.
 */

/** Surface width the stylesheet draws before its viewport cap. */
export const SURFACE_WIDTH = 340

/** Gap above the trigger and the minimum margin on every other edge. */
export const SURFACE_GAP = 8

/** The trigger's box in viewport pixels. */
export interface SurfaceAnchor {
  /** Trigger's left edge. */
  readonly left: number
  /** Trigger's top edge. */
  readonly top: number
}

/** Viewport the surface must stay inside. */
export interface SurfaceViewport {
  readonly width: number
  readonly height: number
}

/** Fixed offsets the stylesheet applies to the surface. */
export interface SurfacePlacement {
  /** Distance from the viewport's left edge. */
  readonly left: number
  /** Distance from the viewport's bottom edge. */
  readonly bottom: number
}

/**
 * Place the surface above the trigger and inside the viewport.
 * @param anchor - trigger's left and top edges in viewport pixels.
 * @param viewport - current viewport size.
 * @returns fixed left and bottom offsets for the surface.
 */
export function placeSurface(anchor: SurfaceAnchor, viewport: SurfaceViewport): SurfacePlacement {
  const width = Math.max(0, Math.min(SURFACE_WIDTH, viewport.width - SURFACE_GAP * 2))
  const maxLeft = Math.max(SURFACE_GAP, viewport.width - width - SURFACE_GAP)
  const left = Math.min(Math.max(SURFACE_GAP, anchor.left), maxLeft)
  const bottom = Math.max(SURFACE_GAP, viewport.height - anchor.top + SURFACE_GAP)
  return { left, bottom }
}
