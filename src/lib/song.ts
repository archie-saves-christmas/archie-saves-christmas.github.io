/** The music tiles of chapter 5. The tune is Jingle Bells by James Pierpont, from 1857. */
export interface SongLevel {
  lanes: number
  /** Length of a quarter note in ms, at the start and at the end of the song. */
  beat: [from: number, to: number]
  /** How long before and after the right moment a tile can be tapped, in ms. */
  early: number
  late: number
  /** So many misses end the song. */
  misses: number
  /** Whether the song waits for her. Then nothing can go wrong. */
  waits: boolean
}
export const SLOW: SongLevel = { lanes: 3, beat: [640, 640], early: 520, late: Infinity, misses: Infinity, waits: true }
export const FAST: SongLevel = { lanes: 4, beat: [540, 400], early: 330, late: 260, misses: 3, waits: false }

/** Time before the first note. */
export const LEAD = 2400

const HERTZ: Record<string, number> = { g: 392, A: 440, B: 493.88, C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99, a: 880 }
// Each note and its length in quarters, a quarter if there is no number.
const VERSE = 'g E D C g3 g.5 g.5 g E D C A4 A F E D B4 G G F D E4 g E D C g4 g E D C A3 A A F E D G G G G a G F D C2 G2'
const START = 'E E E2 E E E2 E G C1.5 D.5 E4 F F F1.5 F.5 F E E E.5 E.5'
const CHORUS = `${START} E D D E D2 G2 ${START} G G F D C4`
const read = (text: string) => text.split(' ').map((note) => ({ hertz: HERTZ[note[0]], beats: Number(note.slice(1) || 1) }))

export interface Note { at: number; length: number; lane: number; hertz: number }

/** Puts the tune on the lanes. The slow song follows the pitch; in the fast one the lanes are drawn by lot. */
export function layOut(level: SongLevel, random: () => number = Math.random): Note[] {
  const tune = read(level.waits ? `${START} G G F D C4` : `${VERSE} ${CHORUS}`)
  const total = tune.reduce((sum, { beats }) => sum + beats, 0)
  const [from, to] = level.beat
  const time = (beat: number) => from * beat + ((to - from) * beat * beat) / (2 * total)
  let beat = 0
  let lane = -1
  let gap = 4
  return tune.map(({ hertz, beats }) => {
    if (level.waits) lane = hertz < 600 ? 0 : hertz < 750 ? 1 : 2
    else {
      // Quick notes never come twice in the same lane.
      const free = Array.from({ length: level.lanes }, (_, i) => i).filter((i) => i !== lane || gap > 1)
      lane = free[Math.floor(random() * free.length)]
    }
    const note = { at: time(beat), length: time(beat + beats) - time(beat), lane, hertz }
    beat += beats
    gap = beats
    return note
  })
}

/** What became of each note so far, the time in ms and the number of misses. */
export interface Performance { time: number; marks: ('played' | 'missed' | undefined)[]; misses: number }
export const startSong = (): Performance => ({ time: -LEAD, marks: [], misses: 0 })

const firstOpen = (notes: Note[], now: Performance) => notes.findIndex((_, i) => !now.marks[i])
const mark = (now: Performance, index: number, as: 'played' | 'missed') => {
  const marks = [...now.marks]
  marks[index] = as
  return marks
}

export function advanceSong(notes: Note[], level: SongLevel, now: Performance, ms: number): Performance {
  let next = { ...now, time: now.time + ms }
  for (;;) {
    const open = firstOpen(notes, next)
    if (open < 0) return next
    if (level.waits) return { ...next, time: Math.min(next.time, notes[open].at) }
    if (next.time <= notes[open].at + level.late) return next
    next = { ...next, marks: mark(next, open, 'missed'), misses: next.misses + 1 }
  }
}

/** A tap on a lane. It plays the tile that is due there. If there is none, but another lane is due, that is a miss. */
export function tapLane(notes: Note[], level: SongLevel, now: Performance, lane: number): { now: Performance; played?: Note } {
  const due = notes.map((_, i) => i).filter((i) => !now.marks[i] && notes[i].at - now.time <= level.early)
  const hit = due.find((i) => notes[i].lane === lane)
  // The song that waits is played strictly in order.
  if (hit !== undefined && (!level.waits || hit === due[0])) return { now: { ...now, marks: mark(now, hit, 'played') }, played: notes[hit] }
  return { now: due.length && !level.waits ? { ...now, misses: now.misses + 1 } : now }
}

export const isOver = (notes: Note[], now: Performance) => firstOpen(notes, now) < 0 && now.time > notes[notes.length - 1].at + 900
