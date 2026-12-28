import { useState, type ReactNode } from 'react'
import type { ChapterProps } from '.'
import { useGame } from '../app/game'
import { ArchieFigure, ArchieHead } from '../art/Archie'
import { RoomTable, RoomTree, RoomWall } from '../art/Room'
import { PawShape, STAR_PATH } from '../art/shapes'
import { FanScarf, Sausage, SokolJersey } from '../art/Team'
import { Spot } from '../components/Spot'
import { Story, type Beat } from '../components/Story'
import { Success } from '../components/Success'
import { Hockey } from './Hockey'
import type { TextKey } from '../i18n/en'
import { readIcing } from '../lib/icing'

const STORY: Beat[] = [
  { place: 'home', pose: 'celebrate', text: 'c7s1' },
  { place: 'home', pose: 'sit', text: 'c7s2' },
  { place: 'home', pose: 'sniff', text: 'c7who' },
  { place: 'home', pose: 'curious', text: 'c7archie' },
  { place: 'home', pose: 'sleep', text: 'c7why' },
  { place: 'home', pose: 'petted', text: 'c7forgive' },
]

export default function Chapter7({ onExit }: ChapterProps) {
  const { complete } = useGame()
  const [step, setStep] = useState<'story' | 'light' | 'team' | 'star' | 'hockey' | 'end'>('story')
  if (step === 'story') return <Story beats={STORY} onDone={() => setStep('light')} />
  if (step === 'light') return <Celebration key="light" onDone={() => setStep('team')} />
  if (step === 'team') return <BestTeam onDone={() => setStep('star')} />
  if (step === 'star') return <Celebration key="star" star onDone={() => { complete(7); setStep('hockey') }} />
  if (step === 'hockey') return <Hockey onDone={() => setStep('end')} />
  return <Success text="c7end" button="c7finish" hat onExit={onExit} />
}

/** The last step: Archie has to be modest and pick the best team in the world. */
function BestTeam({ onDone }: { onDone: () => void }) {
  const { t, play } = useGame()
  const [text, setText] = useState<TextKey>('c7card')
  const solved = text === 'c7sokol'
  const head = <g className="archie"><ArchieHead /></g>
  const teams: { text: TextKey; name: string; picture: ReactNode }[] = [
    { text: 'c7me', name: t('archie'), picture: <g transform="translate(0 8) scale(.36)">{head}</g> },
    { text: 'c7us', name: t('c7usName'), picture: <><g transform="translate(-18 10) scale(.29)">{head}</g><path transform="translate(30 4) scale(1.5)" d="M0 10C-22-5-12-20 0-9C12-20 22-5 0 10Z" fill="#e2574f" stroke="#4b2f1f" strokeWidth="2" /></> },
    { text: 'c7sokol', name: t('c7sokolName'), picture: <SokolJersey /> },
    { text: 'c7sausage', name: t('c7sausageName'), picture: <><g transform="translate(-20 10) scale(.29)">{head}</g><g transform="translate(32 8)"><Sausage /></g></> },
  ]
  return (
    <main className="chapter">
      <div className="stage stage-room teams">
        {teams.map((team) => (
          <button key={team.text} className={text === team.text ? 'asked' : ''} disabled={solved && team.text !== 'c7sokol'} onClick={() => { play(team.text === 'c7sokol' ? 'success' : 'silly'); setText(team.text) }}>
            <svg viewBox="-55 -55 110 110" aria-hidden="true">
              {team.picture}
              {solved && team.text === 'c7sokol' && <g className="stamp"><g transform="translate(20 14) rotate(-14) scale(1.8)" fill="#f6c344" stroke="#4b2f1f" strokeWidth="1"><PawShape /></g></g>}
            </svg>
            <span>{team.name}</span>
          </button>
        ))}
      </div>
      <div className="panel">
        <p aria-live="polite">{t(text)}</p>
        {solved && <button className="button" onClick={onDone}>{t('next')}</button>}
      </div>
    </main>
  )
}

const LIGHTS = ['garland', 'candle', 'window'] as const
type Light = (typeof LIGHTS)[number]

