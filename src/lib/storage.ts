import { CAMPAIGN_YEAR, CHAPTERS, type ChapterId } from '../config/campaign'
import { isLanguage, type Language } from '../i18n/languages'

export const STORAGE_KEY = 'archie-saves-orthodox-christmas:v1'
const SCHEMA_VERSION = 1

export interface SaveData {
  schemaVersion: number
  campaignYear: number
  revealedLockedChapters: ChapterId[]
  completedChapters: ChapterId[]
  completedChallenges: ChapterId[]
  /** Things already found, by chapter number. */
  chapterProgress: Record<string, string[]>
  settings: { soundEnabled: boolean; language: Language }
}

export function emptySave(): SaveData {
  return {
    schemaVersion: SCHEMA_VERSION,
    campaignYear: CAMPAIGN_YEAR,
    revealedLockedChapters: [],
    completedChapters: [],
    completedChallenges: [],
    chapterProgress: {},
    settings: { soundEnabled: true, language: 'moomin' },
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const chapterList = (value: unknown): ChapterId[] => (Array.isArray(value) ? CHAPTERS.filter((chapter) => value.includes(chapter)) : [])

/** Turns whatever was stored into valid data. Settings survive a new campaign year, progress does not. */
export function parseSave(raw: string | null): SaveData {
  const save = emptySave()
  if (!raw) return save
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return save
  }
  if (!isRecord(data) || data.schemaVersion !== SCHEMA_VERSION) return save
  if (isRecord(data.settings)) {
    if (typeof data.settings.soundEnabled === 'boolean') save.settings.soundEnabled = data.settings.soundEnabled
    if (isLanguage(data.settings.language)) save.settings.language = data.settings.language
  }
  if (data.campaignYear !== CAMPAIGN_YEAR) return save
  save.revealedLockedChapters = chapterList(data.revealedLockedChapters)
  save.completedChapters = chapterList(data.completedChapters)
  save.completedChallenges = chapterList(data.completedChallenges)
  if (isRecord(data.chapterProgress)) {
    for (const chapter of CHAPTERS) {
      const found = data.chapterProgress[chapter]
      if (Array.isArray(found)) save.chapterProgress[chapter] = found.filter((item): item is string => typeof item === 'string')
    }
  }
  return save
}

/** localStorage can be missing or blocked. The app then simply remembers nothing after closing. */
export function loadSave(key = STORAGE_KEY): SaveData {
  try {
    return parseSave(window.localStorage.getItem(key))
  } catch {
    return emptySave()
  }
}

export function writeSave(save: SaveData, key = STORAGE_KEY): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(save))
  } catch {
    // Blocked or full: keep playing from memory.
  }
}

export function clearSave(key = STORAGE_KEY): void {
  try {
    window.localStorage.removeItem(key)
  } catch {
    // Nothing stored, nothing to clear.
  }
}
