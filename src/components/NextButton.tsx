import { useEffect, useRef, useState } from 'react'

const WAIT = 500

/**
 * The button that leads on. It takes no taps for a moment after it appears or the page changes,
 * so that a double tap, or a last tap in a game, never skips a page. With `focus`, space and enter press it.
 */
export function NextButton({ label, onClick, page = 0, focus = false }: { label: string; onClick: () => void; page?: number; focus?: boolean }) {
  const button = useRef<HTMLButtonElement>(null)
  const [ready, setReady] = useState<number | null>(null)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setReady(page)
      if (focus && !document.querySelector('dialog[open]')) button.current?.focus({ preventScroll: true })
    }, WAIT)
    return () => window.clearTimeout(timer)
  }, [page, focus])
  const waiting = ready !== page
  return <button ref={button} className="button" aria-disabled={waiting} onClick={() => { if (!waiting) onClick() }}>{label}</button>
}
