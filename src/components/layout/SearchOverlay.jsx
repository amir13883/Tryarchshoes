import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Search, X } from 'lucide-react'
import Sheet from '../ui/Sheet'
import { useShop } from '../../context/ShopContext'
import { useStore } from '../../context/StoreContext'
import { isLive, matchesQuery, sortProducts } from '../../utils/catalog'
import { formatPrice } from '../../utils/format'

const SUGGESTIONS = ['Loafer', 'Ankle boot', 'Oxford', 'Suede', 'Sandal', 'Sneaker', 'Cognac']

export default function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useShop()
  const { products } = useStore()
  const [q, setQ] = useState('')
  const navigate = useNavigate()

  const results = useMemo(() => {
    const live = products.filter(isLive)
    if (!q.trim()) return sortProducts(live, 'featured').slice(0, 4)
    return sortProducts(live.filter((p) => matchesQuery(p, q)), 'featured').slice(0, 8)
  }, [q, products])

  const close = () => setSearchOpen(false)
  const submit = (e) => {
    e.preventDefault()
    if (!q.trim()) return
    close()
    navigate(`/shop?q=${encodeURIComponent(q.trim())}`)
  }

  return (
    <Sheet open={searchOpen} onClose={close} side="top" title="Search">
      <div className="container-luxe overflow-y-auto pt-6 pb-12">
        <div className="flex justify-end">
          <button type="button" onClick={close} aria-label="Close search" className="-mr-2 p-2 transition-transform duration-500 hover:rotate-90">
            <X size={22} strokeWidth={1.3} />
          </button>
        </div>
        <form onSubmit={submit} className="mx-auto mt-2 flex max-w-3xl items-center gap-4 border-b border-charcoal pb-3">
          <Search size={22} strokeWidth={1.2} />
          <input
            data-autofocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search for oxfords, boots, colours…"
            className="w-full bg-transparent font-display text-3xl font-light placeholder:text-stone focus:outline-none sm:text-4xl"
            aria-label="Search the collection"
          />
          {q && (
            <button type="submit" className="hidden shrink-0 items-center gap-2 text-[11px] tracking-[0.26em] uppercase sm:flex">
              View all <ArrowRight size={14} />
            </button>
          )}
        </form>
        <div className="mx-auto mt-5 flex max-w-3xl flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setQ(s)}
              className="h-8 border border-greige px-3.5 text-xs transition-colors hover:border-charcoal"
            >
              {s}
            </button>
          ))}
        </div>

        <div className="mx-auto mt-10 max-w-5xl">
          <p className="eyebrow mb-6 text-center">{q.trim() ? `${results.length ? 'Results' : 'No results'} for “${q.trim()}”` : 'Most coveted'}</p>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
            {results.map((p) => (
              <Link key={p.id} to={`/product/${p.slug}`} onClick={close} className="group">
                <div className="aspect-[4/5] overflow-hidden bg-ivory-2">
                  <img src={p.images[0]} alt={p.name} loading="lazy" className="size-full object-cover" />
                </div>
                <p className="mt-2.5 font-display text-lg leading-tight">{p.name}</p>
                <p className="text-xs text-taupe">{formatPrice(p.price)}</p>
              </Link>
            ))}
          </div>
          {q.trim() && !results.length && (
            <p className="text-center text-sm text-taupe">Try a broader term such as “boot” or “leather”.</p>
          )}
        </div>
      </div>
    </Sheet>
  )
}
