import { useRef, useState, type PointerEvent } from 'react'
import type { ChapterProps } from '.'
import { useGame } from '../app/game'
import { Fir } from '../art/Backdrop'
import { STAR_PATH, STAR_PIECE } from '../art/shapes'
import { Spot } from '../components/Spot'
import { Story, type Beat } from '../components/Story'
import { Success } from '../components/Success'
import type { TextKey } from '../i18n/en'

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

export default function Chapter2({ onExit }: ChapterProps) {
  const { complete } = useGame()
  const [step, setStep] = useState<'story' | 'search' | 'star' | 'end'>('story')
  if (step === 'story') return <Story beats={STORY} onDone={() => setStep('search')} />
  if (step === 'search') return <DarkForest onDone={() => setStep('star')} />
  if (step === 'star') return <MendStar onDone={() => { complete(2); setStep('end') }} />
  return <Success text="c2end" tease="c2tease" onExit={onExit} />
}

function DarkForest({ onDone }: { onDone: () => void }) {
  const { t, play, save, addProgress } = useGame()
  const svg = useRef<SVGSVGElement>(null)
  const found = PIECES.filter((p) => save.chapterProgress[2]?.includes(p.id))
  const missing = PIECES.filter((p) => !found.includes(p))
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
    addProgress(2, id)
    setText('c2piece')
  }
  const pickAnimal = (key: TextKey) => {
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

          <Spot {...at(168, 118)} r={30} label={t('c2owl')} onPick={() => pickAnimal('c2owl')}>
            <path d="M-20-20L-10-14H10L20-20V8Q20 26 0 26Q-20 26-20 8Z" fill="#9b7653" {...line} />
            <circle cx="-8" cy="-3" r="8" fill="#fff8e8" {...line} /><circle cx="8" cy="-3" r="8" fill="#fff8e8" {...line} />
            <path d="M-13-4H-3M3-4H13" {...line} /><path d="M-4 5H4L0 12Z" fill="#f0923c" />
          </Spot>
          <Spot {...at(132, 418)} r={34} label={t('c2hedgehog')} onPick={() => pickAnimal('c2hedgehog')}>
            <path d="M-32 18L-36 4L-26 4L-28-10L-16-6L-12-20L-2-10L8-20L12-6L20 0V18Z" fill="#7d5c49" {...line} />
            <path d="M12-6Q30-4 38 12Q30 20 12 18Z" fill="#e2bf97" {...line} /><circle cx="38" cy="11" r="4" /><circle cx="23" cy="4" r="2.5" />
            <path d="M8-9L16-7V20L8 18Z" fill="#c9342f" {...line} strokeWidth={2} /><path d="M8 16L4 30H12L15 18Z" fill="#c9342f" {...line} strokeWidth={2} />
          </Spot>
          <Spot {...at(352, 296)} r={32} label={t('c2squirrel')} onPick={() => pickAnimal('c2squirrel')}>
            <path d="M8 22Q36 22 32-10Q28-32 12-24Q24-12 8 6Z" fill="#d9733a" {...line} />
            <path d="M-14 24Q-20-2-4-4Q14 0 12 24Z" fill="#d9733a" {...line} /><path d="M-20-10L-18-28L-10-20Q4-22 4-8Q2 4-12 3Q-22 0-20-10Z" fill="#d9733a" {...line} />
            <circle cx="-10" cy="-10" r="2.5" /><ellipse cx="-12" cy="10" rx="5" ry="6" fill="#8a5a3c" {...line} strokeWidth={2} />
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
          {missing.length === 0 && <button className="button" onClick={onDone}>{t('next')}</button>}
        </div>
      </div>
    </main>
  )
}

function MendStar({ onDone }: { onDone: () => void }) {
  const { t, play } = useGame()
  // Quarter turns so far. A piece is right when it has made full circles only.
  const [turns, setTurns] = useState([1, 3, 2, 1, 2])
  const solved = turns.every((turn) => turn % 4 === 0)
  const turn = (index: number) => {
    if (solved) return
    const next = turns.map((value, i) => (i === index ? value + 1 : value))
    setTurns(next)
    play(next.every((value) => value % 4 === 0) ? 'success' : 'tap')
  }
  return (
    <main className="chapter">
      <div className="stage stage-night">
        <svg viewBox="-150 -150 300 300" className={`scene mend${solved ? ' solved' : ''}`}>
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
        </svg>
      </div>
      <div className="panel">
        <p aria-live="polite">{t(solved ? 'c2solved' : 'c2puzzle')}</p>
        {solved && <button className="button" onClick={onDone}>{t('next')}</button>}
      </div>
    </main>
  )
}
