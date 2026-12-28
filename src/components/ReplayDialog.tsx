import { useGame } from '../app/game'
import type { ChapterId } from '../config/campaign'
import type { TextKey } from '../i18n/en'
import { Dialog } from './Dialog'

/** A solved chapter with a challenge: play the hard version, or the story once more. */
export function ReplayDialog({ chapter, onPlay, onClose }: { chapter: ChapterId; onPlay: (challenge: boolean) => void; onClose: () => void }) {
  const { t } = useGame()
  return (
    <Dialog label={t('challenge')} onClose={onClose} className="replay">
      <h2>{t('challenge')}</h2>
      <p>{t(`x${chapter}` as TextKey)}</p>
      <button className="button" onClick={() => onPlay(true)}>{t('challengeStart')}</button>
      <button className="link" onClick={() => onPlay(false)}>{t('storyAgain')}</button>
    </Dialog>
  )
}
