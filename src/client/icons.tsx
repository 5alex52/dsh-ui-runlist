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
