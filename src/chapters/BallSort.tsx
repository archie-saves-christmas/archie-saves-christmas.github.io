import { useEffect, useState, type CSSProperties } from 'react'
import { useGame } from '../app/game'
import { ArchieFigure, type ArchiePose } from '../art/Archie'
import { Tiles } from '../art/Kitchen'
import { SUGAR } from '../art/Items'
import { fillTubes, HEIGHT, isDeadEnd, isFull, isSorted, isStuck, movable, pour, SIMPLE, TRICKY, type Tubes } from '../lib/tubes'

const BALL = 34
const FLOOR = 175
// Archie only thinks about dead ends when she has not touched anything for this long.
const QUIET = 5000
// A small mark for each colour, so that nobody needs to tell the colours apart.
const MARKS = ['', 'M-3.5 0a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0', 'M0-6V6', 'M-5-5L5 5M5-5L-5 5', 'M-6 0H6M0-6V6', 'M0-5L5 4H-5Z', 'M-5-5H5V5H-5Z', 'M-6 3L0-4L6 3', 'M-6-3H6M-6 3H6']

/** The famous sorting game. The balls of one colour have to end up in one tube. */
export function BallSort({ hard = false, onDone }: { hard?: boolean; onDone: () => void }) {
  const { t, play } = useGame()
  const [history, setHistory] = useState<Tubes[]>(() => [fillTubes(hard ? TRICKY : SIMPLE)])
  const [picked, setPicked] = useState<number | null>(null)
  const [landed, setLanded] = useState<{ tube: number; count: number } | null>(null)
  const tubes = history[history.length - 1]
  const sorted = isSorted(tubes)
  const stuck = isStuck(tubes)
  const [deadEnd, setDeadEnd] = useState<Tubes | null>(null)
  const lost = stuck || deadEnd === tubes
  useEffect(() => {
    // The simple tubes have no dead ends.
    if (!hard || sorted || lost) return
    const timer = window.setTimeout(() => { if (isDeadEnd(tubes)) setDeadEnd(tubes) }, QUIET)
    return () => window.clearTimeout(timer)
  }, [hard, sorted, lost, tubes, picked])
  // Archie watches: he gets sad when there is no way left. Otherwise every ball in the air is interesting, and every full tube is a reason to hop.
  const pose: ArchiePose = sorted ? 'petted' : lost ? 'sad' : picked !== null ? 'curious' : landed && isFull(tubes[landed.tube]) ? 'discover' : 'sit'

  const tap = (index: number) => {
    if (sorted) return
    if (picked === null) {
      if (!tubes[index].length || isFull(tubes[index])) return
      play('tap')
      return setPicked(index)
    }
    const count = movable(tubes, picked, index)
    if (count) {
      const next = pour(tubes, picked, index)
      setHistory([...history, next])
      setLanded({ tube: index, count })
      setPicked(null)
      return play(isSorted(next) ? 'success' : isFull(next[index]) ? 'found' : 'tap')
    }
    // It does not fit there. Take the other tube instead, or put the ball back.
    play('tap')
    setPicked(index === picked || !tubes[index].length || isFull(tubes[index]) ? null : index)
  }
  const back = (steps: Tubes[]) => {
    setHistory(steps)
    setPicked(null)
    setLanded(null)
    play('tap')
  }

  const rows = hard ? [tubes.slice(0, 6), tubes.slice(6)] : [tubes]
  return (
    <main className="chapter">
      <div className={`stage stage-kitchen stage-tubes${hard ? ' many' : ''}`}>
        <svg viewBox="0 0 400 128" className="scene" aria-hidden="true">
          <Tiles />
          <g transform="translate(200 101) scale(.37)"><ArchieFigure pose={pose} /></g>
          <rect y="116" width="400" height="40" fill="#b9784a" /><path d="M0 116H400" stroke="#8a5530" strokeWidth="4" />
        </svg>
        <div className="tubes" style={{ '--rows': rows.length } as CSSProperties}>
          {rows.map((row, r) => (
            <div key={r}>
              {row.map((tube, i) => {
                const index = r * 6 + i
                return (
                  <button key={index} onClick={() => tap(index)} disabled={sorted} aria-label={t('tube', { n: index + 1 })} aria-pressed={picked === index}>
                    <Tube balls={tube} lifted={picked === index} landed={landed?.tube === index ? landed.count : 0} />
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="panel">
        <div className={sorted ? 'sort-done' : undefined}>
          <p aria-live="polite">{sorted ? t('sorted') : stuck ? t('sortStuck') : !hard && t('c4sort')}</p>
          {sorted && <button className="button" onClick={onDone}>{t('next')}</button>}
        </div>
        {!sorted && (
          <div className="sort-foot">
            <button className="link" disabled={history.length < 2} onClick={() => back(history.slice(0, -1))}>{t('undo')}</button>
            <button className="link" disabled={history.length < 2} onClick={() => back(history.slice(0, 1))}>{t('sortAgain')}</button>
          </div>
        )}
      </div>
    </main>
  )
}

function Tube({ balls, lifted, landed }: { balls: number[]; lifted: boolean; landed: number }) {
  const full = isFull(balls)
  return (
    <svg viewBox="0 0 50 200" aria-hidden="true">
      <path d="M6 44V174Q6 195 25 195T44 174V44" fill="#fff" opacity=".55" />
      {balls.map((colour, i) => {
        const y = FLOOR - i * BALL
        const top = i === balls.length - 1
        const fresh = i >= balls.length - landed
        return (
          <g key={`${i}-${fresh}-${colour}`} transform={`translate(25 ${y})`}>
            <g className={`ball${fresh ? ' dropped' : ''}`} style={{ '--from': `${18 - y}px`, transform: lifted && top ? `translateY(${18 - y}px)` : undefined } as CSSProperties}>
              <circle r="16" fill={SUGAR[colour]} stroke="#4b2f1f" strokeWidth="2" />
              <path d={MARKS[colour]} fill="none" stroke={colour === 3 || colour === 5 ? '#4b2f1f' : '#fff'} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity=".55" />
              <path d="M-10-3Q-9-10-3-11" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
            </g>
          </g>
        )
      })}
      <path d={`M3 ${FLOOR - HEIGHT * BALL + 5}H9M41 ${FLOOR - HEIGHT * BALL + 5}H47M6 44V174Q6 195 25 195T44 174V44`} fill="none" stroke={full ? '#f6c344' : '#6d8fa3'} strokeWidth={full ? 4.5 : 3} strokeLinecap="round" />
    </svg>
  )
}
