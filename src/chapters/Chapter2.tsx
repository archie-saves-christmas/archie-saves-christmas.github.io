import { useRef, useState, type PointerEvent } from 'react'
import type { ChapterProps } from '.'
import { useGame } from '../app/game'
import { ArchieFigure } from '../art/Archie'
import { Fir } from '../art/Backdrop'
import { STAR_PATH, STAR_PIECE } from '../art/shapes'
import { NextButton } from '../components/NextButton'
import { Spot } from '../components/Spot'
import { Story, type Beat } from '../components/Story'
import { Success } from '../components/Success'
import type { TextKey } from '../i18n/en'
import { isMended, tangledStart, turnPiece } from '../lib/star'

const STORY: Beat[] = [
  { place: 'forest', pose: 'curious', text: 'c2s1' },
  { place: 'forest', pose: 'run', text: 'c2s2' },
]
const line = { stroke: '#4b2f1f', strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
const PIECES = [
  { id: 'a', x: 62, y: 96, turn: 40 },
  { id: 'b', x: 338, y: 176, turn: -70 },
  { id: 'c', x: 186, y: 236, turn: 160 },
  { id: 'd', x: 50, y: 376, turn: 100 },
  { id: 'e', x: 300, y: 424, turn: -20 },
]

export default function Chapter2({ onExit, challenge }: ChapterProps) {
  return challenge ? <Challenge onExit={onExit} /> : <Adventure onExit={onExit} />
}

/** Only the star, but its pieces hang together: whoever turns one of them turns others, too. */
function Challenge({ onExit }: ChapterProps) {
  const { completeChallenge } = useGame()
  const [solved, setSolved] = useState(false)
  if (!solved) return <MendStar tangled onDone={() => { completeChallenge(2); setSolved(true) }} />
  return <Success text="x2end" button="back" onExit={onExit} />
}

function Adventure({ onExit }: ChapterProps) {
  const { complete } = useGame()
  const [step, setStep] = useState<'story' | 'search' | 'star' | 'end'>('story')
  if (step === 'story') return <Story beats={STORY} onDone={() => setStep('search')} />
  if (step === 'search') return <DarkForest onDone={() => setStep('star')} />
  if (step === 'star') return <MendStar onDone={() => { complete(2); setStep('end') }} />
  return <Success text="c2end" tease="c2tease" onExit={onExit} />
}

function DarkForest({ onDone }: { onDone: () => void }) {
  const { t, play } = useGame()
  const svg = useRef<SVGSVGElement>(null)
  const [found, setFound] = useState<string[]>([])
  const missing = PIECES.filter((p) => !found.includes(p.id))
  const [light, setLight] = useState({ x: 200, y: 330 })
  const [text, setText] = useState<TextKey | null>('c2find')

  const nearest = Math.min(...missing.map((p) => Math.hypot(p.x - light.x, p.y - light.y)))
  const nose: TextKey = nearest < 75 ? 'c2hot' : nearest < 140 ? 'c2warm' : 'c2cold'

  const move = (event: PointerEvent) => {
    if (event.type === 'pointermove' && event.pointerType !== 'mouse' && event.buttons === 0) return
    const box = svg.current!.getBoundingClientRect()
    setLight({ x: ((event.clientX - box.left) / box.width) * 400, y: ((event.clientY - box.top) / box.height) * 480 })
    if (event.type === 'pointermove' && missing.length > 0) setText(null)
  }
  const pickPiece = (id: string) => {
    play('found')
    setFound([...found, id])
    setText('c2piece')
  }
  const pickOther = (key: TextKey) => {
    play('silly')
    setText(key)
  }
  const at = (x: number, y: number) => ({ x, y, onFocus: () => setLight({ x, y }) })

  return (
    <main className="chapter">
      <div className="stage tall">
        <svg ref={svg} viewBox="0 0 400 480" className="scene lantern" onPointerDown={move} onPointerMove={move}>
          <defs>
            <radialGradient id="lantern" gradientUnits="userSpaceOnUse" cx={light.x} cy={light.y} r="104">
              <stop offset="0" stopColor="#ffd36b" stopOpacity=".12" />
              <stop offset=".55" stopColor="#3a2c3e" stopOpacity=".3" />
              <stop offset="1" stopColor="#0b1226" stopOpacity=".99" />
            </radialGradient>
          </defs>
          <rect width="400" height="480" fill="#3c5c86" />
          <path d="M0 170Q100 130 210 168T400 150V480H0Z" fill="#9db7d6" />
          <Fir x={110} y={210} s={1.3} /><Fir x={280} y={200} s={1.15} fill="#3a7d62" /><Fir x={20} y={226} s={1.2} fill="#3a7d62" /><Fir x={386} y={240} s={1.4} />
          <path d="M0 262Q120 226 240 262T400 250V480H0Z" fill="#dbe8f5" />
          <path d="M0 380Q140 340 260 372T400 360V480H0Z" fill="#fff" />
          <path d="M196 262Q170 330 210 380T190 480H280Q240 430 252 380T224 262Z" fill="#c9d9ea" />
          <g fill="#8a5a3c" {...line}><rect x="318" y="318" width="62" height="34" rx="8" /><ellipse cx="319" cy="335" rx="10" ry="17" fill="#d9b183" /></g>
          <path d="M330 320Q350 308 376 320Z" fill="#fff" />

          <Spot {...at(168, 118)} r={30} label={t('look', { n: 1 })} onPick={() => pickOther('c2mitten')}>
            <path d="M-34-26Q0-34 44-20M8-29L20-42" fill="none" stroke="#6b4632" strokeWidth="6" strokeLinecap="round" />
            <path d="M-13-8H13V8Q22-2 27 4Q30 12 14 24Q0 32-11 24Q-17 16-13-8Z" fill="#c9342f" {...line} />
            <path d="M-16-18H16V-6H-16Z" fill="#fff8e8" {...line} />
          </Spot>
          <Spot {...at(132, 418)} r={34} label={t('look', { n: 2 })} onPick={() => pickOther('c2cone')}>
            <path d="M0-24Q24-14 21 8Q14 27 0 27Q-14 27-21 8Q-24-14 0-24Z" fill="#a5663a" {...line} />
            <path d="M-17-6Q-8 4 0-6Q8 4 17-6M-21 7Q-10 17 0 7Q10 17 21 7M-14 20Q-6 26 0 19Q6 26 14 20" fill="none" {...line} strokeWidth={2.5} />
          </Spot>
          <Spot {...at(352, 296)} r={32} label={t('look', { n: 3 })} onPick={() => pickOther('c2stick')}>
            <path d="M-36 20L34-8M2 5L-6-16M16-1L30 12" fill="none" stroke="#4b2f1f" strokeWidth="14" strokeLinecap="round" />
            <path d="M-36 20L34-8M2 5L-6-16M16-1L30 12" fill="none" stroke="#a5663a" strokeWidth="8" strokeLinecap="round" />
          </Spot>
          {missing.map((p) => (
            <Spot key={p.id} {...at(p.x, p.y)} r={28} label={t('piece', { n: PIECES.indexOf(p) + 1 })} onPick={() => pickPiece(p.id)}>
              <path d={STAR_PIECE} transform={`rotate(${p.turn}) scale(.42) translate(0 48)`} fill="#f6c344" {...line} strokeWidth={7} />
            </Spot>
          ))}
          <rect width="400" height="480" fill="url(#lantern)" pointerEvents="none" />
        </svg>
      </div>
      <div className="panel">
        <p>{t(text ?? nose)}</p>
        <div className="panel-foot">
          <span className="count" aria-live="polite">{t('found', { n: found.length, total: PIECES.length })}</span>
          {missing.length === 0 && <NextButton label={t('next')} onClick={onDone} />}
        </div>
      </div>
    </main>
  )
}

function MendStar({ tangled = false, onDone }: { tangled?: boolean; onDone: () => void }) {
  const { t, play } = useGame()
  const [turns, setTurns] = useState(() => (tangled ? tangledStart() : [1, 3, 2, 1, 2]))
  const [tapped, setTapped] = useState(0)
  const solved = isMended(turns)
  const turn = (index: number) => {
    if (solved) return
    const next = turnPiece(turns, index, tangled)
    setTurns(next)
    setTapped(tapped + 1)
    play(isMended(next) ? 'success' : 'tap')
  }
  return (
    <main className="chapter">
      <div className="stage stage-night">
        <svg viewBox="-150 -150 300 336" className={`scene mend${solved ? ' solved' : ''}`}>
          <radialGradient id="glow"><stop offset=".45" stopColor="#ffd96b" stopOpacity=".75" /><stop offset="1" stopColor="#ffd96b" stopOpacity="0" /></radialGradient>
          <circle className="glow" r="150" fill="url(#glow)" />
          <path d={STAR_PATH} transform="scale(1.25)" fill="none" stroke="#8fa6cf" strokeWidth="2" strokeDasharray="5 6" />
          {turns.map((value, i) => (
            <g key={i} transform={`rotate(${i * 72}) scale(1.25)`} role="button" tabIndex={solved ? -1 : 0} aria-label={t('piece', { n: i + 1 })} className="spot"
              aria-disabled={solved} onClick={() => turn(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(i) } }}>
              <circle className="spot-ring" cy="-52" r="34" />
              <path className="star-piece" d={STAR_PIECE} style={{ transform: `translateY(-52px) rotate(${value * 90}deg) translateY(52px)` }} fill="#f6c344" {...line} />
            </g>
          ))}
          <path d="M-400 158Q-200 146 0 158T400 156V400H-400Z" fill="#dbe8f5" pointerEvents="none" />
          {/* Archie watches. In the challenge he turns round with every piece. */}
          <g transform={`translate(0 148) scale(${tangled && tapped % 2 ? -0.22 : 0.22} .22)`} pointerEvents="none"><ArchieFigure pose={solved ? 'petted' : 'curious'} /></g>
        </svg>
      </div>
      <div className="panel">
        <p aria-live="polite">{t(solved ? 'c2solved' : tangled ? 'x2' : 'c2puzzle')}</p>
        {solved && <NextButton label={t('next')} onClick={onDone} />}
      </div>
    </main>
  )
}
