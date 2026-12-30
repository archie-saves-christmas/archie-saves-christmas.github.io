import { useEffect, useRef, useState } from 'react'
import { useGame } from '../app/game'
import { ArchieFigure, type ArchiePose } from '../art/Archie'
import { ITEMS } from '../art/Items'
import { Hearts } from '../art/shapes'
import { NextButton } from '../components/NextButton'
import { advanceSong, FAST, isOver, layOut, LEAD, SLOW, startSong, tapLane } from '../lib/song'

// The picture is 400 by 430. A tile has to be tapped when its lower edge reaches the bells.
const LINE = 296
// The keys by their place on the keyboard, so that they work with every layout. The numbers work, too.
const KEYS = ['D', 'F', 'J', 'K']
const COLOURS = ['#c9342f', '#e09a1f', '#2f8a68', '#3f74b8']

/** Jingle Bells on falling tiles. The slow song waits for every note; in the fast one three misses end it. */
export function MusicTiles({ hard = false, onDone }: { hard?: boolean; onDone: () => void }) {
  const { t, note, play } = useGame()
  const level = hard ? FAST : SLOW
  const speed = hard ? 0.17 : 0.125
  const [phase, setPhase] = useState<'ready' | 'playing' | 'lost' | 'done'>('ready')
  const [notes, setNotes] = useState(() => layOut(level))
  const [song, setSong] = useState(startSong)
  const [rung, setRung] = useState<{ lane: number; hit: boolean; count: number }>({ lane: -1, hit: false, count: 0 })
  // The loop and the taps share the newest state here, because taps come between two pictures.
  const live = useRef(song)

  useEffect(() => {
    if (phase !== 'playing') return
    let frame = 0
    let last = 0
    const tick = (now: number) => {
      // Never jump far after the phone was locked, and stand still while the settings are open.
      const step = last && !document.querySelector('dialog[open]') ? Math.min(now - last, 50) : 0
      last = now
      const before = live.current
      const next = advanceSong(notes, level, before, step)
      live.current = next
      setSong(next)
      if (next.misses > before.misses) play('silly')
      if (next.misses >= level.misses) return setPhase('lost')
      if (isOver(notes, next)) {
        play('success')
        return setPhase('done')
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [phase, notes, level, play])

  const tap = (lane: number) => {
    if (phase !== 'playing' || lane >= level.lanes) return
    const before = live.current
    const { now, played } = tapLane(notes, level, before, lane)
    live.current = now
    if (played) note(played.hertz)
    else if (now.misses > before.misses) play('silly')
    setRung(({ count }) => ({ lane, hit: Boolean(played), count: count + 1 }))
    if (now.misses >= level.misses) {
      setSong(now)
      setPhase('lost')
    }
  }
  const keys = useRef(tap)
  useEffect(() => {
    keys.current = tap
  })
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const lane = KEYS.findIndex((key, i) => [`Key${key}`, `Digit${i + 1}`, `Numpad${i + 1}`].includes(event.code))
      if (lane < 0 || event.repeat || event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return
      keys.current(lane)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const start = () => {
    if (phase === 'lost') setNotes(layOut(level))
    live.current = startSong()
    setSong(live.current)
    setPhase('playing')
    play('tap')
  }

  const width = 400 / level.lanes
  const end = notes[notes.length - 1].at
  const waiting = level.waits && notes.findIndex((n, i) => !song.marks[i] && n.at <= song.time)
  const pose: ArchiePose = phase === 'done' ? 'petted' : phase === 'lost' ? 'sad' : phase === 'playing' && song.time > -300 ? 'discover' : 'sit'
  return (
    <main className="chapter">
      <div className="stage stage-tiles">
        <svg viewBox="0 0 400 430" className="scene" data-time={Math.round(song.time)} data-misses={song.misses}>
          <rect width="400" height="430" fill="#22335c" />
          {Array.from({ length: level.lanes }, (_, i) => <rect key={i} x={i * width} width={width} height={LINE} fill={i % 2 ? '#2b3e6c' : '#263763'} />)}
          {phase !== 'ready' && notes.map((n, i) => {
            const bottom = LINE - (n.at - song.time) * speed
            const height = Math.min(n.length * speed - 6, 150)
            if (bottom < 0 || bottom - height > 430 || song.marks[i] === 'played') return null
            return <rect key={i} data-lane={n.lane} data-at={Math.round(n.at)} className={waiting === i ? 'waiting' : undefined} x={n.lane * width + 7} y={bottom - height} width={width - 14} height={height} rx="12" fill={song.marks[i] ? '#6a7391' : COLOURS[n.lane]} stroke="#fff8e8" strokeWidth="3" />
          })}
          <rect y={LINE} width="400" height="134" fill="#e6eef8" />
          <path d={`M0 ${LINE}H400`} stroke="#fff" strokeWidth="6" />
          {Array.from({ length: level.lanes }, (_, i) => (
            <g key={i} transform={`translate(${(i + 0.5) * width} ${LINE + 12})`}>
              {rung.lane === i && rung.hit && <circle key={rung.count} className="chime" r="44" fill="#ffe89a" />}
              <circle r="33" fill="#fff8e8" stroke={COLOURS[i]} strokeWidth="5" />
              <g transform="scale(.72)"><g key={rung.lane === i ? rung.count : 0} className={`bell${rung.lane === i && rung.hit ? ' ringing' : ''}`}>{ITEMS.bell}</g></g>
            </g>
          ))}
          <g transform="translate(200 402) scale(.24)"><ArchieFigure pose={pose} hat /></g>
          {Array.from({ length: level.lanes }, (_, i) => (
            <g key={i} className="key" transform={`translate(${(i + 0.5) * width + (i < level.lanes / 2 ? -30 : 30)} ${LINE + 38})`}>
              <rect x="-14" y="-14" width="28" height="28" rx="7" fill="#fff" stroke="#4b2f1f" strokeWidth="2.5" /><text y="7" textAnchor="middle" fontSize="19" fontWeight="800" fill="#4b2f1f">{KEYS[i]}</text>
            </g>
          ))}
          <rect width="400" height="34" fill="#22335c" />
          <rect x="20" y="12" width={hard ? 250 : 360} height="10" rx="5" fill="#101a36" />
          <rect x="20" y="12" width={(hard ? 250 : 360) * Math.min(1, Math.max(0, (song.time + LEAD) / (end + LEAD)))} height="10" rx="5" fill="#f6c344" />
          {hard && <Hearts left={level.misses - song.misses} of={level.misses} x={374} y={20} />}
          {Array.from({ length: level.lanes }, (_, i) => <rect key={i} className="lane" x={i * width} width={width} height="430" fill="transparent" role="button" aria-label={t('c5bell', { n: i + 1 })} onPointerDown={() => tap(i)} />)}
        </svg>
      </div>
      <div className="panel">
        <p aria-live="polite">{t(phase === 'lost' ? 'songLost' : phase === 'done' ? 'songDone' : hard ? 'songFast' : 'c5tiles')}</p>
        {(phase === 'ready' || phase === 'lost') && <NextButton focus label={t(phase === 'lost' ? 'runAgain' : 'songStart')} onClick={start} />}
        {phase === 'done' && <NextButton focus label={t('next')} onClick={onDone} />}
      </div>
    </main>
  )
}
