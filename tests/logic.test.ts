import { goalieAt, isSaved, winner } from '../src/lib/hockey'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CHAPTERS } from '../src/config/campaign'
import { de } from '../src/i18n/de'
import { en, type TextKey } from '../src/i18n/en'
import { ru } from '../src/i18n/ru'
import { translate } from '../src/i18n/translate'
import { formatUnlockDate, isAvailable, nextUnlock, unlockTime } from '../src/lib/dateLogic'
import { emptySave, loadSave, parseSave, STORAGE_KEY, writeSave } from '../src/lib/storage'
import { find, PONDS, slide, STEP, type Cell, type Direction } from '../src/lib/ice'
import { countLamps, growCircuit, isLit, LARGE, makeCircuit, powered, SMALL, turnTile } from '../src/lib/circuit'
import { advanceSong, FAST, isOver, layOut, SLOW, startSong, tapLane } from '../src/lib/song'
import { fillTubes, HEIGHT, isDeadEnd, isFull, isSorted, isStuck, movable, pour, SIMPLE, solve, TRICKY } from '../src/lib/tubes'
import { isMended, tangledStart, turnPiece } from '../src/lib/star'
import { advance, EASY, HARD, JUMP, layCourse, leap, startRun, toLane, type Course, type Level, type Run } from '../src/lib/run'
import { shuffled } from '../src/lib/shuffle'
import { readTestTime } from '../src/lib/testClock'

const openAt = (iso: string) => CHAPTERS.filter((chapter) => isAvailable(chapter, Date.parse(iso)))

describe('unlock dates', () => {
  it('opens each chapter exactly at midnight UTC', () => {
    expect(openAt('2026-12-31T23:59:59.999Z')).toEqual([])
    expect(openAt('2027-01-01T00:00:00.000Z')).toEqual([1])
    expect(openAt('2027-01-03T23:59:59.999Z')).toEqual([1, 2, 3])
    expect(openAt('2027-01-04T00:00:00.000Z')).toEqual([1, 2, 3, 4])
    expect(openAt('2027-01-07T00:00:00.000Z')).toEqual([...CHAPTERS])
  })
  it('depends on the instant, not on the local time zone', () => {
    expect(openAt('2027-01-01T01:00:00+01:00')).toEqual([1])
    expect(openAt('2027-01-01T01:00:00+03:00')).toEqual([])
    expect(formatUnlockDate(1, 'en-US')).toBe('January 1')
    expect(formatUnlockDate(3, 'ru-RU')).toBe('3 января')
    expect(formatUnlockDate(3, 'de-DE')).toBe('3. Januar')
  })
  it('works for other years, leap years included', () => {
    expect(unlockTime(7, 2028)).toBe(Date.parse('2028-01-07T00:00:00Z'))
    expect(isAvailable(1, Date.parse('2027-06-01T00:00:00Z'), 2028)).toBe(false)
  })
  it('knows the next unlock', () => {
    expect(nextUnlock(Date.parse('2027-01-02T12:00:00Z'))).toBe(unlockTime(3))
    expect(nextUnlock(Date.parse('2027-01-07T00:00:00Z'))).toBeNull()
  })
  it('reads the test clock as UTC', () => {
    expect(readTestTime('?now=2027-01-03')).toBe(unlockTime(3))
    expect(readTestTime('?now=2027-01-02T23:59:58')).toBe(unlockTime(3) - 2000)
    expect(readTestTime('?now=soon')).toBeNull()
    expect(readTestTime('')).toBeNull()
  })
})

