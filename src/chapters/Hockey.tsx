import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useGame } from '../app/game'
import { ArchieFigure } from '../art/Archie'
import { Petting } from '../art/Petting'
import { Falcon, FanScarf, KhimikGoalie, KhimikJersey, KhimikShooter, SausageJersey, SofaJersey, SokolJersey } from '../art/Team'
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
    { name: t('hSofa'), picture: <SofaJersey /> },
    { name: t('hKhimik'), picture: <KhimikJersey /> },
    { name: t('hSokolName'), picture: <SokolJersey /> },
    { name: t('hSausage'), picture: <SausageJersey /> },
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
  const [archie, setArchie] = useState(1)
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
      setArchie(1)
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
      setArchie(index)
    }
  }
  const again = () => {
    setShots({ sokol: [], khimik: [] })
    setText('hAim')
    setPuck(START)
    play('whistle')
    setPhase('aim')
  }

  // Archie's goal stays in the picture until the next Sokol shot, also after the last one.
  const defending = phase === 'incoming' || phase === 'answered' || (phase === 'over' && shots.khimik.length === shots.sokol.length)
  const level = phase === 'answered' && shots.khimik.length >= SHOOTERS
  const after = phase === 'scored' ? t('hNext') : level ? t('hExtra') : phase === 'answered' ? t('hYou') : ''
  const names = ['left', 'hMiddle', 'right'] as const
  return (
    <main className="chapter">
      <div className="stage stage-rink">
        <svg viewBox="0 0 400 360" className="scene rink">
          <rect width="400" height="360" fill="#d6ebf5" />
          <g fill="#8d97b8">{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={14 + i * 29} cy={i % 2 ? 22 : 30} r="13" fill={['#7d6ba0', '#c9605a', '#4f7fb5', '#d9a24a'][i % 4]} />)}</g>
          <rect y="38" width="400" height="26" fill="#fff" stroke="#4b2f1f" strokeWidth="3" />
          <rect y="56" width="400" height="8" fill="#f6c344" />
          <path d="M0 196H400" stroke="#d2322d" strokeWidth="4" />
          <path d="M96 198Q110 250 200 250T304 198Z" fill="#a9d6ee" stroke="#d2322d" strokeWidth="3" />
          <path d="M96 76H304V196H96Z" fill="#f6fbfe" />
          <path d={`M${Array.from({ length: 12 }, (_, i) => `${112 + i * 16} 76V196`).join('M')}M96 92H304M96 108H304M96 124H304M96 140H304M96 156H304M96 172H304`} stroke="#b9cfdc" strokeWidth="1.5" />
          <path d="M94 198V74H306V198" fill="none" stroke="#d2322d" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />

          {defending
            ? <g className="keeper" style={{ transform: `translateX(${TARGETS[archie]}px)` }} pointerEvents="none"><g transform="translate(0 168) scale(.33)"><ArchieFigure pose={phase === 'incoming' ? 'discover' : shots.khimik.at(-1) ? 'curious' : 'petted'} /><FanScarf /></g></g>
            : <g transform={`translate(${goalie} 200) scale(.72)`} pointerEvents="none"><KhimikGoalie /></g>}

          {(phase === 'aim' || phase === 'shot' || phase === 'incoming') && TARGETS.map((x, i) => (
            <Spot key={x} x={x} y={TARGET_Y + 14} r={35} label={t(names[i])} onPick={() => pick(i)}>
              {phase !== 'shot' && <g fill="none" stroke={defending ? '#2a5caa' : '#d2322d'} strokeWidth="4"><circle r="22" fill="#fff" fillOpacity=".35" /><circle r="7" fill={defending ? '#2a5caa' : '#d2322d'} stroke="none" /></g>}
            </Spot>
          ))}

          {defending
            ? <g transform="translate(140 352) scale(.95)" pointerEvents="none"><KhimikShooter /></g>
            : <g transform="translate(66 306) scale(.4)" pointerEvents="none"><ArchieFigure pose={text === 'hWon' || text === 'hGoal' ? 'petted' : 'sit'} /><FanScarf /></g>}
          {!defending && <g pointerEvents="none"><path d="M306 356L238 332H214" fill="none" stroke="#4b2f1f" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" /><path d="M306 356L238 332H214" fill="none" stroke="#e6cf9f" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /></g>}
          <g transform={`translate(${puck.x} ${puck.y}) scale(${0.6 + (puck.y / SPOT[1]) * 0.5})`} pointerEvents="none"><path d="M-15-3V4Q-15 11 0 11T15 4V-3Z" fill="#17151b" /><ellipse cy="-3" rx="15" ry="7" fill="#3b3743" stroke="#17151b" strokeWidth="2" /></g>
        </svg>
        <div className="score" role="status" aria-label={`${t('hSokol')} ${count(shots.sokol)} : ${count(shots.khimik)} ${t('hKhimik')}`}>
          <Tally name={t('hSokol')} shots={shots.sokol} />
          <b>{count(shots.sokol)} : {count(shots.khimik)}</b>
          <Tally name={t('hKhimik')} shots={shots.khimik} />
        </div>
      </div>
      <div className="panel">
        <p aria-live="polite">{t(text)} {after}</p>
        {won === 'sokol' && <button className="button" onClick={onWon}>{t('next')}</button>}
        {won === 'khimik' && <button className="button" onClick={again}>{t('hAgain')}</button>}
      </div>
    </main>
  )
}

const count = (shots: boolean[]) => shots.filter(Boolean).length

/** A dot for each shooter: yellow for a goal, red for a miss. After five shooters each it shows the last five. */
function Tally({ name, shots }: { name: string; shots: boolean[] }) {
  const last = shots.slice(-SHOOTERS)
  return <span>{name}<i aria-hidden="true">{Array.from({ length: SHOOTERS }, (_, i) => <i key={i} className={last[i] === undefined ? '' : last[i] ? 'goal' : 'miss'} />)}</i></span>
}
