import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { ChapterId } from '../config/campaign'
import type { TextKey } from '../i18n/en'
import { LOCALES, type Language } from '../i18n/languages'
import { translate } from '../i18n/translate'
import { formatUnlockDate } from '../lib/dateLogic'
import { playNote, playSound } from '../lib/sound'
import { loadSave, STORAGE_KEY, writeSave, type SaveData } from '../lib/storage'
import { isTestRun } from '../lib/testClock'

export const saveKey = isTestRun ? `${STORAGE_KEY}:test` : STORAGE_KEY

const include = <T,>(list: T[], item: T) => (list.includes(item) ? list : [...list, item])

function useGameState() {
  const [save, setSave] = useState<SaveData>(() => loadSave(saveKey))
  const { language, soundEnabled } = save.settings

  useEffect(() => writeSave(save, saveKey), [save])
  useEffect(() => {
    document.documentElement.lang = language === 'moomin' ? 'en' : language
    document.title = translate(language, 'title')
  }, [language])

  const t = useCallback((key: TextKey, values?: Record<string, string | number>) => translate(language, key, values), [language])
  const play = useCallback((sound: Parameters<typeof playSound>[0]) => playSound(sound, soundEnabled), [soundEnabled])

  const note = useCallback((frequency: number) => playNote(frequency, soundEnabled), [soundEnabled])

  return useMemo(
    () => ({
      save,
      t,
      play,
      note,
      date: (chapter: ChapterId) => formatUnlockDate(chapter, LOCALES[language]),
      setLanguage: (value: Language) => setSave((s) => ({ ...s, settings: { ...s.settings, language: value } })),
      setSound: (value: boolean) => setSave((s) => ({ ...s, settings: { ...s.settings, soundEnabled: value } })),
      revealLocked: (chapter: ChapterId) => setSave((s) => ({ ...s, revealedLockedChapters: include(s.revealedLockedChapters, chapter) })),
      /** Marks a chapter as done. Its progress is cleared, so that it can be played again, except for what should be kept. */
      complete: (chapter: ChapterId, keep: string[] = []) =>
        setSave((s) => ({ ...s, completedChapters: include(s.completedChapters, chapter), chapterProgress: { ...s.chapterProgress, [chapter]: keep } })),
      completeChallenge: (chapter: ChapterId) => setSave((s) => ({ ...s, completedChallenges: include(s.completedChallenges, chapter) })),
      addProgress: (chapter: ChapterId, item: string) =>
        setSave((s) => ({ ...s, chapterProgress: { ...s.chapterProgress, [chapter]: include(s.chapterProgress[chapter] ?? [], item) } })),
    }),
    [save, t, play, note, language],
  )
}

const GameContext = createContext<ReturnType<typeof useGameState> | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  return <GameContext value={useGameState()}>{children}</GameContext>
}

export function useGame() {
  const game = useContext(GameContext)
  if (!game) throw new Error('useGame needs a GameProvider')
  return game
}
