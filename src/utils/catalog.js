import { totalStock } from './format'

export const SORT_OPTIONS = [
  { id: 'featured', label: 'Featured' },
  { id: 'newest', label: 'Newest' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'rating', label: 'Top Rated' },
]

export const PRICE_BANDS = [
  { id: 'u300', label: 'Under $300', min: 0, max: 299.99 },
  { id: '300-400', label: '$300 – $400', min: 300, max: 400 },
  { id: '400-500', label: '$400 – $500', min: 400.01, max: 500 },
  { id: 'o500', label: 'Over $500', min: 500.01, max: Infinity },
]

export const isLive = (p) => p.status !== 'draft'

export function inCategory(product, category) {
  if (!category) return true
  return category.type === 'department'
    ? product.department === category.slug
    : (product.collections || []).includes(category.slug)
}

export function matchesQuery(product, query) {
  const q = String(query || '').trim().toLowerCase()
  if (!q) return true
  const hay = [
    product.name,
    product.style,
    product.department,
    product.material,
    ...(product.collections || []),
    ...(product.colors || []).map((c) => c.name),
  ]
    .join(' ')
    .toLowerCase()
  return q.split(/\s+/).every((term) => hay.includes(term))
}

export function sortProducts(list, sort) {
  const arr = [...list]
  switch (sort) {
    case 'newest':
      return arr.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    case 'price-asc':
      return arr.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return arr.sort((a, b) => b.price - a.price)
    case 'rating':
      return arr.sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.reviews || 0) - (a.reviews || 0))
    default:
      return arr.sort(
        (a, b) =>
          Number(!!b.featured) - Number(!!a.featured) ||
          Number(totalStock(b) > 0) - Number(totalStock(a) > 0) ||
          new Date(b.createdAt) - new Date(a.createdAt),
      )
  }
}

export function stockLabel(qty) {
  if (qty <= 0) return { label: 'Sold out', tone: 'out' }
  if (qty <= 3) return { label: `Only ${qty} left`, tone: 'low' }
  return { label: 'In stock', tone: 'ok' }
}
