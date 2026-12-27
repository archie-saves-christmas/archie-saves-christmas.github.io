import { useGame } from '../app/game'
import { LANGUAGE_NAMES, LANGUAGES } from '../i18n/languages'
import { Dialog } from './Dialog'

export function SettingsDialog({ onClose }: { onClose: () => void }) {
  const { t, save, setLanguage, setSound } = useGame()
  const { language, soundEnabled } = save.settings
  return (
    <Dialog label={t('settings')} onClose={onClose}>
      <h2>{t('settings')}</h2>
      <fieldset className="choices">
        <legend>{t('language')}</legend>
        {LANGUAGES.map((option) => (
          <label key={option} className="choice">
            <input type="radio" name="language" checked={language === option} onChange={() => setLanguage(option)} />
            <span lang={option === 'moomin' ? 'en' : option}>{LANGUAGE_NAMES[option]}</span>
          </label>
        ))}
      </fieldset>
      <fieldset className="choices">
        <legend>{t('sound')}</legend>
        {[true, false].map((on) => (
          <label key={String(on)} className="choice">
            <input type="radio" name="sound" checked={soundEnabled === on} onChange={() => setSound(on)} />
            <span>{t(on ? 'soundOn' : 'soundOff')}</span>
          </label>
        ))}
      </fieldset>
      <button className="button" onClick={onClose}>{t('close')}</button>
    </Dialog>
  )
}
