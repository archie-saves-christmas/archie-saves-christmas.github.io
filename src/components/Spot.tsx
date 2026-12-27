import type { KeyboardEvent, ReactNode } from 'react'

/** Something in a picture that can be tapped, or reached with Tab and Enter. */
export function Spot({ x, y, r = 32, label, onPick, onFocus, children }: { x: number; y: number; r?: number; label: string; onPick: () => void; onFocus?: () => void; children: ReactNode }) {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    onPick()
  }
  return (
    <g transform={`translate(${x} ${y})`} className="spot" role="button" tabIndex={0} aria-label={label} onClick={onPick} onKeyDown={onKeyDown} onFocus={onFocus}>
      <circle className="spot-ring" r={r} />
      {children}
    </g>
  )
}