describe('storage', () => {
  beforeEach(() => window.localStorage.clear())
  afterEach(() => vi.restoreAllMocks())

  it('starts in Moomin with sound', () => {
    expect(loadSave().settings).toEqual({ soundEnabled: true, language: 'moomin' })
  })
  it('keeps what was saved', () => {
    const save = { ...emptySave(), completedChapters: [1 as const], chapterProgress: { 2: ['a'] }, settings: { soundEnabled: false, language: 'ru' as const } }
    writeSave(save)
    expect(loadSave()).toEqual(save)
  })
  it('survives broken or unknown data', () => {
    for (const raw of ['{', 'null', '[]', '"x"', '{"schemaVersion":99}']) expect(parseSave(raw)).toEqual(emptySave())
    const odd = { schemaVersion: 1, campaignYear: 2027, completedChapters: [1, 9, 'x'], revealedLockedChapters: 'no', chapterProgress: { 1: [1, 'paws'] }, settings: { language: 'fr' } }
    expect(parseSave(JSON.stringify(odd))).toEqual({ ...emptySave(), completedChapters: [1], chapterProgress: { 1: ['paws'] } })
  })
  it('reads saves from before the challenges', () => {
    const { completedChallenges: _, ...old } = { ...emptySave(), completedChapters: [1 as const] }
    expect(parseSave(JSON.stringify(old))).toEqual({ ...emptySave(), completedChapters: [1] })
    expect(parseSave(JSON.stringify({ ...old, completedChallenges: [1, 9] })).completedChallenges).toEqual([1])
  })
  it('keeps settings but not progress in a new year', () => {
    const old = { ...emptySave(), campaignYear: 2026, completedChapters: [1], settings: { soundEnabled: false, language: 'de' } }
    expect(parseSave(JSON.stringify(old))).toEqual({ ...emptySave(), settings: old.settings })
  })
  it('does not crash when localStorage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked') })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked') })
    expect(loadSave(STORAGE_KEY)).toEqual(emptySave())
    expect(() => writeSave(emptySave())).not.toThrow()
  })
})

describe('languages', () => {
  it('says moomin only in Moomin', () => {
    expect(translate('moomin', 'greeting')).toBe('Good moomin! How are you moomin?')
    expect(translate('en', 'greeting')).toBe('Good morning! How are you?')
  })
  it('leaves no markup or placeholder behind and uses the same placeholders everywhere', () => {
    const names = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort()
    for (const key of Object.keys(en) as TextKey[]) {
      for (const language of ['moomin', 'en'] as const) {
        const text = translate(language, key, { n: 1, total: 2, date: 'x' })
        expect(text).not.toMatch(/[[\]{}|]/)
        if (language === 'en') expect(text).not.toMatch(/moomin/i)
      }
      expect(names(de[key])).toEqual(names(en[key]))
      expect(names(ru[key])).toEqual(names(en[key]))
    }
  })
})

describe('shuffled letter', () => {
  it('has every piece once and none at its place', () => {
    for (let run = 0; run < 200; run++) {
      const order = shuffled(24)
      expect([...order].sort((a, b) => a - b)).toEqual(Array.from({ length: 24 }, (_, i) => i))
      expect(order.some((piece, place) => piece === place)).toBe(false)
    }
  })
})

describe('tangled star', () => {
  it('can be mended from every position', () => {
    const queue = [[0, 0, 0, 0, 0]]
    const seen = new Set([queue[0].join('')])
    while (queue.length) {
      const turns = queue.pop()!
      for (let i = 0; i < 5; i++) {
        const next = turnPiece(turns, i, true).map((turn) => turn % 4)
        if (!seen.has(next.join(''))) queue.push(next)
        seen.add(next.join(''))
      }
    }
    // Four taps on the same piece undo themselves, so whatever can be reached from the mended star also leads back.
    expect(seen.size).toBe(4 ** 5)
  })
  it('starts far away from the solution', () => {
    for (let run = 0; run < 200; run++) {
      const start = tangledStart()
      expect(start.every((turn) => turn > 0 && turn < 4)).toBe(true)
      const solutions = Array.from({ length: 4 ** 5 }, (_, n) => [0, 1, 2, 3, 4].map((i) => Math.floor(n / 4 ** i) % 4)).filter((taps) =>
        isMended(taps.reduce((turns, times, i) => Array.from({ length: times }).reduce<number[]>((now) => turnPiece(now, i, true), turns), start)))
      expect(solutions).toHaveLength(1)
      expect(solutions[0].reduce((sum, n) => sum + n)).toBeGreaterThanOrEqual(9)
    }
  })
  it('turns a single piece in the story', () => {
    expect(turnPiece([1, 3, 2, 1, 2], 0, false)).toEqual([2, 3, 2, 1, 2])
    expect(turnPiece([1, 3, 2, 1, 2], 0, true)).toEqual([2, 4, 2, 1, 3])
  })
})

