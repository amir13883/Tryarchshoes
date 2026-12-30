import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { usePersistentState } from '../hooks/usePersistentState'
import { useStore } from './StoreContext'
import { PROMO_CODES } from '../data/orders'

/** Shopper-side state: bag, wishlist, session, recently viewed, UI overlays. */
const ShopContext = createContext(null)

export function ShopProvider({ children }) {
  const { products, upsertCustomer } = useStore()
  const [cart, setCart] = usePersistentState('triarch.cart', [])
  const [wishlist, setWishlist] = usePersistentState('triarch.wishlist', [])
  const [user, setUser] = usePersistentState('triarch.user', null)
  const [recent, setRecent] = usePersistentState('triarch.recent', [])
  const [promoCode, setPromoCode] = usePersistentState('triarch.promo', '')
  const [cartOpen, setCartOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const productMap = useMemo(() => new Map(products.map((p) => [p.id, p])), [products])

  // Lines are joined with the live catalogue: price edits or deletions in /admin apply instantly.
  const cartItems = useMemo(
    () =>
      cart
        .map((line) => {
          const product = productMap.get(line.productId)
          if (!product || product.status === 'draft') return null
          const available = product.inventory?.[line.size] ?? 0
          const soldOut = available <= 0
          return { ...line, product, available, soldOut, qty: soldOut ? line.qty : Math.min(line.qty, available) }
        })
        .filter(Boolean),
    [cart, productMap],
  )

  const purchasableItems = useMemo(() => cartItems.filter((l) => !l.soldOut), [cartItems])
  const cartCount = purchasableItems.reduce((n, l) => n + l.qty, 0)
  const subtotal = purchasableItems.reduce((s, l) => s + l.qty * l.product.price, 0)
  const promo = PROMO_CODES[promoCode] || null
  const discount = promo ? Math.round(subtotal * promo.rate) : 0

  const addToCart = useCallback(
    (product, { size, color, qty = 1 }) => {
      const key = `${product.id}|${size}|${color}`
      const available = product.inventory?.[size] ?? 0
      const existing = cart.find((l) => l.key === key)
      const currentQty = existing ? existing.qty : 0
      const nextQty = Math.min(currentQty + qty, available)
      if (nextQty <= currentQty) return false // nothing left to add in this size
      setCart((c) =>
        c.some((l) => l.key === key)
          ? c.map((l) => (l.key === key ? { ...l, qty: nextQty } : l))
          : [...c, { key, productId: product.id, size, color, qty: nextQty, addedAt: Date.now() }],
      )
      return true
    },
    [cart, setCart],
  )

  const updateQty = useCallback(
    (key, qty) =>
      setCart((c) =>
        c.map((l) => {
          if (l.key !== key) return l
          const product = productMap.get(l.productId)
          const max = product?.inventory?.[l.size] ?? qty
          return { ...l, qty: Math.max(1, Math.min(qty, max)) }
        }),
      ),
    [setCart, productMap],
  )

  const removeFromCart = useCallback((key) => setCart((c) => c.filter((l) => l.key !== key)), [setCart])
  const clearCart = useCallback(() => {
    setCart([])
    setPromoCode('')
  }, [setCart, setPromoCode])

  const isWishlisted = useCallback((id) => wishlist.includes(id), [wishlist])
  const toggleWishlist = useCallback(
    (id) => {
      const willAdd = !wishlist.includes(id)
      setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [id, ...w]))
      return willAdd
    },
    [wishlist, setWishlist],
  )
  const wishlistProducts = useMemo(
    () => wishlist.map((id) => productMap.get(id)).filter((p) => p && p.status !== 'draft'),
    [wishlist, productMap],
  )

  const login = useCallback(
    ({ email, name }) => {
      const customer = upsertCustomer({ email, name: name || email.split('@')[0].replace(/[._]/g, ' ') })
      const session = {
        id: customer?.id,
        email: email.trim().toLowerCase(),
        name: customer?.name || name,
        since: new Date().toISOString(),
      }
      setUser(session)
      return session
    },
    [setUser, upsertCustomer],
  )
  const logout = useCallback(() => setUser(null), [setUser])

  const addRecent = useCallback(
    (id) => setRecent((r) => [id, ...r.filter((x) => x !== id)].slice(0, 8)),
    [setRecent],
  )
  const recentProducts = useMemo(
    () => recent.map((id) => productMap.get(id)).filter((p) => p && p.status !== 'draft'),
    [recent, productMap],
  )

  const applyPromo = useCallback(
    (code) => {
      const c = String(code || '').trim().toUpperCase()
      if (!PROMO_CODES[c]) return false
      setPromoCode(c)
      return true
    },
    [setPromoCode],
  )

  const value = {
    cartItems,
    purchasableItems,
    cartCount,
    subtotal,
    discount,
    promo,
    promoCode,
    applyPromo,
    removePromo: () => setPromoCode(''),
    addToCart,
    updateQty,
    removeFromCart,
    clearCart,
    wishlist,
    wishlistProducts,
    isWishlisted,
    toggleWishlist,
    user,
    login,
    logout,
    recentProducts,
    addRecent,
    cartOpen,
    setCartOpen,
    searchOpen,
    setSearchOpen,
  }

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useShop() {
  const ctx = useContext(ShopContext)
  if (!ctx) throw new Error('useShop must be used inside <ShopProvider>')
  return ctx
}
