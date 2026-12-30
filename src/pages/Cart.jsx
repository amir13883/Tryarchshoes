import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Lock, ShoppingBag, Tag, X } from 'lucide-react'
import { useShop } from '../context/ShopContext'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import { Breadcrumbs, EmptyState, PageHeader, QuantityStepper } from '../components/ui/Primitives'
import ProductRail from '../components/product/ProductRail'
import { isLive } from '../utils/catalog'
import { formatPrice } from '../utils/format'

export function PromoForm() {
  const { promo, promoCode, applyPromo, removePromo } = useShop()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  if (promo) {
    return (
      <div className="flex items-center justify-between bg-ivory-2 px-4 py-3 text-sm">
        <span className="flex items-center gap-2">
          <Tag size={14} strokeWidth={1.4} className="text-bronze" /> {promoCode} — {promo.label}
        </span>
        <button type="button" onClick={removePromo} aria-label="Remove promo code" className="text-taupe hover:text-charcoal">
          <X size={15} />
        </button>
      </div>
    )
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (applyPromo(code)) {
          setError('')
          setCode('')
        } else setError('This code is not valid. Try TRIARCH10 or WELCOME15.')
      }}
    >
      <div className="flex border-b border-greige focus-within:border-charcoal">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Promotional code"
          aria-label="Promotional code"
          className="h-11 flex-1 bg-transparent text-sm uppercase placeholder:normal-case placeholder:text-stone focus:outline-none"
        />
        <button type="submit" className="text-[11px] tracking-[0.24em] uppercase hover:text-bronze">
          Apply
        </button>
      </div>
      {error && <p className="field-error">{error}</p>}
    </form>
  )
}

export default function Cart() {
  const { cartItems, subtotal, discount, updateQty, removeFromCart, toggleWishlist, isWishlisted, cartCount } = useShop()
  const { products } = useStore()
  const toast = useToast()
  const suggestions = useMemo(() => products.filter((p) => isLive(p) && p.featured).slice(0, 8), [products])
  const total = subtotal - discount
  const hasSoldOut = cartItems.some((l) => l.soldOut)

  const moveToWishlist = (item) => {
    if (!isWishlisted(item.productId)) toggleWishlist(item.productId)
    removeFromCart(item.key)
    toast({ title: 'Moved to your wishlist', description: item.product.name, image: item.product.images[0] })
  }

  return (
    <>
      <div className="container-luxe pt-6">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Shopping bag' }]} />
      </div>
      <PageHeader eyebrow={`${cartCount} ${cartCount === 1 ? 'item' : 'items'}`} title={<>Your <em>Bag</em></>} />

      {cartItems.length === 0 ? (
        <div className="container-luxe pb-24">
          <EmptyState
            icon={ShoppingBag}
            title="Your bag is empty"
            text="Every TRIARCH pair is handcrafted to order in our European ateliers. Begin with one of our signatures."
            action={
              <Link to="/shop" className="btn btn-dark">
                Continue shopping
              </Link>
            }
          />
          {suggestions.length > 0 && (
            <div className="mt-10">
              <h2 className="heading-md mb-10">The House Signatures</h2>
              <ProductRail products={suggestions} />
            </div>
          )}
        </div>
      ) : (
        <section className="container-luxe grid gap-12 pb-24 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-8">
            <div className="hidden grid-cols-12 border-b border-charcoal pb-3 text-[10px] tracking-[0.24em] uppercase md:grid">
              <span className="col-span-6">Product</span>
              <span className="col-span-3">Quantity</span>
              <span className="col-span-3 text-right">Total</span>
            </div>
            <ul className="divide-y divide-greige">
              {cartItems.map((item) => (
                <li key={item.key} className="grid grid-cols-12 items-center gap-4 py-7">
                  <div className="col-span-12 flex gap-5 md:col-span-6">
                    <Link to={`/product/${item.product.slug}`} className="shrink-0">
                      <img src={item.product.images[0]} alt={item.product.name} className="h-36 w-28 object-cover" />
                    </Link>
                    <div className="flex flex-col">
                      <p className="text-[10px] tracking-[0.24em] text-taupe uppercase">{item.product.style}</p>
                      <Link to={`/product/${item.product.slug}`} className="mt-1 font-display text-2xl leading-tight hover:text-bronze">
                        {item.product.name}
                      </Link>
                      <p className="mt-2 text-sm text-taupe">
                        {item.color} · EU {item.size}
                      </p>
                      <p className="mt-1 text-sm">{formatPrice(item.product.price)}</p>
                      {item.soldOut && <p className="mt-2 text-xs text-[#9b3b2f]">Sold out in this size — remove to continue.</p>}
                      {!item.soldOut && item.available <= 3 && <p className="mt-2 text-xs text-bronze">Only {item.available} left in this size</p>}
                      <div className="mt-auto flex gap-5 pt-3 text-[10px] tracking-[0.22em] text-taupe uppercase">
                        <button type="button" onClick={() => moveToWishlist(item)} className="hover:text-charcoal">
                          Move to wishlist
                        </button>
                        <button type="button" onClick={() => removeFromCart(item.key)} className="hover:text-charcoal">
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="col-span-6 md:col-span-3">
                    {!item.soldOut && <QuantityStepper value={item.qty} max={item.available} onChange={(n) => updateQty(item.key, n)} />}
                  </div>
                  <p className="col-span-6 text-right font-display text-2xl md:col-span-3">
                    {item.soldOut ? '—' : formatPrice(item.product.price * item.qty)}
                  </p>
                </li>
              ))}
            </ul>
            <Link to="/shop" className="link-under mt-6 inline-block">
              Continue shopping
            </Link>
          </div>

          <aside className="lg:col-span-4">
            <div className="card-surface p-7 lg:sticky lg:top-28">
              <h2 className="font-display text-3xl font-light">Order summary</h2>
              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-taupe">Subtotal</dt>
                  <dd>{formatPrice(subtotal)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-bronze">
                    <dt>Promotion</dt>
                    <dd>−{formatPrice(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-taupe">Shipping</dt>
                  <dd>Complimentary</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-taupe">Duties & taxes</dt>
                  <dd>Included</dd>
                </div>
              </dl>
              <div className="mt-6">
                <PromoForm />
              </div>
              <div className="mt-6 flex items-baseline justify-between border-t border-greige pt-5">
                <span className="text-[11px] tracking-[0.24em] uppercase">Total</span>
                <span className="font-display text-3xl">{formatPrice(total)}</span>
              </div>
              {hasSoldOut ? (
                <button type="button" disabled className="btn btn-dark mt-6 w-full">
                  Remove sold-out items
                </button>
              ) : (
                <Link to="/checkout" className="btn btn-dark mt-6 w-full">
                  <Lock size={13} /> Secure checkout
                </Link>
              )}
              <p className="mt-5 text-center text-xs leading-relaxed text-taupe">
                Visa · Mastercard · Amex · PayPal · Apple Pay
                <br />
                Questions? <Link to="/contact" className="underline underline-offset-4">Speak to client services</Link>
              </p>
            </div>
          </aside>
        </section>
      )}
    </>
  )
}