describe('frozen ponds', () => {
  const directions = Object.keys(STEP) as Direction[]
  it.each(PONDS.map((pond, i) => [i + 1, pond] as const))('pond %i can be solved from wherever Archie can get to', (_, pond) => {
    const reached = new Map<string, Cell>()
    const queue: Cell[] = [find(pond, 'A')]
    while (queue.length) {
      const cell = queue.pop()!
      if (reached.has(cell.join())) continue
      reached.set(cell.join(), cell)
      for (const direction of directions) {
        const { end, found } = slide(pond, cell, direction)
        if (!found) queue.push(end)
      }
    }
    // Work backwards from the places next to the page until nothing is added any more.
    const solvable = new Set<string>()
    for (let size = -1; size !== solvable.size; ) {
      size = solvable.size
      for (const [key, cell] of reached) {
        if (directions.some((direction) => { const { end, found } = slide(pond, cell, direction); return found || solvable.has(end.join()) })) solvable.add(key)
      }
    }
    expect(solvable.size).toBe(reached.size)
  })
})

describe('way home', () => {
  /** Runs a course in small steps. The player may do one thing every 200 ms, which leaves time to think. */
  const play = (course: Course, level: Level, act: (run: Run) => Run) => {
    let run = startRun()
    for (let ms = 0; run.way < course.length && ms < 200000; ms += 20) {
      if (ms % 200 === 0) run = act(run)
      run = advance(run, course, level, 20)
    }
    return run
  }
  it('lets a careful player through every hard course without a bump', () => {
    for (let i = 0; i < 300; i++) {
      const course = layCourse(HARD)
      // Work backwards: a lane is good if it is free or snow, and a good lane of the next row is at most one lane away.
      const good: boolean[][] = []
      for (let n = course.rows.length - 1; n >= 0; n--) {
        good[n] = [0, 1, 2].map((lane) => {
          const thing = course.rows[n].things[lane]
          return (!thing || thing === 'snow') && (!good[n + 1] || good[n + 1].some((ok, next) => ok && Math.abs(next - lane) <= 1))
        })
      }
      const run = play(course, HARD, (now) => {
        const row = course.rows[now.next]
        if (!row) return now
        const lane = [now.lane, now.lane - 1, now.lane + 1].find((l) => good[now.next][l])!
        expect(lane).toBeDefined()
        if (lane !== now.lane) return toLane(now, lane)
        const wait = ((row.at - now.way) / HARD.topSpeed) * 1000
        return row.things[lane] === 'snow' && wait < JUMP * 0.55 ? leap(now) : now
      })
      expect(run.hits).toBe(0)
    }
  })
  it('stops whoever does nothing in the challenge, but never in the story', () => {
    for (let i = 0; i < 50; i++) {
      expect(play(layCourse(HARD), HARD, (now) => now).hits).toBeGreaterThanOrEqual(HARD.bumps)
      const easy = layCourse(EASY)
      expect(easy.rows.every((row) => row.things.filter(Boolean).length === 1)).toBe(true)
      expect(play(easy, EASY, (now) => now).way).toBeGreaterThanOrEqual(easy.length)
    }
  })
  it('jumps over snow and holes, but not over trees', () => {
    for (const [thing, hits] of [['snow', 0], ['hole', 0], ['tree', 1]] as const) {
      const course: Course = { rows: [{ at: 3, things: [null, thing, null] }], length: 20 }
      expect(play(course, HARD, (now) => (now.way === 0 ? leap(now) : now)).hits).toBe(hits)
      expect(play(course, HARD, (now) => now).hits).toBe(1)
    }
  })
})

