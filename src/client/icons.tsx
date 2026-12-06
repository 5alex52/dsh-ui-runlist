/** Local icons, so the browser half needs no icon dependency. */

/**
 * Render a running-list mark: a ring with a quarter arc, reading as activity.
 * @param props.size - square edge in pixels, matching the neighbour rows.
 * @returns the icon.
 */
export function IconRunlist({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ flex: 'none' }}
    >
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.8" />
      <path
        d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}
/** The fold chevron, local so the browser half needs no icon dependency. */

/**
 * Render the right-pointing chevron the fold control rotates.
 * @param props.className - extra class carrying the folded or open rotation.
 * @returns the icon.
 */
export function ChevronRight({ className }: { className?: string | undefined }) {
  return (
    <svg
      className={className}
      width={14}
      height={14}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m9 5 7 7-7 7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
