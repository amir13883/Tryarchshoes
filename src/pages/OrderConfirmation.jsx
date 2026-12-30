import { Link, useParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import NotFound from './NotFound'
import { formatDate, formatPrice } from '../utils/format'

export default function OrderConfirmation() {
  const { orderId } = useParams()
  const { orders } = useStore()
  const order = orders.find((o) => o.id === orderId)
  if (!order) return <NotFound title="We could not find that order" text="Please check the order number, or use order tracking." />

  const eta = new Date(order.createdAt)
  eta.setDate(eta.getDate() + (order.shipping >= 55 ? 1 : order.shipping >= 35 ? 2 : 5))

  return (
    <section className="container-luxe py-16 lg:py-24">
      <div className="mx-auto max-w-3xl text-center">
        <span className="mx-auto grid size-16 animate-fade-up place-items-center rounded-full bg-charcoal text-ivory">
          <Check size={26} strokeWidth={1.4} />
        </span>
        <p className="eyebrow mt-8">Order {order.id}</p>
        <h1 className="heading-lg mt-4">
          Thank you, <em>{order.customer.name.split(' ')[0]}</em>
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-[15px] leading-relaxed text-taupe">
          Your order has been received. A confirmation has been sent to {order.customer.email}. Your pair will now be inspected and hand-packed
          in our atelier.
        </p>
      </div>

      <div className="mx-auto mt-14 grid max-w-5xl gap-8 lg:grid-cols-3">
        <div className="card-surface p-7 lg:col-span-2">
          <h2 className="font-display text-2xl font-light">Order details</h2>
          <ul className="mt-6 divide-y divide-greige">
            {order.items.map((it) => (
              <li key={`${it.productId}-${it.size}-${it.color}`} className="flex items-center gap-5 py-4">
                <img src={it.image} alt="" className="h-24 w-20 object-cover" />
                <div className="flex-1">
                  <Link to={`/product/${it.slug}`} className="font-display text-xl hover:text-bronze">
                    {it.name}
                  </Link>
                  <p className="text-xs text-taupe">
                    {it.color} · EU {it.size} · Qty {it.qty}
                  </p>
                </div>
                <p className="text-sm">{formatPrice(it.price * it.qty)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-greige pt-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-taupe">Subtotal</dt>
              <dd>{formatPrice(order.subtotal)}</dd>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-bronze">
                <dt>Promotion {order.promoCode && `(${order.promoCode})`}</dt>
                <dd>−{formatPrice(order.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-taupe">Shipping</dt>
              <dd>{order.shipping ? formatPrice(order.shipping) : 'Complimentary'}</dd>
            </div>
            <div className="flex justify-between pt-2 font-display text-2xl">
              <dt>Total</dt>
              <dd>{formatPrice(order.total)}</dd>
            </div>
          </dl>
        </div>
        <div className="space-y-6">
          <div className="card-surface p-7 text-sm leading-relaxed">
            <p className="label">Estimated delivery</p>
            <p className="font-display text-2xl">{formatDate(eta, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            <p className="mt-1 text-taupe">{order.shippingMethod}</p>
            <p className="label mt-6">Delivering to</p>
            <p>{order.customer.name}</p>
            <p className="text-taupe">
              {order.shippingAddress.line1}
              <br />
              {order.shippingAddress.city} {order.shippingAddress.postcode}
              <br />
              {order.shippingAddress.country}
            </p>
            <p className="label mt-6">Payment</p>
            <p>{order.payment}</p>
          </div>
          <Link to={`/track-order?order=${order.id}&email=${encodeURIComponent(order.customer.email)}`} className="btn btn-dark w-full">
            Track this order
          </Link>
          <Link to="/shop" className="btn btn-outline w-full">
            Continue shopping
          </Link>
        </div>
      </div>
    </section>
  )
}