describe('sugar balls', () => {
  it.each([['simple', SIMPLE], ['tricky', TRICKY]] as const)('%s tubes can always be sorted', (_, level) => {
    for (let i = 0; i < 100; i++) {
      const start = fillTubes(level)
      expect(start).toHaveLength(level.colours + level.empty)
      expect(start.flat().sort()).toEqual(Array.from({ length: level.colours * HEIGHT }, (_, n) => Math.floor(n / HEIGHT)))
      expect(start.some(isFull) || isSorted(start) || isStuck(start)).toBe(false)
      const way = solve(start)!
      expect(way.length).toBeGreaterThanOrEqual(level.moves)
      const end = way.reduce((tubes, [from, to]) => {
        expect(movable(tubes, from, to)).toBeGreaterThan(0)
        return pour(tubes, from, to)
      }, start)
      expect(isSorted(end)).toBe(true)
    }
  })
  it('only puts balls onto their own colour or into an empty tube, as far as there is room', () => {
    const tubes = [[1, 0, 0], [2, 0, 0], [1], [], [0, 2, 1, 1]]
    expect(pour(tubes, 0, 1)).toEqual([[1, 0], [2, 0, 0, 0], [1], [], [0, 2, 1, 1]])
    expect(pour(tubes, 0, 3)).toEqual([[1], [2, 0, 0], [1], [0, 0], [0, 2, 1, 1]])
    expect(pour(tubes, 4, 2)).toEqual([[1, 0, 0], [2, 0, 0], [1, 1, 1], [], [0, 2]])
    for (const [from, to] of [[0, 2], [0, 0], [3, 0], [2, 4]]) expect(pour(tubes, from, to)).toBe(tubes)
  })
  it('notices when nothing fits any more', () => {
    expect(isStuck([[0, 1, 0, 1], [1, 0, 1, 0]])).toBe(true)
    expect(isStuck([[0, 0, 0, 0], [1, 1, 1, 1], []])).toBe(false)
    expect(solve([[0, 1, 0, 1], [1, 0, 1, 0]])).toBeNull()
  })
  it('knows a dead end, even if balls can still be moved', () => {
    expect(isDeadEnd([[0, 1, 0, 1], [1, 0, 1, 0]])).toBe(true)
    const moving = [[0, 1, 0, 0], [2, 1, 2, 2], [1, 1, 0], [2]]
    expect(isStuck(moving)).toBe(false)
    expect(isDeadEnd(moving)).toBe(true)
    expect(isDeadEnd([[0, 0, 0, 0], [1, 1, 1, 1], []])).toBe(false)
  })
  it('has no dead ends in the story, whatever she does', () => {
    for (let game = 0; game < 100; game++) {
      let tubes = fillTubes(SIMPLE)
      for (let n = 0; n < 40 && !isSorted(tubes); n++) {
        const moves = tubes.flatMap((_, from) => tubes.map((_, to) => [from, to])).filter(([from, to]) => movable(tubes, from, to))
        const [from, to] = moves[Math.floor(Math.random() * moves.length)]
        tubes = pour(tubes, from, to)
        expect(isDeadEnd(tubes)).toBe(false)
      }
    }
  })
})

