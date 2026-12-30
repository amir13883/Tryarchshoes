import { createContext, useCallback, useContext, useEffect, useMemo } from 'react'
import { usePersistentState } from '../hooks/usePersistentState'
import { NEW_ARRIVAL_SEED_IDS, seedProducts } from '../data/products'
import { NEW_ARRIVALS_ID, seedCategories } from '../data/categories'
import { seedOrders, seedCustomers, statusNote } from '../data/orders'
import { slugify, uid } from '../utils/format'

/**
 * Catalogue, categories, orders and customers — the "back office" data.
 * Persisted in localStorage; the admin dashboard edits it and the storefront reads it,
 * so every change is reflected immediately (and across open tabs).
 */
const KEYS = {
  products: 'triarch.v1.products',
  categories: 'triarch.v1.categories',
  orders: 'triarch.v1.orders',
  customers: 'triarch.v1.customers',
}
const DEFAULT_CATEGORY_IMAGE = '/assets/editorial/hero-suede-chukka.jpg'
const SCHEMA_KEY = 'triarch.schema'
const SCHEMA_VERSION = 7

// Retired banners → their replacement. v3 retired the clothing-led fashion shots for footwear-only imagery;
// v4 also retired three shoe photos that show another brand's logo or insole print.
const banner = (n) => `/assets/banners/${n}.jpg`
const RETIRED_BANNERS = Object.fromEntries(
  Object.entries({
    'hero-tailored': 'men-derbies-closeup', 'suit-detail': 'winter-boots-studio', 'suit-flatlay': 'winter-boots-studio',
    'men-window': 'women-ankle-boots-street', 'men-camel-coat': 'winter-cream-boots', 'men-blue-suit': 'men-derbies-closeup',
    'men-navy-suit': 'oxfords-leather-closeup', 'men-jacket': 'oxfords-leather-closeup', 'city-walk': 'sneakers-green-velvet',
    'women-milano': 'women-black-booties', 'women-camel-coat': 'winter-boots-fireside', 'women-plaid': 'women-ankle-boots-street',
    'summer-red-dress': 'summer-sage-brogue', 'summer-seaside': 'summer-platform-sandals', 'kids-jump': 'kids-high-tops',
    'kids-duo': 'kids-sneakers-orange', 'kids-whisper': 'kids-sneakers-orange', 'kids-skate': 'kids-high-tops',
    'editorial-flatlay': 'atelier-monk-floor', 'atelier-sewing': 'oxfords-leather-closeup', 'knit-rack': 'atelier-monk-floor',
    'boutique-rail': 'brogue-boot-olive',
    'boots-lacing': 'winter-boots-studio', 'winter-mountain-boots': 'winter-boots-fireside', 'stiletto-in-hand': 'women-pink-heels',
  }).map(([from, to]) => [banner(from), banner(to)]),
)
// The images (and men's tagline) the built-in categories shipped with before v3: still-untouched values take the new defaults.
const V2_CATEGORY_DEFAULTS = {
  'cat-men': { hero: banner('hero-tailored'), secondary: banner('suit-detail'), tagline: 'The Gentleman’s Wardrobe' },
  'cat-women': { hero: banner('women-milano'), secondary: banner('women-heels-scatter') },
  'cat-kids': { hero: banner('kids-jump'), secondary: banner('kids-duo') },
  [NEW_ARRIVALS_ID]: { hero: banner('men-jacket'), secondary: banner('city-walk') },
  'cat-summer': { hero: banner('summer-red-dress'), secondary: banner('summer-seaside') },
  'cat-winter': { hero: banner('women-camel-coat'), secondary: banner('men-camel-coat') },
}
const replaceRetired = (src) => RETIRED_BANNERS[src] || src
// The pictures the built-in categories used from v3 to v4, before the 4K editorial photography (v5).
const V4_CATEGORY_DEFAULTS = {
  'cat-men': { hero: banner('men-derbies-closeup'), secondary: banner('winter-boots-studio') },
  'cat-women': { hero: banner('women-black-booties'), secondary: banner('women-pink-heels') },
  'cat-kids': { hero: banner('kids-high-tops'), secondary: banner('kids-sneakers-orange') },
  [NEW_ARRIVALS_ID]: { hero: banner('oxfords-leather-closeup'), secondary: banner('sneakers-green-velvet') },
  'cat-summer': { hero: banner('summer-sage-brogue'), secondary: banner('summer-platform-sandals') },
  'cat-winter': { hero: banner('winter-boots-fireside'), secondary: banner('winter-cream-boots') },
}

