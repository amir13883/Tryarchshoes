import { seedProducts } from '../data/products'
import { seedCategories } from '../data/categories'
import { EDITORIAL_IMAGES } from '../utils/images'

// Footwear-only imagery: every banner shows shoes as the subject (no clothing-led fashion shots).
const BANNERS = [
  'atelier-monk-floor', 'men-derbies-closeup', 'oxfords-leather-closeup', 'brogue-boot-olive', 'boots-hanging',
  'women-black-booties', 'women-pink-heels', 'women-heels-scatter', 'women-ankle-boots-street',
  'kids-high-tops', 'kids-sneakers-orange', 'sneakers-green-velvet', 'summer-sage-brogue', 'summer-platform-sandals',
  'winter-boots-fireside', 'winter-boots-studio', 'winter-cream-boots',
].map((n) => `/assets/banners/${n}.jpg`)

/** Every image shipped in /public/assets — offered in the admin image picker. */
export const ASSET_LIBRARY = [
  ...new Set([...EDITORIAL_IMAGES, ...seedProducts.flatMap((p) => p.images), ...seedCategories.flatMap((c) => [c.hero, c.secondary]), ...BANNERS]),
].filter(Boolean)

export function assetFolder(path) {
  const m = /\/assets\/([^/]+)\//.exec(path)
  return m ? m[1] : 'uploads'
}
