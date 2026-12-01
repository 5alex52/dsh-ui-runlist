/**
 * State mark for one row: the ongoing ring for work in flight and the
 * attention dot for a pending human answer. Local to this plugin so the
 * browser half needs no component-library dependency.
 */
const SIZE = 14

/**
 * Render the row state mark.
 * @param props.state - `ongoing` spins; `warning` is the attention dot.
 * @returns the mark, aria-hidden because the row label carries the state.
 */
export function StateDot({ state }: { state: 'ongoing' | 'warning' }) {
  if (state === 'ongoing') {
    return (
      <svg
        className="dsh-runlist-spinner"
        width={SIZE}
        height={SIZE}
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <g className="dsh-runlist-spinner-motion">
          <circle className="dsh-runlist-spinner-track" cx="12" cy="12" r="9.5" />
          <circle className="dsh-runlist-spinner-arc" cx="12" cy="12" r="9.5" />
        </g>
      </svg>
    )
  }
  return <span className="dsh-runlist-dot" aria-hidden="true" />
}
