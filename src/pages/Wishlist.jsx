import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, X } from 'lucide-react'
import { useShop } from '../context/ShopContext'
import { useToast } from '../context/ToastContext'
import { Breadcrumbs, EmptyState, PageHeader } from '../components/ui/Primitives'
import { cx, formatPrice, sizesOf, totalStock } from '../utils/format'

function WishlistCard({ product }) {
  const { toggleWishlist, addToCart, setCartOpen } = useShop()
  const toast = useToast()
  const [size, setSize] = useState('')
  const [error, setError] = useState(false)
  const soldOut = totalStock(product) === 0

  const add = () => {
    if (!size) return setError(true)
    if (addToCart(product, { size, color: product.colors[0]?.name, qty: 1 })) setCartOpen(true)
    else toast({ tone: 'error', title: 'No further stock in this size' })
  }

  return (
    <article className="group">
      <div className="relative overflow-hidden bg-ivory-2">
        <Link to={`/product/${product.slug}`} className="block aspect-[4/5]">
          <img src={product.images[0]} alt={product.name} className="size-full object-cover" />
        </Link>
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={`Remove ${product.name} from wishlist`}
          className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-ivory/85 transition-colors hover:bg-ivory"
        >
          <X size={16} strokeWidth={1.4} />
        </button>
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <Link to={`/product/${product.slug}`} className="font-display text-xl leading-tight hover:text-bronze">
          {product.name}
        </Link>
        <p className="shrink-0 text-sm">{formatPrice(product.price)}</p>
      </div>
      <p className="mt-1 text-xs text-taupe">{product.style}</p>
      {soldOut ? (
        <p className="mt-4 border border-greige py-3 text-center text-[11px] tracking-[0.22em] text-taupe uppercase">Sold out</p>
      ) : (
        <div className="mt-4 flex gap-2">
          <select
            value={size}
            onChange={(e) => {
              setSize(e.target.value)
              setError(false)
            }}
            aria-label="Select size"
            className={cx('h-10 flex-1 cursor-pointer border bg-white px-3 text-sm focus:outline-none', error ? 'border-[#9b3b2f]' : 'border-greige')}
          >
            <option value="">Size (EU)</option>
            {sizesOf(product).map((s) => (
              <option key={s} value={s} disabled={!product.inventory[s]}>
                {s}
                {!product.inventory[s] ? ' — sold out' : ''}
              </option>
            ))}
          </select>
          <button type="button" onClick={add} className="btn btn-dark btn-sm">
            Add to bag
          </button>
        </div>
      )}
    </article>
  )
}

export default function Wishlist() {
  const { wishlistProducts } = useShop()
  return (
    <>
      <div className="container-luxe pt-6">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Wishlist' }]} />
      </div>
      <PageHeader
        eyebrow={`${wishlistProducts.length} saved ${wishlistProducts.length === 1 ? 'piece' : 'pieces'}`}
        title={<>Your <em>Wishlist</em></>}
        text="Pieces you have set aside. Saved on this device — sign in to keep them with you."
      />
      <section className="container-luxe pb-24">
        {wishlistProducts.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Nothing saved yet"
            text="Tap the heart on any piece to keep it here for later."
            action={
              <Link to="/shop" className="btn btn-dark">
                Explore the collection
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-6 lg:grid-cols-4">
            {wishlistProducts.map((p) => (
              <WishlistCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
