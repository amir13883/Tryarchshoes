import { useEffect, useState } from 'react'

/**
 * useState that is mirrored to localStorage and kept in sync across tabs,
 * so an edit made in the admin dashboard shows up instantly in an open storefront tab.
 */
export function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      if (raw != null) return JSON.parse(raw)
    } catch {
      /* corrupted entry — fall back to seed */
    }
    return typeof initial === 'function' ? initial() : initial
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      window.dispatchEvent(new CustomEvent('triarch:storage-error', { detail: { key, error } }))
    }
  }, [key, value])

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== key) return
      try {
        if (event.newValue != null) setValue(JSON.parse(event.newValue))
      } catch {
        /* ignore malformed values */
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [key])

  return [value, setValue]
}
