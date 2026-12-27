/**
 * For trying out later days: ?now=2027-01-03 pretends that it is that moment (UTC).
 * Progress made this way is stored apart from the real progress.
 */
export function readTestTime(search: string): number | null {
  const value = new URLSearchParams(search).get('now')
  const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?$/)
  if (!match) return null
  const [year, month, day, hour = 0, minute = 0, second = 0] = match.slice(1).map((part) => Number(part ?? 0))
  return Date.UTC(year, month - 1, day, hour, minute, second)
}

// A preview build can carry a fixed date: VITE_PREVIEW_NOW=2027-01-07 npm run build
const previewNow: string | undefined = import.meta.env.VITE_PREVIEW_NOW
const testTime = readTestTime(window.location.search) ?? (previewNow ? readTestTime(`?now=${previewNow}`) : null)
const startedAt = Date.now()

export const isTestRun = testTime !== null
export const currentTime = () => (testTime === null ? Date.now() : testTime + (Date.now() - startedAt))
