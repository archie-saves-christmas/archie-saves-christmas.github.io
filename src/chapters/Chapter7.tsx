import { useState } from 'react'
import type { ChapterProps } from '.'
import { useGame } from '../app/game'
import { Lights } from '../components/Lights'
import { Story, type Beat } from '../components/Story'
import { Success } from '../components/Success'
import { Hockey } from './Hockey'
import { Practice } from './Practice'

const STORY: Beat[] = [
  { place: 'home', pose: 'celebrate', text: 'c7s1' },
  { place: 'home', pose: 'sit', text: 'c7who' },
  { place: 'home', pose: 'curious', text: 'c7archie' },
  { place: 'home', pose: 'sleep', text: 'c7why' },
  { place: 'home', pose: 'petted', text: 'c7forgive' },
  { place: 'home', pose: 'discover', text: 'c7card' },
]

export default function Chapter7({ onExit, challenge }: ChapterProps) {
  return challenge ? <Challenge onExit={onExit} /> : <Adventure onExit={onExit} />
}

/** Nobody can score here, so playing it to the end is what counts. */
function Challenge({ onExit }: ChapterProps) {
  const { completeChallenge } = useGame()
  const [done, setDone] = useState(false)
  if (!done) return <Practice onDone={() => { completeChallenge(7); setDone(true) }} />
  return <Success text="x7end" button="back" onExit={onExit} />
}

function Adventure({ onExit }: ChapterProps) {
  const { complete } = useGame()
  const [step, setStep] = useState<'story' | 'hockey' | 'party' | 'end'>('story')
  if (step === 'story') return <Story beats={STORY} onDone={() => setStep('hockey')} />
  if (step === 'hockey') return <Hockey onWon={() => { complete(7); setStep('party') }} />
  if (step === 'party') return <Lights party onDone={() => setStep('end')} />
  return <Success text="c7end" button="c7finish" hat onExit={onExit} />
}
