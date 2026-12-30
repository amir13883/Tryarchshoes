import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Minus, Plus, Star } from 'lucide-react'
import { cx } from '../../utils/format'

export function AccordionItem({ title, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-greige">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-5 text-left text-[11px] tracking-[0.26em] uppercase"
      >
        {title}
        <Plus size={14} strokeWidth={1.4} className={cx('transition-transform duration-500 ease-luxe', open && 'rotate-45')} />
      </button>
      <div
        className={cx(
          'grid transition-[grid-template-rows] duration-500 ease-luxe',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="overflow-hidden">
          <div className="pb-6 text-sm leading-relaxed text-charcoal/80">{children}</div>
        </div>
      </div>
    </div>
  )
}

export function QuantityStepper({ value, onChange, min = 1, max = 99, size = 'md' }) {
  const h = size === 'sm' ? 'h-9' : 'h-12'
  return (
    <div className={cx('inline-flex items-center border border-greige bg-white', h)}>
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className={cx('grid place-items-center text-charcoal transition-colors hover:bg-ivory disabled:opacity-30', size === 'sm' ? 'w-8' : 'w-11', h)}
      >
        <Minus size={13} />
      </button>
      <span className={cx('text-center text-sm tabular-nums', size === 'sm' ? 'w-7' : 'w-10')} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className={cx('grid place-items-center text-charcoal transition-colors hover:bg-ivory disabled:opacity-30', size === 'sm' ? 'w-8' : 'w-11', h)}
      >
        <Plus size={13} />
      </button>
    </div>
  )
}

export function Breadcrumbs({ items, className = '' }) {
  return (
    <nav aria-label="Breadcrumb" className={cx('flex flex-wrap items-center gap-1.5 text-[11px] tracking-[0.18em] text-taupe uppercase', className)}>
      {items.map((item, i) => (
        <span key={item.label} className="flex items-center gap-1.5">
          {i > 0 && <ChevronRight size={11} className="text-stone" />}
          {item.to ? (
            <Link to={item.to} className="transition-colors hover:text-charcoal">
              {item.label}
            </Link>
          ) : (
            <span className="text-charcoal" aria-current="page">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  )
}

export function Stars({ rating = 0, size = 12, className = '' }) {
  return (
    <span className={cx('inline-flex items-center gap-0.5 text-bronze', className)} aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} strokeWidth={1.3} className={n <= Math.round(rating) ? 'fill-current' : 'text-stone'} />
      ))}
    </span>
  )
}

export function SectionHeading({ eyebrow, title, action, align = 'left', className = '' }) {
  return (
    <div
      className={cx(
        'flex flex-col gap-4',
        align === 'center' ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between',
        className,
      )}
    >
      <div>
        {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
        <h2 className="heading-lg">{title}</h2>
      </div>
      {action}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-20 text-center">
      {Icon && (
        <span className="mb-6 grid size-16 place-items-center rounded-full border border-greige text-taupe">
          <Icon size={22} strokeWidth={1.2} />
        </span>
      )}
      <h3 className="font-display text-3xl font-light">{title}</h3>
      {text && <p className="mt-3 max-w-md text-sm leading-relaxed text-taupe">{text}</p>}
      {action && <div className="mt-8">{action}</div>}
    </div>
  )
}

export function PageHeader({ eyebrow, title, text, children, className = '' }) {
  return (
    <header className={cx('container-luxe pt-12 pb-10 text-center sm:pt-16 sm:pb-14', className)}>
      {eyebrow && <p className="eyebrow mb-5 animate-fade-up">{eyebrow}</p>}
      <h1 className="heading-lg animate-fade-up [animation-delay:80ms]">{title}</h1>
      {text && (
        <p className="mx-auto mt-5 max-w-xl animate-fade-up text-[15px] leading-relaxed text-taupe [animation-delay:160ms]">
          {text}
        </p>
      )}
      {children}
    </header>
  )
}

export function Field({ label, error, children, className = '', htmlFor }) {
  return (
    <div className={className}>
      {label && (
        <label className="label" htmlFor={htmlFor}>
          {label}
        </label>
      )}
      {children}
      {error && <p className="field-error">{error}</p>}
    </div>
  )
}
