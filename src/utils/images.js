// Editorial photography ships in three widths: name-1080.jpg, name.jpg (1920) and name-<max>.jpg (up to 3840 / 4K).
// The value is the widest file available, which is the photo's native width when that is under 3840.
const EDITORIAL = {
  'hero-brown-oxford': 3140,
  'winter-chelsea-noir': 3840,
  'hero-suede-chukka': 3840,
  'men-cognac-loafers': 3840,
  'men-oxfords-stone': 3840,
  'women-patent-pump': 3840,
  'women-black-pumps': 2000,
  'kids-first-steps': 3840,
  'kids-heirloom-boots': 3840,
  'new-burnished-oxford': 3840,
  'new-evening-derby': 3840,
  'summer-garden-oxford': 3840,
  'summer-sunlit-brogue': 3840,
  'winter-autumn-boots': 3432,
  'winter-croc-bootie': 2000,
  'winter-rugged-boots': 3840,
  'atelier-lasts': 3840,
  'atelier-stitching': 3840,
}

export const editorial = (name) => `/assets/editorial/${name}.jpg`

/** The editorial names, for the admin image picker. */
export const EDITORIAL_IMAGES = Object.keys(EDITORIAL).map(editorial)

/**
 * `<img {...responsive(src, '50vw')} />` — adds srcSet/sizes for editorial photos so phones load 1080px
 * and large or high-density screens get the 4K file. Any other src (uploads, product shots) passes through.
 */
export function responsive(src, sizes = '100vw') {
  const m = typeof src === 'string' && /^\/assets\/editorial\/([\w-]+)\.jpg$/.exec(src)
  const max = m && EDITORIAL[m[1]]
  if (!max) return { src }
  const base = `/assets/editorial/${m[1]}`
  return { src, srcSet: `${base}-1080.jpg 1080w, ${src} 1920w, ${base}-${max}.jpg ${max}w`, sizes }
}
