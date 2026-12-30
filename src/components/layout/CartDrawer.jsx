import { Link } from 'react-router-dom'
import { ShoppingBag, Truck } from 'lucide-react'
import Sheet, { SheetHeader } from '../ui/Sheet'
import { QuantityStepper } from '../ui/Primitives'
import { useShop } from '../../context/ShopContext'
import { formatPrice } from '../../utils/format'

export default function CartDrawer() {
  const { cartOpen, setCartOpen, cartItems, cartCount, subtotal, updateQty, removeFromCart } = useShop()
  const close = () => setCartOpen(false)

  return (
    <Sheet open={cartOpen} onClose={close} side="right" title="Shopping bag">
      <SheetHeader title="Your Bag" onClose={close}>
        <span className="text-xs text-taupe">({cartCount})</span>
      </SheetHeader>

      {cartItems.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <span className="mb-6 grid size-16 place-items-center rounded-full border border-greige text-taupe">
            <ShoppingBag size={22} strokeWidth={1.2} />
          </span>
          <p className="font-display text-3xl font-light">Your bag is empty</p>
          <p className="mt-3 text-sm text-taupe">Discover pieces crafted to be worn for a lifetime.</p>
          <div className="mt-8 grid w-full gap-3">
            <Link to="/collections/men" onClick={close} className="btn btn-dark">
              Shop men
            </Link>
            <Link to="/collections/women" onClick={close} className="btn btn-outline">
              Shop women
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3 bg-ivory-2 px-6 py-3 text-xs text-charcoal/80">
            <Truck size={15} strokeWidth={1.4} className="text-bronze" /> Your order qualifies for complimentary shipping.
          </div>
          <ul className="flex-1 divide-y divide-greige overflow-y-auto px-6">
            {cartItems.map((item) => (
              <li key={item.key} className="flex gap-4 py-5">
                <Link to={`/product/${item.product.slug}`} onClick={close} className="shrink-0">
                  <img src={item.product.images[0]} alt={item.product.name} className="h-28 w-[88px] object-cover" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex justify-between gap-3">
                    <Link to={`/product/${item.product.slug}`} onClick={close} className="font-display text-lg leading-tight hover:text-bronze">
                      {item.product.name}
                    </Link>
                    <p className="shrink-0 text-sm">{formatPrice(item.product.price * item.qty)}</p>
                  </div>
                  <p className="mt-1 text-xs text-taupe">
                    {item.color} · EU {item.size}
                  </p>
                  {item.soldOut && <p className="mt-1 text-xs text-[#9b3b2f]">Sold out in this size — please remove.</p>}
                  <div className="mt-auto flex items-center justify-between pt-3">
                    {item.soldOut ? (
                      <span />
                    ) : (
                      <QuantityStepper size="sm" value={item.qty} max={item.available} onChange={(n) => updateQty(item.key, n)} />
                    )}
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      className="text-[10px] tracking-[0.22em] text-taupe uppercase underline-offset-4 hover:text-charcoal hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-greige bg-white/50 px-6 py-6">
            <div className="flex items-baseline justify-between">
              <span className="text-[11px] tracking-[0.24em] uppercase">Subtotal</span>
              <span className="font-display text-2xl">{formatPrice(subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-taupe">Duties included. Promotions applied at checkout.</p>
            <div className="mt-5 grid gap-3">
              <Link to="/checkout" onClick={close} className="btn btn-dark w-full">
                Secure checkout
              </Link>
              <Link to="/cart" onClick={close} className="btn btn-outline w-full">
                View bag
              </Link>
            </div>
          </div>
        </>
      )}
    </Sheet>
  )
}
