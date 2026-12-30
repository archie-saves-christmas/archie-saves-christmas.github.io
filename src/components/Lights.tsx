import { useGame } from '../app/game'
import { ArchieFigure } from '../art/Archie'
import { RoomTable, RoomTree, RoomWall } from '../art/Room'
import { STAR_PATH } from '../art/shapes'
import { FanScarf } from '../art/Team'
import { NextButton } from './NextButton'

/** The room at night with every light on: the reward in chapter 6 and, with `party`, the celebration after the match in chapter 7. */
export function Lights({ party = false, onDone }: { party?: boolean; onDone: () => void }) {
  const { t } = useGame()
  return (
    <main className="chapter">
      <div className="stage stage-room">
        <svg viewBox="0 0 400 360" className="scene party">
          <defs><radialGradient id="shine"><stop offset="0" stopColor="#ffe89a" stopOpacity=".95" /><stop offset="1" stopColor="#ffe89a" stopOpacity="0" /></radialGradient></defs>
          <RoomWall night />
          <rect y="328" width="400" height="32" fill="#b9784a" />
          <g transform="translate(232 24)">
            <path d="M-94-12Q-62 14-32-6T32-6T94-12" fill="none" stroke="#f3dfb8" strokeWidth="3" />
            {[-80, -52, -24, 4, 32, 60, 84].map((x, i) => <circle key={x} className="light" cx={x} cy={[-2, 5, -4, -3, -3, 3, -4][i]} r="7" fill={['#ff8d7e', '#ffe07a', '#9ad7ff'][i % 3]} />)}
          </g>
          <g transform="translate(84 174)"><RoomTree has={() => true} /></g>
          <g transform="translate(84 44)">
            <circle r="62" fill="url(#shine)" />
            <path d={STAR_PATH} transform="scale(.27)" fill="#ffd34d" stroke="#4b2f1f" strokeWidth="11" strokeLinejoin="round" />
          </g>
          <g transform="translate(318 208)">
            <circle cx="37" cy="-46" r="46" fill="url(#shine)" />
            <RoomTable has={() => true} />
          </g>
          <g transform="translate(192 268) scale(.5)"><ArchieFigure pose="petted" hat />{party && <FanScarf />}</g>
          {!party && <rect className="dusk" width="400" height="360" fill="#141b38" />}
          <g fill="#e2574f">{[[130, 190], [174, 160], [232, 176], [286, 150], [60, 230]].map(([x, y], i) => <g key={x} transform={`translate(${x} ${y})`}><path className="heart" style={{ animationDelay: `${i * 0.4}s` }} d="M0 10C-22-5-12-20 0-9C12-20 22-5 0 10Z" /></g>)}</g>
        </svg>
      </div>
      <div className="panel">
        <p>{t(party ? 'c7lit' : 'c6lit')}</p>
        <NextButton label={t('next')} onClick={onDone} />
      </div>
    </main>
  )
}
