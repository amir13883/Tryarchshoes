import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, ExternalLink, ImagePlus, Plus, Star, Trash2, X } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import ProductCard from '../components/product/ProductCard'
import { Field } from '../components/ui/Primitives'
import ImagePicker from './ImagePicker'
import { AdminHeader, Card, ConfirmDialog, Toggle } from './ui'
import { SIZE_RUNS, STYLES } from '../data/products'
import { NEW_ARRIVALS_ID } from '../data/categories'
import { cx, formatPrice, slugify } from '../utils/format'

const BADGES = ['', 'New', 'Bestseller', 'Limited']

function toForm(p) {
  return {
    name: p.name,
    slug: p.slug,
    department: p.department,
    collections: [...(p.collections || [])],
    style: p.style,
    price: String(p.price ?? ''),
    compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : '',
    badge: p.badge || '',
    featured: !!p.featured,
    status: p.status || 'active',
    description: p.description || '',
    details: (p.details || []).join('\n'),
    material: p.material || '',
    sole: p.sole || '',
    origin: p.origin || '',
    colors: (p.colors || []).map((c) => ({ ...c })),
    sizes: Object.entries(p.inventory || {})
      .sort((a, b) => parseFloat(a[0]) - parseFloat(b[0]))
      .map(([size, qty]) => ({ size, qty: String(qty) })),
    images: [...(p.images || [])],
  }
}

const blank = (department, collections = []) => ({
  name: '',
  slug: '',
  department,
  collections,
  style: 'Oxford',
  price: '',
  compareAtPrice: '',
  badge: 'New',
  featured: false,
  status: 'active',
  description: '',
  details: '',
  material: 'Full-grain calf leather',
  sole: 'Leather sole, Goodyear welted',
  origin: 'Handcrafted in Spain',
  colors: [{ name: 'Cognac', hex: '#8b5a33' }],
  sizes: (SIZE_RUNS[department] || SIZE_RUNS.men).map((size) => ({ size, qty: '6' })),
  images: [],
})

/** Create a department or collection without leaving the product form; the product is placed in it straight away. */
function QuickAddCategory({ type, onCreated }) {
  const { addCategory } = useStore()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const label = type === 'department' ? 'department' : 'collection'

  const close = () => {
    setOpen(false)
    setName('')
    setError('')
  }
  const create = () => {
    if (!name.trim()) return setError(`Enter a ${label} name.`)
    const res = addCategory({ name: name.trim(), type })
    if (res.error) return setError(res.error)
    onCreated(res.category)
    toast({ title: `${type === 'department' ? 'Department' : 'Collection'} “${res.category.name}” created`, description: 'It is live in the navigation. Add a banner under Categories.' })
    close()
  }

  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-3 inline-flex items-center gap-1 text-[10px] tracking-[0.2em] text-taupe uppercase hover:text-charcoal">
        <Plus size={12} /> New {label}
      </button>
    )
  return (
    <div className="mt-3">
      <div className="flex gap-2">
        <input
          autoFocus
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setError('')
          }}
          onKeyDown={(e) => {
            // Enter must not submit the whole product form
            if (e.key === 'Enter') {
              e.preventDefault()
              create()
            }
            if (e.key === 'Escape') close()
          }}
          placeholder={type === 'department' ? 'e.g. Unisex' : 'e.g. Holiday Edit'}
          aria-label={`New ${label} name`}
          className="h-9 min-w-0 flex-1 border border-greige bg-white px-3 text-sm focus:border-charcoal focus:outline-none"
        />
        <button type="button" onClick={create} className="btn btn-dark btn-sm !h-9">
          Add
        </button>
        <button type="button" onClick={close} aria-label="Cancel" className="grid size-9 place-items-center text-stone hover:text-charcoal">
          <X size={14} />
        </button>
      </div>
      {error && <p className="field-error">{error}</p>}
    </div>
  )
}

