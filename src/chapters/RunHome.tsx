import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent } from 'react'
import { useGame } from '../app/game'
import { ArchieBack } from '../art/Archie'
import { Fir } from '../art/Backdrop'
import { PawShape } from '../art/shapes'
import { advance, EASY, HARD, JUMP, layCourse, leap, startRun, toLane, type Run, type Thing } from '../lib/run'

// The picture is 400 by 390. Things far away are small and close to the horizon.
const HORIZON = 128
const GROUND = 322
const LANE = 116
const FAR = 72
const ARRIVE = 1300
const look = (metres: number) => 1 / (1 + metres / 14)
const place = (metres: number, side: number) => `translate(${(200 + side * LANE * look(metres)).toFixed(1)} ${(HORIZON + (GROUND - HORIZON) * look(metres)).toFixed(1)}) scale(${look(metres).toFixed(3)})`
const line = { stroke: '#4b2f1f', strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

type Phase = 'ready' | 'running' | 'home' | 'lost'

/** Archie runs home over the ice. The easy run cannot be lost; the hard one is longer, faster and has piles of snow to jump over. */
export function RunHome({ hard = false, onDone }: { hard?: boolean; onDone: () => void }) {
  const { t, play } = useGame()
  const level = hard ? HARD : EASY
  const [phase, setPhase] = useState<Phase>('ready')
  const [course, setCourse] = useState(() => layCourse(level))
  const [run, setRun] = useState(startRun)
  const [side, setSide] = useState(0)
  const [arrived, setArrived] = useState(0)
  // The loop and the taps share the newest state here, because taps come between two pictures.
  const live = useRef(run)
  const touch = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    if (phase !== 'running' && phase !== 'home') return
    let frame = 0
    let last = 0
    let since = 0
    const tick = (now: number) => {
      // Never jump far after the phone was locked, and stand still while the settings are open.
      const step = last && !document.querySelector('dialog[open]') ? Math.min(now - last, 50) : 0
      last = now
      if (phase === 'home') {
        since += step
        setArrived(Math.min(since / ARRIVE, 1))
        setSide((value) => value * Math.max(0, 1 - step / 200))
        if (since >= ARRIVE + 300) return onDone()
      } else {
        const before = live.current
        const next = advance(before, course, level, step)
        live.current = next
        setRun(next)
        setSide((value) => value + (next.lane - 1 - value) * Math.min(1, step / 55))
        if (next.hits > before.hits) play('silly')
        if (next.hits >= level.bumps) return setPhase('lost')
        if (next.way >= course.length) {
          play('found')
          return setPhase('home')
        }
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [phase, course, level, play, onDone])

  const steer = (change: (now: Run) => Run) => {
    if (phase === 'running') live.current = change(live.current)
  }
  const left = () => steer((now) => toLane(now, now.lane - 1))
  const right = () => steer((now) => toLane(now, now.lane + 1))
  const jump = () => {
    if (hard) steer(leap)
  }

  const keys = useRef<Record<string, () => void>>({})
  useEffect(() => {
    keys.current = { ArrowLeft: left, ArrowRight: right, ArrowUp: jump, ' ': jump }
  })
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const act = keys.current[event.key]
      if (!act || document.querySelector('dialog[open]') || (event.key === ' ' && event.target instanceof HTMLButtonElement)) return
      event.preventDefault()
      if (!event.repeat) act()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const start = () => {
    if (phase === 'lost') setCourse(layCourse(level))
    live.current = startRun()
    setRun(live.current)
    setSide(0)
    play('whistle')
    setPhase('running')
  }

  // A swipe counts as soon as it is clear, without waiting for the finger to leave. A tap sends Archie to that lane.
  const swipe = (event: PointerEvent) => {
    if (!touch.current) return
    const [dx, dy] = [event.clientX - touch.current.x, event.clientY - touch.current.y]
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return
    touch.current = null
    if (Math.abs(dx) > Math.abs(dy)) (dx > 0 ? right : left)()
    else if (dy < 0) jump()
  }
  const tap = (event: PointerEvent) => {
    if (!touch.current) return
    touch.current = null
    const box = event.currentTarget.getBoundingClientRect()
    steer((now) => toLane(now, Math.floor(((event.clientX - box.left) / box.width) * 3)))
  }
  const { way, hits, dazed } = run
  const height = run.jump === null ? 0 : Math.sin((run.jump / JUMP) * Math.PI) * 74
  const house = course.length - way + 9
  const things: { key: string; metres: number; side: number; thing: Thing | 'fir' }[] = []
  for (let i = Math.ceil((way - 3) / 9); i * 9 < way + FAR; i++) {
    for (const edge of [-1, 1]) things.push({ key: `f${i * edge}${edge}`, metres: i * 9 + (edge > 0 ? 4 : 0) - way, side: edge * (2.15 + ((i * 7) % 5) * 0.16), thing: 'fir' })
  }
  course.rows.forEach((row, i) => {
    if (row.at > way - 3 && row.at < way + FAR) row.things.forEach((thing, lane) => thing && things.push({ key: `r${i}${lane}`, metres: row.at - way, side: lane - 1, thing }))
  })
  things.sort((a, b) => b.metres - a.metres)
  const draw = (list: typeof things) => list.map(({ key, metres, side: x, thing }) => (
    <g key={key} transform={place(metres, x)} opacity={Math.min(1, (FAR - metres) / 12)} data-thing={thing}><Obstacle thing={thing} /></g>
  ))
  const depth = phase === 'home' ? arrived * 8 : 0

  return (
    <main className="chapter">
      <div className="stage stage-run">
        <svg viewBox="0 0 400 390" className="scene swipe" data-lane={run.lane} data-way={Math.round(way)} data-hits={hits}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); touch.current = { x: e.clientX, y: e.clientY } }} onPointerMove={swipe} onPointerUp={tap} onPointerCancel={() => { touch.current = null }}>
          <rect width="400" height="390" fill={hard ? '#2c3b68' : '#a9d3ea'} />
          {hard ? <g fill="#fff">{[[40, 62], [96, 88], [150, 58], [246, 74], [312, 54], [372, 92]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" />)}</g> : <circle cx="330" cy="84" r="24" fill="#ffe9a8" />}
          <path d="M0 126Q70 92 150 118T290 108T400 122V390H0Z" fill={hard ? '#8fa3cc' : '#cfe4f1'} />
          <rect y={HORIZON} width="400" height="262" fill={hard ? '#dde6f5' : '#fff'} />
          <path d={`M200 ${HORIZON}L-58 390H458Z`} fill={hard ? '#9cc7e2' : '#bfe3f3'} />
          <g stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".8">
            {Array.from({ length: 11 }, (_, i) => Math.ceil(way / 6) + i).map((i) => <path key={i} transform={place(i * 6 - way, ((i * 5) % 7) * 0.4 - 1.2)} d="M-22 6L22-6" />)}
          </g>
          {house < FAR && <g transform={place(house, 0)} opacity={Math.min(1, (FAR - house) / 12)}><House /></g>}
          {draw(things.filter(({ metres }) => metres >= depth))}
          <g transform={place(depth, side)} opacity={dazed && phase !== 'lost' && Math.floor(dazed / 110) % 2 ? 0.55 : 1}>
            <ellipse rx={34 - height * 0.16} ry="7" fill="#22335c" opacity=".25" />
            <g transform={`translate(0 ${-height}) rotate(${dazed ? Math.sin(dazed / 70) * 12 : (run.lane - 1 - side) * 14}) scale(.36) translate(0 -112)`}><ArchieBack running={phase === 'running' || phase === 'home'} /></g>
          </g>
          {draw(things.filter(({ metres }) => metres < depth))}
          <g>
            <rect x="34" y="10" width="332" height="30" rx="15" fill="#22335c" opacity=".8" />
            <path d="M56 25H336" stroke="#8fa6cf" strokeWidth="4" strokeLinecap="round" />
            <path d="M334 34V22L346 13L358 22V34Z" fill="#e2574f" stroke="#fff8e8" strokeWidth="2" strokeLinejoin="round" />
            <g transform={`translate(${46 + Math.min(way / course.length, 1) * 276} 14) scale(1.1)`} fill="#f6c344"><PawShape /></g>
            {hard && [0, 1, 2].map((i) => <path key={i} transform={`translate(${346 - i * 34} 62) scale(.8)`} d="M0 14C-30-6-16-26 0-12C16-26 30-6 0 14Z" fill={i < level.bumps - hits ? '#e2574f' : 'none'} stroke="#fff8e8" strokeWidth="3" />)}
          </g>
        </svg>
      </div>
      <div className="panel">
        {phase === 'ready' && <p>{t(hard ? 'x3' : 'c3run')}</p>}
        {phase === 'lost' && <p aria-live="polite">{t('runLost')}</p>}
        {phase === 'ready' || phase === 'lost' ? <button className="button" onClick={start}>{t(phase === 'lost' ? 'runAgain' : 'runStart')}</button> : (
          <div className="pad">
            <PadButton label={t('left')} path="M15 4L7 12L15 20" onPress={left} />
            {hard && <PadButton label={t('jump')} path="M4 15L12 7L20 15" onPress={jump} />}
            <PadButton label={t('right')} path="M9 4L17 12L9 20" onPress={right} />
          </div>
        )}
      </div>
    </main>
  )
}

/** Acts when the finger comes down, not when it leaves, because every moment counts. */
function PadButton({ label, path, onPress }: { label: string; path: string; onPress: () => void }) {
  const onKeyDown = (event: ReactKeyboardEvent) => {
    if ((event.key === 'Enter' || event.key === ' ') && !event.repeat) onPress()
  }
  return <button aria-label={label} onPointerDown={onPress} onKeyDown={onKeyDown}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={path} /></svg></button>
}

function Obstacle({ thing }: { thing: Thing | 'fir' }) {
  if (thing === 'fir') return <Fir x={0} y={6} s={1.15} fill="#3a7d62" />
  if (thing === 'tree') return <><ellipse cy="4" rx="44" ry="9" fill="#fff" /><Fir x={0} y={6} s={0.86} /></>
  if (thing === 'hole') return (
    <>
      <path d="M-52 2L-40-12L-14-17L16-14L42-13L53 1L38 14L8 18L-22 15L-44 14Z" fill="#e9f6fc" stroke="#7fb0cc" strokeWidth="3" strokeLinejoin="round" />
      <path d="M-41 2L-31-7L-10-11L14-9L34-8L41 1L29 9L6 12L-18 10L-34 9Z" fill="#24527e" />
      <path d="M-20 1Q-12-4-4 1T12 1" fill="none" stroke="#7fb0cc" strokeWidth="3" strokeLinecap="round" />
    </>
  )
  return (
    <>
      <path d="M-54 8Q-56-18-34-22Q-26-42-4-36Q20-44 30-24Q54-20 54 8Q0 18-54 8Z" fill="#fff" stroke="#7f9cc0" strokeWidth="3" strokeLinejoin="round" />
      <path d="M-34-4Q-28-16-14-14M8-20Q20-22 26-12" fill="none" stroke="#c3d5e8" strokeWidth="5" strokeLinecap="round" />
    </>
  )
}

function House() {
  return (
    <g>
      <rect x="-130" y="-150" width="260" height="154" fill="#b9543f" {...line} />
      <path d="M-160-138L0-250L160-138L146-122L0-224L-146-122Z" fill="#fff" stroke="#cfe2ee" strokeWidth="3" />
      <path d="M-128-130L0-222L128-130Z" fill="#a2452f" />
      <rect x="-36" y="-104" width="72" height="108" rx="6" fill="#ffd98a" {...line} />
      <g fill="#ffe39a" stroke="#fff8e8" strokeWidth="6"><rect x="-108" y="-100" width="46" height="50" rx="4" /><rect x="62" y="-100" width="46" height="50" rx="4" /></g>
    </g>
  )
}
