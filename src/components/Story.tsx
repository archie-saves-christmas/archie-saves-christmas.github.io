import { useState } from 'react'
import { useGame } from '../app/game'
import type { ArchiePose } from '../art/Archie'
import { Scene, type Place } from '../art/Backdrop'
import type { TextKey } from '../i18n/en'
import { NextButton } from './NextButton'

export interface Beat {
  place: Place
  pose: ArchiePose
  text: TextKey
}

/** Picture and text pages, one tap at a time. */
export function Story({ beats, onDone }: { beats: Beat[]; onDone: () => void }) {
  const { t, play } = useGame()
  const [index, setIndex] = useState(0)
  const beat = beats[index]
  const next = () => {
    play('tap')
    if (index + 1 < beats.length) setIndex(index + 1)
    else onDone()
  }
  return (
    <main className="chapter">
      <div className="stage" key={beat.text}><Scene place={beat.place} pose={beat.pose} /></div>
      <div className="panel">
        <p aria-live="polite">{t(beat.text)}</p>
        <div className="panel-foot">
          <span className="dots" aria-hidden="true">{beats.map((b, i) => <i key={b.text} className={i === index ? 'on' : ''} />)}</span>
          <NextButton label={t('next')} onClick={next} page={index} />
        </div>
      </div>
    </main>
  )
}
