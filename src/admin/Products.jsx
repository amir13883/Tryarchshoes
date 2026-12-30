import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Copy, Download, ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import { AdminHeader, ConfirmDialog, Toggle, downloadCSV, th, td } from './ui'
import { matchesQuery } from '../utils/catalog'
import { cx, formatDate, formatPrice, totalStock } from '../utils/format'

export default function Products() {
  const { products, categories, deleteProduct, duplicateProduct, updateProduct } = useStore()
  const toast = useToast()
  const [params] = useSearchParams()
  const [q, setQ] = useState(params.get('q') || '')
  const [dept, setDept] = useState('all')
  const [col, setCol] = useState('all')
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState('newest')
  const [selected, setSelected] = useState([])
  const [confirm, setConfirm] = useState(null)

  useEffect(() => setQ(params.get('q') || ''), [params])

  const departments = categories.filter((c) => c.type === 'department')
  const collections = categories.filter((c) => c.type === 'collection')
  const catName = (slug) => categories.find((c) => c.slug === slug)?.name || slug

  const filtered = useMemo(() => {
    let list = products.filter((p) => matchesQuery(p, q))
    if (dept !== 'all') list = list.filter((p) => p.department === dept)
    if (col !== 'all') list = list.filter((p) => (col === 'none' ? p.collections.length === 0 : p.collections.includes(col)))
    if (status !== 'all') list = list.filter((p) => (status === 'out' ? totalStock(p) === 0 : p.status === status))
    const sorters = {
      newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      name: (a, b) => a.name.localeCompare(b.name),
      'price-desc': (a, b) => b.price - a.price,
      'stock-asc': (a, b) => totalStock(a) - totalStock(b),
    }
    return [...list].sort(sorters[sort])
  }, [products, q, dept, col, status, sort])

  const allSelected = filtered.length > 0 && filtered.every((p) => selected.includes(p.id))
  const toggleAll = () => setSelected(allSelected ? [] : filtered.map((p) => p.id))
  const toggleOne = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  const bulk = (action) => {
    if (action === 'delete') return setConfirm({ ids: selected })
    selected.forEach((id) => updateProduct(id, { status: action }))
    toast({ title: `${selected.length} product${selected.length > 1 ? 's' : ''} ${action === 'active' ? 'published' : 'moved to draft'}` })
    setSelected([])
  }

  /** Bulk category changes: "add:<collection>", "remove:<collection>" or "dept:<department>". */
  const assign = (value) => {
    const [mode, slug] = value.split(':')
    selected.forEach((pid) => {
      const p = products.find((x) => x.id === pid)
      if (!p) return
      if (mode === 'dept') updateProduct(pid, { department: slug })
      else updateProduct(pid, { collections: mode === 'add' ? [...new Set([...p.collections, slug])] : p.collections.filter((s) => s !== slug) })
    })
    const verb = mode === 'add' ? 'added to' : mode === 'remove' ? 'removed from' : 'moved to'
    toast({ title: `${selected.length} product${selected.length > 1 ? 's' : ''} ${verb} ${catName(slug)}` })
  }

  const exportCsv = () =>
    downloadCSV('triarch-products.csv', [
      ['ID', 'Name', 'Slug', 'Department', 'Collections', 'Style', 'Price', 'Compare at', 'Stock', 'Status'],
      ...filtered.map((p) => [p.id, p.name, p.slug, p.department, p.collections.join(' '), p.style, p.price, p.compareAtPrice || '', totalStock(p), p.status]),
    ])

  return (
    <>
      <AdminHeader
        eyebrow="Catalogue"
        title="Products"
        subtitle={`${products.length} products · ${products.filter((p) => p.status === 'draft').length} drafts`}
        actions={
          <>
            <button type="button" onClick={exportCsv} className="btn btn-outline btn-sm">
              <Download size={14} /> Export
            </button>
            <Link to="/admin/products/new" className="btn btn-dark btn-sm">
              <Plus size={14} /> Add product
            </Link>
          </>
        }
      />

      <div className="border border-greige/80 bg-white">
        <div className="flex flex-wrap items-center gap-3 border-b border-greige/70 p-4">
          <label className="flex min-w-56 flex-1 items-center gap-2 border border-greige px-3">
            <Search size={14} className="text-stone" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, style, colour…" className="h-10 w-full bg-transparent text-sm focus:outline-none" />
          </label>
          <select value={dept} onChange={(e) => setDept(e.target.value)} className="field-box w-auto cursor-pointer" aria-label="Department">
            <option value="all">All departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
          <select value={col} onChange={(e) => setCol(e.target.value)} className="field-box w-auto cursor-pointer" aria-label="Collection">
            <option value="all">All collections</option>
            {collections.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
            <option value="none">In no collection</option>
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="field-box w-auto cursor-pointer" aria-label="Status">
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="out">Sold out</option>
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="field-box w-auto cursor-pointer" aria-label="Sort">
            <option value="newest">Newest</option>
            <option value="name">Name A–Z</option>
            <option value="price-desc">Price high–low</option>
            <option value="stock-asc">Lowest stock</option>
          </select>
        </div>

        {selected.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 border-b border-greige/70 bg-ivory px-4 py-3 text-sm">
            <span>{selected.length} selected</span>
            <button type="button" onClick={() => bulk('active')} className="link-under text-[10px]">
              Publish
            </button>
            <button type="button" onClick={() => bulk('draft')} className="link-under text-[10px]">
              Move to draft
            </button>
            <button type="button" onClick={() => bulk('delete')} className="link-under text-[10px] text-[#9b3b2f]">
              Delete
            </button>
            <select
              value=""
              onChange={(e) => e.target.value && assign(e.target.value)}
              aria-label="Change categories of selected products"
              className="h-8 cursor-pointer border border-greige bg-white px-2 text-xs"
            >
              <option value="">Categories…</option>
              <optgroup label="Add to collection">
                {collections.map((c) => (
                  <option key={`add-${c.id}`} value={`add:${c.slug}`}>
                    {c.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Remove from collection">
                {collections.map((c) => (
                  <option key={`rm-${c.id}`} value={`remove:${c.slug}`}>
                    {c.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Move to department">
                {departments.map((d) => (
                  <option key={`dept-${d.id}`} value={`dept:${d.slug}`}>
                    {d.name}
                  </option>
                ))}
              </optgroup>
            </select>
            <button type="button" onClick={() => setSelected([])} className="ml-auto text-xs text-taupe hover:text-charcoal">
              Clear selection
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead>
              <tr className="border-b border-greige">
                <th className={cx(th, 'w-10')}>
                  <input type="checkbox" checked={allSelected} onChange={toggleAll} aria-label="Select all" className="size-4 accent-charcoal" />
                </th>
                <th className={th}>Product</th>
                <th className={th}>Department</th>
                <th className={th}>Collections</th>
                <th className={cx(th, 'text-right')}>Price</th>
                <th className={cx(th, 'text-right')}>Stock</th>
                <th className={th}>Live</th>
                <th className={th}>Added</th>
                <th className={cx(th, 'text-right')}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const stock = totalStock(p)
                return (
                  <tr key={p.id} className={cx('border-b border-greige/60 transition-colors hover:bg-ivory/50', selected.includes(p.id) && 'bg-ivory/70')}>
                    <td className={td}>
                      <input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggleOne(p.id)} aria-label={`Select ${p.name}`} className="size-4 accent-charcoal" />
                    </td>
                    <td className={td}>
                      <Link to={`/admin/products/${p.id}`} className="flex items-center gap-3">
                        {p.images[0] ? (
                          <img src={p.images[0]} alt="" className="h-14 w-11 shrink-0 object-cover" />
                        ) : (
                          <span className="h-14 w-11 shrink-0 bg-ivory-2" />
                        )}
                        <span>
                          <span className="block font-medium hover:text-bronze">{p.name}</span>
                          <span className="block text-xs text-taupe">
                            {p.style} · {p.images.length} image{p.images.length !== 1 && 's'}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className={td}>{catName(p.department)}</td>
                    <td className={td}>
                      <div className="flex flex-wrap gap-1">
                        {p.collections.length ? (
                          p.collections.map((c) => (
                            <span key={c} className="bg-ivory-2 px-2 py-0.5 text-[11px]">
                              {catName(c)}
                            </span>
                          ))
                        ) : (
                          <span className="text-stone">—</span>
                        )}
                      </div>
                    </td>
                    <td className={cx(td, 'text-right tabular-nums')}>
                      {formatPrice(p.price)}
                      {p.compareAtPrice > p.price && <s className="block text-xs text-stone">{formatPrice(p.compareAtPrice)}</s>}
                    </td>
                    <td className={cx(td, 'text-right tabular-nums')}>
                      <span className={cx(stock === 0 ? 'text-[#9b3b2f]' : stock <= 10 ? 'text-bronze' : '')}>{stock === 0 ? 'Sold out' : stock}</span>
                    </td>
                    <td className={td}>
                      <Toggle
                        size="sm"
                        checked={p.status !== 'draft'}
                        label={`${p.name} live on storefront`}
                        onChange={(on) => {
                          updateProduct(p.id, { status: on ? 'active' : 'draft' })
                          toast({ title: on ? `${p.name} is now live` : `${p.name} hidden from storefront` })
                        }}
                      />
                    </td>
                    <td className={cx(td, 'whitespace-nowrap text-taupe')}>{formatDate(p.createdAt, { day: 'numeric', month: 'short' })}</td>
                    <td className={cx(td, 'text-right')}>
                      <div className="flex justify-end gap-1 text-taupe">
                        <Link to={`/product/${p.slug}?preview=1`} target="_blank" className="p-2 hover:text-charcoal" title="View in store" aria-label={`View ${p.name} in store`}>
                          <ExternalLink size={15} />
                        </Link>
                        <Link to={`/admin/products/${p.id}`} className="p-2 hover:text-charcoal" title="Edit" aria-label={`Edit ${p.name}`}>
                          <Pencil size={15} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            const copy = duplicateProduct(p.id)
                            if (copy) toast({ title: 'Product duplicated as draft', description: copy.name, action: { label: 'Edit copy', to: `/admin/products/${copy.id}` } })
                          }}
                          className="p-2 hover:text-charcoal"
                          title="Duplicate"
                          aria-label={`Duplicate ${p.name}`}
                        >
                          <Copy size={15} />
                        </button>
                        <button type="button" onClick={() => setConfirm({ ids: [p.id], name: p.name })} className="p-2 hover:text-[#9b3b2f]" title="Delete" aria-label={`Delete ${p.name}`}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {filtered.length === 0 &&
            (products.length === 0 ? (
              <div className="flex flex-col items-center py-20 text-center">
                <p className="font-display text-3xl font-light">Your catalogue is empty</p>
                <p className="mt-2 max-w-sm text-sm text-taupe">
                  The storefront stays intact and shows tasteful empty states. Add a product and choose its department and collections — it
                  appears there immediately.
                </p>
                <Link to="/admin/products/new" className="btn btn-dark btn-sm mt-6">
                  <Plus size={14} /> Add product
                </Link>
              </div>
            ) : (
              <p className="py-16 text-center text-sm text-taupe">No products match these filters.</p>
            ))}
        </div>
      </div>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm?.ids.length > 1 ? `Delete ${confirm.ids.length} products?` : `Delete “${confirm?.name || 'product'}”?`}
        text="This removes the product from the storefront, wishlists and shopping bags. Past orders keep their records."
        onConfirm={() => {
          confirm.ids.forEach(deleteProduct)
          setSelected((s) => s.filter((id) => !confirm.ids.includes(id)))
          toast({ title: confirm.ids.length > 1 ? `${confirm.ids.length} products deleted` : 'Product deleted' })
        }}
      />
    </>
  )
}
