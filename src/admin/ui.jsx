import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import Sheet from '../components/ui/Sheet'
import { cx } from '../utils/format'

// Validated (dataviz validator: lightness, chroma, contrast on #FFFFFF) single-series chart colour.
export const CHART_COLOR = '#A8742F'
export const GRID_COLOR = '#ECE8E1'

export const th = 'px-4 py-3 text-left text-[10px] font-normal tracking-[0.2em] text-taupe uppercase whitespace-nowrap'
export const td = 'px-4 py-3.5 align-middle'

export function AdminHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="font-display text-4xl leading-none font-light sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-3 text-sm text-taupe">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function Card({ title, subtitle, action, children, className = '', bodyClass = 'p-5 sm:p-6' }) {
  return (
    <section className={cx('border border-greige/80 bg-white', className)}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-4 border-b border-greige/70 px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-2xl leading-tight">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-taupe">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={bodyClass}>{children}</div>
    </section>
  )
}

export function Toggle({ checked, onChange, label, size = 'md' }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx(
        'relative shrink-0 rounded-full transition-colors duration-300',
        size === 'sm' ? 'h-5 w-9' : 'h-6 w-11',
        checked ? 'bg-charcoal' : 'bg-greige',
      )}
    >
      <span
        className={cx(
          'absolute top-0.5 left-0.5 rounded-full bg-white shadow transition-transform duration-300',
          size === 'sm' ? 'size-4' : 'size-5',
          checked && (size === 'sm' ? 'translate-x-4' : 'translate-x-5'),
        )}
      />
    </button>
  )
}

export function ConfirmDialog({ open, title: titleProp, text: textProp, confirmLabel = 'Delete', onConfirm, onClose }) {
  // callers usually clear their target on close; keep the last copy so the text doesn't change mid fade-out
  const [frozen, setFrozen] = useState({ title: titleProp, text: textProp })
  if (open && (frozen.title !== titleProp || frozen.text !== textProp)) setFrozen({ title: titleProp, text: textProp })
  const title = open ? titleProp : frozen.title
  const text = open ? textProp : frozen.text
  return (
    <Sheet open={open} onClose={onClose} side="center" title={title}>
      <div className="p-7 sm:p-8">
        <span className="grid size-11 place-items-center rounded-full bg-[#f3e3df] text-[#9b3b2f]">
          <AlertTriangle size={18} strokeWidth={1.5} />
        </span>
        <h2 className="mt-5 font-display text-3xl font-light">{title}</h2>
        {text && <p className="mt-3 text-sm leading-relaxed text-taupe">{text}</p>}
        <div className="mt-8 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="btn btn-outline btn-sm">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm()
              onClose()
            }}
            className="btn btn-sm bg-[#9b3b2f] text-white hover:bg-[#7e2f25]"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Sheet>
  )
}

export function downloadCSV(filename, rows) {
  const esc = (v) => {
    const s = v == null ? '' : String(v)
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const csv = rows.map((r) => r.map(esc).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Reads an uploaded image, downsizes it and returns a compact JPEG data URL (keeps localStorage small). */
export function fileToDataUrl(file, max = 1200, quality = 0.8) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Please choose an image file.'))
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read the file.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('This image format is not supported.'))
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

export function compactMoney(n) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
  if (n >= 10_000) return `$${Math.round(n / 1000)}K`
  return `$${Math.round(n).toLocaleString('en-US')}`
}