/** The room, first with everything but the star, then (with `star`) with all of it. */
function Celebration({ star = false, onDone }: { star?: boolean; onDone: () => void }) {
  const { t, note, play, save } = useGame()
  const [lit, setLit] = useState<Light[]>(star ? [...LIGHTS] : [])
  const icing = readIcing(save.chapterProgress[4])
  const ready = lit.length === LIGHTS.length
  const light = (item: Light) => {
    if (lit.includes(item)) return
    const next = [...lit, item]
    setLit(next)
    if (next.length === LIGHTS.length) play('found')
    else note([523.25, 659.25][next.length - 1])
  }
  const on = (item: Light) => lit.includes(item)
  const spot = (item: Light) => ({ label: t(`c7${item}`), onPick: () => light(item) })

  return (
    <main className="chapter">
      <div className="stage stage-room">
        <svg viewBox="0 0 400 360" className="scene party">
          <defs><radialGradient id="shine"><stop offset="0" stopColor="#ffe89a" stopOpacity=".95" /><stop offset="1" stopColor="#ffe89a" stopOpacity="0" /></radialGradient></defs>
          <RoomWall night />
          <rect y="328" width="400" height="32" fill="#b9784a" />
          <Spot x={232} y={24} r={34} {...spot('window')}>
            <path d="M-94-12Q-62 14-32-6T32-6T94-12" fill="none" stroke="#f3dfb8" strokeWidth="3" />
            {[-80, -52, -24, 4, 32, 60, 84].map((x, i) => <circle key={x} className={on('window') ? 'light' : ''} cx={x} cy={[-2, 5, -4, -3, -3, 3, -4][i]} r="7" fill={on('window') ? ['#ff8d7e', '#ffe07a', '#9ad7ff'][i % 3] : '#6d5560'} />)}
          </Spot>
          <Spot x={84} y={174} r={62} {...spot('garland')}><g className={on('garland') ? 'glowing' : 'dim'}><RoomTree has={() => true} /></g></Spot>
          <g transform="translate(84 44)">
            {star && <circle r="62" fill="url(#shine)" />}
            <path d={STAR_PATH} transform="scale(.27)" fill={star ? '#ffd34d' : '#9b8a66'} stroke="#4b2f1f" strokeWidth="11" strokeLinejoin="round" />
          </g>
          <Spot x={318} y={208} r={60} {...spot('candle')}>
            {on('candle') && <circle cx="37" cy="-46" r="46" fill="url(#shine)" />}
            <RoomTable has={() => true} icing={icing} />
            {!on('candle') && <path d="M37-59Q49-46 37-37Q25-46 37-59Z" fill="#5a2f3d" stroke="#5a2f3d" strokeWidth="4" />}
          </Spot>
          <g transform="translate(192 268) scale(.5)" pointerEvents="none">
            <ArchieFigure pose={star ? 'petted' : 'curious'} hat />
            {star && <FanScarf />}
          </g>
          {!star && <rect className="dusk" width="400" height="360" fill="#141b38" opacity={0.5 - lit.length * 0.12} pointerEvents="none" />}
          {!star && ready && (
            <g transform="translate(106 58) rotate(8)" pointerEvents="none">
              <path d="M-14-10Q-8 0 0 4" fill="none" stroke="#c9342f" strokeWidth="3" />
              <path d="M-4 4H40V34H-4Z" fill="#fff8e8" stroke="#4b2f1f" strokeWidth="3" strokeLinejoin="round" />
              <text x="18" y="27" textAnchor="middle" fontSize="22" fontWeight="800" fill="#c9342f">?</text>
            </g>
          )}
          {star && <g fill="#e2574f" pointerEvents="none">{[[130, 190], [174, 160], [232, 176], [286, 150], [60, 230]].map(([x, y], i) => <g key={x} transform={`translate(${x} ${y})`}><path className="heart" style={{ animationDelay: `${i * 0.4}s` }} d="M0 10C-22-5-12-20 0-9C12-20 22-5 0 10Z" /></g>)}</g>}
        </svg>
      </div>
      <div className="panel">
        <p aria-live="polite">{t(star ? 'c7lit' : ready ? 'c7dark' : 'c7light')}</p>
        {ready && <button className="button" onClick={onDone}>{t('next')}</button>}
      </div>
    </main>
  )
}
