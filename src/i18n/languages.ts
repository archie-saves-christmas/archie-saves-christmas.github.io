export const LANGUAGES = ['moomin', 'en', 'ru', 'de'] as const
export type Language = (typeof LANGUAGES)[number]

export const LANGUAGE_NAMES: Record<Language, string> = { moomin: 'Moomin', en: 'English', ru: 'Русский', de: 'Deutsch' }
export const LOCALES: Record<Language, string> = { moomin: 'en-US', en: 'en-US', ru: 'ru-RU', de: 'de-DE' }

export const isLanguage = (value: unknown): value is Language => LANGUAGES.includes(value as Language)