const StoreContext = createContext(null)

function normalizeProduct(p) {
  const inventory = {}
  Object.entries(p.inventory || {}).forEach(([size, qty]) => {
    const s = String(size).trim()
    if (s) inventory[s] = Math.max(0, Math.floor(Number(qty) || 0))
  })
  return {
    ...p,
    name: String(p.name || 'Untitled').trim(),
    price: Math.max(0, Number(p.price) || 0),
    compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) || null : null,
    collections: Array.isArray(p.collections) ? p.collections : [],
    colors: Array.isArray(p.colors) && p.colors.length ? p.colors : [{ name: 'Default', hex: '#8c6a43' }],
    images: (p.images || []).filter(Boolean),
    details: (p.details || []).map((d) => String(d).trim()).filter(Boolean),
    inventory,
  }
}

export function StoreProvider({ children }) {
  const [products, setProducts] = usePersistentState(KEYS.products, seedProducts)
  const [categories, setCategories] = usePersistentState(KEYS.categories, seedCategories)
  const [orders, setOrders] = usePersistentState(KEYS.orders, seedOrders)
  const [customers, setCustomers] = usePersistentState(KEYS.customers, seedCustomers)

  // One-time upgrades of data saved by an earlier version, keeping every admin edit.
  useEffect(() => {
    const version = Number(localStorage.getItem(SCHEMA_KEY) || 1)
    if (version >= SCHEMA_VERSION) return
    if (version < 2) {
      // v2: "New Arrivals" became a real collection the admin manages
      const seedNew = seedCategories.find((c) => c.id === NEW_ARRIVALS_ID)
      setCategories((cs) =>
        cs.some((c) => c.id === NEW_ARRIVALS_ID || c.slug === seedNew.slug)
          ? cs
          : [...cs, { ...seedNew, order: Math.max(0, ...cs.map((c) => c.order)) + 1 }],
      )
      setProducts((ps) =>
        ps.map((p) =>
          NEW_ARRIVAL_SEED_IDS.includes(p.id) && !p.collections.includes(seedNew.slug) ? { ...p, collections: [...p.collections, seedNew.slug] } : p,
        ),
      )
    }
    if (version < 3) {
      // v3: footwear-only imagery. Built-in categories still on their old pictures get the new defaults.
      const seedById = Object.fromEntries(seedCategories.map((c) => [c.id, c]))
      setCategories((cs) =>
        cs.map((c) => {
          const seed = seedById[c.id]
          const old = V2_CATEGORY_DEFAULTS[c.id]
          if (!seed || !old) return c
          const next = { ...c }
          ;['hero', 'secondary', 'tagline'].forEach((k) => {
            if (old[k] !== undefined && c[k] === old[k]) next[k] = seed[k]
          })
          return next
        }),
      )
    }
    if (version < 4) {
      // v3 + v4: any other use of a retired banner (custom categories, edited heroes, product galleries)
      // maps to its replacement, so nothing points at a removed file.
      setCategories((cs) =>
        cs.map((c) =>
          RETIRED_BANNERS[c.hero] || RETIRED_BANNERS[c.secondary]
            ? { ...c, hero: replaceRetired(c.hero), secondary: c.secondary && replaceRetired(c.secondary) }
            : c,
        ),
      )
      setProducts((ps) =>
        ps.map((p) => (p.images?.some((src) => RETIRED_BANNERS[src]) ? { ...p, images: p.images.map(replaceRetired) } : p)),
      )
    }
    if (version < 5) {
      // v5: 4K editorial photography. Built-in categories still showing their v4 (or older, already mapped) picture
      // move to the new one; any image chosen in the admin is kept.
      const seedById = Object.fromEntries(seedCategories.map((c) => [c.id, c]))
      setCategories((cs) =>
        cs.map((c) => {
          const seed = seedById[c.id]
          const old = V4_CATEGORY_DEFAULTS[c.id]
          if (!seed || !old) return c
          const next = { ...c }
          ;['hero', 'secondary'].forEach((k) => {
            if (replaceRetired(c[k]) === old[k]) next[k] = seed[k]
          })
          return next
        }),
      )
    }
    if (version < 7) {
      // v6/v7: Winter's lead picture becomes black leather Chelsea boots, unless the admin has chosen another image.
      const seedWinter = seedCategories.find((c) => c.id === 'cat-winter')
      setCategories((cs) =>
        cs.map((c) =>
          c.id === 'cat-winter' && seedWinter && ['/assets/editorial/winter-autumn-boots.jpg', '/assets/editorial/winter-snow-boots.jpg'].includes(c.hero) ? { ...c, hero: seedWinter.hero } : c,
        ),
      )
    }
    try {
      localStorage.setItem(SCHEMA_KEY, String(SCHEMA_VERSION))
    } catch {
      /* storage unavailable: the upgrade simply runs again next visit, and is idempotent */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const uniqueSlug = useCallback(
    (base, ignoreId) => {
      const root = slugify(base) || 'product'
      let slug = root
      let n = 2
      while (products.some((p) => p.slug === slug && p.id !== ignoreId)) slug = `${root}-${n++}`
      return slug
    },
    [products],
  )

  // ——— Products ———
  const addProduct = useCallback(
    (data) => {
      const product = normalizeProduct({
        rating: 0,
        reviews: 0,
        status: 'active',
        ...data,
        id: uid('tr'),
        slug: uniqueSlug(data.slug || data.name),
        createdAt: new Date().toISOString(),
      })
      setProducts((ps) => [product, ...ps])
      return product
    },
    [setProducts, uniqueSlug],
  )

  const updateProduct = useCallback(
    (id, patch) => {
      setProducts((ps) =>
        ps.map((p) => {
          if (p.id !== id) return p
          const next = { ...p, ...patch }
          if (patch.slug !== undefined || patch.name !== undefined) next.slug = uniqueSlug(next.slug || next.name, id)
          return normalizeProduct(next)
        }),
      )
    },
    [setProducts, uniqueSlug],
  )

  const deleteProduct = useCallback((id) => setProducts((ps) => ps.filter((p) => p.id !== id)), [setProducts])

  const duplicateProduct = useCallback(
    (id) => {
      const src = products.find((p) => p.id === id)
      if (!src) return null
      return addProduct({ ...src, name: `${src.name} (Copy)`, slug: `${src.slug}-copy`, status: 'draft', badge: '' })
    },
    [products, addProduct],
  )

  const setStock = useCallback(
    (id, size, qty) =>
      setProducts((ps) =>
        ps.map((p) =>
          p.id === id ? { ...p, inventory: { ...p.inventory, [size]: Math.max(0, Math.floor(Number(qty) || 0)) } } : p,
        ),
      ),
    [setProducts],
  )

  const restockProduct = useCallback(
    (id, amount) =>
      setProducts((ps) =>
        ps.map((p) =>
          p.id === id
            ? { ...p, inventory: Object.fromEntries(Object.entries(p.inventory).map(([s, q]) => [s, q + amount])) }
            : p,
        ),
      ),
    [setProducts],
  )

  // ——— Categories & collections ———
  const addCategory = useCallback(
    (data) => {
      const slug = slugify(data.slug || data.name)
      if (!slug || categories.some((c) => c.slug === slug)) return { error: 'A category with this URL slug already exists.' }
      const category = {
        visible: true,
        type: 'collection',
        tagline: '',
        description: '',
        secondary: '',
        ...data,
        // a category made without a banner (e.g. from the product form) still gets an editorial image
        hero: data.hero || DEFAULT_CATEGORY_IMAGE,
        id: uid('cat'),
        slug,
        order: Math.max(0, ...categories.map((c) => c.order)) + 1,
      }
      setCategories((cs) => [...cs, category])
      return { category }
    },
    [categories, setCategories],
  )

  const updateCategory = useCallback(
    (id, patch) => {
      const current = categories.find((c) => c.id === id)
      if (!current) return { error: 'Category not found.' }
      const nextSlug = patch.slug !== undefined ? slugify(patch.slug) : current.slug
      if (categories.some((c) => c.slug === nextSlug && c.id !== id)) return { error: 'That URL slug is already in use.' }
      setCategories((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch, hero: patch.hero || c.hero || DEFAULT_CATEGORY_IMAGE, slug: nextSlug } : c)))
      if (nextSlug !== current.slug) {
        // keep product references pointing at the renamed slug
        setProducts((ps) =>
          ps.map((p) => ({
            ...p,
            department: p.department === current.slug ? nextSlug : p.department,
            collections: p.collections.map((s) => (s === current.slug ? nextSlug : s)),
          })),
        )
      }
      return { ok: true }
    },
    [categories, setCategories, setProducts],
  )

  const deleteCategory = useCallback(
    (id) => {
      const cat = categories.find((c) => c.id === id)
      if (!cat) return { error: 'Category not found.' }
      if (cat.type === 'department' && products.some((p) => p.department === cat.slug)) {
        return { error: 'Reassign or delete the products in this department first.' }
      }
      setCategories((cs) => cs.filter((c) => c.id !== id))
      if (cat.type === 'collection') {
        setProducts((ps) => ps.map((p) => ({ ...p, collections: p.collections.filter((s) => s !== cat.slug) })))
      }
      return { ok: true }
    },
    [categories, products, setCategories, setProducts],
  )

  /** Make exactly `ids` the members of collection `slug` (queued after any slug rename in the same tick). */
  const setCollectionMembers = useCallback(
    (slug, ids) => {
      const want = new Set(ids)
      setProducts((ps) =>
        ps.map((p) => {
          const has = p.collections.includes(slug)
          if (has === want.has(p.id)) return p
          return { ...p, collections: has ? p.collections.filter((s) => s !== slug) : [...p.collections, slug] }
        }),
      )
    },
    [setProducts],
  )

  const moveCategory = useCallback(
    (id, dir) =>
      setCategories((cs) => {
        const sorted = [...cs].sort((a, b) => a.order - b.order)
        const i = sorted.findIndex((c) => c.id === id)
        if (i < 0) return cs
        // swap with the nearest neighbour of the same type (departments and collections are ordered separately)
        let j = i + dir
        while (j >= 0 && j < sorted.length && sorted[j].type !== sorted[i].type) j += dir
        if (j < 0 || j >= sorted.length) return cs
        ;[sorted[i], sorted[j]] = [sorted[j], sorted[i]]
        return sorted.map((c, idx) => ({ ...c, order: idx + 1 }))
      }),
    [setCategories],
  )

  // ——— Customers ———
  const upsertCustomer = useCallback(
    (data) => {
      const email = String(data.email || '').trim().toLowerCase()
      const filled = Object.fromEntries(Object.entries(data).filter(([, v]) => v))
      const fresh = {
        id: uid('cu'),
        tier: 'Classic',
        joined: new Date().toISOString().slice(0, 10),
        phone: '',
        address: { line1: '', city: '', postcode: '', country: '' },
        ...filled,
        email,
      }
      // Merge against the latest state so back-to-back calls never duplicate or overwrite fresh data.
      setCustomers((cs) => {
        const existing = cs.find((c) => c.email.toLowerCase() === email)
        if (existing) return cs.map((c) => (c.id === existing.id ? { ...c, ...filled, email: c.email } : c))
        return [fresh, ...cs]
      })
      const known = customers.find((c) => c.email.toLowerCase() === email)
      return known ? { ...known, ...filled, email: known.email } : fresh
    },
    [customers, setCustomers],
  )

  // ——— Orders ———
  const placeOrder = useCallback(
    ({ customer, shippingAddress, shippingMethod, items, subtotal, discount, shipping, total, payment, promoCode }) => {
      let id
      do id = `TR-${Math.floor(105000 + Math.random() * 894999)}`
      while (orders.some((o) => o.id === id))
      const createdAt = new Date().toISOString()
      const order = {
        id,
        createdAt,
        status: 'Placed',
        customer,
        shippingAddress,
        shippingMethod,
        items,
        subtotal,
        discount,
        shipping,
        total,
        payment,
        promoCode: promoCode || null,
        trackingNumber: `TRX${Math.floor(9000000 + Math.random() * 999999)}EU`,
        timeline: [{ status: 'Placed', date: createdAt, note: statusNote('Placed') }],
      }
      setOrders((os) => [order, ...os])
      // decrement inventory
      setProducts((ps) =>
        ps.map((p) => {
          const lines = items.filter((it) => it.productId === p.id)
          if (!lines.length) return p
          const inventory = { ...p.inventory }
          lines.forEach((it) => {
            inventory[it.size] = Math.max(0, (inventory[it.size] || 0) - it.qty)
          })
          return { ...p, inventory }
        }),
      )
      upsertCustomer({ name: customer.name, email: customer.email, phone: customer.phone, address: shippingAddress })
      return order
    },
    [orders, setOrders, setProducts, upsertCustomer],
  )

  const updateOrderStatus = useCallback(
    (id, status, note) =>
      setOrders((os) =>
        os.map((o) => {
          if (o.id !== id || o.status === status) return o
          const entry = { status, date: new Date().toISOString(), note: note || statusNote(status) }
          return { ...o, status, timeline: [...(o.timeline || []), entry] }
        }),
      ),
    [setOrders],
  )

  /** Cancel an order and (optionally) return its pairs to stock, in one functional update per collection. */
  const cancelOrder = useCallback(
    (id, note, restock = true) => {
      const order = orders.find((o) => o.id === id)
      if (!order || order.status === 'Cancelled') return
      updateOrderStatus(id, 'Cancelled', note)
      if (!restock) return
      setProducts((ps) =>
        ps.map((p) => {
          const lines = order.items.filter((it) => it.productId === p.id)
          if (!lines.length) return p
          const inventory = { ...p.inventory }
          lines.forEach((it) => {
            inventory[it.size] = (inventory[it.size] || 0) + it.qty
          })
          return { ...p, inventory }
        }),
      )
    },
    [orders, updateOrderStatus, setProducts],
  )

  const resetDemoData = useCallback(() => {
    setProducts(seedProducts)
    setCategories(seedCategories)
    setOrders(seedOrders)
    setCustomers(seedCustomers)
  }, [setProducts, setCategories, setOrders, setCustomers])

  const value = useMemo(
    () => ({
      products,
      categories: [...categories].sort((a, b) => a.order - b.order),
      orders,
      customers,
      addProduct,
      updateProduct,
      deleteProduct,
      duplicateProduct,
      setStock,
      restockProduct,
      addCategory,
      updateCategory,
      deleteCategory,
      setCollectionMembers,
      moveCategory,
      upsertCustomer,
      placeOrder,
      updateOrderStatus,
      cancelOrder,
      resetDemoData,
    }),
    [
      products,
      categories,
      orders,
      customers,
      addProduct,
      updateProduct,
      deleteProduct,
      duplicateProduct,
      setStock,
      restockProduct,
      addCategory,
      updateCategory,
      deleteCategory,
      setCollectionMembers,
      moveCategory,
      upsertCustomer,
      placeOrder,
      updateOrderStatus,
      cancelOrder,
      resetDemoData,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>')
  return ctx
}
