import { useEffect, useState } from 'react'
import { nextUnlock } from '../lib/dateLogic'
import { currentTime } from '../lib/testClock'

/** The current time, checked again when the page gets attention and at the moment the next chapter opens. */
export function useNow(): number {
  const [now, setNow] = useState(currentTime)
  useEffect(() => {
    const check = () => setNow(currentTime())
    const next = nextUnlock(now)
    // Browsers pause long timers, so never wait more than a minute.
    const timer = next === null ? undefined : window.setTimeout(check, Math.min(Math.max(next - currentTime(), 0) + 50, 60_000))
    window.addEventListener('focus', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [now])
  return now
}
