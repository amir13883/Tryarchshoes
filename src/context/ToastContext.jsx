import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, AlertCircle, X } from 'lucide-react'

const ToastContext = createContext(() => {})

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef({})

  const dismiss = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id))
    clearTimeout(timers.current[id])
    delete timers.current[id]
  }, [])

  const toast = useCallback(
    (opts) => {
      const id = Math.random().toString(36).slice(2)
      const item = { id, tone: 'success', duration: 3800, ...(typeof opts === 'string' ? { title: opts } : opts) }
      setToasts((t) => [...t.slice(-2), item])
      timers.current[id] = setTimeout(() => dismiss(id), item.duration)
      return id
    },
    [dismiss],
  )

  useEffect(() => {
    const onStorageError = () =>
      toast({
        tone: 'error',
        title: 'Browser storage is full',
        description: 'Try smaller images or remove unused uploads — this change may not persist.',
        duration: 6000,
      })
    window.addEventListener('triarch:storage-error', onStorageError)
    return () => window.removeEventListener('triarch:storage-error', onStorageError)
  }, [toast])

  const value = useMemo(() => toast, [toast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-3 z-[100] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:top-auto sm:right-6 sm:bottom-6 sm:items-end"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex w-full max-w-sm animate-slide-in-right items-start gap-4 border border-greige/80 bg-white p-4 shadow-[0_18px_50px_-20px_rgba(36,36,36,0.35)]"
          >
            {t.image ? (
              <img src={t.image} alt="" className="h-16 w-13 shrink-0 object-cover" />
            ) : (
              <span
                className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ${t.tone === 'error' ? 'bg-[#9b3b2f] text-white' : 'bg-charcoal text-ivory'}`}
              >
                {t.tone === 'error' ? <AlertCircle size={14} /> : <Check size={13} />}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-normal text-charcoal">{t.title}</p>
              {t.description && <p className="mt-0.5 text-xs leading-relaxed text-taupe">{t.description}</p>}
              {t.action && (
                <Link
                  to={t.action.to}
                  onClick={() => {
                    t.action.onClick?.()
                    dismiss(t.id)
                  }}
                  className="link-under mt-2 inline-block text-[10px]"
                >
                  {t.action.label}
                </Link>
              )}
            </div>
            <button onClick={() => dismiss(t.id)} aria-label="Dismiss" className="text-stone transition-colors hover:text-charcoal">
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext)
