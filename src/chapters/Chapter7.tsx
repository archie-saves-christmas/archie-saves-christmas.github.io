import { useState, type ReactNode } from 'react'
import type { ChapterProps } from '.'
import { useGame } from '../app/game'
import { ArchieFigure, ArchieHead } from '../art/Archie'
import { Hedgehog, Owl, Snowman, Squirrel } from '../art/Friends'
import { RoomTable, RoomTree, RoomWall } from '../art/Room'
import { STAR_PATH } from '../art/shapes'
import { Spot } from '../components/Spot'
import { Story, type Beat } from '../components/Story'
import { Success } from '../components/Success'
import type { TextKey } from '../i18n/en'
import { readIcing } from '../lib/icing'

const BEFORE: Beat[] = [
  { place: 'home', pose: 'celebrate', text: 'c7s1' },
  { place: 'home', pose: 'sit', text: 'c7s2' },
]
const AFTER: Beat[] = [
  { place: 'home', pose: 'sleep', text: 'c7why' },
  { place: 'home', pose: 'petted', text: 'c7forgive' },
]

export default function Chapter7({ onExit }: ChapterProps) {
  const { complete } = useGame()
  const [step, setStep] = useState<'before' | 'who' | 'after' | 'light' | 'end'>('before')
  if (step === 'before') return <Story key="before" beats={BEFORE} onDone={() => setStep('who')} />
  if (step === 'who') return <WhoWasIt onDone={() => setStep('after')} />
  if (step === 'after') return <Story key="after" beats={AFTER} onDone={() => setStep('light')} />
  if (step === 'light') return <Celebration onDone={() => { complete(7); setStep('end') }} />
  return <Success text="c7end" button="c7finish" hat onExit={onExit} />
}

function WhoWasIt({ onDone }: { onDone: () => void }) {
  const { t, play } = useGame()
  const [asked, setAsked] = useState<TextKey>('c7who')
  const solved = asked === 'c7archie'
  const suspects: { text: TextKey; name: string; picture: ReactNode }[] = [
    { text: 'c7owl', name: t('c7owlName'), picture: <g transform="scale(1.5)"><Owl /></g> },
    { text: 'c7snowman', name: t('c7snowmanName'), picture: <g transform="scale(.8)"><Snowman /></g> },
    { text: 'c7squirrel', name: t('c7squirrelName'), picture: <g transform="translate(-6 0) scale(1.4)"><Squirrel /></g> },
    { text: 'c7archie', name: t('archie'), picture: <g transform="translate(0 8) scale(.36)"><g className="archie"><ArchieHead eyes={solved ? 'wide' : 'open'} /></g></g> },
  ]
  return (
    <main className="chapter">
      <div className="stage stage-room suspects">
        {suspects.map(({ text, name, picture }) => (
          <button key={text} className={asked === text ? 'asked' : ''} disabled={solved && text !== 'c7archie'} onClick={() => { play(text === 'c7archie' ? 'found' : 'silly'); setAsked(text) }}>
            <svg viewBox="-55 -55 110 110" aria-hidden="true">{picture}</svg>
            <span>{name}</span>
          </button>
        ))}
      </div>
      <div className="panel">
        <p aria-live="polite">{t(asked)}</p>
        {solved && <button className="button" onClick={onDone}>{t('next')}</button>}
      </div>
    </main>
  )
}

const LIGHTS = ['star', 'garland', 'candle', 'window'] as const
type Light = (typeof LIGHTS)[number]

function Celebration({ onDone }: { onDone: () => void }) {
  const { t, note, play, save } = useGame()
  const [lit, setLit] = useState<Light[]>([])
  const icing = readIcing(save.chapterProgress[4])
  const all = lit.length === LIGHTS.length
  const light = (item: Light) => {
    if (lit.includes(item)) return
    const next = [...lit, item]
    setLit(next)
    if (next.length === LIGHTS.length) play('success')
    else note([523.25, 659.25, 783.99][next.length - 1])
  }
  const on = (item: Light) => lit.includes(item)
  const spot = (item: Light) => ({ label: t(`c7${item}`), onPick: () => light(item) })

  return (
    <main className="chapter">
      <div className="stage stage-room">
        <svg viewBox="0 0 400 360" className={`scene party${all ? ' all' : ''}`}>
          <defs><radialGradient id="shine"><stop offset="0" stopColor="#ffe89a" stopOpacity=".95" /><stop offset="1" stopColor="#ffe89a" stopOpacity="0" /></radialGradient></defs>
          <RoomWall night />
          <rect y="328" width="400" height="32" fill="#b9784a" />
          <Spot x={232} y={24} r={34} {...spot('window')}>
            <path d="M-94-12Q-62 14-32-6T32-6T94-12" fill="none" stroke="#f3dfb8" strokeWidth="3" />
            {[-80, -52, -24, 4, 32, 60, 84].map((x, i) => <circle key={x} className={on('window') ? 'light' : ''} cx={x} cy={[-2, 5, -4, -3, -3, 3, -4][i]} r="7" fill={on('window') ? ['#ff8d7e', '#ffe07a', '#9ad7ff'][i % 3] : '#6d5560'} />)}
          </Spot>
          <Spot x={84} y={174} r={62} {...spot('garland')}><g className={on('garland') ? 'glowing' : 'dim'}><RoomTree has={() => true} /></g></Spot>
          <Spot x={84} y={44} r={32} {...spot('star')}>
            {on('star') && <circle r="62" fill="url(#shine)" />}
            <path d={STAR_PATH} transform="scale(.27)" fill={on('star') ? '#ffd34d' : '#9b8a66'} stroke="#4b2f1f" strokeWidth="11" strokeLinejoin="round" />
          </Spot>
          <Spot x={318} y={208} r={60} {...spot('candle')}>
            {on('candle') && <circle cx="37" cy="-46" r="46" fill="url(#shine)" />}
            <RoomTable has={() => true} icing={icing} />
            {!on('candle') && <path d="M37-59Q49-46 37-37Q25-46 37-59Z" fill="#5a2f3d" stroke="#5a2f3d" strokeWidth="4" />}
          </Spot>
          <g pointerEvents="none">
            <g transform="translate(174 258) scale(.42)"><ArchieFigure pose={all ? 'petted' : 'curious'} hat /></g>
            <g className="guest" transform="translate(256 300)"><Hedgehog /></g>
            <g className="guest" transform="translate(98 312)"><Squirrel /></g>
            <path d="M334 150H394" stroke="#8a5530" strokeWidth="8" strokeLinecap="round" />
            <g className="guest" transform="translate(364 126) scale(.9)"><Owl /></g>
            <g className="guest" transform="translate(352 302) scale(.72)"><Snowman /></g>
          </g>
          {!all && <rect className="dusk" width="400" height="360" fill="#141b38" opacity={0.5 - lit.length * 0.13} pointerEvents="none" />}
          {all && <g fill="#e2574f">{[[130, 190], [174, 160], [222, 186], [286, 150], [60, 230]].map(([x, y], i) => <g key={x} transform={`translate(${x} ${y})`}><path className="heart" style={{ animationDelay: `${i * 0.4}s` }} d="M0 10C-22-5-12-20 0-9C12-20 22-5 0 10Z" /></g>)}</g>}
        </svg>
      </div>
      <div className="panel">
        <p aria-live="polite">{t(all ? 'c7lit' : 'c7light')}</p>
        {all && <button className="button" onClick={onDone}>{t('next')}</button>}
      </div>
    </main>
  )
}
