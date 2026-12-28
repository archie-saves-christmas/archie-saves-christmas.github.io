import { useState } from 'react'
import type { ChapterProps } from '.'
import { useGame } from '../app/game'
import { ArchieFigure, type ArchiePose } from '../art/Archie'
import { Fir } from '../art/Backdrop'
import { PawShape } from '../art/shapes'
import { Spot } from '../components/Spot'
import { Story, type Beat } from '../components/Story'
import { Success } from '../components/Success'
import type { TextKey } from '../i18n/en'
import { shuffled } from '../lib/shuffle'

const STORY: Beat[] = [
  { place: 'home', pose: 'sleep', text: 'c1s1' },
  { place: 'home', pose: 'curious', text: 'c1s2' },
  { place: 'porch', pose: 'discover', text: 'c1s3' },
]
const CLUES = ['paws', 'fur', 'cookie', 'paper'] as const
type Clue = (typeof CLUES)[number]
type Thing = Clue | 'sled' | 'mailbox' | 'tree'
const THINGS: Thing[] = [...CLUES, 'sled', 'mailbox', 'tree']
const line = { stroke: '#4b2f1f', strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

export default function Chapter1({ onExit, challenge }: ChapterProps) {
  return challenge ? <Challenge onExit={onExit} /> : <Adventure onExit={onExit} />
}

/** Every piece of the letter is torn into four, and there is no story. */
function Challenge({ onExit }: ChapterProps) {
  const { completeChallenge } = useGame()
  const [solved, setSolved] = useState(false)
  if (!solved) return <TornLetter small onDone={() => { completeChallenge(1); setSolved(true) }} />
  return <Success text="x1end" button="back" onExit={onExit} />
}

function Adventure({ onExit }: ChapterProps) {
  const { complete } = useGame()
  const [step, setStep] = useState<'story' | 'clues' | 'letter' | 'end'>('story')
  if (step === 'story') return <Story beats={STORY} onDone={() => setStep('clues')} />
  if (step === 'clues') return <Porch onDone={() => setStep('letter')} />
  if (step === 'letter') return <TornLetter onDone={() => { complete(1); setStep('end') }} />
  return <Success text="c1end" tease="c1tease" onExit={onExit} />
}

function Porch({ onDone }: { onDone: () => void }) {
  const { t, play, save, addProgress } = useGame()
  const found = CLUES.filter((clue) => save.chapterProgress[1]?.includes(clue))
  const [text, setText] = useState<TextKey>('c1find')
  const [pose, setPose] = useState<ArchiePose>('sit')
  const all = found.length === CLUES.length

  const pick = (thing: Thing) => {
    const clue = CLUES.find((c) => c === thing)
    setText(`c1${thing}`)
    setPose(clue ? 'discover' : 'curious')
    play(clue ? 'found' : 'silly')
    if (clue) addProgress(1, clue)
  }
  const spot = (thing: Thing, x: number, y: number, r?: number) => ({ x, y, r, label: t('look', { n: THINGS.indexOf(thing) + 1 }), onPick: () => pick(thing) })
  const has = (clue: Clue) => found.includes(clue)

  return (
    <main className="chapter">
      <div className="stage tall">
        <svg viewBox="0 0 400 480" className="scene">
          <rect width="400" height="480" fill="#a9d3ea" />
          <path d="M0 230Q60 196 130 214T400 190V480H0Z" fill="#dceef7" />
          <rect x="120" y="70" width="280" height="240" fill="#b9543f" />
          <g stroke="#a2452f" strokeWidth="3">{[110, 150, 190, 230, 270].map((y) => <path key={y} d={`M120 ${y}H400`} />)}</g>
          <path d="M92 84L250-24L420 70V94L250 8L104 98Z" fill="#fff" stroke="#cfe2ee" strokeWidth="3" />
          <rect x="204" y="128" width="92" height="176" rx="8" fill="#2f6b57" {...line} />
          <circle cx="250" cy="176" r="25" fill="none" stroke="#4d9a72" strokeWidth="12" />
          <path d="M250 203L238 216M250 203L262 216" stroke="#e2574f" strokeWidth="6" strokeLinecap="round" />
          <circle cx="283" cy="226" r="5" fill="#f6c344" />
          <rect x="324" y="140" width="56" height="66" rx="4" fill="#ffe39a" stroke="#fff8e8" strokeWidth="7" />
          <path d="M352 140V206M324 173H380" stroke="#fff8e8" strokeWidth="5" />
          <path d="M0 300Q90 282 180 300T400 296V480H0Z" fill="#fff" />
          <path d="M190 302H312L330 330H172Z" fill="#c99a6b" {...line} />

          <Spot {...spot('tree', 40, 232, 44)}><Fir x={0} y={52} s={0.68} /></Spot>
          <Spot {...spot('mailbox', 104, 262, 28)}>
            <rect x="-4" y="10" width="8" height="42" fill="#6b4632" />
            <path d="M-24 12V-8Q-24-22-10-22H12Q24-22 24-8V12Z" fill="#4f7fb5" {...line} />
            <path d="M-14-4H14" {...line} /><path d="M24-14H34V-24H24Z" fill="#e2574f" {...line} />
          </Spot>
          <Spot {...spot('sled', 352, 318, 42)}>
            <path d="M-34 30H30Q44 30 40 14M-20 30V12M18 30V12" fill="none" {...line} strokeWidth={5} />
            <path d="M-40 2H36Q42 2 42 8T36 14H-40Z" fill="#c9342f" {...line} />
            <path d="M-34 8H34" stroke="#f6c344" strokeWidth="3" />
            <path d="M40 8Q58-2 48-22" fill="none" stroke="#8a5530" strokeWidth="3" strokeLinecap="round" />
          </Spot>
          <Spot {...spot('paper', 252, 324, 30)}>
            <path d="M-46-10H46L56 14H-56Z" fill="#8a5a3c" {...line} />
            {!has('paper') && <><path d="M-52 8L-66 16L-52 26L-34 20L-30 10Z" fill="#fff8e8" {...line} /><path d="M34 8L30 22L46 24L54 12Z" fill="#fff8e8" {...line} /></>}
          </Spot>
          <Spot {...spot('paws', 76, 420, 42)}>
            {[[-34, 26, 20], [-8, 2, 30], [18, 18, 24], [36, -14, 34]].map(([x, y, a]) => (
              <g key={x} transform={`translate(${x} ${y}) rotate(${a}) scale(1.2) translate(-10 -10)`} fill={has('paws') ? '#c98a52' : '#8fb4cd'}><PawShape /></g>
            ))}
          </Spot>
          <Spot {...spot('fur', 142, 284, 26)}>
            <path d="M-30 34V-6M30 34V-6M-38 4H38M-38 20H38" stroke="#8a5a3c" strokeWidth="8" strokeLinecap="round" />
            {!has('fur') && <path d="M-8 6Q-18-10-10-18Q-8-8-3-4Q-6-18 4-24Q2-10 7-6Q12-14 18-14Q10-4 10 6Z" fill="#cf8f55" stroke="#8a5530" strokeWidth="2" />}
          </Spot>
          <Spot {...spot('cookie', 330, 424, 32)}>
            {has('cookie')
              ? <g fill="#b8743d"><circle cx="-8" r="3" /><circle cx="6" cy="6" r="2.5" /><circle cx="10" cy="-5" r="2" /></g>
              : <><path d="M0 26C-44-2-24-34 0-16Q4-22 11-24Q8-14 17-13Q15-3 27-4Q22 12 0 26Z" fill="#b8743d" {...line} /><path d="M0 16C-26-2-18-20 0-6" fill="none" stroke="#fff8e8" strokeWidth="3" strokeDasharray="1 6" strokeLinecap="round" /></>}
          </Spot>
          <g transform="translate(196 430) scale(.41)" pointerEvents="none">
            <ellipse cy="112" rx="130" ry="12" fill="#3b2a3f" opacity=".16" />
            <g key={text}><ArchieFigure pose={pose} /></g>
          </g>
        </svg>
      </div>
      <div className="panel">
        <p aria-live="polite">{t(text)}</p>
        <div className="panel-foot">
          <span className="count">{t('found', { n: found.length, total: CLUES.length })}</span>
          {all && <button className="button" onClick={onDone}>{t('next')}</button>}
        </div>
      </div>
    </main>
  )
}

const START = [3, 0, 5, 4, 1, 2]

function TornLetter({ small = false, onDone }: { small?: boolean; onDone: () => void }) {
  const cols = small ? 4 : 2
  const rows = small ? 6 : 3
  const { t, play } = useGame()
  const [order, setOrder] = useState(() => (small ? shuffled(cols * rows) : START))
  const [picked, setPicked] = useState<number | null>(null)
  const solved = order.every((piece, place) => piece === place)

  const tap = (place: number) => {
    if (picked === null) {
      play('tap')
      return setPicked(place)
    }
    const next = [...order]
    ;[next[picked], next[place]] = [next[place], next[picked]]
    setOrder(next)
    setPicked(null)
    play(next.every((piece, i) => piece === i) ? 'success' : 'tap')
  }

  return (
    <main className="chapter">
      <div className="stage stage-table">
        <div className={`letter-board${small ? ' small' : ''}${solved ? ' solved' : ''}`}>
          {order.map((piece, place) => (
            <button key={piece} className={`letter-piece${picked === place ? ' picked' : ''}`} onClick={() => tap(place)} disabled={solved} aria-label={t('piece', { n: piece + 1 })} aria-pressed={picked === place}>
              <span className="letter-window" aria-hidden="true">
                <span className="letter" style={{ left: `${-(piece % cols) * 100}%`, top: `${-Math.floor(piece / cols) * 100}%`, width: `${cols * 100}%`, height: `${rows * 100}%` }}>{small && <PawMarks />}<Letter /></span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="panel">
        <p aria-live="polite">{t(solved ? 'c1solved' : small ? 'x1' : 'c1puzzle')}</p>
        {solved && <button className="button" onClick={onDone}>{t('next')}</button>}
      </div>
    </main>
  )
}

/** A border and a paw print on each of the 24 pieces, so that no two of them look the same, not even the empty ones. */
function PawMarks() {
  return (
    <svg className="letter-marks" viewBox="0 0 400 480" preserveAspectRatio="none">
      <rect x="9" y="9" width="382" height="462" rx="10" fill="none" stroke="#e2574f" strokeWidth="4" />
      <g fill="#e9c795">
        {Array.from({ length: 24 }, (_, i) => (
          <g key={i} transform={`translate(${(i % 4) * 100 + 28 + ((i * 37) % 45)} ${Math.floor(i / 4) * 80 + 26 + ((i * 23) % 29)}) rotate(${(i * 67) % 360}) scale(1.7) translate(-10 -10)`}><PawShape /></g>
        ))}
      </g>
    </svg>
  )
}

function Letter() {
  const { t } = useGame()
  return (
    <span className="letter-text">
      <b>{t('letterHello')}</b>
      <span>{t('letterBody')}</span>
      <span>{t('letterSign')}</span>
      <small>{t('letterPs')}</small>
    </span>
  )
}
