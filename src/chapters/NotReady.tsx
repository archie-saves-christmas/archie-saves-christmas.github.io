import type { ChapterProps } from '.'
import { useGame } from '../app/game'
import { Archie } from '../art/Archie'

export default function NotReady({ onExit }: ChapterProps) {
  const { t } = useGame()
  return (
    <main className="chapter">
      <div className="stage"><Archie pose="sleep" /></div>
      <div className="panel"><p>{t('notReady')}</p><button className="button" onClick={onExit}>{t('back')}</button></div>
    </main>
  )
}
