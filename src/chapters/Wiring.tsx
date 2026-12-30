import { useState, type KeyboardEvent } from 'react'
import { useGame } from '../app/game'
import { ArchieFigure } from '../art/Archie'
import { NextButton } from '../components/NextButton'
import { isLamp, isLit, LARGE, makeCircuit, powered, SIDES, SMALL, turnTile } from '../lib/circuit'

const TOP = 112
const LAMPS = ['#ff8d7e', '#ffe07a', '#9ad7ff', '#a5e6b8']

/**
 * Turn the wires until the power from the socket reaches every lamp. A lamp shines as long as it has power,
 * and the puzzle is solved when all of them do. The hard one only has more wires.
 */
export function Wiring({ hard = false, onDone }: { hard?: boolean; onDone: () => void }) {
  const { t, play } = useGame()
  const level = hard ? LARGE : SMALL
  const [circuit, setCircuit] = useState(() => makeCircuit(level))
  const [turns, setTurns] = useState<number[]>([])
  const [done, setDone] = useState(false)

  const rotate = (tile: number) => {
    if (done || tile === circuit.source) return
    const next = turnTile(circuit, tile)
    setCircuit(next)
    setTurns((old) => {
      const all = [...old]
      all[tile] = (all[tile] ?? 0) + 1
      return all
    })
    if (isLit(next)) {
      play('success')
      setDone(true)
    } else play('tap')
  }

  const size = hard ? 62 : 82
  const left = (400 - level.cols * size) / 2
  const live = powered(circuit)
  return (
    <main className="chapter">
      <div className="stage stage-wires">
        <svg viewBox={`0 0 400 ${TOP + level.rows * size + 14}`} className={`scene wires${hard ? ' many' : ''}`} data-source={circuit.source} data-cols={circuit.cols}>
          <rect x="-200" width="800" height={TOP} fill="#5a2f3d" />
          <g fill="#643646">{[-60, 20, 100, 180, 260, 340, 420].map((x) => <rect key={x} x={x} width="36" height={TOP} />)}</g>
          <g transform="translate(200 96) scale(.36)" pointerEvents="none"><ArchieFigure pose={done ? 'petted' : 'curious'} /></g>
          <rect x="-200" y={TOP - 6} width="800" height="600" fill="#1f2b4d" /><path d={`M-200 ${TOP - 6}H600`} stroke="#8a5530" strokeWidth="6" />
          {circuit.wires.map((wires, tile) => {
            const on = live.has(tile)
            const lamp = isLamp(circuit, tile)
            const socket = tile === circuit.source
            const quarter = turns[tile] ?? 0
            // Drawn as it was dealt, and then turned, so that it turns the short way round.
            let dealt = wires
            for (let i = 0; i < (4 - (quarter % 4)) % 4; i++) dealt = ((dealt << 1) | (dealt >> 3)) & 15
            const act = { onClick: () => rotate(tile), onKeyDown: (event: KeyboardEvent) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); rotate(tile) } } }
            return (
              <g key={tile} data-tile={tile} data-wires={wires} className={socket ? undefined : 'spot'} transform={`translate(${left + (tile % level.cols + 0.5) * size} ${TOP + 4 + (Math.floor(tile / level.cols) + 0.5) * size}) scale(${size / 82})`}
                {...(socket ? {} : { role: 'button', tabIndex: 0, 'aria-label': t('wire', { n: tile + 1 }), 'aria-disabled': done, ...act })}>
                <rect x="-39" y="-39" width="78" height="78" rx="12" fill={socket ? '#3d4d7c' : '#2c3a63'} />
                <g className="turning" style={{ transform: `rotate(${quarter * 90}deg)` }}>
                  {['#131b33', on ? '#ffd34d' : '#7f8cb3'].map((colour, i) => <path key={i} d={SIDES.map((side, s) => (dealt & side ? ['M0 0V-39', 'M0 0H39', 'M0 0V39', 'M0 0H-39'][s] : '')).join('')} stroke={colour} strokeWidth={i ? 9 : 16} strokeLinecap="round" />)}
                </g>
                {lamp && <>
                  {on && <circle r="34" fill="#ffe89a" opacity=".45" />}
                  <circle r="19" fill={on ? LAMPS[tile % 4] : '#4a5478'} stroke={on ? '#fff8e8' : '#aab4d3'} strokeWidth="4" />
                  <path d="M-9-5Q-7-11-1-11" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity={on ? 1 : 0.35} />
                </>}
                {socket && <><circle r="24" fill="#fff8e8" stroke="#4b2f1f" strokeWidth="4" /><path d="M4-17L-10 3H-1L-4 17L10-3H1Z" fill="#e09a1f" stroke="#4b2f1f" strokeWidth="2.5" strokeLinejoin="round" /></>}
                {!socket && <rect className="spot-ring" x="-39" y="-39" width="78" height="78" rx="12" />}
              </g>
            )
          })}
        </svg>
      </div>
      <div className="panel">
        <p aria-live="polite">{t(done ? 'wiresDone' : hard ? 'wiresHard' : 'c6wires')}</p>
        {done && <NextButton label={t('next')} onClick={onDone} />}
      </div>
    </main>
  )
}
