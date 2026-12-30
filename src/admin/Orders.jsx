import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, ChevronRight, Download, ExternalLink, Search, XCircle } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import Sheet, { SheetHeader } from '../components/ui/Sheet'
import { StatusPill } from '../pages/TrackOrder'
import { AdminHeader, ConfirmDialog, downloadCSV, td, th } from './ui'
import { ORDER_FLOW, ORDER_STATUSES } from '../data/orders'
import { cx, formatDate, formatDateTime, formatPrice } from '../utils/format'

const PAGE = 20

export default function Orders() {
  const { orders } = useStore()
  const [params] = useSearchParams()
  const [q, setQ] = useState(params.get('q') || '')
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState('newest')
  const [limit, setLimit] = useState(PAGE)
  const [detail, setDetail] = useState({ open: false, id: null })

  // the topbar search and dashboard links arrive as ?q=; an exact order number opens it straight away
  useEffect(() => {
    const term = (params.get('q') || '').trim()
    setQ(term)
    const hit = orders.find((o) => o.id.toLowerCase() === term.toLowerCase())
    if (hit) setDetail({ open: true, id: hit.id })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  const counts = useMemo(() => {
    const c = { all: orders.length }
    ORDER_STATUSES.forEach((s) => (c[s] = orders.filter((o) => o.status === s).length))
    return c
  }, [orders])

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    const list = orders.filter((o) => {
      if (status !== 'all' && o.status !== status) return false
      if (!term) return true
      return [o.id, o.customer.name, o.customer.email, o.trackingNumber, ...o.items.map((i) => i.name)].some((v) => String(v).toLowerCase().includes(term))
    })
    const by = {
      newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      oldest: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
      total: (a, b) => b.total - a.total,
    }
    return list.sort(by[sort])
  }, [orders, q, status, sort])

  useEffect(() => setLimit(PAGE), [q, status, sort])

  const exportCsv = () =>
    downloadCSV(`triarch-orders-${new Date().toISOString().slice(0, 10)}.csv`, [
      ['Order', 'Date', 'Status', 'Customer', 'Email', 'Items', 'Subtotal', 'Discount', 'Shipping', 'Total', 'Payment', 'Tracking'],
      ...filtered.map((o) => [
        o.id,
        o.createdAt.slice(0, 10),
        o.status,
        o.customer.name,
        o.customer.email,
        o.items.reduce((n, i) => n + i.qty, 0),
        o.subtotal,
        o.discount,
        o.shipping,
        o.total,
        o.payment,
        o.trackingNumber,
      ]),
    ])

  const pending = counts.Placed + counts.Processing
  const tabs = ['all', ...ORDER_STATUSES]

  return (
    <>
      <AdminHeader
        eyebrow="Operations"
        title="Orders"
        subtitle={`${orders.length} orders · ${pending} awaiting fulfilment`}
        actions={
          <button type="button" onClick={exportCsv} className="btn btn-outline btn-sm">
            <Download size={14} /> Export CSV
          </button>
        }
      />

      <div className="border border-greige/80 bg-white">
        <div className="no-scrollbar flex overflow-x-auto border-b border-greige/70 px-2">
          {tabs.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              aria-pressed={status === s}
              className={cx(
                'relative flex h-12 shrink-0 items-center gap-2 px-4 text-xs whitespace-nowrap transition-colors',
                status === s ? 'text-charcoal' : 'text-taupe hover:text-charcoal',
              )}
            >
              {s === 'all' ? 'All orders' : s}
              <span className="text-stone tabular-nums">{counts[s]}</span>
              {status === s && <span className="absolute inset-x-3 bottom-0 h-0.5 bg-charcoal" />}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 border-b border-greige/70 p-4">
          <label className="flex min-w-56 flex-1 items-center gap-2 border border-greige px-3">
            <Search size={14} className="text-stone" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Order number, customer, email, product…" className="h-10 w-full bg-transparent text-sm focus:outline-none" />
          </label>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort orders" className="field-box w-auto cursor-pointer">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="total">Highest value</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b border-greige/70 bg-ivory/40">
              <tr>
                <th className={th}>Order</th>
                <th className={th}>Date</th>
                <th className={th}>Customer</th>
                <th className={cx(th, 'text-right')}>Items</th>
                <th className={cx(th, 'text-right')}>Total</th>
                <th className={th}>Status</th>
                <th className={th}>
                  <span className="sr-only">Open</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-greige/60">
              {filtered.slice(0, limit).map((o) => (
                <tr key={o.id} onClick={() => setDetail({ open: true, id: o.id })} className="cursor-pointer hover:bg-ivory/40">
                  <td className={td}>
                    <button type="button" className="font-medium hover:text-bronze" onClick={(e) => (e.stopPropagation(), setDetail({ open: true, id: o.id }))}>
                      {o.id}
                    </button>
                  </td>
                  <td className={cx(td, 'whitespace-nowrap text-taupe')}>{formatDate(o.createdAt)}</td>
                  <td className={td}>
                    <p>{o.customer.name}</p>
                    <p className="text-xs text-taupe">{o.customer.email}</p>
                  </td>
                  <td className={cx(td, 'text-right tabular-nums')}>{o.items.reduce((n, i) => n + i.qty, 0)}</td>
                  <td className={cx(td, 'text-right tabular-nums')}>{formatPrice(o.total)}</td>
                  <td className={td}>
                    <StatusPill status={o.status} />
                  </td>
                  <td className={cx(td, 'text-right text-stone')}>
                    <ChevronRight size={16} />
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center text-sm text-taupe">
                    No orders match. Try another search or status.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-greige/70 px-5 py-3 text-xs text-taupe">
          <span>
            Showing {Math.min(limit, filtered.length)} of {filtered.length}
          </span>
          {filtered.length > limit && (
            <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="link-under text-[10px]">
              Show more
            </button>
          )}
        </div>
      </div>

      <OrderSheet open={detail.open} id={detail.id} onClose={() => setDetail((d) => ({ ...d, open: false }))} />
    </>
  )
}

function OrderSheet({ open, id, onClose }) {
  const { orders, updateOrderStatus, cancelOrder } = useStore()
  const toast = useToast()
  const order = orders.find((o) => o.id === id)
  const [next, setNext] = useState('')
  const [note, setNote] = useState('')
  const [confirm, setConfirm] = useState(false)

  // reset the form whenever a different order is opened
  const [shownId, setShownId] = useState(id)
  if (id !== shownId) {
    setShownId(id)
    setNext('')
    setNote('')
  }

  if (!order) return <Sheet open={false} onClose={onClose} title="Order" />

  const flowIndex = ORDER_FLOW.indexOf(order.status)
  const nextInFlow = flowIndex >= 0 && flowIndex < ORDER_FLOW.length - 1 ? ORDER_FLOW[flowIndex + 1] : null
  const closed = order.status === 'Cancelled' || order.status === 'Delivered'
  const options = ORDER_FLOW.filter((s) => s !== order.status)

  const apply = (status) => {
    updateOrderStatus(order.id, status, note.trim() || undefined)
    toast({ title: `${order.id} marked ${status}`, description: 'The customer’s tracking page is updated.' })
    setNext('')
    setNote('')
  }

  const trackUrl = `/track-order?order=${encodeURIComponent(order.id)}&email=${encodeURIComponent(order.customer.email)}`
  const units = order.items.reduce((n, i) => n + i.qty, 0)

  return (
    <Sheet open={open} onClose={onClose} side="right" title={`Order ${order.id}`} className="!max-w-xl">
      <SheetHeader title={order.id} onClose={onClose}>
        <StatusPill status={order.status} />
      </SheetHeader>
      <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6 text-sm">
        <p className="-mt-2 text-xs text-taupe">
          Placed {formatDateTime(order.createdAt)} · {units} item{units > 1 ? 's' : ''} · {order.payment}
        </p>

        {/* fulfilment */}
        <section className="border border-greige bg-white p-5">
          <p className="label">Fulfilment</p>
          {closed ? (
            <p className="text-taupe">
              This order is {order.status.toLowerCase()}. {order.status === 'Delivered' ? 'No further action is needed.' : 'Its pairs were returned to stock.'}
            </p>
          ) : (
            <>
              {nextInFlow && (
                <button type="button" onClick={() => apply(nextInFlow)} className="btn btn-dark btn-sm w-full">
                  Mark as {nextInFlow} <ArrowRight size={14} />
                </button>
              )}
              <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
                <select value={next} onChange={(e) => setNext(e.target.value)} aria-label="Set status" className="field-box cursor-pointer">
                  <option value="">Set another status…</option>
                  {options.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button type="button" disabled={!next} onClick={() => apply(next)} className="btn btn-outline btn-sm disabled:opacity-40">
                  Update
                </button>
              </div>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional note for the customer’s timeline"
                aria-label="Timeline note"
                className="field-box mt-3"
              />
              <button type="button" onClick={() => setConfirm(true)} className="mt-4 inline-flex items-center gap-1.5 text-xs text-[#9b3b2f] hover:underline">
                <XCircle size={14} /> Cancel order & refund
              </button>
            </>
          )}
        </section>

        {/* items */}
        <section>
          <p className="label">Items</p>
          <ul className="divide-y divide-greige/70 border-y border-greige/70">
            {order.items.map((it, i) => (
              <li key={`${it.productId}-${it.size}-${i}`} className="flex gap-4 py-3">
                <img src={it.image} alt="" className="h-20 w-16 shrink-0 object-cover" />
                <div className="min-w-0 flex-1">
                  <Link to={`/product/${it.slug}`} target="_blank" className="hover:text-bronze">
                    {it.name}
                  </Link>
                  <p className="mt-0.5 text-xs text-taupe">
                    {it.color} · EU {it.size} · Qty {it.qty}
                  </p>
                </div>
                <p className="tabular-nums">{formatPrice(it.price * it.qty)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1.5">
            <div className="flex justify-between text-taupe">
              <dt>Subtotal</dt>
              <dd className="tabular-nums">{formatPrice(order.subtotal)}</dd>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-taupe">
                <dt>Discount{order.promoCode ? ` (${order.promoCode})` : ''}</dt>
                <dd className="tabular-nums">−{formatPrice(order.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-taupe">
              <dt>Shipping</dt>
              <dd className="tabular-nums">{order.shipping ? formatPrice(order.shipping) : 'Complimentary'}</dd>
            </div>
            <div className="flex justify-between border-t border-greige/70 pt-2 text-base">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatPrice(order.total)}</dd>
            </div>
          </dl>
        </section>

        {/* customer & delivery */}
        <section className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="label">Customer</p>
            <p>{order.customer.name}</p>
            <p className="text-taupe">{order.customer.email}</p>
            {order.customer.phone && <p className="text-taupe">{order.customer.phone}</p>}
            <Link to={`/admin/customers?q=${encodeURIComponent(order.customer.email)}`} onClick={onClose} className="link-under mt-2 inline-block text-[10px]">
              Customer profile
            </Link>
          </div>
          <div>
            <p className="label">Delivery</p>
            <p>{order.shippingAddress?.line1}</p>
            <p className="text-taupe">
              {[order.shippingAddress?.postcode, order.shippingAddress?.city].filter(Boolean).join(' ')}
              {order.shippingAddress?.country ? `, ${order.shippingAddress.country}` : ''}
            </p>
            <p className="mt-2 text-taupe">{order.shippingMethod}</p>
            <p className="text-xs text-stone">Tracking {order.trackingNumber}</p>
            <Link to={trackUrl} target="_blank" className="mt-2 inline-flex items-center gap-1 text-[10px] tracking-[0.2em] uppercase hover:text-bronze">
              Customer tracking page <ExternalLink size={11} />
            </Link>
          </div>
        </section>

        {/* timeline */}
        <section>
          <p className="label">Timeline</p>
          <ol className="relative ml-1.5 space-y-5 border-l border-greige pl-6">
            {[...(order.timeline || [])].reverse().map((t, i) => (
              <li key={`${t.status}-${t.date}`} className="relative">
                <span className={cx('absolute top-1 -left-[29px] size-2.5 rounded-full ring-4 ring-ivory', i === 0 ? 'bg-charcoal' : 'bg-stone')} />
                <p className="flex flex-wrap items-baseline gap-x-3">
                  <span>{t.status}</span>
                  <span className="text-xs text-stone">{formatDateTime(t.date)}</span>
                </p>
                {t.note && <p className="mt-0.5 text-xs text-taupe">{t.note}</p>}
              </li>
            ))}
          </ol>
        </section>
      </div>

      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title={`Cancel ${order.id}?`}
        text={`The customer is refunded ${formatPrice(order.total)} and ${units} pair${units > 1 ? 's return' : ' returns'} to stock. This cannot be undone.`}
        confirmLabel="Cancel order"
        onConfirm={() => {
          cancelOrder(order.id, note.trim() || undefined)
          toast({ title: `${order.id} cancelled`, description: 'Payment refunded and stock restored.' })
        }}
      />
    </Sheet>
  )
}
