import { useEffect, useRef, type ReactNode } from 'react'

/** Native modal dialog: keeps the focus inside and closes with Escape. */
export function Dialog({ label, onClose, className = '', children }: { label: string; onClose: () => void; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal?.()
  }, [])
  return (
    <dialog ref={ref} aria-label={label} className={`dialog ${className}`} onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dialog-body">{children}</div>
    </dialog>
  )
}
