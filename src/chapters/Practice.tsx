import { useEffect, useState } from 'react'
import { useGame } from '../app/game'
import { ArchieFigure, type ArchiePose } from '../art/Archie'
import { Ice, Puck, Stick } from '../art/Rink'
import { FanScarf } from '../art/Team'
import { NextButton } from '../components/NextButton'
import { Spot } from '../components/Spot'
import type { TextKey } from '../i18n/en'
import { SHOOTERS, TARGETS } from '../lib/hockey'

const TARGET_Y = 132
const FLIGHT = 620
const PAUSE = 3200

/** Where Archie waits before each shot. The goal gets emptier every time, and it never helps. */
const WAITING: { x: number; y: number; size: number; pose: ArchiePose; text: TextKey }[] = [
  { x: 200, y: 168, size: 0.33, pose: 'sit', text: 'wAim1' },
  { x: 128, y: 168, size: 0.33, pose: 'sit', text: 'wAim2' },
  { x: 48, y: 186, size: 0.33, pose: 'curious', text: 'wAim3' },
  { x: 200, y: 172, size: 0.33, pose: 'sleep', text: 'wAim4' },
  { x: 370, y: 46, size: 0.19, pose: 'curious', text: 'wAim5' },
]
const CAUGHT: TextKey[] = ['wHeld1', 'wHeld2', 'wHeld3', 'wHeld4', 'wHeld5']

/** The joke challenge of chapter 7: she shoots, and Archie catches every single puck. */
export function Practice({ onDone }: { onDone: () => void }) {
  const [ready, setReady] = useState(false)
  return ready ? <Shots onDone={onDone} /> : <Rules onStart={() => setReady(true)} />
}

function Rules({ onStart }: { onStart: () => void }) {
  const { t, play } = useGame()
  return (
    <main className="chapter">
      <div className="stage stage-rink">
        <svg viewBox="0 0 400 250" className="scene" aria-hidden="true">
          <Ice />
          <g transform="translate(200 168) scale(.36)"><ArchieFigure pose="petted" /><FanScarf /></g>
          {Array.from({ length: SHOOTERS }, (_, i) => <g key={i} transform={`translate(${120 + i * 40} 228)`}><Puck /></g>)}
        </svg>
      </div>
      <div className="panel">
        <h2>{t('wTitle')}</h2>
        <ol className="rules">{(['wRule1', 'wRule2', 'wRule3'] as const).map((rule) => <li key={rule}>{t(rule)}</li>)}</ol>
        <NextButton label={t('hStart')} onClick={() => { play('whistle'); onStart() }} />
      </div>
    </main>
  )
}

function Shots({ onDone }: { onDone: () => void }) {
  const { t, play } = useGame()
  const [shot, setShot] = useState(0)
  const [phase, setPhase] = useState<'aim' | 'shot' | 'caught' | 'over'>('aim')
  const [target, setTarget] = useState(1)

  useEffect(() => {
    if (phase !== 'shot' && phase !== 'caught') return
    const timer = window.setTimeout(() => {
      if (phase === 'shot') {
        play('found')
        return setPhase('caught')
      }
      if (shot === SHOOTERS - 1) {
        play('success')
        return setPhase('over')
      }
      setShot(shot + 1)
      setPhase('aim')
    }, phase === 'shot' ? FLIGHT : PAUSE)
    return () => window.clearTimeout(timer)
  }, [phase, shot, play])

  const pick = (index: number) => {
    if (phase !== 'aim') return
    play('tap')
    setTarget(index)
    setPhase('shot')
  }

  const waiting = WAITING[shot]
  const jumping = phase === 'shot' || phase === 'caught'
  const archie = phase === 'over' ? { x: 200, y: 262, size: 0.6 } : jumping ? { x: TARGETS[target], y: 156, size: 0.33 } : waiting
  const pose = phase === 'over' || phase === 'caught' ? 'petted' : phase === 'shot' ? 'discover' : waiting.pose
  const caught = shot + (phase === 'caught' || phase === 'over' ? 1 : 0)
  const names = ['left', 'hMiddle', 'right'] as const
  return (
    <main className="chapter">
      <div className="stage stage-rink">
        <svg viewBox="0 0 400 360" className="scene rink">
          <Ice />
          <g pointerEvents="none">
            {Array.from({ length: phase === 'caught' ? shot : caught }, (_, i) => <g key={i} transform={`translate(352 ${226 - i * 9}) scale(.8)`}><Puck /></g>)}
          </g>
          <g className={`wall wall-${phase}`} style={{ transform: `translate(${archie.x}px, ${archie.y}px) scale(${archie.size})` }} pointerEvents="none">
            <ArchieFigure pose={pose} />
            {pose !== 'sleep' && <FanScarf />}
            {phase === 'caught' && <g transform="translate(0 -62) scale(2.3)"><Puck /></g>}
          </g>
          {phase === 'aim' && TARGETS.map((x, i) => (
            <Spot key={x} x={x} y={TARGET_Y} r={35} label={t(names[i])} onPick={() => pick(i)}>
              <g fill="none" stroke="#d2322d" strokeWidth="4"><circle r="22" fill="#fff" fillOpacity=".35" /><circle r="7" fill="#d2322d" stroke="none" /></g>
            </Spot>
          ))}
          {phase !== 'over' && <Stick />}
          {(phase === 'aim' || phase === 'shot') && (
            <g className={phase === 'shot' ? 'flying' : undefined} style={{ transform: phase === 'shot' ? `translate(${TARGETS[target]}px, ${TARGET_Y}px) scale(.8)` : 'translate(200px, 322px) scale(1.1)' }} pointerEvents="none"><Puck /></g>
          )}
        </svg>
      </div>
      <div className="panel">
        <p aria-live="polite">{t(phase === 'over' ? 'wOver' : phase === 'caught' ? CAUGHT[shot] : waiting.text)}</p>
        {phase === 'over' && <NextButton label={t('next')} onClick={onDone} />}
      </div>
    </main>
  )
}
