/** Rules of the little hockey game. All positions are in the 400 by 360 picture. */
export const TARGETS = [128, 200, 272] as const
export const WIN = 3

const MIDDLE = 200
const SWING = 72
const REACH = 38

/** Where the goalkeeper stands after a number of milliseconds. He gets slower with every shot he stops, so that nobody gets stuck. */
export function goalieAt(ms: number, saves: number): number {
  const lap = 2600 + Math.min(saves, 6) * 500
  return MIDDLE + Math.sin((ms / lap) * Math.PI * 2) * SWING
}

export const isSaved = (target: number, goalie: number) => Math.abs(TARGETS[target] - goalie) < REACH

/** Khimik can never win: before the deciding goal, Archie is suddenly everywhere. */
export const archieHolds = (shot: number, archie: number, khimik: number) => shot === archie || khimik >= WIN - 1
