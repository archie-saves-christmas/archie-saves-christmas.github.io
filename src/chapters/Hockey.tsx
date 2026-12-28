import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useGame } from '../app/game'
import { ArchieFigure, type ArchiePose } from '../art/Archie'
import { Petting } from '../art/Petting'
import { Ice, Puck, Stick } from '../art/Rink'
import { Falcon, FanScarf, KhimikGoalie, KhimikJersey, KhimikShooter, NorilskJersey, RubinJersey, SokolGoalie, SokolJersey } from '../art/Team'
import { Score } from '../components/Score'
import { Spot } from '../components/Spot'
import type { TextKey } from '../i18n/en'
import { goalieAt, isSaved, SHOOTERS, shotTime, TARGETS, winner } from '../lib/hockey'

const TARGET_Y = 118
const FLIGHT = 420
// The next shooter comes by himself after this pause.
const PAUSE = 3000
// Khimik's shooter stands ready for a moment before he shoots.
const WIND_UP = 700
const SPOT = [200, 322] as const
// The backs of Khimik's shooters, one after the other.
const NUMBERS = [17, 71, 9, 44, 23, 91, 8, 27]

/** The last game: pick a team (only one is allowed), then a shootout against Khimik. Only a win leads on. */
export function Hockey({ onWon }: { onWon: () => void }) {
  const [picked, setPicked] = useState(false)
  return picked ? <Match onWon={onWon} /> : <PickTeam onPicked={() => setPicked(true)} />
}

function PickTeam({ onPicked }: { onPicked: () => void }) {
  const { t, play } = useGame()
  const [team, setTeam] = useState<number | null>(null)
  const [stroked, setStroked] = useState(false)
  const teams: { name: string; picture: ReactNode }[] = [
    { name: t('hRubin'), picture: <RubinJersey /> },
    { name: t('hKhimik'), picture: <KhimikJersey /> },
    { name: t('hSokolName'), picture: <SokolJersey /> },
    { name: t('hNorilsk'), picture: <NorilskJersey /> },
  ]
  if (team === 2 && !stroked) return (
    <main className="chapter">
      <div className="stage stage-warm"><Petting label={t('hPetLabel')}><Falcon /></Petting></div>
      <div className="panel"><p aria-live="polite">{t('hPet')}</p><button className="button" onClick={() => setStroked(true)}>{t('next')}</button></div>
    </main>
  )
  if (team === 2) return (
    <main className="chapter">
      <div className="stage stage-room versus">
        <svg viewBox="0 0 400 300" className="scene" role="img" aria-label={`${t('hSokol')} – ${t('hKhimik')}`}>
          <g transform="translate(100 140) scale(1.5)"><SokolJersey /></g>
          <g transform="translate(300 140) scale(1.5)"><KhimikJersey /></g>
          <g fontSize="30" fontWeight="800" textAnchor="middle" fill="#fff8e8" fontFamily="var(--display)"><text x="100" y="256">{t('hSokol')}</text><text x="200" y="152">–</text><text x="300" y="256">{t('hKhimik')}</text></g>
        </svg>
      </div>
      <div className="panel"><p aria-live="polite">{t('hDraw')}</p><button className="button" onClick={() => { play('whistle'); onPicked() }}>{t('hStart')}</button></div>
    </main>
  )
  return (
    <main className="chapter">
      <div className="stage stage-room teams">
        {teams.map(({ name, picture }, i) => (
          <button key={name} className={team === i ? 'asked' : ''} onClick={() => { play(i === 2 ? 'success' : 'silly'); setTeam(i) }}>
            <svg viewBox="-55 -55 110 110" aria-hidden="true">{picture}</svg>
            <span>{name}</span>
          </button>
        ))}
      </div>
      <div className="panel">
        <p aria-live="polite">{t(team === null ? 'hPick' : 'hNo')}</p>
      </div>
    </main>
  )
}

/** "shot" and "incoming" are flying pucks, "scored" and "answered" the pauses after them. */
type Phase = 'aim' | 'shot' | 'scored' | 'incoming' | 'answered' | 'over'
const START = { x: SPOT[0], y: SPOT[1] }

