import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Download, Pencil, Plus, Search } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import { AdminHeader, Card, downloadCSV, td, th } from './ui'
import { cx, formatPrice, sizesOf, totalStock } from '../utils/format'

const LOW = 2
const FILTERS = [
  { id: 'all', label: 'All products' },
  { id: 'low', label: `Needs attention (≤${LOW})` },
  { id: 'out', label: 'Sold out' },
]

/** One size's stock. Local while typing; committed on blur or Enter so a cleared field never flashes "0" into the store. */
function StockCell({ productId, size, qty }) {
  const { setStock } = useStore()
  const [val, setVal] = useState(String(qty))
  const [synced, setSynced] = useState(qty)
  if (qty !== synced) {
    // the store changed elsewhere (order placed, +5 restock, another tab)
    setSynced(qty)
    setVal(String(qty))
  }
  // read the field itself, not `val`: a blur straight after typing can run before the re-render
  const commit = (raw) => {
    const n = Math.max(0, Math.floor(Number(raw) || 0))
    setVal(String(n))
    if (n !== qty) setStock(productId, size, n)
  }
  const n = Number(val)
  return (
    <label className="flex w-12 flex-col items-center gap-1">
      <span className="text-[10px] text-stone tabular-nums">{size}</span>
      <input
        type="number"
        min="0"
        inputMode="numeric"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onBlur={(e) => commit(e.currentTarget.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        aria-label={`Stock for size ${size}`}
        className={cx(
          'h-9 w-12 border text-center text-sm tabular-nums focus:border-charcoal focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none',
          n === 0 ? 'border-[#9b3b2f]/40 bg-[#f3e3df]/60 text-[#9b3b2f]' : n <= LOW ? 'border-[#b8955e]/60 bg-[#f6eedf]' : 'border-greige bg-white',
        )}
      />
    </label>
  )
}

export default function Inventory() {
  const { products, categories, restockProduct } = useStore()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [dept, setDept] = useState('all')
  const [sort, setSort] = useState('stock-asc')
  const stock = FILTERS.some((f) => f.id === params.get('stock')) ? params.get('stock') : 'all'
  const setStockFilter = (id) =>
    setParams(
      (p) => {
        if (id === 'all') p.delete('stock')
        else p.set('stock', id)
        return p
      },
      { replace: true },
    )

  const stats = useMemo(() => {
    let pairs = 0
    let value = 0
    let lowSizes = 0
    let outSizes = 0
    products.forEach((p) =>
      Object.values(p.inventory).forEach((q) => {
        pairs += q
        value += q * p.price
        if (q === 0) outSizes += 1
        else if (q <= LOW) lowSizes += 1
      }),
    )
    return { pairs, value, lowSizes, outSizes }
  }, [products])

  const counts = useMemo(
    () => ({
      all: products.length,
      low: products.filter((p) => Object.values(p.inventory).some((q) => q <= LOW)).length,
      out: products.filter((p) => totalStock(p) === 0).length,
    }),
    [products],
  )

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = products.filter((p) => {
      if (dept !== 'all' && p.department !== dept) return false
      if (stock === 'low' && !Object.values(p.inventory).some((n) => n <= LOW)) return false
      if (stock === 'out' && totalStock(p) !== 0) return false
      return !q || p.name.toLowerCase().includes(q) || p.style.toLowerCase().includes(q) || p.id.includes(q)
    })
    const by = {
      'stock-asc': (a, b) => totalStock(a) - totalStock(b),
      'stock-desc': (a, b) => totalStock(b) - totalStock(a),
      name: (a, b) => a.name.localeCompare(b.name),
    }
    return list.sort(by[sort])
  }, [products, query, dept, stock, sort])

  const exportCsv = () => {
    const rowsOut = [['Product ID', 'Name', 'Department', 'Size', 'Pairs', 'Retail price']]
    rows.forEach((p) => sizesOf(p).forEach((s) => rowsOut.push([p.id, p.name, p.department, s, p.inventory[s], p.price])))
    downloadCSV(`triarch-inventory-${new Date().toISOString().slice(0, 10)}.csv`, rowsOut)
  }

  const tiles = [
    { label: 'Pairs on hand', value: stats.pairs.toLocaleString('en-US') },
    { label: 'Stock value at retail', value: formatPrice(stats.value) },
    { label: `Sizes with 1–${LOW} pairs`, value: stats.lowSizes, tone: 'warn' },
    { label: 'Sizes sold out', value: stats.outSizes, tone: 'out' },
  ]

  return (
    <>
      <AdminHeader
        eyebrow="Operations"
        title="Inventory"
        subtitle="Edit pairs per size; product pages and size selectors update instantly."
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
            <p className="mt-2 flex items-center gap-2 text-3xl font-light tabular-nums">
              {t.tone && <span className={cx('size-2 rounded-full', t.tone === 'out' ? 'bg-[#9b3b2f]' : 'bg-[#b8955e]')} aria-hidden="true" />}
              {t.value}
            </p>
          </div>
        ))}
      </div>

      <Card bodyClass="">
        <div className="flex flex-col gap-3 border-b border-greige/70 px-5 py-4 lg:flex-row lg:items-center lg:justify-between sm:px-6">
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStockFilter(f.id)}
                aria-pressed={stock === f.id}
                className={cx(
                  'flex h-9 shrink-0 items-center gap-2 border px-3 text-xs transition-colors',
                  stock === f.id ? 'border-charcoal bg-charcoal text-ivory' : 'border-greige bg-white hover:border-charcoal',
                )}
              >
                {f.label}
                <span className={cx('tabular-nums', stock === f.id ? 'text-ivory/70' : 'text-stone')}>{counts[f.id]}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="flex h-9 items-center gap-2 border border-greige bg-white px-3">
              <Search size={14} className="text-stone" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" aria-label="Search products" className="w-40 bg-transparent text-sm focus:outline-none" />
            </div>
            <select value={dept} onChange={(e) => setDept(e.target.value)} aria-label="Department" className="h-9 cursor-pointer border border-greige bg-white px-3 text-sm">
              <option value="all">All departments</option>
              {categories
                .filter((c) => c.type === 'department')
                .map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort" className="h-9 cursor-pointer border border-greige bg-white px-3 text-sm">
              <option value="stock-asc">Lowest stock first</option>
              <option value="stock-desc">Highest stock first</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="border-b border-greige/70 bg-ivory/40">
              <tr>
                <th className={th}>Product</th>
                <th className={th}>Pairs per size</th>
                <th className={cx(th, 'text-right')}>Total</th>
                <th className={cx(th, 'text-right')}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-greige/60">
              {rows.map((p) => {
                const total = totalStock(p)
                return (
                  <tr key={p.id} className="hover:bg-ivory/30">
                    <td className={cx(td, 'w-72')}>
                      <div className="flex items-center gap-3">
                        <img src={p.images[0]} alt="" className="h-14 w-11 shrink-0 object-cover" />
                        <div className="min-w-0">
                          <p className="truncate">{p.name}</p>
                          <p className="text-xs text-taupe capitalize">
                            {p.department} · {p.style}
                            {p.status === 'draft' && <span className="ml-2 text-stone">(draft)</span>}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className={td}>
                      <div className="flex flex-wrap gap-1.5">
                        {sizesOf(p).map((s) => (
                          <StockCell key={s} productId={p.id} size={s} qty={p.inventory[s]} />
                        ))}
                      </div>
                    </td>
                    <td className={cx(td, 'text-right tabular-nums', total === 0 && 'text-[#9b3b2f]')}>{total === 0 ? 'Sold out' : total}</td>
                    <td className={cx(td, 'text-right whitespace-nowrap')}>
                      <button
                        type="button"
                        onClick={() => {
                          restockProduct(p.id, 5)
                          toast({ title: `Restocked ${p.name}`, description: `+5 pairs in each of ${sizesOf(p).length} sizes` })
                        }}
                        className="inline-flex h-8 items-center gap-1 border border-greige bg-white px-2.5 text-xs hover:border-charcoal"
                        title="Add 5 pairs to every size"
                      >
                        <Plus size={12} /> 5 each
                      </button>
                      <Link to={`/admin/products/${p.id}`} className="ml-1 inline-grid size-8 place-items-center text-taupe hover:text-charcoal" aria-label={`Edit ${p.name}`} title="Edit product">
                        <Pencil size={14} />
                      </Link>
                    </td>
                  </tr>
                )
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-16 text-center text-sm text-taupe">
                    No products match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="border-t border-greige/70 px-6 py-3 text-xs text-taupe">
          <span className="mr-4 inline-flex items-center gap-1.5">
            <span className="size-2.5 border border-[#b8955e]/60 bg-[#f6eedf]" /> 1–{LOW} pairs
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 border border-[#9b3b2f]/40 bg-[#f3e3df]" /> Sold out
          </span>
          <span className="ml-4">Press Enter or click away to save a change.</span>
        </p>
      </Card>
    </>
  )
}
