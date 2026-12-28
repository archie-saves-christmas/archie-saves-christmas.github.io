/** The star of chapter 2 has five points in a ring. Each one counts its quarter turns, and is right after full circles. */
const POINTS = 5

export const isMended = (turns: number[]) => turns.every((turn) => turn % 4 === 0)

/** A quarter turn. When the pieces are tangled, both neighbours turn along. */
export function turnPiece(turns: number[], index: number, tangled: boolean): number[] {
  return turns.map((turn, i) => {
    const distance = (i - index + POINTS) % POINTS
    return distance === 0 || (tangled && (distance === 1 || distance === POINTS - 1)) ? turn + 1 : turn
  })
}

/**
 * A random start for the tangled star. Every position can be solved, in only one way apart from the order of the taps.
 * Here that way needs each piece at least once and nine taps or more, and no piece looks right at first.
 */
export function tangledStart(random: () => number = Math.random): number[] {
  for (;;) {
    const taps = Array.from({ length: POINTS }, () => 1 + Math.floor(random() * 3))
    // Turning on from here by exactly these taps ends in full circles.
    const start = taps.map((own, i) => (12 - own - taps[(i + 1) % POINTS] - taps[(i + POINTS - 1) % POINTS]) % 4)
    if (taps.reduce((sum, n) => sum + n) >= 9 && start.every((turn) => turn !== 0)) return start
  }
}