function Match({ onWon }: { onWon: () => void }) {
  const { t, play } = useGame()
  const [phase, setPhase] = useState<Phase>('aim')
  const [shots, setShots] = useState<{ sokol: boolean[]; khimik: boolean[] }>({ sokol: [], khimik: [] })
  const [losses, setLosses] = useState(0)
  const [text, setText] = useState<TextKey>('hAim')
  const [goalie, setGoalie] = useState(200)
  const [sokolGoalie, setSokolGoalie] = useState(1)
  const [puck, setPuck] = useState<{ x: number; y: number }>(START)
  const clock = useRef(0)
  const target = useRef(1)
  const keeper = useRef(1)
  const won = winner(shots.sokol, shots.khimik)

  // One loop per phase: it moves the goalkeeper and the puck, and settles the shot when the puck arrives.
  useEffect(() => {
    if (phase !== 'aim' && phase !== 'shot' && phase !== 'incoming') return
    let frame = 0
    let last = 0
    let flown = phase === 'incoming' ? -WIND_UP : 0
    const time = phase === 'shot' ? FLIGHT : shotTime(shots.khimik.length, losses)
    const settle = () => {
      const goal = phase === 'shot' ? !isSaved(target.current, goalieAt(clock.current, losses)) : keeper.current !== target.current
      const next = phase === 'shot' ? { ...shots, sokol: [...shots.sokol, goal] } : { ...shots, khimik: [...shots.khimik, goal] }
      const end = winner(next.sokol, next.khimik)
      setShots(next)
      setPhase(end ? 'over' : phase === 'shot' ? 'scored' : 'answered')
      if (end) {
        play(end === 'sokol' ? 'success' : 'silly')
        setText(end === 'sokol' ? 'hWon' : 'hLost')
        if (end === 'khimik') setLosses(losses + 1)
        return
      }
      play(goal === (phase === 'shot') ? 'found' : 'silly')
      setText(phase === 'shot' ? (goal ? 'hGoal' : 'hMiss') : goal ? 'hIn' : 'hHeld')
    }
    const tick = (now: number) => {
      // Never jump far after the phone was locked or the tab was hidden.
      const step = last ? Math.min(now - last, 50) : 0
      last = now
      if (phase !== 'incoming') {
        clock.current += step
        setGoalie(goalieAt(clock.current, losses))
      }
      if (phase !== 'aim') {
        flown += step
        const part = Math.min(Math.max(flown, 0) / time, 1)
        setPuck({ x: START.x + (TARGETS[target.current] - START.x) * part, y: START.y + (TARGET_Y + 30 - START.y) * part })
        if (part === 1) return settle()
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [phase, shots, losses, play])

  // The next shooter waits a few seconds and then starts without a tap.
  useEffect(() => {
    if (phase !== 'scored' && phase !== 'answered') return
    const timer = window.setTimeout(() => {
      setPuck(START)
      if (phase === 'answered') {
        setText('hYour')
        return setPhase('aim')
      }
      target.current = Math.floor(Math.random() * 3)
      keeper.current = 1
      setSokolGoalie(1)
      setText('hSave')
      setPhase('incoming')
    }, PAUSE)
    return () => window.clearTimeout(timer)
  }, [phase])

  const pick = (index: number) => {
    if (phase === 'aim') {
      target.current = index
      play('tap')
      setPhase('shot')
    } else if (phase === 'incoming') {
      keeper.current = index
      setSokolGoalie(index)
    }
  }
  const again = () => {
    setShots({ sokol: [], khimik: [] })
    setText('hAim')
    setPuck(START)
    play('whistle')
    setPhase('aim')
  }

  // Sokol's goal stays in the picture until the next Sokol shot, also after the last one.
  const defending = phase === 'incoming' || phase === 'answered' || (phase === 'over' && shots.khimik.length === shots.sokol.length)
  const level = phase === 'answered' && shots.khimik.length >= SHOOTERS
  const after = phase === 'scored' ? t('hNext') : level ? t('hExtra') : phase === 'answered' ? t('hYou') : ''
  // Archie watches from the side and lives through every shot.
  const cheer: ArchiePose = text === 'hWon' || text === 'hGoal' || text === 'hHeld' ? 'petted' : text === 'hLost' ? 'sad' : defending ? 'curious' : 'sit'
  const names = ['left', 'hMiddle', 'right'] as const
  return (
    <main className="chapter">
      <div className="stage stage-rink">
        <svg viewBox="0 0 400 360" className="scene rink">
          <Ice />

          {defending
            ? <g className="keeper" style={{ transform: `translateX(${TARGETS[sokolGoalie]}px)` }} pointerEvents="none"><g transform="translate(0 200) scale(.72)"><SokolGoalie /></g></g>
            : <g transform={`translate(${goalie} 200) scale(.72)`} pointerEvents="none"><KhimikGoalie /></g>}

          {(phase === 'aim' || phase === 'shot' || phase === 'incoming') && TARGETS.map((x, i) => (
            <Spot key={x} x={x} y={TARGET_Y + 14} r={35} label={t(names[i])} onPick={() => pick(i)}>
              {phase !== 'shot' && <g fill="none" stroke={defending ? '#2a5caa' : '#d2322d'} strokeWidth="4"><circle r="22" fill="#fff" fillOpacity=".35" /><circle r="7" fill={defending ? '#2a5caa' : '#d2322d'} stroke="none" /></g>}
            </Spot>
          ))}

          {defending && <g transform="translate(140 352) scale(.95)" pointerEvents="none"><KhimikShooter number={NUMBERS[(shots.khimik.length - (phase === 'incoming' ? 0 : 1)) % NUMBERS.length]} /></g>}
          <g transform={`translate(${defending ? 338 : 66} 306) scale(.4)`} pointerEvents="none"><ArchieFigure pose={cheer} /><FanScarf /></g>
          {!defending && <Stick />}
          <g transform={`translate(${puck.x} ${puck.y}) scale(${0.6 + (puck.y / SPOT[1]) * 0.5})`} pointerEvents="none"><Puck /></g>
        </svg>
        <Score {...shots} />
      </div>
      <div className="panel">
        <p aria-live="polite">{t(text)} {after}</p>
        {won === 'sokol' && <button className="button" onClick={onWon}>{t('next')}</button>}
        {won === 'khimik' && <button className="button" onClick={again}>{t('hAgain')}</button>}
      </div>
    </main>
  )
}
