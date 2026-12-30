import { useState } from 'react'
import type { ChapterProps } from '.'
import { useGame } from '../app/game'
import { Gingerbread, ItemPicture } from '../art/Items'
import { RoomBasket, RoomTable, RoomTree, RoomWall, type Placed } from '../art/Room'
import { Lights } from '../components/Lights'
import { NextButton } from '../components/NextButton'
import { Spot } from '../components/Spot'
import { Story, type Beat } from '../components/Story'
import { Success } from '../components/Success'
import type { TextKey } from '../i18n/en'
import { Wiring } from './Wiring'

const STORY: Beat[] = [
  { place: 'home', pose: 'sit', text: 'c6s1' },
  { place: 'home', pose: 'discover', text: 'c6s2' },
]
type Home = 'tree' | 'table' | 'basket'
const THINGS: [Placed, Home][] = [
  ['bauble', 'tree'], ['teapot', 'table'], ['ball', 'basket'], ['garland', 'tree'], ['gingerbread', 'table'],
  ['toy', 'basket'], ['bell', 'tree'], ['candle', 'table'], ['bone', 'basket'],
]
const REFUSAL: Record<Home, TextKey> = { tree: 'c6noTree', table: 'c6noTable', basket: 'c6noBasket' }

export default function Chapter6({ onExit, challenge }: ChapterProps) {
  return challenge ? <Challenge onExit={onExit} /> : <Adventure onExit={onExit} />
}

/** Only the wires, with more of them. */
function Challenge({ onExit }: ChapterProps) {
  const { completeChallenge } = useGame()
  const [step, setStep] = useState<'play' | 'lit' | 'end'>('play')
  if (step === 'play') return <Wiring hard onDone={() => { completeChallenge(6); setStep('lit') }} />
  if (step === 'lit') return <Lights onDone={() => setStep('end')} />
  return <Success text="x6end" button="back" onExit={onExit} />
}

function Adventure({ onExit }: ChapterProps) {
  const { complete } = useGame()
  const [step, setStep] = useState<'story' | 'sort' | 'wires' | 'lit' | 'end'>('story')
  if (step === 'story') return <Story beats={STORY} onDone={() => setStep('sort')} />
  if (step === 'sort') return <Sorting onDone={() => setStep('wires')} />
  if (step === 'wires') return <Wiring onDone={() => { complete(6); setStep('lit') }} />
  if (step === 'lit') return <Lights onDone={() => setStep('end')} />
  return <Success text="c6end" tease="c6tease" onExit={onExit} />
}

function Sorting({ onDone }: { onDone: () => void }) {
  const { t, play } = useGame()
  const [text, setText] = useState<TextKey>('c6play')
  const [placed, setPlaced] = useState(0)
  const has = (item: Placed) => THINGS.slice(0, placed).some(([thing]) => thing === item)
  const current = THINGS[placed] as (typeof THINGS)[number] | undefined

  const put = (home: Home) => {
    if (!current) return
    const [, right] = current
    if (home !== right) {
      play('silly')
      return setText(REFUSAL[home])
    }
    setPlaced(placed + 1)
    const last = placed + 1 === THINGS.length
    play(last ? 'success' : 'found')
    setText(last ? 'c6solved' : 'c6yes')
  }

  return (
    <main className="chapter">
      <div className="stage stage-room">
        <svg viewBox="0 0 400 330" className="scene">
          <RoomWall />
          <Spot x={84} y={148} r={72} label={t('c6tree')} onPick={() => put('tree')}><RoomTree has={has} /></Spot>
          <Spot x={308} y={206} r={70} label={t('c6table')} onPick={() => put('table')}><RoomTable has={has} /></Spot>
          <Spot x={178} y={278} r={58} label={t('c6basket')} onPick={() => put('basket')}><RoomBasket has={has} /></Spot>
        </svg>
      </div>
      <div className="panel">
        {current && (
          <div className="current" key={current[0]}>
            {current[0] === 'gingerbread' ? <svg viewBox="-46 -46 92 92" aria-hidden="true"><Gingerbread /></svg> : <ItemPicture item={current[0]} />}
            <strong>{t('c6item', { item: t(`c6${current[0]}`) })}</strong>
          </div>
        )}
        <p aria-live="polite">{t(text)}</p>
        <div className="panel-foot">
          <span className="count">{placed} / {THINGS.length}</span>
          {!current && <NextButton label={t('next')} onClick={onDone} />}
        </div>
      </div>
    </main>
  )
}
