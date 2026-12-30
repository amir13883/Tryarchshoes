import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Minus, Table2, BarChart3 } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { AdminHeader, Card, CHART_COLOR, GRID_COLOR, compactMoney, th, td } from './ui'
import { StatusPill } from '../pages/TrackOrder'
import { ORDER_STATUSES } from '../data/orders'
import { cx, formatDate, formatPrice, totalStock } from '../utils/format'

const DAY = 86400000
const startOfDay = (d) => {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}
const keyOf = (d) => {
  const x = new Date(d)
  return `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`
}

function niceStep(raw) {
  const pow = 10 ** Math.floor(Math.log10(Math.max(raw, 1)))
  const n = raw / pow
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10
  return step * pow
}

function Delta({ value, period }) {
  if (value == null) return <p className="mt-3 text-xs text-taupe">No prior-period data</p>
  const flat = Math.abs(value) < 0.005
  const up = value > 0
  const Icon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight
  return (
    <p className={cx('mt-3 flex items-center gap-1 text-xs', flat ? 'text-taupe' : up ? 'text-[#3f6f4a]' : 'text-[#9b3b2f]')}>
      <Icon size={14} strokeWidth={1.8} />
      <span>
        {up ? '+' : ''}
        {(value * 100).toFixed(1)}%
      </span>
      <span className="text-taupe">vs prior {period}</span>
    </p>
  )
}

function StatTile({ label, value, delta, period, hero = false, note }) {
  return (
    <div className={cx('min-w-0 border border-greige/80 bg-white p-4 sm:p-6', hero && 'col-span-2 xl:col-span-1')}>
      <p className="text-xs text-taupe">{label}</p>
      <p className={cx('mt-2 font-sans font-medium tracking-tight text-charcoal', hero ? 'text-5xl' : 'text-3xl')}>{value}</p>
      {note ? <p className="mt-3 text-xs text-taupe">{note}</p> : <Delta value={delta} period={period} />}
    </div>
  )
}

