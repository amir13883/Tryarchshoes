import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronRight, Download, Search } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import Sheet, { SheetHeader } from '../components/ui/Sheet'
import { Field } from '../components/ui/Primitives'
import { StatusPill } from '../pages/TrackOrder'
import { AdminHeader, downloadCSV, td, th } from './ui'
import { cx, formatDate, formatPrice, initials } from '../utils/format'

const TIERS = ['Classic', 'Signature', 'Atelier']
const TIER_STYLE = {
  Classic: 'border-greige text-taupe',
  Signature: 'border-stone text-charcoal',
  Atelier: 'border-bronze/50 bg-[#f6eedf] text-bronze',
}

function TierPill({ tier }) {
  return <span className={cx('inline-flex h-6 items-center border px-2 text-[10px] tracking-[0.2em] uppercase', TIER_STYLE[tier] || TIER_STYLE.Classic)}>{tier}</span>
}

export default function Customers() {
  const { customers, orders } = useStore()
  const [params] = useSearchParams()
  const [q, setQ] = useState(params.get('q') || '')
  const [tier, setTier] = useState('all')
  const [sort, setSort] = useState('spent')
  const [detail, setDetail] = useState({ open: false, id: null })

  // each customer joined with their orders (matched by e-mail, so guest checkouts count too)
  const rows = useMemo(
    () =>
      customers.map((c) => {
        const mine = orders.filter((o) => o.customer.email.toLowerCase() === c.email.toLowerCase())
        const paid = mine.filter((o) => o.status !== 'Cancelled')
        const spent = paid.reduce((n, o) => n + o.total, 0)
        const last = mine.reduce((d, o) => (!d || new Date(o.createdAt) > new Date(d) ? o.createdAt : d), null)
        return { ...c, orders: mine, count: paid.length, spent, last }
      }),
    [customers, orders],
  )

  useEffect(() => {
    const term = (params.get('q') || '').trim()
    setQ(term)
    const hit = customers.find((c) => c.email.toLowerCase() === term.toLowerCase())
    if (hit) setDetail({ open: true, id: hit.id })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    const list = rows.filter((c) => {
      if (tier !== 'all' && c.tier !== tier) return false
      return !term || [c.name, c.email, c.address?.city, c.address?.country, c.phone].some((v) => String(v || '').toLowerCase().includes(term))
    })
    const by = {
      spent: (a, b) => b.spent - a.spent,
      recent: (a, b) => new Date(b.last || 0) - new Date(a.last || 0),
      orders: (a, b) => b.count - a.count,
      name: (a, b) => a.name.localeCompare(b.name),
    }
    return list.sort(by[sort])
  }, [rows, q, tier, sort])

  const summary = useMemo(() => {
    const buyers = rows.filter((c) => c.count > 0)
    return {
      total: rows.length,
      repeat: buyers.length ? Math.round((buyers.filter((c) => c.count > 1).length / buyers.length) * 100) : 0,
      ltv: buyers.length ? buyers.reduce((n, c) => n + c.spent, 0) / buyers.length : 0,
      atelier: rows.filter((c) => c.tier === 'Atelier').length,
    }
  }, [rows])

  const exportCsv = () =>
    downloadCSV(`triarch-customers-${new Date().toISOString().slice(0, 10)}.csv`, [
      ['ID', 'Name', 'Email', 'Phone', 'City', 'Country', 'Tier', 'Joined', 'Orders', 'Spent', 'Last order'],
      ...filtered.map((c) => [c.id, c.name, c.email, c.phone, c.address?.city, c.address?.country, c.tier, c.joined, c.count, c.spent, c.last ? c.last.slice(0, 10) : '']),
    ])

  const tiles = [
    { label: 'Clients', value: summary.total },
    { label: 'Repeat purchase rate', value: `${summary.repeat}%` },
    { label: 'Average lifetime value', value: formatPrice(Math.round(summary.ltv)) },
    { label: 'Atelier tier', value: summary.atelier },
  ]

  const current = rows.find((c) => c.id === detail.id)

  return (
    <>
      <AdminHeader
        eyebrow="Clientele"
        title="Customers"
        subtitle="Every client who has registered or ordered. Spend excludes cancelled orders."
        actions={
          <button type="button" onClick={exportCsv} className="btn btn-outline btn-sm">
            <Download size={14} /> Export CSV
          </button>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-px border border-greige/80 bg-greige/80 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="bg-white px-5 py-5">
            <p className="text-[10px] tracking-[0.2em] text-taupe uppercase">{t.label}</p>
            <p className="mt-2 text-3xl font-light tabular-nums">{t.value}</p>
          </div>
        ))}
      </div>

      <div className="border border-greige/80 bg-white">
        <div className="flex flex-wrap items-center gap-3 border-b border-greige/70 p-4">
          <label className="flex min-w-56 flex-1 items-center gap-2 border border-greige px-3">
            <Search size={14} className="text-stone" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, email, city, country…" className="h-10 w-full bg-transparent text-sm focus:outline-none" />
          </label>
          <select value={tier} onChange={(e) => setTier(e.target.value)} aria-label="Tier" className="field-box w-auto cursor-pointer">
            <option value="all">All tiers</option>
            {TIERS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort customers" className="field-box w-auto cursor-pointer">
            <option value="spent">Highest spend</option>
            <option value="recent">Most recent order</option>
            <option value="orders">Most orders</option>
            <option value="name">Name A–Z</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b border-greige/70 bg-ivory/40">
              <tr>
                <th className={th}>Client</th>
                <th className={th}>Location</th>
                <th className={cx(th, 'text-right')}>Orders</th>
                <th className={cx(th, 'text-right')}>Spent</th>
                <th className={th}>Last order</th>
                <th className={th}>Tier</th>
                <th className={th}>
                  <span className="sr-only">Open</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-greige/60">
              {filtered.map((c) => (
                <tr key={c.id} onClick={() => setDetail({ open: true, id: c.id })} className="cursor-pointer hover:bg-ivory/40">
                  <td className={td}>
                    <button type="button" onClick={(e) => (e.stopPropagation(), setDetail({ open: true, id: c.id }))} className="flex items-center gap-3 text-left">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ivory-2 text-xs tracking-wider">{initials(c.name)}</span>
                      <span>
                        <span className="block hover:text-bronze">{c.name}</span>
                        <span className="block text-xs text-taupe">{c.email}</span>
                      </span>
                    </button>
                  </td>
                  <td className={cx(td, 'text-taupe')}>{[c.address?.city, c.address?.country].filter(Boolean).join(', ') || '—'}</td>
                  <td className={cx(td, 'text-right tabular-nums')}>{c.count}</td>
                  <td className={cx(td, 'text-right tabular-nums')}>{formatPrice(c.spent)}</td>
                  <td className={cx(td, 'whitespace-nowrap text-taupe')}>{c.last ? formatDate(c.last) : 'No orders yet'}</td>
                  <td className={td}>
                    <TierPill tier={c.tier} />
                  </td>
                  <td className={cx(td, 'text-right text-stone')}>
                    <ChevronRight size={16} />
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center text-sm text-taupe">
                    No clients match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CustomerSheet key={detail.id || 'none'} open={detail.open && !!current} customer={current} onClose={() => setDetail((d) => ({ ...d, open: false }))} />
    </>
  )
}

function CustomerSheet({ open, customer, onClose }) {
  const { upsertCustomer } = useStore()
  const toast = useToast()
  const [form, setForm] = useState(() => ({
    name: customer?.name || '',
    phone: customer?.phone || '',
    tier: customer?.tier || 'Classic',
    notes: customer?.notes || '',
    line1: customer?.address?.line1 || '',
    city: customer?.address?.city || '',
    postcode: customer?.address?.postcode || '',
    country: customer?.address?.country || '',
  }))
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  if (!customer) return <Sheet open={false} onClose={onClose} title="Customer" />

  const save = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return toast({ tone: 'error', title: 'A name is required' })
    upsertCustomer({
      email: customer.email,
      name: form.name.trim(),
      phone: form.phone.trim(),
      tier: form.tier,
      notes: form.notes.trim(),
      address: { line1: form.line1.trim(), city: form.city.trim(), postcode: form.postcode.trim(), country: form.country.trim() },
    })
    toast({ title: 'Client profile saved', description: customer.email })
  }

  const aov = customer.count ? customer.spent / customer.count : 0

  return (
    <Sheet open={open} onClose={onClose} side="right" title={customer.name} className="!max-w-xl">
      <SheetHeader title="Client profile" onClose={onClose} />
      <div className="flex-1 overflow-y-auto">
        <div className="flex items-center gap-4 border-b border-greige px-6 py-6">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-charcoal font-display text-xl text-ivory">{initials(customer.name)}</span>
          <div className="min-w-0">
            <p className="font-display text-3xl leading-tight font-light">{customer.name}</p>
            <p className="truncate text-sm text-taupe">
              {customer.email} · Client since {formatDate(customer.joined, { month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-3 divide-x divide-greige border-b border-greige text-center">
          {[
            ['Orders', customer.count],
            ['Spent', formatPrice(customer.spent)],
            ['Avg. order', formatPrice(Math.round(aov))],
          ].map(([k, v]) => (
            <div key={k} className="px-3 py-4">
              <dt className="text-[10px] tracking-[0.2em] text-taupe uppercase">{k}</dt>
              <dd className="mt-1 text-xl tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>

        <form onSubmit={save} className="space-y-5 border-b border-greige px-6 py-6" noValidate>
          <div>
            <p className="label">Tier</p>
            <div className="grid grid-cols-3 gap-2">
              {TIERS.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={form.tier === t}
                  onClick={() => setForm((f) => ({ ...f, tier: t }))}
                  className={cx('h-10 border text-xs tracking-[0.15em] uppercase transition-colors', form.tier === t ? 'border-charcoal bg-charcoal text-ivory' : 'border-greige bg-white hover:border-charcoal')}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="cu-name">
              <input id="cu-name" className="field-box" value={form.name} onChange={set('name')} />
            </Field>
            <Field label="Phone" htmlFor="cu-phone">
              <input id="cu-phone" className="field-box" value={form.phone} onChange={set('phone')} />
            </Field>
            <Field label="Address" htmlFor="cu-line1" className="sm:col-span-2">
              <input id="cu-line1" className="field-box" value={form.line1} onChange={set('line1')} />
            </Field>
            <Field label="City" htmlFor="cu-city">
              <input id="cu-city" className="field-box" value={form.city} onChange={set('city')} />
            </Field>
            <Field label="Postcode" htmlFor="cu-post">
              <input id="cu-post" className="field-box" value={form.postcode} onChange={set('postcode')} />
            </Field>
            <Field label="Country" htmlFor="cu-country" className="sm:col-span-2">
              <input id="cu-country" className="field-box" value={form.country} onChange={set('country')} />
            </Field>
            <Field label="Client notes" htmlFor="cu-notes" className="sm:col-span-2">
              <textarea id="cu-notes" rows={3} className="field-box" value={form.notes} onChange={set('notes')} placeholder="Fit preferences, occasions, boutique visits…" />
            </Field>
          </div>
          <button type="submit" className="btn btn-dark btn-sm">
            Save profile
          </button>
        </form>

        <section className="px-6 py-6">
          <p className="label">Order history</p>
          {customer.orders.length === 0 ? (
            <p className="text-sm text-taupe">No orders yet.</p>
          ) : (
            <ul className="divide-y divide-greige/70 border-y border-greige/70">
              {[...customer.orders]
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .map((o) => (
                  <li key={o.id}>
                    <Link to={`/admin/orders?q=${o.id}`} onClick={onClose} className="flex items-center gap-4 py-3 text-sm hover:bg-ivory/40">
                      <img src={o.items[0]?.image} alt="" className="h-14 w-11 shrink-0 object-cover" />
                      <div className="min-w-0 flex-1">
                        <p>{o.id}</p>
                        <p className="text-xs text-taupe">
                          {formatDate(o.createdAt)} · {o.items.reduce((n, i) => n + i.qty, 0)} item(s)
                        </p>
                      </div>
                      <StatusPill status={o.status} />
                      <p className="w-20 text-right tabular-nums">{formatPrice(o.total)}</p>
                    </Link>
                  </li>
                ))}
            </ul>
          )}
        </section>
      </div>
    </Sheet>
  )
}
