import { CAMPAIGN_YEAR, CHAPTERS, type ChapterId } from '../config/campaign'

/** Chapter n opens on January n at 00:00 UTC, whatever the time zone of the device. */
export function unlockTime(chapter: ChapterId, year = CAMPAIGN_YEAR): number {
  return Date.UTC(year, 0, chapter)
}

export function isAvailable(chapter: ChapterId, now: number, year = CAMPAIGN_YEAR): boolean {
  return now >= unlockTime(chapter, year)
}

export function nextUnlock(now: number, year = CAMPAIGN_YEAR): number | null {
  const next = CHAPTERS.find((chapter) => !isAvailable(chapter, now, year))
  return next === undefined ? null : unlockTime(next, year)
}

export function formatUnlockDate(chapter: ChapterId, locale: string, year = CAMPAIGN_YEAR): string {
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(unlockTime(chapter, year))
}
