import { editorial } from '../utils/images'

// Stable ids for categories the storefront features by name (home page sections, hero links).
// Looked up by id rather than slug, so renaming a slug in the admin never breaks those links.
export const NEW_ARRIVALS_ID = 'cat-new'
export const FEATURED_IDS = { men: 'cat-men', women: 'cat-women', kids: 'cat-kids', newArrivals: NEW_ARRIVALS_ID, summer: 'cat-summer', winter: 'cat-winter' }

export const seedCategories = [
  {
    id: 'cat-men',
    slug: 'men',
    name: 'Men',
    type: 'department',
    tagline: 'Crafted for the Gentleman',
    description:
      'Oxfords, monk straps, loafers and boots — cut on our own lasts and finished by hand. Footwear that grows more personal with every wear.',
    hero: editorial('men-cognac-loafers'),
    secondary: editorial('men-oxfords-stone'),
    visible: true,
    order: 1,
  },
  {
    id: 'cat-women',
    slug: 'women',
    name: 'Women',
    type: 'department',
    tagline: 'Quiet Confidence',
    description:
      'Sculptural pumps, refined ankle boots and sandals of rare lightness. Designed in our atelier for women who choose with intention.',
    hero: editorial('women-patent-pump'),
    secondary: editorial('women-black-pumps'),
    visible: true,
    order: 2,
  },
  {
    id: 'cat-kids',
    slug: 'kids',
    name: 'Kids',
    type: 'department',
    tagline: 'Little Steps, Lasting Craft',
    description:
      'Our craftsmanship, sized for the youngest wearers. Soft leathers, flexible soles and room to grow — made to be handed down.',
    hero: editorial('kids-first-steps'),
    secondary: editorial('kids-heirloom-boots'),
    visible: true,
    order: 3,
  },
  {
    id: NEW_ARRIVALS_ID,
    slug: 'new-arrivals',
    name: 'New Arrivals',
    type: 'collection',
    tagline: 'Just Arrived',
    description:
      'The latest pairs from our atelier — new lasts, new leathers and seasonal colour, released in small numbers.',
    hero: editorial('new-burnished-oxford'),
    secondary: editorial('new-evening-derby'),
    visible: true,
    order: 4,
  },
  {
    id: 'cat-summer',
    slug: 'summer',
    name: 'Summer',
    type: 'collection',
    tagline: 'The Riviera Edit',
    description:
      'Suede loafers, sculpted sandals and sun-washed colour. A collection inspired by long lunches on the Mediterranean coast.',
    hero: editorial('summer-garden-oxford'),
    secondary: editorial('summer-sunlit-brogue'),
    visible: true,
    order: 5,
  },
  {
    id: 'cat-winter',
    slug: 'winter',
    name: 'Winter',
    type: 'collection',
    tagline: 'Built for the Cold Season',
    description:
      'Storm-welted boots, waxed leathers and lugged soles — finished with the same refinement as our dress shoes.',
    hero: editorial('winter-chelsea-noir'),
    secondary: editorial('winter-croc-bootie'),
    visible: true,
    order: 6,
  },
]
