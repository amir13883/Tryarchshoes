import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, CircleX, Home, Package, PackageCheck, Search, Truck } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { Field, PageHeader } from '../components/ui/Primitives'
import { ORDER_FLOW } from '../data/orders'
import { cx, formatDate, formatDateTime, formatPrice, isEmail } from '../utils/format'

const STATUS_STYLE = {
  Placed: 'bg-ivory-2 text-charcoal',
  Processing: 'bg-[#efe6d6] text-bronze',
  Shipped: 'bg-[#e6e9ea] text-[#3e5560]',
  'Out for Delivery': 'bg-[#e4ebe2] text-[#4a6343]',
  Delivered: 'bg-charcoal text-ivory',
  Cancelled: 'bg-[#f3e3df] text-[#9b3b2f]',
}

export function StatusPill({ status }) {
  return (
    <span className={cx('inline-flex h-7 items-center px-3 text-[10px] tracking-[0.2em] whitespace-nowrap uppercase', STATUS_STYLE[status] || 'bg-ivory-2')}>
      {status}
    </span>
  )
}

const STEP_ICONS = [Check, Package, Truck, Truck, Home]

export default function TrackOrder() {
  const { orders } = useStore()
  const [params, setParams] = useSearchParams()
  const [form, setForm] = useState({ order: params.get('order') || '', email: params.get('email') || '' })
  const [error, setError] = useState('')
  const [found, setFound] = useState(null)

  const demo = useMemo(() => orders.find((o) => o.status === 'Shipped') || orders[0], [orders])

  const lookup = (orderId, email) => {
    const id = orderId.trim().toUpperCase()
    if (!id || !isEmail(email)) {
      setError('Enter your order number and the email used at checkout.')
      setFound(null)
      return
    }
    const order = orders.find((o) => o.id.toUpperCase() === id && o.customer.email.toLowerCase() === email.trim().toLowerCase())
    if (!order) {
      setError('We could not find an order matching those details.')
      setFound(null)
      return
    }
    setError('')
    setFound(order.id)
  }

  useEffect(() => {
    if (params.get('order') && params.get('email')) lookup(params.get('order'), params.get('email'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const order = orders.find((o) => o.id === found) // live: reflects admin status changes
  const reached = order ? ORDER_FLOW.indexOf(order.status) : -1
  const stamp = (status) => order?.timeline?.find((t) => t.status === status)

  return (
    <>
      <PageHeader
        eyebrow="Client services"
        title={<>Track your <em>Order</em></>}
        text="Enter your order number and email address to follow your pair from our atelier to your door."
      />
      <section className="container-luxe pb-24">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setParams(form.order && form.email ? { order: form.order.trim(), email: form.email.trim() } : {}, { replace: true })
            lookup(form.order, form.email)
          }}
          className="card-surface mx-auto grid max-w-3xl gap-6 p-6 sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-8"
          noValidate
        >
          <Field label="Order number" htmlFor="tr-order">
            <input id="tr-order" placeholder="TR-104830" className="field uppercase placeholder:normal-case" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} />
          </Field>
          <Field label="Email" htmlFor="tr-email">
            <input id="tr-email" type="email" className="field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Field>
          <button type="submit" className="btn btn-dark">
            <Search size={14} /> Track
          </button>
          {error && <p className="field-error sm:col-span-3">{error}</p>}
        </form>
        {demo && !order && (
          <p className="mx-auto mt-4 max-w-3xl text-center text-xs text-taupe">
            Demo: try{' '}
            <button
              type="button"
              className="underline underline-offset-4 hover:text-charcoal"
              onClick={() => {
                setForm({ order: demo.id, email: demo.customer.email })
                lookup(demo.id, demo.customer.email)
              }}
            >
              {demo.id} · {demo.customer.email}
            </button>
          </p>
        )}

        {order && (
          <div className="mx-auto mt-14 max-w-5xl animate-fade-up">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-greige pb-6">
              <div>
                <p className="eyebrow">Order {order.id}</p>
                <h2 className="heading-md mt-3">
                  {order.status === 'Cancelled'
                    ? 'This order was cancelled'
                    : order.status === 'Delivered'
                      ? 'Delivered — enjoy every step'
                      : `Your order is ${order.status.toLowerCase()}`}
                </h2>
              </div>
              <StatusPill status={order.status} />
            </div>

            {order.status === 'Cancelled' ? (
              <div className="mt-10 flex items-center gap-4 bg-[#f3e3df]/60 p-6 text-sm text-[#9b3b2f]">
                <CircleX size={20} strokeWidth={1.4} /> {stamp('Cancelled')?.note} {formatDateTime(stamp('Cancelled')?.date)}
              </div>
            ) : (
              <ol className="relative mt-12 grid gap-8 sm:grid-cols-5 sm:gap-4">
                <span className="absolute top-5 right-[10%] left-[10%] hidden h-px bg-greige sm:block" aria-hidden="true" />
                <span
                  className="absolute top-5 left-[10%] hidden h-px bg-charcoal transition-[width] duration-1000 sm:block"
                  style={{ width: `${(Math.max(reached, 0) / (ORDER_FLOW.length - 1)) * 80}%` }}
                  aria-hidden="true"
                />
                {ORDER_FLOW.map((s, i) => {
                  const Icon = i === ORDER_FLOW.length - 1 && reached === i ? PackageCheck : STEP_ICONS[i]
                  const done = i <= reached
                  const t = stamp(s)
                  return (
                    <li key={s} className="relative flex items-center gap-4 sm:flex-col sm:text-center">
                      <span
                        className={cx(
                          'relative z-10 grid size-10 shrink-0 place-items-center rounded-full border transition-colors',
                          done ? 'border-charcoal bg-charcoal text-ivory' : 'border-greige bg-ivory text-stone',
                          i === reached && 'ring-4 ring-bronze/20',
                        )}
                      >
                        <Icon size={16} strokeWidth={1.4} />
                      </span>
                      <div>
                        <p className={cx('text-[11px] tracking-[0.2em] uppercase', !done && 'text-stone')}>{s}</p>
                        <p className="mt-1 text-xs text-taupe">{t ? formatDateTime(t.date) : '—'}</p>
                      </div>
                    </li>
                  )
                })}
              </ol>
            )}

            <div className="mt-14 grid gap-8 lg:grid-cols-3">
              <div className="card-surface p-6 lg:col-span-2">
                <p className="label">Items</p>
                <ul className="divide-y divide-greige">
                  {order.items.map((it) => (
                    <li key={`${it.productId}-${it.size}`} className="flex items-center gap-4 py-4">
                      <img src={it.image} alt="" className="h-20 w-16 object-cover" />
                      <div className="flex-1">
                        <Link to={`/product/${it.slug}`} className="font-display text-xl hover:text-bronze">
                          {it.name}
                        </Link>
                        <p className="text-xs text-taupe">
                          {it.color} · EU {it.size} · ×{it.qty}
                        </p>
                      </div>
                      <p className="text-sm">{formatPrice(it.price * it.qty)}</p>
                    </li>
                  ))}
                </ul>
                <div className="flex justify-between border-t border-greige pt-4 font-display text-2xl">
                  <span>Total</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
              </div>
              <div className="card-surface space-y-5 p-6 text-sm">
                <div>
                  <p className="label">Carrier tracking</p>
                  <p className="font-mono text-sm">{order.trackingNumber}</p>
                  <p className="text-xs text-taupe">{order.shippingMethod}</p>
                </div>
                <div>
                  <p className="label">Delivering to</p>
                  <p>{order.customer.name}</p>
                  <p className="text-taupe">
                    {order.shippingAddress.line1}, {order.shippingAddress.city} {order.shippingAddress.postcode}, {order.shippingAddress.country}
                  </p>
                </div>
                <div>
                  <p className="label">Ordered</p>
                  <p>{formatDate(order.createdAt, { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                <Link to="/contact" className="link-under inline-block text-[10px]">
                  Need help with this order?
                </Link>
              </div>
            </div>

            {order.timeline?.length > 0 && (
              <div className="mt-8">
                <p className="label">Activity</p>
                <ul className="border-l border-greige pl-6">
                  {[...order.timeline].reverse().map((t, i) => (
                    <li key={`${t.status}-${i}`} className="relative pb-5">
                      <span className="absolute top-1.5 -left-[27px] size-2 rounded-full bg-charcoal" />
                      <p className="text-sm">{t.status}</p>
                      <p className="text-xs text-taupe">
                        {formatDateTime(t.date)} — {t.note}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>
    </>
  )
}