function RevenueChart({ data }) {
  const wrapRef = useRef(null)
  const [width, setWidth] = useState(720)
  const [hover, setHover] = useState(null)
  const [table, setTable] = useState(false)

  useEffect(() => {
    if (!wrapRef.current || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    ro.observe(wrapRef.current)
    return () => ro.disconnect()
  }, [table])

  const H = 280
  const m = { t: 16, r: 8, b: 30, l: 56 }
  const pw = Math.max(40, width - m.l - m.r)
  const ph = H - m.t - m.b
  const maxVal = Math.max(...data.map((d) => d.revenue), 1)
  const step = niceStep(maxVal / 4)
  const top = step * Math.max(1, Math.ceil(maxVal / step))
  const ticks = []
  for (let v = 0; v <= top + 0.001; v += step) ticks.push(v)
  const compact = top >= 10000
  const fmtTick = (v) => (compact ? compactMoney(v) : `$${v.toLocaleString('en-US')}`)

  const band = pw / data.length
  const barW = Math.min(24, Math.max(2, band - 2))
  const x = (i) => m.l + i * band + (band - barW) / 2
  const y = (v) => m.t + ph - (v / top) * ph
  const base = m.t + ph
  const labelEvery = data.length <= 7 ? 1 : data.length <= 31 ? 5 : 15

  const barPath = (i, v) => {
    const h = base - y(v)
    if (h <= 0) return null
    const x0 = x(i)
    const r = Math.min(4, barW / 2, h)
    const t = y(v)
    return `M${x0},${base}V${t + r}Q${x0},${t} ${x0 + r},${t}H${x0 + barW - r}Q${x0 + barW},${t} ${x0 + barW},${t + r}V${base}Z`
  }

  const hovered = hover != null ? data[hover] : null
  const tipLeft = hovered ? Math.min(Math.max(x(hover) + barW / 2, 90), width - 90) : 0

  const onKey = (e) => {
    if (e.key === 'ArrowRight') setHover((h) => (h == null ? 0 : Math.min(data.length - 1, h + 1)))
    if (e.key === 'ArrowLeft') setHover((h) => (h == null ? data.length - 1 : Math.max(0, h - 1)))
    if (e.key === 'Escape') setHover(null)
  }

  return (
    <Card
      title="Revenue by day"
      subtitle="Net of cancellations · USD"
      action={
        <button
          type="button"
          onClick={() => setTable((t) => !t)}
          className="flex items-center gap-1.5 text-[10px] tracking-[0.2em] text-taupe uppercase hover:text-charcoal"
          aria-pressed={table}
        >
          {table ? <BarChart3 size={14} /> : <Table2 size={14} />} {table ? 'Chart' : 'Table'}
        </button>
      }
    >
      {table ? (
        <div className="max-h-[280px] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-white">
              <tr className="border-b border-greige">
                <th className={th}>Day</th>
                <th className={cx(th, 'text-right')}>Orders</th>
                <th className={cx(th, 'text-right')}>Revenue</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {[...data].reverse().map((d) => (
                <tr key={d.key} className="border-b border-greige/60">
                  <td className="px-4 py-2">{formatDate(d.date, { weekday: 'short', day: 'numeric', month: 'short' })}</td>
                  <td className="px-4 py-2 text-right">{d.orders}</td>
                  <td className="px-4 py-2 text-right">{formatPrice(d.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          ref={wrapRef}
          className="relative outline-none focus-visible:ring-2 focus-visible:ring-bronze/30"
          tabIndex={0}
          onKeyDown={onKey}
          onMouseLeave={() => setHover(null)}
          role="img"
          aria-label={`Daily revenue for the last ${data.length} days. Use arrow keys to inspect each day.`}
        >
          <svg width={width} height={H} className="block overflow-visible">
            {ticks.map((t) => (
              <g key={t}>
                <line x1={m.l} x2={m.l + pw} y1={y(t)} y2={y(t)} stroke={GRID_COLOR} strokeWidth="1" />
                <text x={m.l - 10} y={y(t)} dy="0.32em" textAnchor="end" className="fill-taupe text-[11px] tabular-nums">
                  {fmtTick(t)}
                </text>
              </g>
            ))}
            {data.map((d, i) => {
              const path = barPath(i, d.revenue)
              return path ? (
                <path
                  key={d.key}
                  d={path}
                  fill={CHART_COLOR}
                  opacity={hover == null || hover === i ? 1 : 0.4}
                  className="transition-opacity duration-150"
                />
              ) : null
            })}
            {data.map((d, i) =>
              i % labelEvery === (data.length - 1) % labelEvery ? (
                <text key={`l${d.key}`} x={x(i) + barW / 2} y={base + 19} textAnchor="middle" className="fill-taupe text-[11px]">
                  {formatDate(d.date, { day: 'numeric', month: 'short' })}
                </text>
              ) : null,
            )}
            {/* hit targets: full band height, wider than the mark */}
            {data.map((d, i) => (
              <rect
                key={`h${d.key}`}
                x={m.l + i * band}
                y={m.t}
                width={band}
                height={ph}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
              />
            ))}
          </svg>
          {hovered && (
            <div
              className="pointer-events-none absolute z-10 min-w-36 -translate-x-1/2 -translate-y-full border border-greige bg-white px-3.5 py-2.5 shadow-[0_12px_30px_-14px_rgba(0,0,0,0.35)]"
              style={{ left: tipLeft, top: Math.max(y(hovered.revenue) - 10, 40) }}
            >
              <p className="text-[11px] text-taupe">{formatDate(hovered.date, { weekday: 'short', day: 'numeric', month: 'short' })}</p>
              <p className="mt-0.5 flex items-center gap-2 text-sm font-medium">
                <span className="size-2 rounded-[2px]" style={{ background: CHART_COLOR }} />
                {formatPrice(hovered.revenue)}
              </p>
              <p className="text-xs text-taupe">
                {hovered.orders} {hovered.orders === 1 ? 'order' : 'orders'}
              </p>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}

function HBar({ label, value, max, display, sub }) {
  return (
    <div className="grid grid-cols-[minmax(0,8.5rem)_1fr] items-center gap-4 py-2">
      <div className="truncate text-sm">
        {label}
        {sub && <span className="block text-[11px] text-taupe">{sub}</span>}
      </div>
      <div className="flex items-center gap-3">
        <div
          className="h-2.5 rounded-r-[4px] transition-[width] duration-700 ease-luxe"
          style={{ width: `${max ? Math.max((value / max) * 82, value ? 1.5 : 0) : 0}%`, background: CHART_COLOR }}
        />
        <span className="shrink-0 text-xs tabular-nums text-charcoal">{display ?? value}</span>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { orders, products, customers, categories } = useStore()
  const [range, setRange] = useState(30)

  const stats = useMemo(() => {
    const today = startOfDay(new Date())
    const end = today.getTime() + DAY
    const start = end - range * DAY
    const prevStart = start - range * DAY
    const valid = orders.filter((o) => o.status !== 'Cancelled')
    const t = (o) => new Date(o.createdAt).getTime()
    const cur = valid.filter((o) => t(o) >= start && t(o) < end)
    const prev = valid.filter((o) => t(o) >= prevStart && t(o) < start)
    const sum = (list) => list.reduce((s, o) => s + o.total, 0)
    const rev = sum(cur)
    const prevRev = sum(prev)
    const pct = (a, b) => (b ? (a - b) / b : null)
    const uniq = (list) => new Set(list.map((o) => o.customer.email)).size

    const byDay = new Map()
    for (let i = 0; i < range; i++) {
      const date = new Date(start + i * DAY)
      byDay.set(keyOf(date), { key: keyOf(date), date, revenue: 0, orders: 0 })
    }
    cur.forEach((o) => {
      const slot = byDay.get(keyOf(o.createdAt))
      if (slot) {
        slot.revenue += o.total
        slot.orders += 1
      }
    })

    const statusCounts = ORDER_STATUSES.map((s) => [s, orders.filter((o) => o.status === s && t(o) >= start && t(o) < end).length])

    const productMap = new Map(products.map((p) => [p.id, p]))
    const agg = new Map()
    const dept = new Map()
    cur.forEach((o) =>
      o.items.forEach((it) => {
        const a = agg.get(it.productId) || { id: it.productId, name: it.name, image: it.image, units: 0, revenue: 0 }
        a.units += it.qty
        a.revenue += it.price * it.qty
        agg.set(it.productId, a)
        const d = productMap.get(it.productId)?.department || 'other'
        dept.set(d, (dept.get(d) || 0) + it.price * it.qty)
      }),
    )
    const top = [...agg.values()]
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)
      .map((a) => ({ ...a, product: productMap.get(a.id) }))

    const lowStock = products
      .flatMap((p) => Object.entries(p.inventory).filter(([, q]) => q <= 2).map(([size, q]) => ({ p, size, q })))
      .sort((a, b) => a.q - b.q)

    return {
      rev,
      revDelta: pct(rev, prevRev),
      count: cur.length,
      countDelta: pct(cur.length, prev.length),
      aov: cur.length ? rev / cur.length : 0,
      aovDelta: pct(cur.length ? rev / cur.length : 0, prev.length ? prevRev / prev.length : 0),
      clients: uniq(cur),
      clientsDelta: pct(uniq(cur), uniq(prev)),
      daily: [...byDay.values()],
      statusCounts,
      top,
      dept: [...dept.entries()].sort((a, b) => b[1] - a[1]),
      lowStock,
      recent: [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6),
    }
  }, [orders, products, range])

  const period = `${range} days`
  const maxStatus = Math.max(...stats.statusCounts.map(([, n]) => n), 1)
  const maxDept = Math.max(...stats.dept.map(([, v]) => v), 1)
  const maxTop = Math.max(...stats.top.map((p) => p.revenue), 1)
  const catName = (slug) => categories.find((c) => c.slug === slug)?.name || slug
  const liveCount = products.filter((p) => p.status !== 'draft').length
  const outOfStock = products.filter((p) => totalStock(p) === 0).length

  return (
    <>
      <AdminHeader
        eyebrow={formatDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        title="Good day, Atelier"
        subtitle={`${liveCount} live product${liveCount === 1 ? '' : 's'} · ${customers.length} client${customers.length === 1 ? '' : 's'} · ${outOfStock} style${outOfStock === 1 ? '' : 's'} sold out`}
        actions={
          <div className="flex border border-greige bg-white" role="group" aria-label="Date range">
            {[7, 30, 90].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                aria-pressed={range === r}
                className={cx(
                  'h-10 px-4 text-[11px] tracking-[0.18em] uppercase transition-colors',
                  range === r ? 'bg-charcoal text-ivory' : 'hover:bg-ivory',
                )}
              >
                {r} days
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatTile hero label="Revenue" value={formatPrice(stats.rev)} delta={stats.revDelta} period={period} />
        <StatTile label="Orders" value={stats.count.toLocaleString('en-US')} delta={stats.countDelta} period={period} />
        <StatTile label="Average order value" value={formatPrice(Math.round(stats.aov))} delta={stats.aovDelta} period={period} />
        <StatTile label="Purchasing clients" value={stats.clients.toLocaleString('en-US')} delta={stats.clientsDelta} period={period} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RevenueChart data={stats.daily} />
        </div>
        <Card title="Orders by status" subtitle={`Last ${period}`}>
          {stats.statusCounts.map(([s, n]) => (
            <HBar key={s} label={s} value={n} max={maxStatus} />
          ))}
          <Link to="/admin/orders" className="link-under mt-4 inline-block text-[10px]">
            Manage orders
          </Link>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="Top products" subtitle={`By revenue · last ${period}`} className="xl:col-span-2">
          {stats.top.length === 0 ? (
            <p className="py-8 text-center text-sm text-taupe">No sales in this period.</p>
          ) : (
            <ol className="divide-y divide-greige/70">
              {stats.top.map((p, i) => (
                <li key={p.id} className="flex items-center gap-4 py-3">
                  <span className="w-5 text-sm text-taupe tabular-nums">{i + 1}</span>
                  <img src={p.product?.images[0] || p.image} alt="" className="h-14 w-11 object-cover" />
                  <div className="min-w-0 flex-1">
                    <Link to={p.product ? `/admin/products/${p.id}` : '/admin/products'} className="truncate text-sm hover:text-bronze">
                      {p.name}
                    </Link>
                    <div className="mt-1.5 flex items-center gap-3">
                      <div className="h-1.5 rounded-r-[4px]" style={{ width: `${(p.revenue / maxTop) * 70}%`, background: CHART_COLOR }} />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm tabular-nums">{formatPrice(p.revenue)}</p>
                    <p className="text-[11px] text-taupe">{p.units} units</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Card>
        <Card title="Revenue by department" subtitle={`Last ${period}`}>
          {stats.dept.length === 0 ? (
            <p className="py-8 text-center text-sm text-taupe">No sales in this period.</p>
          ) : (
            stats.dept.map(([slug, v]) => <HBar key={slug} label={catName(slug)} value={v} max={maxDept} display={compactMoney(v)} />)
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card
          title="Recent orders"
          className="xl:col-span-2"
          bodyClass="overflow-x-auto"
          action={
            <Link to="/admin/orders" className="link-under text-[10px]">
              View all
            </Link>
          }
        >
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-greige">
                <th className={th}>Order</th>
                <th className={th}>Client</th>
                <th className={th}>Date</th>
                <th className={th}>Status</th>
                <th className={cx(th, 'text-right')}>Total</th>
              </tr>
            </thead>
            <tbody>
              {stats.recent.map((o) => (
                <tr key={o.id} className="border-b border-greige/60 last:border-0 hover:bg-ivory/60">
                  <td className={td}>
                    <Link to={`/admin/orders?q=${o.id}`} className="font-medium hover:text-bronze">
                      {o.id}
                    </Link>
                  </td>
                  <td className={td}>{o.customer.name}</td>
                  <td className={cx(td, 'text-taupe')}>{formatDate(o.createdAt, { day: 'numeric', month: 'short' })}</td>
                  <td className={td}>
                    <StatusPill status={o.status} />
                  </td>
                  <td className={cx(td, 'text-right tabular-nums')}>{formatPrice(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card
          title="Stock alerts"
          subtitle={`${stats.lowStock.length} sizes at 2 pairs or fewer`}
          action={
            <Link to="/admin/inventory?stock=low" className="link-under text-[10px]">
              Restock
            </Link>
          }
        >
          {stats.lowStock.length === 0 ? (
            <p className="py-6 text-center text-sm text-taupe">All sizes are well stocked.</p>
          ) : (
            <ul className="max-h-80 divide-y divide-greige/70 overflow-y-auto">
              {stats.lowStock.slice(0, 12).map(({ p, size, q }) => (
                <li key={`${p.id}-${size}`} className="flex items-center gap-3 py-2.5">
                  <img src={p.images[0]} alt="" className="h-10 w-8 object-cover" />
                  <span className="min-w-0 flex-1 truncate text-sm">
                    {p.name} <span className="text-taupe">· EU {size}</span>
                  </span>
                  <span className={cx('flex items-center gap-1 text-xs', q === 0 ? 'text-[#9b3b2f]' : 'text-bronze')}>
                    {q === 0 && <AlertTriangle size={12} />}
                    {q === 0 ? 'Out' : `${q} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  )
}