describe('music tiles', () => {
  // Plays every note at the right moment, plus the given delay.
  const perform = (level: typeof SLOW, delay: number, skip: (note: number) => boolean = () => false) => {
    const notes = layOut(level)
    let now = startSong()
    for (let frame = 0; frame < 20000 && !isOver(notes, now) && now.misses < level.misses; frame++) {
      now = advanceSong(notes, level, now, 16)
      const due = notes.findIndex((note, i) => !now.marks[i] && now.time >= note.at + (level.waits ? 0 : delay))
      if (due >= 0 && !skip(due)) now = tapLane(notes, level, now, notes[due].lane).now
    }
    return { notes, now }
  }
  it.each([['slow', SLOW], ['fast', FAST]] as const)('the %s song can be played without a miss', (_, level) => {
    for (const delay of [-100, 0, 120]) {
      const { notes, now } = perform(level, delay)
      expect(now.misses).toBe(0)
      expect(notes.every((_, i) => now.marks[i] === 'played')).toBe(true)
    }
  })
  it('waits in the story, and stops after three misses in the challenge', () => {
    expect(perform(SLOW, 0, () => true).now).toMatchObject({ time: 0, misses: 0 })
    expect(perform(FAST, 0, () => true).now.misses).toBe(3)
    expect(perform(FAST, 0, (note) => note === 5).now.misses).toBeGreaterThan(0)
  })
  it('counts a tap on the wrong lane only in the challenge, and never one on empty lanes', () => {
    for (const [level, misses] of [[SLOW, 0], [FAST, 1]] as const) {
      const notes = layOut(level)
      expect(tapLane(notes, level, startSong(), 0).now.misses).toBe(0)
      const now = { ...startSong(), time: notes[0].at }
      expect(tapLane(notes, level, now, (notes[0].lane + 1) % level.lanes).now.misses).toBe(misses)
    }
  })
  it('never asks for two quick notes in the same lane', () => {
    for (let i = 0; i < 50; i++) layOut(FAST).forEach((note, n, all) => expect(n > 0 && note.at - all[n - 1].at < 560 && all[n - 1].length < 300 && note.lane === all[n - 1].lane).toBe(false))
  })
})

describe('circuit', () => {
  it.each([['small', SMALL], ['large', LARGE]] as const)('the %s one always starts dark and can be completed', (_, level) => {
    for (let i = 0; i < 200; i++) {
      const whole = growCircuit(level)
      expect(isLit(whole)).toBe(true)
      expect(powered(whole).size).toBe(level.cols * level.rows)
      const start = makeCircuit(level)
      expect(isLit(start)).toBe(false)
      expect(countLamps(start)).toBeGreaterThanOrEqual(level.lamps)
    }
  })
  it('turns a tile back after four turns and never the socket', () => {
    const start = makeCircuit(LARGE)
    const tile = (start.source + 1) % start.wires.length
    expect([1, 2, 3, 4].reduce((circuit) => turnTile(circuit, tile), start)).toEqual(start)
    expect(turnTile(start, start.source)).toBe(start)
  })
})

describe('hockey', () => {
  it('leaves an open target wherever the goalkeeper stands', () => {
    for (let ms = 0; ms < 20000; ms += 50) expect([0, 1, 2].some((target) => !isSaved(target, goalieAt(ms, 0)))).toBe(true)
  })
  it('can stop every target at some moment', () => {
    for (const target of [0, 1, 2]) expect(Array.from({ length: 60 }, (_, i) => goalieAt(i * 50, 0)).some((x) => isSaved(target, x))).toBe(true)
  })
  const shots = (text: string) => [...text].map((c) => c === 'x')
  it.each([
    ['', '', null],
    ['xxx', '--', null],
    ['xxx', '---', 'sokol'],
    ['---', 'xxx', 'khimik'],
    ['xx---', 'x-x-', null],
    ['xx---', 'x-x-x', 'khimik'],
    ['xx--x', 'x-x--', 'sokol'],
    ['xx---', 'xx---', null],
    ['xx---x', 'xx---', null],
    ['xx---x', 'xx---x', null],
    ['xx---x', 'xx----', 'sokol'],
    ['xx----', 'xx---x', 'khimik'],
  ])('shootout %s against %s: %s', (sokol, khimik, result) => {
    expect(winner(shots(sokol), shots(khimik))).toBe(result)
  })
})
