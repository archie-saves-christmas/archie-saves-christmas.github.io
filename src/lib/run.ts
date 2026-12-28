/** Rules of Archie's run home in chapter 3: three lanes, and things on the way. Distances are in metres, times in ms. */
export type Thing = 'hole' | 'tree' | 'snow'
export interface Row { at: number; things: (Thing | null)[] }
export interface Course { rows: Row[]; length: number }
export interface Level { rows: number; gap: number; speed: number; topSpeed: number; bumps: number; hard: boolean }
export interface Run { way: number; lane: number; next: number; jump: number | null; hits: number; dazed: number }

/** In the story nothing can go wrong: Archie stumbles and runs on. In the challenge the third bump ends the run. */
export const EASY: Level = { rows: 12, gap: 18, speed: 10, topSpeed: 10, bumps: Infinity, hard: false }
export const HARD: Level = { rows: 70, gap: 13.5, speed: 15, topSpeed: 24, bumps: 3, hard: true }

export const JUMP = 560
const DAZED = 900
const FIRST = 32
const pick = <T,>(list: T[], random: () => number) => list[Math.floor(random() * list.length)]

export function layCourse(level: Level, random: () => number = Math.random): Course {
  const rows: Row[] = []
  // The way through never moves by more than one lane from row to row, and never needs two jumps in a row.
  let open = 1
  let stayed = 0
  let jumped = false
  for (let i = 0; i < level.rows; i++) {
    const at = FIRST + i * level.gap
    if (!level.hard) {
      const lane = Math.floor(random() * 3)
      rows.push({ at, things: [0, 1, 2].map((l) => (l === lane ? pick<Thing>(['hole', 'tree'], random) : null)) })
      continue
    }
    const lane = pick([open - 1, open, open + 1].filter((l) => l >= 0 && l <= 2 && (l !== open || stayed < 1)), random)
    stayed = lane === open ? stayed + 1 : 0
    open = lane
    jumped = !jumped && random() < 0.35
    rows.push({ at, things: [0, 1, 2].map((l) => (l === open ? (jumped ? 'snow' : null) : random() < 0.9 ? pick<Thing>(['hole', 'tree', 'tree'], random) : null)) })
  }
  return { rows, length: FIRST + level.rows * level.gap + 12 }
}

export const startRun = (): Run => ({ way: 0, lane: 1, next: 0, jump: null, hits: 0, dazed: 0 })
export const toLane = (run: Run, lane: number): Run => ({ ...run, lane: Math.max(0, Math.min(2, lane)) })
export const leap = (run: Run): Run => (run.jump === null ? { ...run, jump: 0 } : run)

/** Archie flies over piles of snow and holes, but not over trees. */
const clears = (run: Run, thing: Thing) => thing !== 'tree' && run.jump !== null && run.jump > 40 && run.jump < JUMP - 40

export function advance(run: Run, course: Course, level: Level, ms: number): Run {
  const speed = (level.speed + (level.topSpeed - level.speed) * Math.min(run.way / course.length, 1)) * (run.dazed ? 0.6 : 1)
  const jump = run.jump === null || run.jump + ms >= JUMP ? null : run.jump + ms
  const next: Run = { ...run, way: run.way + (speed * ms) / 1000, jump, dazed: Math.max(0, run.dazed - ms) }
  while (course.rows[next.next]?.at <= next.way) {
    const thing = course.rows[next.next].things[next.lane]
    if (thing && !next.dazed && !clears(next, thing)) {
      next.hits += 1
      next.dazed = DAZED
    }
    next.next += 1
  }
  return next
}
