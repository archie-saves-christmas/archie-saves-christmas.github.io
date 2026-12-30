import { useEffect } from 'react'
import { useGame } from '../app/game'
import { Petting } from '../art/Petting'
import type { TextKey } from '../i18n/en'
import { NextButton } from './NextButton'

/** The reward after every chapter: her left hand strokes Archie, then a hint about the next day. */
export function Success({ text, tease, button = 'finish', hat, onExit }: { text: TextKey; tease?: TextKey; button?: TextKey; hat?: boolean; onExit: () => void }) {
  const { t, play } = useGame()
  useEffect(() => play('success'), [play])
  return (
    <main className="chapter">
      <div className="stage stage-warm"><Petting label={t('petLabel')} hat={hat} /></div>
      <div className="panel">
        <h2>{t('goodBoy')}</h2>
        <p>{t(text)}</p>
        {tease && <p className="tease"><strong>{t('tomorrow')}</strong> {t(tease)}</p>}
        <NextButton label={t(button)} onClick={onExit} />
      </div>
    </main>
  )
}
