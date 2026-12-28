/** Rules of the shootout in chapter 7. All positions are in the 400 by 360 picture. */
export const TARGETS = [128, 200, 272] as const
export const SHOOTERS = 5

const MIDDLE = 200
const SWING = 72
const REACH = 38

/** Where Khimik's goalkeeper stands after a number of milliseconds. After every lost match he is a little slower. */
export function goalieAt(ms: number, losses: number): number {
  const lap = 2600 + Math.min(losses, 5) * 500
  return MIDDLE + Math.sin((ms / lap) * Math.PI * 2) * SWING
}

export const isSaved = (target: number, goalie: number) => Math.abs(TARGETS[target] - goalie) < REACH

/** How long Khimik's shot takes. Later shooters are faster, and a lost match makes all of them slower. */
export const shotTime = (shooter: number, losses: number) => Math.max(1200 - shooter * 60, 900) + Math.min(losses, 5) * 200

export type Team = 'sokol' | 'khimik'
const goals = (shots: boolean[]) => shots.filter(Boolean).length

/**
 * Who has won, if anybody. True is a goal. Five shooters each, and it ends as soon as the other team cannot
 * catch up any more. If it is level after five, it goes on in pairs until one team leads.
 */
export function winner(sokol: boolean[], khimik: boolean[]): Team | null {
  const lead = goals(sokol) - goals(khimik)
  if (Math.max(sokol.length, khimik.length) > SHOOTERS) {
    if (sokol.length !== khimik.length || lead === 0) return null
    return lead > 0 ? 'sokol' : 'khimik'
  }
  if (lead > SHOOTERS - khimik.length) return 'sokol'
  if (-lead > SHOOTERS - sokol.length) return 'khimik'
  return null
}
