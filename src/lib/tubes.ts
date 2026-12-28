/** Sorting sugar balls in tubes, for chapter 4. A tube lists the colours of its balls, from the bottom up. */
export const HEIGHT = 4
export type Tubes = number[][]
/** The number of moves is the least that the way found by solve() must take, so that no puzzle is over at once. */
export interface SortLevel { colours: number; empty: number; moves: number }

export const SIMPLE: SortLevel = { colours: 3, empty: 2, moves: 7 }
export const TRICKY: SortLevel = { colours: 9, empty: 2, moves: 32 }

const oneColour = (tube: number[]) => tube.every((ball) => ball === tube[0])
export const isFull = (tube: number[]) => tube.length === HEIGHT && oneColour(tube)
export const isSorted = (tubes: Tubes) => tubes.every((tube) => tube.length === 0 || isFull(tube))

/** How many balls would move: all of the same colour on top, as far as there is room. They only go onto their own colour or into an empty tube. */
export function movable(tubes: Tubes, from: number, to: number): number {
  const [source, target] = [tubes[from], tubes[to]]
  const ball = source.at(-1)
  if (from === to || ball === undefined || (target.length > 0 && target.at(-1) !== ball)) return 0
  let same = 0
  while (source[source.length - 1 - same] === ball) same++
  return Math.min(same, HEIGHT - target.length)
}

export function pour(tubes: Tubes, from: number, to: number): Tubes {
  const count = movable(tubes, from, to)
  if (!count) return tubes
  const balls = tubes[from].slice(-count)
  return tubes.map((tube, i) => (i === from ? tube.slice(0, -count) : i === to ? [...tube, ...balls] : tube))
}

/** Moves that change something. Pouring a tube of a single colour into an empty one does not. */
function usefulMoves(tubes: Tubes): [from: number, to: number][] {
  const moves: [number, number][] = []
  tubes.forEach((source, from) => {
    if (isFull(source)) return
    let triedEmpty = oneColour(source)
    tubes.forEach((target, to) => {
      if (!movable(tubes, from, to)) return
      if (target.length === 0) {
        if (triedEmpty) return
        triedEmpty = true
      }
      moves.push([from, to])
    })
  })
  return moves
}
export const isStuck = (tubes: Tubes) => !isSorted(tubes) && usefulMoves(tubes).length === 0

/** Looks for a way to sort the tubes, not always the shortest one. It is sure that there is none if it did not run out of patience. */
function explore(tubes: Tubes, patience: number): { path: [from: number, to: number][] | null; sure: boolean } {
  const seen = new Set<string>()
  const path: [number, number][] = []
  const search = (now: Tubes): boolean => {
    if (isSorted(now)) return true
    const key = now.map((tube) => tube.join('.')).sort().join('|')
    if (seen.has(key) || seen.size >= patience) return false
    seen.add(key)
    // Onto the same colour first, because that never uses up an empty tube.
    for (const move of usefulMoves(now).sort((a, b) => Number(!now[a[1]].length) - Number(!now[b[1]].length))) {
      path.push(move)
      if (search(pour(now, ...move))) return true
      path.pop()
    }
    return false
  }
  const found = search(tubes)
  return { path: found ? path : null, sure: found || seen.size < patience }
}

export const solve = (tubes: Tubes, patience = 20000) => explore(tubes, patience).path

/** Whether the tubes cannot be sorted any more, whatever she does. In doubt it says no. */
export function isDeadEnd(tubes: Tubes): boolean {
  const { path, sure } = explore(tubes, 50000)
  return !path && sure
}

/** Random tubes that can be sorted, and in which nothing is finished yet. */
export function fillTubes({ colours, empty, moves }: SortLevel, random: () => number = Math.random): Tubes {
  for (;;) {
    const balls = Array.from({ length: colours * HEIGHT }, (_, i) => i % colours)
    for (let i = balls.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      ;[balls[i], balls[j]] = [balls[j], balls[i]]
    }
    const tubes = Array.from({ length: colours + empty }, (_, i) => balls.slice(i * HEIGHT, (i + 1) * HEIGHT))
    if (!tubes.some(isFull) && (solve(tubes)?.length ?? 0) >= moves) return tubes
  }
}
