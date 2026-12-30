import { useId } from 'react'
import { cx } from '../../utils/format'

// Vector redraw of the TRIARCH emblem (centre spire, flanking pillars, outstretched wings)
// so the mark stays crisp on light backgrounds. The original gold artwork is used on dark surfaces.
const EMBLEM_POLYGONS = [
  '250,2 269,18 269,338 250,358 231,338 231,18',
  '176,100 211,80 211,312 193.5,332 176,312',
  '324,100 289,80 289,312 306.5,332 324,312',
  '4,120 154,120 154,236 119,208 119,150 34,150',
  '496,120 346,120 346,236 381,208 381,150 466,150',
]

export function Emblem({ className = '', tone = 'gold', title }) {
  const raw = useId()
  const gid = `tri-${raw.replace(/[^a-zA-Z0-9]/g, '')}`
  return (
    <svg
      viewBox="0 0 500 360"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {tone === 'gold' && (
        <defs>
          <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="500" y2="360">
            <stop offset="0" stopColor="#E6CB88" />
            <stop offset="0.4" stopColor="#B78F4C" />
            <stop offset="0.72" stopColor="#8C6A36" />
            <stop offset="1" stopColor="#C9A763" />
          </linearGradient>
        </defs>
      )}
      <g fill={tone === 'gold' ? `url(#${gid})` : 'currentColor'}>
        {EMBLEM_POLYGONS.map((points) => (
          <polygon key={points} points={points} />
        ))}
      </g>
    </svg>
  )
}

const SIZES = {
  sm: { emblem: 'h-4', word: 'text-[14px] mt-1' },
  md: { emblem: 'h-[20px] sm:h-[23px]', word: 'text-[17px] sm:text-[20px] mt-1.5' },
  lg: { emblem: 'h-10', word: 'text-3xl mt-3' },
}

/** Stacked emblem + wordmark, as in the brand artwork. */
export default function Logo({ variant = 'dark', size = 'md', className = '' }) {
  const s = SIZES[size] || SIZES.md
  return (
    <span className={cx('inline-flex flex-col items-center leading-none', className)}>
      <Emblem className={cx(s.emblem, 'w-auto')} />
      <span
        className={cx(
          'font-brand font-normal tracking-[0.38em] pl-[0.38em]',
          s.word,
          variant === 'light' ? 'text-ivory' : 'text-charcoal',
        )}
      >
        TRIARCH
      </span>
    </span>
  )
}

/** The supplied gold logo artwork (transparent background) — for dark surfaces. */
export function LogoArtwork({ className = '' }) {
  return (
    <img
      src="/assets/brand/triarch-logo-gold.png"
      alt="TRIARCH"
      className={cx('select-none', className)}
      draggable="false"
    />
  )
}
