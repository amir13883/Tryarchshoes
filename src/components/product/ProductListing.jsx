import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { responsive } from '../../utils/images'
import { Check, ChevronDown, Search, SlidersHorizontal, Sparkles, X, PackageSearch } from 'lucide-react'
import ProductCard from './ProductCard'
import Sheet, { SheetHeader } from '../ui/Sheet'
import { EmptyState } from '../ui/Primitives'
import { useStore } from '../../context/StoreContext'
import { PRICE_BANDS, SORT_OPTIONS, isLive, matchesQuery, sortProducts } from '../../utils/catalog'
import { cx, totalStock } from '../../utils/format'

const PAGE = 12

function FilterGroup({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-greige py-5">
      <button
        type="button"
        className="flex w-full items-center justify-between text-[11px] tracking-[0.26em] uppercase"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        {title}
        <ChevronDown size={14} strokeWidth={1.4} className={cx('transition-transform duration-500', open && 'rotate-180')} />
      </button>
      <div className={cx('grid transition-[grid-template-rows] duration-500 ease-luxe', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="overflow-hidden">
          <div className="pt-4">{children}</div>
        </div>
      </div>
    </div>
  )
}

function CheckRow({ checked, onChange, label, count }) {
  return (
    <label className="group flex cursor-pointer items-center gap-3 py-1.5 text-sm">
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        className={cx(
          'grid size-4 place-items-center border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-bronze/40',
          checked ? 'border-charcoal bg-charcoal text-ivory' : 'border-stone group-hover:border-charcoal',
        )}
      >
        {checked && <Check size={11} strokeWidth={2} />}
      </span>
      <span className="flex-1 capitalize">{label}</span>
      {count != null && <span className="text-xs text-stone">{count}</span>}
    </label>
  )
}

export default function ProductListing({ products: scoped, showDepartment = false, showCollection = false, editorial, defaultSort = 'featured' }) {
  const { categories, products: allProducts } = useStore()
  const [params, setParams] = useSearchParams()
  const [drawer, setDrawer] = useState(false)
  const [sidebar, setSidebar] = useState(true)
  const [density, setDensity] = useState(3)
  const [visible, setVisible] = useState(PAGE)

  const get = (k) => params.get(k) || ''
  const list = (k) => (params.get(k) ? params.get(k).split(',').filter(Boolean) : [])
  const q = get('q')
  const sort = get('sort') || defaultSort
  const f = {
    style: list('style'),
    size: list('size'),
    color: list('color'),
    price: list('price'),
    dept: list('dept'),
    collection: list('collection'),
    stock: get('stock') === '1',
  }

  const update = (key, value) => {
    const next = new URLSearchParams(params)
    if (!value || (Array.isArray(value) && value.length === 0)) next.delete(key)
    else next.set(key, Array.isArray(value) ? value.join(',') : value)
    setParams(next, { replace: true, preventScrollReset: true })
    setVisible(PAGE)
  }
  const toggle = (key, value) => update(key, f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value])
  const clearAll = () => {
    const next = new URLSearchParams()
    if (sort !== defaultSort) next.set('sort', sort)
    setParams(next, { replace: true, preventScrollReset: true })
    setVisible(PAGE)
  }

  const catName = (slug) => categories.find((c) => c.slug === slug)?.name || slug

  const facets = useMemo(() => {
    const styles = {}
    const sizes = new Set()
    const colors = new Map()
    const depts = {}
    const cols = {}
    scoped.forEach((p) => {
      styles[p.style] = (styles[p.style] || 0) + 1
      Object.keys(p.inventory || {}).forEach((s) => sizes.add(s))
      p.colors.forEach((c) => colors.set(c.name, c.hex))
      depts[p.department] = (depts[p.department] || 0) + 1
      p.collections.forEach((c) => (cols[c] = (cols[c] || 0) + 1))
    })
    return {
      styles: Object.entries(styles).sort((a, b) => b[1] - a[1]),
      sizes: [...sizes].sort((a, b) => parseFloat(a) - parseFloat(b)),
      colors: [...colors.entries()],
      depts: Object.entries(depts),
      cols: Object.entries(cols),
    }
  }, [scoped])

  const filtered = useMemo(() => {
    let out = scoped.filter((p) => matchesQuery(p, q))
    if (f.style.length) out = out.filter((p) => f.style.includes(p.style))
    if (f.size.length) out = out.filter((p) => f.size.some((s) => (p.inventory?.[s] || 0) > 0))
    if (f.color.length) out = out.filter((p) => p.colors.some((c) => f.color.includes(c.name)))
    if (f.price.length)
      out = out.filter((p) =>
        f.price.some((id) => {
          const band = PRICE_BANDS.find((b) => b.id === id)
          return band && p.price >= band.min && p.price <= band.max
        }),
      )
    if (f.dept.length) out = out.filter((p) => f.dept.includes(p.department))
    if (f.collection.length) out = out.filter((p) => p.collections.some((c) => f.collection.includes(c)))
    if (f.stock) out = out.filter((p) => totalStock(p) > 0)
    return sortProducts(out, sort)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scoped, params])

  const chips = [
    ...(q ? [{ key: 'q', label: `“${q}”`, remove: () => update('q', '') }] : []),
    ...f.dept.map((v) => ({ key: `d${v}`, label: catName(v), remove: () => toggle('dept', v) })),
    ...f.collection.map((v) => ({ key: `c${v}`, label: catName(v), remove: () => toggle('collection', v) })),
    ...f.style.map((v) => ({ key: `s${v}`, label: v, remove: () => toggle('style', v) })),
    ...f.size.map((v) => ({ key: `z${v}`, label: `EU ${v}`, remove: () => toggle('size', v) })),
    ...f.color.map((v) => ({ key: `k${v}`, label: v, remove: () => toggle('color', v) })),
    ...f.price.map((v) => ({ key: `p${v}`, label: PRICE_BANDS.find((b) => b.id === v)?.label, remove: () => toggle('price', v) })),
    ...(f.stock ? [{ key: 'stock', label: 'In stock', remove: () => update('stock', '') }] : []),
  ]

  const filterPanel = (
    <div>
      {showDepartment && facets.depts.length > 1 && (
        <FilterGroup title="Department">
          {facets.depts.map(([slug, n]) => (
            <CheckRow key={slug} label={catName(slug)} count={n} checked={f.dept.includes(slug)} onChange={() => toggle('dept', slug)} />
          ))}
        </FilterGroup>
      )}
      {showCollection && facets.cols.length > 0 && (
        <FilterGroup title="Collection">
          {facets.cols.map(([slug, n]) => (
            <CheckRow key={slug} label={catName(slug)} count={n} checked={f.collection.includes(slug)} onChange={() => toggle('collection', slug)} />
          ))}
        </FilterGroup>
      )}
      {facets.styles.length > 0 && (
      <FilterGroup title="Style">
        {facets.styles.map(([style, n]) => (
          <CheckRow key={style} label={style} count={n} checked={f.style.includes(style)} onChange={() => toggle('style', style)} />
        ))}
      </FilterGroup>
      )}
      {facets.sizes.length > 0 && (
      <FilterGroup title="Size (EU)">
        <div className="grid grid-cols-5 gap-1.5">
          {facets.sizes.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => toggle('size', s)}
              aria-pressed={f.size.includes(s)}
              className={cx(
                'h-9 border text-xs transition-colors',
                f.size.includes(s) ? 'border-charcoal bg-charcoal text-ivory' : 'border-greige bg-white hover:border-charcoal',
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </FilterGroup>
      )}
      {facets.colors.length > 0 && (
      <FilterGroup title="Colour">
        <div className="grid grid-cols-2 gap-x-3 gap-y-2">
          {facets.colors.map(([name, hex]) => (
            <button
              key={name}
              type="button"
              onClick={() => toggle('color', name)}
              aria-pressed={f.color.includes(name)}
              className="flex items-center gap-2.5 py-0.5 text-left text-sm"
            >
              <span
                className={cx(
                  'size-4 shrink-0 rounded-full ring-offset-2 ring-offset-ivory transition-all',
                  f.color.includes(name) ? 'ring-1 ring-charcoal' : 'ring-1 ring-black/10',
                )}
                style={{ background: hex }}
              />
              <span className={cx('truncate', f.color.includes(name) && 'underline underline-offset-4')}>{name}</span>
            </button>
          ))}
        </div>
      </FilterGroup>
      )}
      <FilterGroup title="Price">
        {PRICE_BANDS.map((b) => (
          <CheckRow key={b.id} label={b.label} checked={f.price.includes(b.id)} onChange={() => toggle('price', b.id)} />
        ))}
      </FilterGroup>
      <div className="py-5">
        <label className="flex cursor-pointer items-center justify-between text-[11px] tracking-[0.26em] uppercase">
          In stock only
          <input type="checkbox" className="peer sr-only" checked={f.stock} onChange={() => update('stock', f.stock ? '' : '1')} />
          <span className="relative h-5 w-9 rounded-full bg-greige transition-colors peer-checked:bg-charcoal after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
        </label>
      </div>
    </div>
  )

  const gridCols = sidebar
    ? density === 4
      ? 'lg:grid-cols-3 2xl:grid-cols-4'
      : 'lg:grid-cols-2 xl:grid-cols-3'
    : density === 4
      ? 'lg:grid-cols-4'
      : 'lg:grid-cols-3'

  const shown = filtered.slice(0, visible)
  const showEditorial = editorial && chips.length === 0 && shown.length >= 6

  // The selection itself is empty (not a filter result), e.g. a new collection or after the admin removed products:
  // no filters to offer, just a calm note and a way onward.
  if (scoped.length === 0) {
    const storeHasProducts = allProducts.some(isLive)
    return (
      <section className="container-luxe pb-24">
        <div className="border-t border-greige">
          <EmptyState
            icon={Sparkles}
            title="New pieces arriving soon"
            text={
              storeHasProducts
                ? 'This selection is being prepared in our atelier. In the meantime, explore the rest of the house.'
                : 'Our new season is being prepared in the atelier. Discover the house and its craft while you wait.'
            }
            action={
              storeHasProducts ? (
                <Link to="/shop" className="btn btn-dark">
                  Shop all footwear
                </Link>
              ) : (
                <Link to="/about" className="btn btn-dark">
                  Discover our story
                </Link>
              )
            }
          />
        </div>
      </section>
    )
  }

  return (
    <section className="container-luxe pb-24">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 border-y border-greige py-3 sm:gap-5">
        <button
          type="button"
          onClick={() => (window.matchMedia('(min-width: 1024px)').matches ? setSidebar((s) => !s) : setDrawer(true))}
          className="flex h-10 items-center gap-2.5 text-[11px] tracking-[0.26em] uppercase transition-colors hover:text-bronze"
        >
          <SlidersHorizontal size={15} strokeWidth={1.4} />
          <span className="lg:hidden">Filter</span>
          <span className="hidden lg:inline">{sidebar ? 'Hide filters' : 'Show filters'}</span>
          {chips.length > 0 && <span className="grid size-5 place-items-center rounded-full bg-charcoal text-[10px] text-ivory">{chips.length}</span>}
        </button>
        <span className="hidden h-5 w-px bg-greige sm:block" />
        <p className="text-xs tracking-wide text-taupe">
          {filtered.length} {filtered.length === 1 ? 'style' : 'styles'}
        </p>

        <div className="order-last flex w-full items-center gap-2 border-b border-greige sm:order-none sm:ml-auto sm:w-56 lg:w-64">
          <Search size={14} className="text-stone" />
          <input
            value={q}
            onChange={(e) => update('q', e.target.value)}
            placeholder="Search this selection"
            className="h-10 w-full bg-transparent text-sm placeholder:text-stone focus:outline-none"
            aria-label="Search products"
          />
          {q && (
            <button type="button" onClick={() => update('q', '')} aria-label="Clear search" className="text-stone hover:text-charcoal">
              <X size={14} />
            </button>
          )}
        </div>

        <label className="relative ml-auto flex items-center sm:ml-0">
          <span className="sr-only">Sort by</span>
          <select
            value={sort}
            onChange={(e) => update('sort', e.target.value === defaultSort ? '' : e.target.value)}
            className="h-10 cursor-pointer appearance-none bg-transparent pr-7 text-[11px] tracking-[0.22em] uppercase focus:outline-none"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
          <ChevronDown size={14} className="pointer-events-none absolute right-0" />
        </label>

        <div className="hidden items-center gap-1 lg:flex" role="group" aria-label="Grid density">
          {[3, 4].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setDensity(n)}
              aria-pressed={density === n}
              aria-label={`${n} columns`}
              className={cx('flex h-8 items-center gap-[3px] px-1.5 transition-opacity', density === n ? 'opacity-100' : 'opacity-35 hover:opacity-70')}
            >
              {Array.from({ length: n }).map((_, i) => (
                <span key={i} className="h-3.5 w-[3px] bg-charcoal" />
              ))}
            </button>
          ))}
        </div>
      </div>

      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-5">
          {chips.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={c.remove}
              className="flex h-8 items-center gap-2 border border-greige bg-white px-3 text-xs transition-colors hover:border-charcoal"
            >
              {c.label}
              <X size={12} />
            </button>
          ))}
          <button type="button" onClick={clearAll} className="link-under ml-2 text-[10px]">
            Clear all
          </button>
        </div>
      )}

      <div className="mt-10 flex gap-10 xl:gap-14">
        <aside
          className={cx(
            'hidden shrink-0 transition-all duration-500 ease-luxe lg:block',
            sidebar ? 'w-60 opacity-100' : 'w-0 overflow-hidden opacity-0',
          )}
          aria-hidden={!sidebar}
        >
          <div className="sticky top-28 -mt-5 max-h-[calc(100vh-8rem)] w-60 overflow-y-auto pr-2 no-scrollbar">{filterPanel}</div>
        </aside>

        <div className="min-w-0 flex-1">
          {filtered.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="Nothing matches — yet"
              text="Try removing a filter or searching for something broader. Our collections are refreshed each season."
              action={
                <button type="button" onClick={clearAll} className="btn btn-dark">
                  Clear filters
                </button>
              }
            />
          ) : (
            <>
              <div className={cx('grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:gap-y-16', gridCols)}>
                {shown.map((p, i) => (
                  <ListingItem key={p.id} product={p} index={i} editorial={showEditorial && i === 4 ? editorial : null} />
                ))}
              </div>
              {filtered.length > visible && (
                <div className="mt-20 flex flex-col items-center gap-5">
                  <p className="text-xs tracking-wide text-taupe">
                    Showing {shown.length} of {filtered.length}
                  </p>
                  <div className="h-px w-48 bg-greige">
                    <div className="h-px bg-charcoal" style={{ width: `${(shown.length / filtered.length) * 100}%` }} />
                  </div>
                  <button type="button" onClick={() => setVisible((v) => v + PAGE)} className="btn btn-outline mt-2">
                    Load more
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <Sheet open={drawer} onClose={() => setDrawer(false)} side="left" title="Filters">
        <SheetHeader title="Filter" onClose={() => setDrawer(false)} />
        <div className="flex-1 overflow-y-auto px-6">{filterPanel}</div>
        <div className="grid grid-cols-2 gap-3 border-t border-greige p-5">
          <button type="button" onClick={clearAll} className="btn btn-outline btn-sm">
            Clear
          </button>
          <button type="button" onClick={() => setDrawer(false)} className="btn btn-dark btn-sm">
            Show {filtered.length}
          </button>
        </div>
      </Sheet>
    </section>
  )
}

function ListingItem({ product, index, editorial }) {
  return (
    <>
      {editorial && (
        <Link
          to={editorial.to}
          className="group relative col-span-2 row-span-1 hidden min-h-[420px] overflow-hidden bg-charcoal sm:block"
        >
          <img
            {...responsive(editorial.image, '(min-width: 1024px) 50vw, 100vw')}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-ivory lg:p-10">
            <p className="text-[10px] tracking-[0.32em] text-ivory/80 uppercase">{editorial.eyebrow}</p>
            <h3 className="mt-3 font-display text-4xl leading-none font-light lg:text-5xl">{editorial.title}</h3>
            <span className="mt-5 inline-block border-b border-ivory/70 pb-0.5 text-[10px] tracking-[0.3em] uppercase">
              {editorial.cta || 'Discover'}
            </span>
          </div>
        </Link>
      )}
      <ProductCard product={product} eager={index < 4} />
    </>
  )
}
