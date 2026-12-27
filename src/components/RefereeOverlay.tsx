import { useEffect } from 'react'
import { useGame } from '../app/game'
import { Referee } from '../art/Referee'
import type { ChapterId } from '../config/campaign'
import { Dialog } from './Dialog'

export function RefereeOverlay({ chapter, onClose }: { chapter: ChapterId; onClose: () => void }) {
  const { t, date, play } = useGame()
  useEffect(() => play('whistle'), [play])
  return (
    <Dialog label={t('refTitle')} onClose={onClose} className="referee-dialog">
      <Referee label={t('refLabel')} />
      <div className="referee-words">
        <h2>{t('refTitle')}</h2>
        <p>{t('refText', { date: date(chapter) })}</p>
        <button className="button" onClick={onClose}>{t('refOk')}</button>
      </div>
    </Dialog>
  )
}
