import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { SURFACE_GAP, placeSurface } from '../src/client/layout.ts'

describe('placeSurface', () => {
  it('hugs the trigger with one gap above it', () => {
    assert.deepEqual(
      placeSurface({ left: 100, top: 700 }, { width: 1200, height: 800 }),
      { left: 100, bottom: 108 },
    )
  })

  it('clamps the left edge so a sidebar near the right cannot push it off-screen', () => {
    assert.deepEqual(
      placeSurface({ left: 1100, top: 700 }, { width: 1200, height: 800 }),
      { left: 1200 - 340 - SURFACE_GAP, bottom: 108 },
    )
  })

  it('shrinks to the viewport and keeps the margin on a narrow window', () => {
    assert.deepEqual(
      placeSurface({ left: 240, top: 500 }, { width: 300, height: 600 }),
      { left: SURFACE_GAP, bottom: 108 },
    )
  })

  it('keeps a margin even when the trigger measures left of the viewport', () => {
    assert.deepEqual(
      placeSurface({ left: -20, top: 500 }, { width: 800, height: 600 }),
      { left: SURFACE_GAP, bottom: 108 },
    )
  })

  it('never pushes the surface below the trigger gap on a tiny viewport', () => {
    assert.deepEqual(
      placeSurface({ left: 0, top: 200 }, { width: 10, height: 20 }),
      { left: SURFACE_GAP, bottom: SURFACE_GAP },
    )
  })
})
