import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useShop } from '../../context/ShopContext'
import { useToast } from '../../context/ToastContext'
import { cx, formatPrice, sizesOf, totalStock } from '../../utils/format'
import Surface from '../ui/Surface'

const badgeCls = 'bg-ivory/90 px-2 py-1 font-mono text-[10px] font-normal tracking-[0.04em] text-charcoal backdrop-blur'

export default function ProductCard({ product, eager = false, className = '' }) {
  const { isWishlisted, toggleWishlist, addToCart } = useShop()
  const toast = useToast()
  const stock = totalStock(product)
  const wished = isWishlisted(product.id)
  const href = `/product/${product.slug}`
  const onSale = product.compareAtPrice && product.compareAtPrice > product.price

  const onWish = () => {
    const added = toggleWishlist(product.id)
    toast({
      title: added ? 'Saved to your wishlist' : 'Removed from your wishlist',
      description: product.name,
      image: product.images[0],
      action: added ? { label: 'View wishlist', to: '/wishlist' } : undefined,
    })
  }

  const quickAdd = (size) => {
    const ok = addToCart(product, { size, color: product.colors[0]?.name, qty: 1 })
    if (ok) {
      toast({
        title: 'Added to your bag',
        description: `${product.name} · EU ${size}`,
        image: product.images[0],
        action: { label: 'View bag', to: '/cart' },
      })
    } else {
      toast({ tone: 'error', title: 'No further stock in this size', description: `${product.name} · EU ${size}` })
    }
  }

  return (
    <article className={cx('group', className)}>
      <Surface className="bg-ivory-2">
        <Link to={href} className="relative block aspect-[4/5] overflow-hidden" aria-label={product.name}>
          {product.images[0] && (
            <img
              src={product.images[0]}
              alt={product.name}
              loading={eager ? 'eager' : 'lazy'}
              decoding="async"
              className="zoom-soft absolute inset-0 size-full object-cover"
            />
          )}
          {product.images[1] && (
            <img
              src={product.images[1]}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-700 ease-luxe group-hover:opacity-100"
            />
          )}
        </Link>

        <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-col items-start gap-1.5">
          {stock === 0 ? (
            <span className={badgeCls}>Sold out</span>
          ) : (
            product.badge && <span className={badgeCls}>{product.badge}</span>
          )}
          {onSale && stock > 0 && <span className={cx(badgeCls, 'bg-bronze/90 text-ivory')}>Sale</span>}
        </div>

        <button
          type="button"
          onClick={onWish}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-3 right-3 z-10 grid size-9 place-items-center rounded-full bg-ivory/90 text-charcoal shadow-[0_6px_14px_-6px_rgba(22,22,22,0.45)] transition-colors duration-300 hover:bg-white"
        >
          <Heart size={16} strokeWidth={1.4} className={cx('transition-colors', wished && 'fill-charcoal')} />
        </button>

        {stock > 0 && (
          <div className="absolute inset-x-3 bottom-3 z-10 hidden opacity-0 transition-opacity duration-500 ease-luxe group-focus-within:opacity-100 group-hover:opacity-100 lg:block">
            <div className="bg-ivory/95 px-3 py-3 shadow-[0_14px_30px_-12px_rgba(22,22,22,0.4)] backdrop-blur">
              <p className="mb-2 text-center text-[9px] tracking-[0.26em] text-taupe uppercase">Quick add · EU size</p>
              <div className="flex flex-wrap justify-center gap-1">
                {sizesOf(product).map((s) => {
                  const qty = product.inventory[s]
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={!qty}
                      onClick={() => quickAdd(s)}
                      aria-label={`Add size ${s} to bag`}
                      className="h-8 min-w-8 border border-transparent px-1.5 text-xs transition-colors hover:border-charcoal disabled:text-stone disabled:line-through disabled:hover:border-transparent"
                    >
                      {s}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </Surface>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-[20px] leading-tight sm:text-[21px]">
            <Link to={href} className="transition-colors hover:text-bronze">
              {product.name}
            </Link>
          </h3>
          {/* ledger line: what the shoe is and what it's made of */}
          <p className="mt-1.5 truncate font-mono text-[11px] tracking-[0.02em] text-taupe" title={product.material || undefined}>
            {[product.style, product.material].filter(Boolean).join(' · ')}
          </p>
        </div>
        <p className="shrink-0 pt-0.5 text-right text-sm">
          {onSale && <s className="mr-2 text-xs text-stone">{formatPrice(product.compareAtPrice)}</s>}
          <span className={onSale ? 'text-bronze' : ''}>{formatPrice(product.price)}</span>
        </p>
      </div>
      {product.colors.length > 1 && (
        <div className="mt-2.5 flex items-center gap-1.5">
          {product.colors.map((c) => (
            <span key={c.name} title={c.name} className="size-3 rounded-full ring-1 ring-black/10" style={{ background: c.hex }} />
          ))}
          <span className="ml-1 font-mono text-[10px] text-taupe">{product.colors.length} colours</span>
        </div>
      )}
    </article>
  )
}
