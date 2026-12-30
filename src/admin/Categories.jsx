import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUp, ExternalLink, ImagePlus, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import Sheet, { SheetHeader } from '../components/ui/Sheet'
import { Field } from '../components/ui/Primitives'
import ImagePicker from './ImagePicker'
import { AdminHeader, Card, ConfirmDialog, Toggle } from './ui'
import { inCategory, isLive } from '../utils/catalog'
import { cx, slugify } from '../utils/format'

const EMPTY = {
  name: '',
  slug: '',
  type: 'collection',
  tagline: '',
  description: '',
  hero: '',
  secondary: '',
  visible: true,
}

export default function Categories() {
  const { categories, products, updateCategory, deleteCategory, moveCategory } = useStore()
  const toast = useToast()
  // the target is kept while the sheet animates closed; the key gives each opening fresh form state
  const [editor, setEditor] = useState({ open: false, target: null, key: 0 })
  const openEditor = (target) => setEditor((e) => ({ open: true, target, key: e.key + 1 }))
  const [confirm, setConfirm] = useState(null)

  const groups = [
    { type: 'department', title: 'Departments', subtitle: 'Every product belongs to exactly one department. Shown as the main navigation.' },
    { type: 'collection', title: 'Collections', subtitle: 'Curated, seasonal edits. A product can appear in any number of them.' },
  ]

  const counts = useMemo(() => {
    const map = {}
    categories.forEach((c) => {
      const inCat = products.filter((p) => inCategory(p, c))
      map[c.id] = { total: inCat.length, live: inCat.filter(isLive).length }
    })
    return map
  }, [categories, products])

  const toggleVisible = (c) => {
    updateCategory(c.id, { visible: !c.visible })
    toast({ title: `${c.name} ${c.visible ? 'hidden from' : 'shown on'} the storefront` })
  }

  return (
    <>
      <AdminHeader
        eyebrow="Merchandising"
        title="Categories & collections"
        subtitle="Changes to names, imagery, order and visibility appear on the storefront immediately."
        actions={
          <button type="button" onClick={() => openEditor('new')} className="btn btn-dark btn-sm">
            <Plus size={14} /> New category
          </button>
        }
      />

      <div className="space-y-6">
        {groups.map((g) => {
          const list = categories.filter((c) => c.type === g.type)
          return (
            <Card key={g.type} title={g.title} subtitle={g.subtitle} bodyClass="">
              {list.length === 0 ? (
                <p className="px-6 py-10 text-center text-sm text-taupe">Nothing here yet.</p>
              ) : (
                <ul className="divide-y divide-greige/70">
                  {list.map((c, i) => (
                    <li key={c.id} className={cx('flex flex-wrap items-center gap-4 px-5 py-4 sm:flex-nowrap sm:px-6', !c.visible && 'bg-ivory/50')}>
                      <div className="flex flex-col">
                        <button type="button" onClick={() => moveCategory(c.id, -1)} disabled={i === 0} className="p-1 text-taupe hover:text-charcoal disabled:opacity-25" aria-label={`Move ${c.name} up`}>
                          <ArrowUp size={14} />
                        </button>
                        <button type="button" onClick={() => moveCategory(c.id, 1)} disabled={i === list.length - 1} className="p-1 text-taupe hover:text-charcoal disabled:opacity-25" aria-label={`Move ${c.name} down`}>
                          <ArrowDown size={14} />
                        </button>
                      </div>
                      <div className="h-20 w-16 shrink-0 overflow-hidden bg-ivory-2">
                        {c.hero && <img src={c.hero} alt="" className={cx('size-full object-cover', !c.visible && 'opacity-50 grayscale')} />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <p className="font-display text-2xl leading-tight">{c.name}</p>
                          <span className="text-xs text-stone">/collections/{c.slug}</span>
                          {!c.visible && <span className="border border-stone px-1.5 py-0.5 text-[9px] tracking-[0.2em] text-taupe uppercase">Hidden</span>}
                        </div>
                        <p className="mt-1 truncate text-sm text-taupe">{c.tagline || '—'}</p>
                      </div>
                      <div className="w-28 text-sm">
                        <p className="tabular-nums">{counts[c.id]?.live ?? 0} live</p>
                        <p className="text-xs text-stone tabular-nums">{counts[c.id]?.total ?? 0} total</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Toggle size="sm" checked={c.visible} onChange={() => toggleVisible(c)} label={`Show ${c.name} on storefront`} />
                      </div>
                      <div className="flex items-center">
                        {c.visible && (
                          <Link to={`/collections/${c.slug}`} target="_blank" className="p-2 text-taupe hover:text-charcoal" aria-label={`View ${c.name} in store`} title="View in store">
                            <ExternalLink size={15} />
                          </Link>
                        )}
                        <button type="button" onClick={() => openEditor(c)} className="p-2 text-taupe hover:text-charcoal" aria-label={`Edit ${c.name}`} title="Edit">
                          <Pencil size={15} />
                        </button>
                        <button type="button" onClick={() => setConfirm(c)} className="p-2 text-taupe hover:text-[#9b3b2f]" aria-label={`Delete ${c.name}`} title="Delete">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )
        })}
      </div>

      <CategoryEditor key={editor.key} open={editor.open} target={editor.target} onClose={() => setEditor((e) => ({ ...e, open: false }))} />

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={`Delete “${confirm?.name}”?`}
        text={
          confirm?.type === 'collection'
            ? 'Products stay in the catalogue; they are simply removed from this collection.'
            : 'A department can only be deleted once it has no products.'
        }
        onConfirm={() => {
          const res = deleteCategory(confirm.id)
          if (res.error) toast({ tone: 'error', title: 'Could not delete', description: res.error })
          else toast({ title: `${confirm.name} deleted` })
        }}
      />
    </>
  )
}

function CategoryEditor({ open, target, onClose }) {
  const { products, addCategory, updateCategory, setCollectionMembers } = useStore()
  const toast = useToast()
  const isNew = target === 'new'
  const current = isNew ? null : target
  const [form, setForm] = useState(() => (current ? { ...EMPTY, ...current } : EMPTY))
  const [slugTouched, setSlugTouched] = useState(!isNew)
  const [members, setMembers] = useState(() => new Set(current ? products.filter((p) => p.collections.includes(current.slug)).map((p) => p.id) : []))
  const [query, setQuery] = useState('')
  // which image the picker edits; the key outlives `open` so the title doesn't change while it slides away
  const [picker, setPicker] = useState({ open: false, key: 'hero' })
  const [error, setError] = useState('')

  const set = (key, value) =>
    setForm((f) => {
      const next = { ...f, [key]: value }
      if (key === 'name' && !slugTouched) next.slug = slugify(value)
      return next
    })

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((p) => !q || p.name.toLowerCase().includes(q) || p.style.toLowerCase().includes(q) || p.department.includes(q))
  }, [products, query])

  const save = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return setError('A name is required.')
    const payload = {
      name: form.name.trim(),
      slug: form.slug || form.name,
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      hero: form.hero,
      secondary: form.secondary,
      visible: form.visible,
    }
    let slug
    if (isNew) {
      const res = addCategory({ ...payload, type: form.type })
      if (res.error) return setError(res.error)
      slug = res.category.slug
    } else {
      const res = updateCategory(current.id, payload)
      if (res.error) return setError(res.error)
      slug = slugify(payload.slug)
    }
    if (form.type === 'collection') setCollectionMembers(slug, [...members])
    toast({ title: isNew ? 'Category created' : 'Category saved', description: payload.name })
    onClose()
  }

  return (
    <Sheet open={open} onClose={onClose} side="right" title={isNew ? 'New category' : 'Edit category'} className="!max-w-xl">
      <SheetHeader title={isNew ? 'New category' : `Edit ${current?.name}`} onClose={onClose} />
      <form onSubmit={save} className="flex min-h-0 flex-1 flex-col" noValidate>
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
          {error && <p className="border border-[#9b3b2f]/30 bg-[#f3e3df]/50 px-4 py-3 text-sm text-[#9b3b2f]">{error}</p>}
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Name" htmlFor="cat-name">
              <input id="cat-name" data-autofocus className="field-box" value={form.name} onChange={(e) => set('name', e.target.value)} />
            </Field>
            <Field label="URL slug" htmlFor="cat-slug">
              <input
                id="cat-slug"
                className="field-box"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true)
                  set('slug', slugify(e.target.value))
                }}
              />
            </Field>
          </div>
          {isNew ? (
            <div>
              <p className="label">Type</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  ['collection', 'Collection', 'Curated edit'],
                  ['department', 'Department', 'Top-level category'],
                ].map(([value, label, hint]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={form.type === value}
                    onClick={() => set('type', value)}
                    className={cx('border px-4 py-3 text-left transition-colors', form.type === value ? 'border-charcoal bg-white' : 'border-greige hover:border-stone')}
                  >
                    <span className="block text-sm">{label}</span>
                    <span className="text-xs text-taupe">{hint}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-xs text-taupe">
              Type: <span className="text-charcoal capitalize">{form.type}</span>
            </p>
          )}
          <Field label="Tagline" htmlFor="cat-tagline">
            <input id="cat-tagline" className="field-box" value={form.tagline} onChange={(e) => set('tagline', e.target.value)} placeholder="e.g. The Riviera Edit" />
          </Field>
          <Field label="Description" htmlFor="cat-desc">
            <textarea id="cat-desc" rows={3} className="field-box" value={form.description} onChange={(e) => set('description', e.target.value)} />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            {[
              ['hero', 'Hero image'],
              ['secondary', 'Inset image'],
            ].map(([key, label]) => (
              <div key={key}>
                <p className="label">{label}</p>
                <button
                  type="button"
                  onClick={() => setPicker({ open: true, key })}
                  className="group relative block aspect-[4/5] w-full overflow-hidden border border-dashed border-stone bg-white hover:border-charcoal"
                >
                  {form[key] ? (
                    <>
                      <img src={form[key]} alt="" className="size-full object-cover" />
                      <span className="absolute inset-x-0 bottom-0 bg-charcoal/80 py-2 text-[10px] tracking-[0.2em] text-ivory uppercase opacity-0 transition-opacity group-hover:opacity-100">
                        Change
                      </span>
                    </>
                  ) : (
                    <span className="flex size-full flex-col items-center justify-center gap-2 text-xs text-taupe">
                      <ImagePlus size={20} strokeWidth={1.2} /> Choose image
                    </span>
                  )}
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-greige pt-5">
            <div>
              <p className="text-sm">Visible on storefront</p>
              <p className="text-xs text-taupe">Hidden categories disappear from navigation and their page.</p>
            </div>
            <Toggle checked={form.visible} onChange={(v) => set('visible', v)} label="Visible on storefront" />
          </div>

          {form.type === 'collection' && (
            <div className="border-t border-greige pt-5">
              <div className="mb-3 flex items-baseline justify-between">
                <p className="label !mb-0">Products in this collection</p>
                <span className="text-xs text-taupe tabular-nums">{members.size} selected</span>
              </div>
              <div className="mb-3 flex items-center gap-2 border border-greige bg-white px-3">
                <Search size={14} className="text-stone" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter products" className="h-10 flex-1 bg-transparent text-sm focus:outline-none" />
              </div>
              <ul className="max-h-72 divide-y divide-greige/60 overflow-y-auto border border-greige bg-white">
                {filtered.map((p) => {
                  const on = members.has(p.id)
                  return (
                    <li key={p.id}>
                      <label className="flex cursor-pointer items-center gap-3 px-3 py-2 hover:bg-ivory/60">
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() =>
                            setMembers((m) => {
                              const next = new Set(m)
                              if (on) next.delete(p.id)
                              else next.add(p.id)
                              return next
                            })
                          }
                          className="size-4 accent-charcoal"
                        />
                        <img src={p.images[0]} alt="" className="h-10 w-8 object-cover" />
                        <span className="min-w-0 flex-1 truncate text-sm">{p.name}</span>
                        <span className="text-[10px] tracking-[0.15em] text-stone uppercase">{p.department}</span>
                      </label>
                    </li>
                  )
                })}
                {filtered.length === 0 && <li className="px-3 py-6 text-center text-xs text-taupe">No matching products</li>}
              </ul>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-3 border-t border-greige bg-ivory px-6 py-4">
          <button type="button" onClick={onClose} className="btn btn-outline btn-sm">
            Cancel
          </button>
          <button type="submit" className="btn btn-dark btn-sm">
            {isNew ? 'Create' : 'Save'}
          </button>
        </div>
      </form>

      <ImagePicker
        open={picker.open}
        onClose={() => setPicker((p) => ({ ...p, open: false }))}
        multiple={false}
        title={picker.key === 'hero' ? 'Hero image' : 'Inset image'}
        selected={[form[picker.key]]}
        onPick={(src) => set(picker.key, src)}
      />
    </Sheet>
  )
}
