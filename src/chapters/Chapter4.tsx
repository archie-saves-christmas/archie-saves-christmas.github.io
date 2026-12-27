import { useState } from 'react'
import type { ChapterProps } from '.'
import { useGame } from '../app/game'
import { ArchieFigure } from '../art/Archie'
import { Gingerbread, ICING, ICING_DOTS, ItemPicture } from '../art/Items'
import { Spot } from '../components/Spot'
import { Story, type Beat } from '../components/Story'
import { Success } from '../components/Success'
import type { TextKey } from '../i18n/en'

const STORY: Beat[] = [
  { place: 'home', pose: 'curious', text: 'c4s1' },
  { place: 'home', pose: 'stand', text: 'c4s2' },
]
const RECIPE = { flour: 3, honey: 2, egg: 2, spice: 1, butter: 1 } as const
type Ingredient = keyof typeof RECIPE
const SHELF = ['honey', 'onionName', 'flour', 'spice', 'egg', 'butter'] as const
const NAMES: Ingredient[] = ['flour', 'honey', 'egg', 'spice', 'butter']

export default function Chapter4({ onExit }: ChapterProps) {
  const { complete } = useGame()
  const [step, setStep] = useState<'story' | 'dough' | 'icing' | 'end'>('story')
  if (step === 'story') return <Story beats={STORY} onDone={() => setStep('dough')} />
  if (step === 'dough') return <Dough onDone={() => setStep('icing')} />
  // The icing is kept, because the gingerbread comes back in chapters 6 and 7.
  if (step === 'icing') return <Icing onDone={(icing) => { complete(4, icing.map((colour, dot) => `${dot}:${colour}`)); setStep('end') }} />
  return <Success text="c4end" tease="c4tease" onExit={onExit} />
}

function Dough({ onDone }: { onDone: () => void }) {
  const { t, play } = useGame()
  const [bowl, setBowl] = useState<Record<Ingredient, number>>({ flour: 0, honey: 0, egg: 0, spice: 0, butter: 0 })
  const [stolen, setStolen] = useState(false)
  const [text, setText] = useState<TextKey>('c4bake')
  const ready = NAMES.every((name) => bowl[name] === RECIPE[name])
  const amount = NAMES.reduce((sum, name) => sum + bowl[name], 0)

  const add = (item: (typeof SHELF)[number]) => {
    if (ready) return
    if (item === 'onionName') {
      play('silly')
      return setText('c4onion')
    }
    if (bowl[item] === RECIPE[item]) {
      play('silly')
      return setText('c4enough')
    }
    const next = { ...bowl, [item]: bowl[item] + 1 }
    // Archie takes one egg, once, as soon as both are in the bowl.
    if (!stolen && next.egg === RECIPE.egg) {
      setStolen(true)
      setBowl({ ...next, egg: next.egg - 1 })
      play('silly')
      return setText('c4theft')
    }
    setBowl(next)
    const done = NAMES.every((name) => next[name] === RECIPE[name])
    play(done ? 'success' : 'found')
    setText(done ? 'c4ready' : 'c4good')
  }

  return (
    <main className="chapter">
      <div className="stage stage-kitchen">
        <svg viewBox="0 0 400 210" className="scene" aria-hidden="true">
          <rect width="400" height="210" fill="#cfe5d6" />
          <g stroke="#bcd8c5" strokeWidth="3">{[40, 80, 120].map((y) => <path key={y} d={`M0 ${y}H400`} />)}{[50, 110, 170, 230, 290, 350].map((x) => <path key={x} d={`M${x} 0V150`} />)}</g>
          <path d="M20 0Q40 26 60 0M90 0Q104 16 118 0" fill="#fff" />
          <g transform="translate(300 134) scale(.46)"><ArchieFigure pose={text === 'c4theft' ? 'petted' : text === 'c4onion' ? 'curious' : ready ? 'discover' : 'sit'} /></g>
          <rect y="158" width="400" height="52" fill="#b9784a" /><path d="M0 158H400" stroke="#8a5530" strokeWidth="4" />
          <g transform="translate(130 118)">
            <ellipse cy="-10" rx="74" ry="17" fill="#e9eef5" stroke="#4b2f1f" strokeWidth="3" />
            <ellipse cy={-6} rx={amount ? 40 + amount * 3 : 0} ry={amount ? 7 + amount * 0.6 : 0} fill={ready ? '#b8743d' : '#e8c48f'} />
            <path d="M-74-10Q-68 62-26 66H26Q68 62 74-10Q40 12 0 12Q-40 12-74-10Z" fill="#6fa8dc" stroke="#4b2f1f" strokeWidth="3" strokeLinejoin="round" />
            <path d="M-58 14Q0 34 58 14" fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="2 12" strokeLinecap="round" />
          </g>
        </svg>
        <ul className="recipe">
          {NAMES.map((name) => (
            <li key={name} className={bowl[name] === RECIPE[name] ? 'full' : ''}><ItemPicture item={name} /><b>{bowl[name]}/{RECIPE[name]}</b></li>
          ))}
        </ul>
        {!ready && (
          <div className="shelf">
            {SHELF.map((item) => <button key={item} onClick={() => add(item)}><ItemPicture item={item} /><span>{t(`c4${item}`)}</span></button>)}
          </div>
        )}
      </div>
      <div className="panel">
        <p aria-live="polite">{t(text)}</p>
        {ready && <button className="button" onClick={onDone}>{t('next')}</button>}
      </div>
    </main>
  )
}

function Icing({ onDone }: { onDone: (icing: number[]) => void }) {
  const { t, play } = useGame()
  const [icing, setIcing] = useState<number[]>(ICING_DOTS.map(() => 0))
  const paint = (dot: number) => {
    play('tap')
    setIcing(icing.map((colour, i) => (i === dot ? (colour + 1) % ICING.length : colour)))
  }
  return (
    <main className="chapter">
      <div className="stage stage-table">
        <svg viewBox="-54 -48 108 96" className="scene icing">
          <ellipse cy="2" rx="52" ry="45" fill="#fffaf0" stroke="#8fb4cd" strokeWidth="1.5" />
          <Gingerbread icing={icing} />
          {ICING_DOTS.map(([x, y], i) => <Spot key={i} x={x} y={y} r={7.6} label={t('look', { n: i + 1 })} onPick={() => paint(i)}>{null}</Spot>)}
        </svg>
      </div>
      <div className="panel">
        <p>{t('c4decorate')}</p>
        <button className="button" onClick={() => onDone(icing)}>{t('c4done')}</button>
      </div>
    </main>
  )
}
