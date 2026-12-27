import { de } from './de'
import { en, type TextKey } from './en'
import { ru } from './ru'
import type { Language } from './languages'

/** Fills in {placeholders} and picks the English or the Moomin half of [[english|moomin]]. */
export function translate(language: Language, key: TextKey, values: Record<string, string | number> = {}): string {
  const text = (language === 'ru' ? ru : language === 'de' ? de : en)[key]
  return text
    .replace(/\[\[([^|\]]*)\|([^\]]*)\]\]/g, (_, english: string, moomin: string) => (language === 'moomin' ? moomin : english))
    .replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? ''))
}
