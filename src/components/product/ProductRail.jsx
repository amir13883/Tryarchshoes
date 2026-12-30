import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import ProductCard from './ProductCard'

export default function ProductRail({ products }) {
  const ref = useRef(null)
  const [progress, setProgress] = useState(0)
  const [edges, setEdges] = useState({ start: true, end: false })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const max = el.scrollWidth - el.clientWidth
      setProgress(max > 0 ? el.scrollLeft / max : 1)
      setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft >= max - 4 })
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      el.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [products.length])

  const scroll = (dir) => {
    const el = ref.current
    el?.scrollBy({ left: dir * el.clientWidth * 0.82, behavior: 'smooth' })
  }

  return (
    <div>
      <div
        ref={ref}
        className="no-scrollbar -mx-5 -my-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 sm:-mx-8 sm:gap-6 sm:scroll-px-8 sm:px-8 py-8 lg:mx-0 lg:scroll-px-0 lg:px-0 xl:gap-8"
      >
        {products.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            className="w-[70%] shrink-0 snap-start sm:w-[42%] lg:w-[calc((100%-4.5rem)/4)] xl:w-[calc((100%-6rem)/4)]"
          />
        ))}
      </div>
      <div className="mt-10 flex items-center gap-6">
        <div className="relative h-px flex-1 bg-greige">
          <div
            className="absolute inset-y-0 left-0 bg-charcoal transition-[width] duration-300"
            style={{ width: `${Math.max(12, progress * 100)}%` }}
          />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => scroll(-1)}
            disabled={edges.start}
            aria-label="Previous products"
            className="grid size-11 place-items-center border border-greige transition-colors hover:border-charcoal hover:bg-charcoal hover:text-ivory disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-charcoal"
          >
            <ArrowLeft size={16} strokeWidth={1.4} />
          </button>
          <button
            type="button"
            onClick={() => scroll(1)}
            disabled={edges.end}
            aria-label="Next products"
            className="grid size-11 place-items-center border border-greige transition-colors hover:border-charcoal hover:bg-charcoal hover:text-ivory disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-charcoal"
          >
            <ArrowRight size={16} strokeWidth={1.4} />
          </button>
        </div>
      </div>
    </div>
  )
}
