import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChapterProps } from '.'
import { useGame } from '../app/game'
import { ArchieFigure } from '../art/Archie'
import { ITEMS } from '../art/Items'
import { Story, type Beat } from '../components/Story'
import { Success } from '../components/Success'
import type { TextKey } from '../i18n/en'
import { MusicTiles } from './MusicTiles'

const STORY: Beat[] = [
  { place: 'porch', pose: 'curious', text: 'c5s1' },
  { place: 'porch', pose: 'celebrate', text: 'c5s2' },
]
// C, F, G and A: enough for the first line of an old Russian song about a little fir tree.
const BELLS = [
  { hertz: 523.25, colour: '#c9342f', size: 1.2 },
  { hertz: 698.46, colour: '#e09a1f', size: 1.08 },
  { hertz: 783.99, colour: '#2f8a68', size: 0.98 },
  { hertz: 880, colour: '#3f74b8', size: 0.88 },
]
const TUNE = [0, 3, 3, 2, 3, 1, 0, 0]
// Each round repeats the one before and adds two notes.
const ROUNDS = [TUNE.slice(0, 4), TUNE.slice(0, 6), TUNE]
const BEAT = 620

export default function Chapter5({ onExit, challenge }: ChapterProps) {
  return challenge ? <Challenge onExit={onExit} /> : <Adventure onExit={onExit} />
}

/** Only the music tiles, with the whole song and faster. */
function Challenge({ onExit }: ChapterProps) {
  const { completeChallenge } = useGame()
  const [step, setStep] = useState<'play' | 'end'>('play')
  if (step === 'play') return <MusicTiles hard onDone={() => { completeChallenge(5); setStep('end') }} />
  return <Success text="x5end" button="back" onExit={onExit} />
}

function Adventure({ onExit }: ChapterProps) {
  const { complete } = useGame()
  const [step, setStep] = useState<'story' | 'bells' | 'tiles' | 'end'>('story')
  if (step === 'story') return <Story beats={STORY} onDone={() => setStep('bells')} />
  if (step === 'bells') return <Bells onDone={() => setStep('tiles')} />
  if (step === 'tiles') return <MusicTiles onDone={() => { complete(5); setStep('end') }} />
  return <Success text="c5end" tease="c5tease" onExit={onExit} />
}

function Bells({ onDone }: { onDone: () => void }) {
  const { t, note, play } = useGame()
  const [round, setRound] = useState(0)
  const [played, setPlayed] = useState(0)
  const [lit, setLit] = useState<number | null>(null)
  const [listening, setListening] = useState(true)
  const [text, setText] = useState<TextKey>('c5listen')
  const [done, setDone] = useState(false)
  const timers = useRef<number[]>([])
  const later = useCallback((action: () => void, delay: number) => {
    timers.current.push(window.setTimeout(action, delay))
  }, [])
  const quiet = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer))
    timers.current = []
  }, [])

  const ringBell = useCallback((bell: number) => {
    note(BELLS[bell].hertz)
    setLit(bell)
    later(() => setLit(null), BEAT * 0.6)
  }, [note, later])

  const demonstrate = useCallback((index: number, delay: number) => {
    quiet()
    setListening(true)
    setPlayed(0)
    const tune = ROUNDS[index]
    later(() => setText('c5listen'), Math.max(delay - 300, 0))
    tune.forEach((bell, i) => later(() => ringBell(bell), delay + i * BEAT))
    later(() => {
      setListening(false)
      setText(index === 2 ? 'c5all' : 'c5repeat')
    }, delay + tune.length * BEAT)
  }, [later, quiet, ringBell])

  useEffect(() => {
    demonstrate(0, 900)
    return quiet
  }, [demonstrate, quiet])

  const tap = (bell: number) => {
    if (listening || done) return
    ringBell(bell)
    if (ROUNDS[round][played] !== bell) {
      setText('c5wrong')
      return demonstrate(round, 2200)
    }
    if (played + 1 < ROUNDS[round].length) return setPlayed(played + 1)
    setPlayed(played + 1)
    if (round === 2) {
      setDone(true)
      setText('c5solved')
      return later(() => play('success'), 500)
    }
    setListening(true)
    setText('c5right')
    later(() => {
      setRound(round + 1)
      demonstrate(round + 1, 700)
    }, 2000)
  }
  const skip = () => {
    quiet()
    setLit(null)
    setDone(true)
    setText('c5skipped')
    play('silly')
  }

  return (
    <main className="chapter">
      <div className="stage stage-music">
        <svg viewBox="0 0 400 330" className="scene">
          <rect width="400" height="330" fill="#f7dfb0" />
          <path d="M0 24H400" stroke="#8a5530" strokeWidth="12" />
          <path d="M0 30Q50 52 100 30T200 30T300 30T400 30" fill="none" stroke="#2f6b57" strokeWidth="9" />
          {BELLS.map((bell, i) => (
            <g key={bell.colour} transform={`translate(${58 + i * 95} 88)`} role="button" tabIndex={0} aria-label={t('c5bell', { n: i + 1 })} aria-disabled={listening || done} className="spot"
              onClick={() => tap(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(i) } }}>
              <path d="M0-58V-30" stroke={bell.colour} strokeWidth="6" />
              <circle className="spot-ring" cy="4" r="46" />
              {lit === i && <circle cy="4" r="46" fill="#fff" opacity=".85" />}
              <g transform={`scale(${bell.size})`}><g className={`bell${lit === i ? ' ringing' : ''}`}>{ITEMS.bell}</g></g>
              <circle cy="52" r="10" fill={bell.colour} stroke="#4b2f1f" strokeWidth="2.5" />
            </g>
          ))}
          <g>{ROUNDS[round].map((bell, i) => {
            const x = 200 + (i - (ROUNDS[round].length - 1) / 2) * 36
            // A dot only gets its colour once the note was played, so it never gives the answer away.
            const show = i < played || done
            return <circle key={i} cx={x} cy="172" r={i === played && !listening && !done ? 14 : 10} fill={show ? BELLS[bell].colour : '#fffaf0'} stroke="#4b2f1f" strokeWidth="2.5" />
          })}</g>
          <g transform="translate(200 290) scale(.35)"><ArchieFigure pose={done ? 'petted' : lit === null ? 'curious' : 'discover'} /></g>
        </svg>
      </div>
      <div className="panel">
        <p aria-live="polite">{t(text)}</p>
        {done ? <button className="button" onClick={onDone}>{t('next')}</button> : (
          <div className="panel-foot">
            <button className="link" onClick={() => demonstrate(round, 300)} disabled={listening}>{t('c5again')}</button>
            <button className="link" onClick={skip}>{t('c5skip')}</button>
          </div>
        )}
      </div>
    </main>
  )
}