export default function ProductForm() {
  const { id } = useParams()
  const isNew = !id
  const { products, categories, addProduct, updateProduct, deleteProduct } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const existing = products.find((p) => p.id === id)
  const [form, setForm] = useState(() => {
    if (existing) return toForm(existing)
    // a new product starts in the first department and, being new, in the New Arrivals collection
    const firstDept = categories.find((c) => c.type === 'department')?.slug || ''
    const newArrivals = categories.find((c) => c.id === NEW_ARRIVALS_ID)
    return blank(firstDept, newArrivals ? [newArrivals.slug] : [])
  })
  const [errors, setErrors] = useState({})
  const [picker, setPicker] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [slugTouched, setSlugTouched] = useState(!isNew)

  const departments = categories.filter((c) => c.type === 'department')
  const collections = categories.filter((c) => c.type === 'collection')

  const set = (key) => (e) => {
    const value = e?.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e
    setForm((f) => {
      const next = { ...f, [key]: value }
      if (key === 'name' && !slugTouched) next.slug = slugify(value)
      return next
    })
  }

  const preview = useMemo(
    () => ({
      id: 'preview',
      slug: form.slug || 'preview',
      name: form.name || 'Product name',
      style: form.style || 'Style',
      price: Number(form.price) || 0,
      compareAtPrice: Number(form.compareAtPrice) || null,
      badge: form.badge,
      colors: form.colors.length ? form.colors : [{ name: 'Default', hex: '#8c6a43' }],
      images: form.images,
      inventory: Object.fromEntries(form.sizes.map((s) => [s.size, Number(s.qty) || 0])),
      collections: form.collections,
    }),
    [form],
  )

  if (!isNew && !existing) {
    return (
      <Card>
        <p className="py-10 text-center text-sm text-taupe">
          This product no longer exists.{' '}
          <Link to="/admin/products" className="underline">
            Back to products
          </Link>
        </p>
      </Card>
    )
  }

  // ——— images ———
  const addImage = (src) => setForm((f) => (f.images.includes(src) ? { ...f, images: f.images.filter((i) => i !== src) } : { ...f, images: [...f.images, src] }))
  const moveImage = (i, dir) =>
    setForm((f) => {
      const imgs = [...f.images]
      const j = i + dir
      if (j < 0 || j >= imgs.length) return f
      ;[imgs[i], imgs[j]] = [imgs[j], imgs[i]]
      return { ...f, images: imgs }
    })
  const makePrimary = (i) => setForm((f) => ({ ...f, images: [f.images[i], ...f.images.filter((_, k) => k !== i)] }))
  const removeImage = (i) => setForm((f) => ({ ...f, images: f.images.filter((_, k) => k !== i) }))

  // ——— colours & sizes ———
  const setColor = (i, key, v) => setForm((f) => ({ ...f, colors: f.colors.map((c, k) => (k === i ? { ...c, [key]: v } : c)) }))
  const setSize = (i, key, v) => setForm((f) => ({ ...f, sizes: f.sizes.map((s, k) => (k === i ? { ...s, [key]: v } : s)) }))
  const applyRun = () =>
    setForm((f) => {
      const known = Object.fromEntries(f.sizes.map((s) => [s.size, s.qty]))
      return { ...f, sizes: (SIZE_RUNS[f.department] || SIZE_RUNS.men).map((size) => ({ size, qty: known[size] ?? '6' })) }
    })

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'A product name is required.'
    if (!departments.some((d) => d.slug === form.department)) e.department = 'Choose a department (or create one with “+ New department”).'
    if (!(Number(form.price) > 0)) e.price = 'Enter a price greater than zero.'
    if (form.compareAtPrice && Number(form.compareAtPrice) <= Number(form.price)) e.compareAtPrice = 'Compare-at price should be higher than the price.'
    if (!form.images.length) e.images = 'Add at least one image.'
    if (!form.sizes.length) e.sizes = 'Add at least one size.'
    const labels = form.sizes.map((s) => s.size.trim())
    if (labels.some((l) => !l)) e.sizes = 'Every size needs a label.'
    else if (new Set(labels).size !== labels.length) e.sizes = 'Sizes must be unique.'
    if (form.colors.some((c) => !c.name.trim())) e.colors = 'Every colour needs a name.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const save = (e) => {
    e.preventDefault()
    if (!validate()) {
      toast({ tone: 'error', title: 'Please review the highlighted fields' })
      return
    }
    const data = {
      name: form.name.trim(),
      slug: form.slug.trim() || form.name,
      department: form.department,
      collections: form.collections,
      style: form.style.trim() || 'Shoe',
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
      badge: form.badge,
      featured: form.featured,
      status: form.status,
      description: form.description.trim(),
      details: form.details.split('\n'),
      material: form.material.trim(),
      sole: form.sole.trim(),
      origin: form.origin.trim(),
      colors: form.colors.map((c) => ({ name: c.name.trim(), hex: c.hex })),
      inventory: Object.fromEntries(form.sizes.map((s) => [s.size.trim(), Number(s.qty) || 0])),
      images: form.images,
    }
    if (isNew) {
      const created = addProduct(data)
      toast({ title: 'Product created', description: created.name, action: { label: 'View in store', to: `/product/${created.slug}` } })
      navigate('/admin/products')
    } else {
      updateProduct(id, data)
      toast({ title: 'Changes saved', description: 'The storefront has been updated.' })
    }
  }

  return (
    <form onSubmit={save} noValidate>
      <AdminHeader
        eyebrow={isNew ? 'Catalogue' : `Product ${existing.id}`}
        title={isNew ? 'New product' : existing.name}
        actions={
          <>
            <Link to="/admin/products" className="btn btn-outline btn-sm">
              <ArrowLeft size={14} /> Back
            </Link>
            {!isNew && (
              <Link to={`/product/${existing.slug}?preview=1`} target="_blank" className="btn btn-outline btn-sm">
                <ExternalLink size={14} /> View
              </Link>
            )}
            <button type="submit" className="btn btn-dark btn-sm">
              {isNew ? 'Create product' : 'Save changes'}
            </button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card title="Details">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Product name" error={errors.name} className="sm:col-span-2" htmlFor="pf-name">
                <input id="pf-name" className="field-box" value={form.name} onChange={set('name')} placeholder="e.g. Aurelio Double Monk" />
              </Field>
              <Field label="URL slug" htmlFor="pf-slug">
                <div className="flex items-center border border-greige bg-white focus-within:border-charcoal">
                  <span className="pl-3 text-xs text-stone">/product/</span>
                  <input
                    id="pf-slug"
                    className="h-11 w-full bg-transparent pr-3 text-sm focus:outline-none"
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true)
                      set('slug')(slugify(e.target.value))
                    }}
                  />
                </div>
              </Field>
              <Field label="Style" htmlFor="pf-style">
                <input id="pf-style" list="style-options" className="field-box" value={form.style} onChange={set('style')} />
                <datalist id="style-options">
                  {STYLES.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </Field>
              <Field label="Description" className="sm:col-span-2" htmlFor="pf-desc">
                <textarea id="pf-desc" rows={4} className="field-box" value={form.description} onChange={set('description')} />
              </Field>
              <Field label="Feature bullets (one per line)" className="sm:col-span-2" htmlFor="pf-details">
                <textarea id="pf-details" rows={4} className="field-box" value={form.details} onChange={set('details')} />
              </Field>
              <Field label="Upper material" htmlFor="pf-mat">
                <input id="pf-mat" className="field-box" value={form.material} onChange={set('material')} />
              </Field>
              <Field label="Sole & construction" htmlFor="pf-sole">
                <input id="pf-sole" className="field-box" value={form.sole} onChange={set('sole')} />
              </Field>
              <Field label="Origin" htmlFor="pf-origin">
                <input id="pf-origin" className="field-box" value={form.origin} onChange={set('origin')} />
              </Field>
            </div>
          </Card>

          <Card
            title="Images"
            subtitle="The first image is the primary; the second appears on hover."
            action={
              <button type="button" onClick={() => setPicker(true)} className="btn btn-outline btn-sm">
                <ImagePlus size={14} /> Add images
              </button>
            }
          >
            {errors.images && <p className="field-error mb-3">{errors.images}</p>}
            {form.images.length === 0 ? (
              <button
                type="button"
                onClick={() => setPicker(true)}
                className="flex w-full flex-col items-center justify-center gap-3 border border-dashed border-stone py-14 text-sm text-taupe hover:border-charcoal hover:text-charcoal"
              >
                <ImagePlus size={24} strokeWidth={1.2} />
                Upload, paste a URL or choose from the asset library
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {form.images.map((src, i) => (
                  <div key={`${src.slice(0, 64)}-${i}`} className="group relative border border-greige">
                    <img src={src} alt="" className="aspect-[4/5] w-full object-cover" />
                    {i === 0 && <span className="absolute top-2 left-2 bg-charcoal px-2 py-0.5 text-[9px] tracking-[0.2em] text-ivory uppercase">Primary</span>}
                    <div className="flex items-center justify-between border-t border-greige bg-white px-1.5 py-1">
                      <div className="flex">
                        <button type="button" onClick={() => moveImage(i, -1)} disabled={i === 0} className="p-1.5 text-taupe hover:text-charcoal disabled:opacity-30" aria-label="Move left">
                          <ArrowLeft size={14} />
                        </button>
                        <button type="button" onClick={() => moveImage(i, 1)} disabled={i === form.images.length - 1} className="p-1.5 text-taupe hover:text-charcoal disabled:opacity-30" aria-label="Move right">
                          <ArrowRight size={14} />
                        </button>
                      </div>
                      <div className="flex">
                        {i > 0 && (
                          <button type="button" onClick={() => makePrimary(i)} className="p-1.5 text-taupe hover:text-charcoal" aria-label="Make primary" title="Make primary">
                            <Star size={14} />
                          </button>
                        )}
                        <button type="button" onClick={() => removeImage(i)} className="p-1.5 text-taupe hover:text-[#9b3b2f]" aria-label="Remove image" title="Remove">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card
            title="Sizes & inventory"
            subtitle={`${form.sizes.reduce((n, s) => n + (Number(s.qty) || 0), 0)} pairs across ${form.sizes.length} sizes`}
            action={
              <button type="button" onClick={applyRun} className="link-under text-[10px]">
                Apply {SIZE_RUNS[form.department] ? form.department : 'standard'} size run
              </button>
            }
          >
            {errors.sizes && <p className="field-error mb-3">{errors.sizes}</p>}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
              {form.sizes.map((s, i) => (
                <div key={i} className="flex items-stretch border border-greige bg-white">
                  <input
                    value={s.size}
                    onChange={(e) => setSize(i, 'size', e.target.value)}
                    aria-label="Size label"
                    className="w-12 border-r border-greige bg-ivory/60 text-center text-sm focus:outline-none"
                  />
                  <input
                    type="number"
                    min="0"
                    value={s.qty}
                    onChange={(e) => setSize(i, 'qty', e.target.value)}
                    aria-label={`Stock for size ${s.size}`}
                    className={cx('h-10 w-full min-w-0 px-2 text-sm tabular-nums focus:outline-none', Number(s.qty) === 0 && 'text-[#9b3b2f]')}
                  />
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, sizes: f.sizes.filter((_, k) => k !== i) }))}
                    className="px-2 text-stone hover:text-[#9b3b2f]"
                    aria-label={`Remove size ${s.size}`}
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, sizes: [...f.sizes, { size: '', qty: '0' }] }))}
                className="flex h-10 items-center justify-center gap-1.5 border border-dashed border-stone text-xs text-taupe hover:border-charcoal hover:text-charcoal"
              >
                <Plus size={13} /> Size
              </button>
            </div>
          </Card>

          <Card title="Colours">
            {errors.colors && <p className="field-error mb-3">{errors.colors}</p>}
            <div className="space-y-3">
              {form.colors.map((c, i) => (
                <div key={i} className="flex items-center gap-3">
                  <input type="color" value={c.hex} onChange={(e) => setColor(i, 'hex', e.target.value)} className="h-10 w-12 cursor-pointer border border-greige bg-white p-1" aria-label="Colour swatch" />
                  <input value={c.name} onChange={(e) => setColor(i, 'name', e.target.value)} placeholder="Colour name" className="field-box flex-1" aria-label="Colour name" />
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, colors: f.colors.filter((_, k) => k !== i) }))}
                    disabled={form.colors.length === 1}
                    className="p-2 text-stone hover:text-[#9b3b2f] disabled:opacity-30"
                    aria-label="Remove colour"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <button type="button" onClick={() => setForm((f) => ({ ...f, colors: [...f.colors, { name: '', hex: '#3e2a1f' }] }))} className="link-under text-[10px]">
                Add colour
              </button>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Publishing">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm">Live on storefront</p>
                  <p className="text-xs text-taupe">Drafts are hidden from shoppers</p>
                </div>
                <Toggle checked={form.status !== 'draft'} onChange={(on) => set('status')(on ? 'active' : 'draft')} label="Live on storefront" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm">Featured</p>
                  <p className="text-xs text-taupe">Shown in Signatures & sorted first</p>
                </div>
                <Toggle checked={form.featured} onChange={set('featured')} label="Featured" />
              </div>
              <Field label="Badge" htmlFor="pf-badge">
                <select id="pf-badge" className="field-box cursor-pointer" value={form.badge} onChange={set('badge')}>
                  {BADGES.map((b) => (
                    <option key={b} value={b}>
                      {b || 'None'}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </Card>

          <Card title="Pricing">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Price (USD)" error={errors.price} htmlFor="pf-price">
                <input id="pf-price" type="number" min="0" step="1" className="field-box" value={form.price} onChange={set('price')} />
              </Field>
              <Field label="Compare at" error={errors.compareAtPrice} htmlFor="pf-compare">
                <input id="pf-compare" type="number" min="0" step="1" className="field-box" value={form.compareAtPrice} onChange={set('compareAtPrice')} placeholder="Optional" />
              </Field>
            </div>
            {Number(form.compareAtPrice) > Number(form.price) && Number(form.price) > 0 && (
              <p className="mt-3 text-xs text-bronze">
                Shows as sale: {Math.round((1 - Number(form.price) / Number(form.compareAtPrice)) * 100)}% off {formatPrice(Number(form.compareAtPrice))}
              </p>
            )}
          </Card>

          <Card title="Categories" subtitle="Where this product appears on the storefront">
            <div className="space-y-6">
              <div>
                <Field label="Department (one)" error={errors.department} htmlFor="pf-dept">
                  <select id="pf-dept" className="field-box cursor-pointer" value={form.department} onChange={set('department')}>
                    {!departments.some((d) => d.slug === form.department) && <option value="">Choose a department…</option>}
                    {departments.map((d) => (
                      <option key={d.id} value={d.slug}>
                        {d.name}
                        {d.visible ? '' : ' (hidden)'}
                      </option>
                    ))}
                  </select>
                </Field>
                <QuickAddCategory type="department" onCreated={(c) => set('department')(c.slug)} />
              </div>
              <div>
                <p className="label">Collections (any number)</p>
                <div className="flex flex-wrap gap-2">
                  {collections.map((c) => {
                    const on = form.collections.includes(c.slug)
                    return (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => set('collections')(on ? form.collections.filter((s) => s !== c.slug) : [...form.collections, c.slug])}
                        className={cx(
                          'inline-flex h-9 items-center gap-1.5 border px-3 text-xs transition-colors',
                          on ? 'border-charcoal bg-charcoal text-ivory' : 'border-greige bg-white hover:border-charcoal',
                        )}
                        title={c.visible ? undefined : 'Hidden from the storefront'}
                      >
                        {on && <Check size={12} />}
                        {c.name}
                        {!c.visible && <span className={on ? 'text-ivory/60' : 'text-stone'}>(hidden)</span>}
                      </button>
                    )
                  })}
                  {collections.length === 0 && <p className="text-xs text-taupe">No collections yet.</p>}
                </div>
                <QuickAddCategory type="collection" onCreated={(c) => setForm((f) => ({ ...f, collections: [...f.collections, c.slug] }))} />
              </div>
              <p className="border-t border-greige/70 pt-4 text-xs leading-relaxed text-taupe">
                Also listed in <span className="text-charcoal">All footwear</span>, search and the department’s menu. Manage categories, their
                images and order under{' '}
                <Link to="/admin/categories" className="underline underline-offset-2 hover:text-charcoal">
                  Categories & Collections
                </Link>
                .
              </p>
            </div>
          </Card>

          <Card title="Storefront preview" subtitle="Updates as you type">
            <div className="pointer-events-none mx-auto max-w-[260px]" aria-hidden="true">
              {form.images.length ? <ProductCard product={preview} /> : <div className="grid aspect-[4/5] place-items-center bg-ivory-2 text-xs text-taupe">Add an image</div>}
            </div>
          </Card>

          {!isNew && (
            <button type="button" onClick={() => setConfirm(true)} className="flex w-full items-center justify-center gap-2 border border-[#9b3b2f]/30 py-3 text-[11px] tracking-[0.2em] text-[#9b3b2f] uppercase hover:bg-[#f3e3df]/50">
              <Trash2 size={14} /> Delete product
            </button>
          )}
        </div>
      </div>

      <div className="sticky bottom-0 z-20 -mx-5 mt-8 flex justify-end gap-3 border-t border-greige bg-ivory/95 px-5 py-4 backdrop-blur sm:-mx-8 sm:px-8">
        <Link to="/admin/products" className="btn btn-outline btn-sm">
          Cancel
        </Link>
        <button type="submit" className="btn btn-dark btn-sm">
          {isNew ? 'Create product' : 'Save changes'}
        </button>
      </div>

      <ImagePicker open={picker} onClose={() => setPicker(false)} onPick={addImage} selected={form.images} />
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title={`Delete “${existing?.name}”?`}
        text="The product will be removed from the storefront immediately."
        onConfirm={() => {
          deleteProduct(id)
          toast({ title: 'Product deleted' })
          navigate('/admin/products')
        }}
      />
    </form>
  )
}
