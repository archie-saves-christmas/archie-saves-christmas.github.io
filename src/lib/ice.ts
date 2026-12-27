export type Cell = readonly [x: number, y: number]
export type Direction = 'left' | 'up' | 'down' | 'right'

export const STEP: Record<Direction, Cell> = { left: [-1, 0], up: [0, -1], down: [0, 1], right: [1, 0] }

/** Maps of the frozen pond: A = Archie, P = the page to fetch, # = something to bump into. */
export const PONDS = [
  ['..#..#', '.....#', '.#....', '.A....', '..P...', '...##.'],
  ['.#..#.', '...##.', '...#.P', '..#..#', '.A....', '...#..'],
  ['..A#..', '#.....', '..#...', '#..P#.', '...##.', '....##'],
]

export function find(pond: string[], sign: string): Cell {
  const y = pond.findIndex((row) => row.includes(sign))
  return [pond[y].indexOf(sign), y]
}

/** Archie slides until something stops him. Returns where he ends and whether he slid over the page. */
export function slide(pond: string[], [x, y]: Cell, direction: Direction): { end: Cell; found: boolean } {
  const [dx, dy] = STEP[direction]
  let found = false
  for (;;) {
    const next = pond[y + dy]?.[x + dx]
    if (next === undefined || next === '#') return { end: [x, y], found }
    x += dx
    y += dy
    if (next === 'P') found = true
  }
}
