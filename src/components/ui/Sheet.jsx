import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cx } from '../../utils/format'

const PANEL = {
  right: 'right-0 top-0 h-full w-full max-w-[440px]',
  left: 'left-0 top-0 h-full w-full max-w-[380px]',
  top: 'inset-x-0 top-0 max-h-[92vh]',
  center: 'left-1/2 top-1/2 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 max-h-[90vh]',
}
const HIDDEN = {
  right: 'translate-x-full',
  left: '-translate-x-full',
  top: '-translate-y-full',
  center: 'opacity-0 scale-[0.97]',
}

let openCount = 0
// open sheets, innermost last — Escape only closes the top one
const stack = []

/** Accessible overlay panel (drawer / modal) rendered in a portal. */
export default function Sheet({ open, onClose, side = 'right', title, className = '', children }) {
  const panelRef = useRef(null)
  const onCloseRef = useRef(onClose)
  // a sheet mounted already-open still slides in: render the closed state for one frame first
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    let r2
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => setMounted(true))
    })
    return () => {
      cancelAnimationFrame(r1)
      cancelAnimationFrame(r2)
    }
  }, [])
  const shown = open && mounted
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!open) return
    const token = {}
    stack.push(token)
    const onKey = (e) => {
      if (e.key === 'Escape' && stack[stack.length - 1] === token) onCloseRef.current?.()
    }
    document.addEventListener('keydown', onKey)
    openCount += 1
    document.body.style.overflow = 'hidden'
    const t = setTimeout(() => {
      const focusable = panelRef.current?.querySelector('[data-autofocus], input, button, a[href]')
      focusable?.focus({ preventScroll: true })
    }, 60)
    return () => {
      clearTimeout(t)
      stack.splice(stack.indexOf(token), 1)
      document.removeEventListener('keydown', onKey)
      openCount -= 1
      if (openCount <= 0) document.body.style.overflow = ''
    }
  }, [open])

  return createPortal(
    <div
      className={cx('fixed inset-0 z-[80]', open ? 'visible' : 'pointer-events-none invisible')}
      style={{ transition: `visibility 0s linear ${open ? '0s' : '0.55s'}` }}
      aria-hidden={!open}
    >
      <div
        className={cx(
          'absolute inset-0 bg-ink/40 backdrop-blur-[2px] transition-opacity duration-500',
          shown ? 'opacity-100' : 'opacity-0',
        )}
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cx(
          'absolute flex flex-col overflow-hidden bg-ivory shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)] transition-all duration-500 ease-luxe',
          PANEL[side],
          !shown && HIDDEN[side],
          className,
        )}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}

export function SheetHeader({ title, onClose, children }) {
  return (
    <div className="flex items-center justify-between border-b border-greige px-6 py-5">
      <div className="flex items-baseline gap-3">
        <h2 className="font-display text-2xl font-light">{title}</h2>
        {children}
      </div>
      <button onClick={onClose} aria-label="Close" className="-mr-2 p-2 text-charcoal transition-transform duration-500 hover:rotate-90">
        <X size={20} strokeWidth={1.4} />
      </button>
    </div>
  )
}
