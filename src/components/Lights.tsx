import { useState } from 'react'
import { useGame } from '../app/game'
import { ArchieFigure } from '../art/Archie'
import { RoomTable, RoomTree, RoomWall } from '../art/Room'
import { STAR_PATH } from '../art/shapes'
import { FanScarf } from '../art/Team'
import { readIcing } from '../lib/icing'
import { Spot } from './Spot'

const LIGHTS = ['star', 'garland', 'candle', 'window'] as const
type Light = (typeof LIGHTS)[number]
const NAMES = { star: 'lightStar', garland: 'lightTree', candle: 'lightCandle', window: 'lightWindow' } as const

/** The room at night. In chapter 6 she taps everything that should shine; in chapter 7 (with `party`) it is the celebration after the match. */
export function Lights({ party = false, onDone }: { party?: boolean; onDone: () => void }) {
  const { t, note, play, save } = useGame()
  const [lit, setLit] = useState<Light[]>(party ? [...LIGHTS] : [])
  const icing = readIcing(save.chapterProgress[4])
  const ready = lit.length === LIGHTS.length
  const light = (item: Light) => {
    if (lit.includes(item)) return
    const next = [...lit, item]
    setLit(next)
    if (next.length === LIGHTS.length) play('success')
    else note([523.25, 659.25, 783.99][next.length - 1])
  }
  const on = (item: Light) => lit.includes(item)
  const spot = (item: Light) => ({ label: t(NAMES[item]), onPick: () => light(item) })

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
          <Spot x={84} y={44} r={32} {...spot('star')}>
            {on('star') && <circle r="62" fill="url(#shine)" />}
            <path d={STAR_PATH} transform="scale(.27)" fill={on('star') ? '#ffd34d' : '#9b8a66'} stroke="#4b2f1f" strokeWidth="11" strokeLinejoin="round" />
          </Spot>
          <Spot x={318} y={208} r={60} {...spot('candle')}>
            {on('candle') && <circle cx="37" cy="-46" r="46" fill="url(#shine)" />}
            <RoomTable has={() => true} icing={icing} />
            {!on('candle') && <path d="M37-59Q49-46 37-37Q25-46 37-59Z" fill="#5a2f3d" stroke="#5a2f3d" strokeWidth="4" />}
          </Spot>
          <g transform="translate(192 268) scale(.5)" pointerEvents="none">
            <ArchieFigure pose={ready ? 'petted' : 'curious'} hat />
            {party && <FanScarf />}
          </g>
          {!ready && <rect className="dusk" width="400" height="360" fill="#141b38" opacity={0.5 - lit.length * 0.13} pointerEvents="none" />}
          {ready && <g fill="#e2574f" pointerEvents="none">{[[130, 190], [174, 160], [232, 176], [286, 150], [60, 230]].map(([x, y], i) => <g key={x} transform={`translate(${x} ${y})`}><path className="heart" style={{ animationDelay: `${i * 0.4}s` }} d="M0 10C-22-5-12-20 0-9C12-20 22-5 0 10Z" /></g>)}</g>}
        </svg>
      </div>
      <div className="panel">
        <p aria-live="polite">{t(party ? 'c7lit' : ready ? 'c6lit' : 'c6light')}</p>
        {ready && <button className="button" onClick={onDone}>{t('next')}</button>}
      </div>
    </main>
  )
}
