export const cx = (...parts) => parts.filter(Boolean).join(' ')

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})
const currencyPrecise = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatPrice(value) {
  const n = Number(value) || 0
  return Number.isInteger(n) ? currency.format(n) : currencyPrecise.format(n)
}

export function formatDate(value, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString('en-GB', opts)
}

export function formatDateTime(value) {
  if (!value) return '—'
  return new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function slugify(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

export function totalStock(product) {
  return Object.values(product?.inventory || {}).reduce((sum, n) => sum + (Number(n) || 0), 0)
}

export function sizesOf(product) {
  return Object.keys(product?.inventory || {}).sort((a, b) => parseFloat(a) - parseFloat(b))
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join('')
}

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim())

export function daysAgo(n, hour = 11) {
  const d = new Date()
  d.setHours(hour, (n * 17) % 60, 0, 0)
  d.setDate(d.getDate() - n)
  return d.toISOString()
}
