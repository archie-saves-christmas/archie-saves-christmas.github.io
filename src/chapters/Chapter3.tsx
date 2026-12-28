import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import type { ChapterProps } from '.'
import { useGame } from '../app/game'
import { ArchieHead } from '../art/Archie'
import { Fir } from '../art/Backdrop'
import { Story, type Beat } from '../components/Story'
import { Success } from '../components/Success'
import type { TextKey } from '../i18n/en'
import { find, PONDS, slide, type Cell, type Direction } from '../lib/ice'
import { RunHome } from './RunHome'

const STORY: Beat[] = [
  { place: 'porch', pose: 'sniff', text: 'c3s1' },
  { place: 'porch', pose: 'stand', text: 'c3s2' },
]
const FOUND: TextKey[] = ['c3one', 'c3two', 'c3three']
const DIRECTIONS: [Direction, string][] = [['left', 'M15 4L7 12L15 20'], ['up', 'M4 15L12 7L20 15'], ['down', 'M4 9L12 17L20 9'], ['right', 'M9 4L17 12L9 20']]
const SIZE = 60

export default function Chapter3({ onExit, challenge }: ChapterProps) {
  return challenge ? <Challenge onExit={onExit} /> : <Adventure onExit={onExit} />
}

/** Only the way home, but longer, faster and with piles of snow. */
function Challenge({ onExit }: ChapterProps) {
  const { completeChallenge } = useGame()
  const [solved, setSolved] = useState(false)
  const done = useCallback(() => { completeChallenge(3); setSolved(true) }, [completeChallenge])
  if (!solved) return <RunHome hard onDone={done} />
  return <Success text="x3end" button="back" onExit={onExit} />
}

function Adventure({ onExit }: ChapterProps) {
  const { save, complete } = useGame()
  const [step, setStep] = useState<'story' | 'ice' | 'run' | 'end'>('story')
  const [level, setLevel] = useState(() => Math.min(save.chapterProgress[3]?.length ?? 0, PONDS.length - 1))
  const allPages = (save.chapterProgress[3]?.length ?? 0) >= PONDS.length
  const atHome = useCallback(() => { complete(3); setStep('end') }, [complete])
  if (step === 'story') return <Story beats={STORY} onDone={() => setStep(allPages ? 'run' : 'ice')} />
  if (step === 'run') return <RunHome onDone={atHome} />
  if (step === 'end') return <Success text="c3end" tease="c3tease" onExit={onExit} />
  const next = () => {
    if (level + 1 < PONDS.length) return setLevel(level + 1)
    setStep('run')
  }
  return <Pond key={level} level={level} onDone={next} />
}

function Pond({ level, onDone }: { level: number; onDone: () => void }) {
  const { t, play, addProgress } = useGame()
  const pond = PONDS[level]
  const start = find(pond, 'A')
  const page = find(pond, 'P')
  const [archie, setArchie] = useState<Cell>(start)
  const [found, setFound] = useState(false)
  const [text, setText] = useState<TextKey>('c3play')
  const touch = useRef<Cell | null>(null)

  const go = (direction: Direction) => {
    if (found) return
    const result = slide(pond, archie, direction)
    if (result.found) {
      // Stop on the page, so that the picture shows what happened.
      setArchie(page)
      setFound(true)
      setText(FOUND[level])
      play('found')
      addProgress(3, String(level))
      return
    }
    const stuck = result.end[0] === archie[0] && result.end[1] === archie[1]
    play(stuck ? 'silly' : 'tap')
    setText(stuck ? 'c3bump' : 'c3play')
    setArchie(result.end)
  }

  const latest = useRef(go)
  useEffect(() => {
    latest.current = go
  })
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const direction = ({ ArrowLeft: 'left', ArrowUp: 'up', ArrowDown: 'down', ArrowRight: 'right' } as Record<string, Direction>)[event.key]
      if (!direction || document.querySelector('dialog[open]')) return
      event.preventDefault()
      latest.current(direction)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const swipe = (event: PointerEvent) => {
    if (!touch.current) return
    const [dx, dy] = [event.clientX - touch.current[0], event.clientY - touch.current[1]]
    touch.current = null
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return
    go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up')
  }
  const at = ([x, y]: Cell) => `translate(${x * SIZE + SIZE / 2} ${y * SIZE + SIZE / 2})`

  return (
    <main className="chapter">
      <div className="stage stage-ice">
        <svg viewBox="-14 -14 388 388" className="scene swipe" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); touch.current = [e.clientX, e.clientY] }} onPointerUp={swipe}>
          <rect x="-8" y="-8" width="376" height="376" rx="34" fill="#fff" />
          <rect width="360" height="360" rx="26" fill="#bfe3f3" />
          <path d="M40 70L96 40M58 92L88 76M250 300L318 262M270 322L300 304M210 60L240 44M60 270L104 246" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".8" />
          {pond.flatMap((row, y) => [...row].map((sign, x) => sign === '#' && (
            <g key={`${x}${y}`} transform={at([x, y])}>
              {(x + y) % 2 ? <Fir x={0} y={26} s={0.38} /> : <><path d="M-26 22Q-28-4-12-10Q-6-26 8-18Q26-14 26 22Z" fill="#fff" stroke="#8fb4cd" strokeWidth="3" /><path d="M-12 6Q-8-2 0-2" fill="none" stroke="#cfe2ee" strokeWidth="4" strokeLinecap="round" /></>}
            </g>
          )))}
          {!found && (
            <g transform={at(page)} className="page">
              <path d="M-15-20H9L17-12V20H-15Z" fill="#fff8e8" stroke="#4b2f1f" strokeWidth="3" strokeLinejoin="round" />
              <path d="M-8-9H4M-8 0H10M-8 9H10" stroke="#b52f2b" strokeWidth="3" strokeLinecap="round" />
            </g>
          )}
          <g className="slider" style={{ transform: `translate(${archie[0] * SIZE + 30}px, ${archie[1] * SIZE + 34}px)` }}>
            <g transform="scale(.27)"><g className="archie"><ArchieHead eyes={found ? 'happy' : 'wide'} mouth={found ? 'smile' : 'calm'} /></g></g>
          </g>
        </svg>
      </div>
      <div className="panel">
        <p aria-live="polite">{t(text)}</p>
        <div className="panel-foot">
          <span className="count">{t('found', { n: level + (found ? 1 : 0), total: PONDS.length })}</span>
          {found ? <button className="button" onClick={onDone}>{t('next')}</button> : (
            <span className="arrows">
              {DIRECTIONS.map(([direction, path]) => (
                <button key={direction} className="round dark" aria-label={t(direction)} onClick={() => go(direction)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={path} /></svg></button>
              ))}
            </span>
          )}
        </div>
        {!found && <button className="link" onClick={() => { setArchie(start); setText('c3play') }}>{t('startOver')}</button>}
      </div>
    </main>
  )
}
