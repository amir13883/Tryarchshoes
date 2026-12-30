import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Gift, Heart, RotateCcw, Ruler, Truck, X, ZoomIn } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useShop } from '../context/ShopContext'
import { useToast } from '../context/ToastContext'
import ProductRail from '../components/product/ProductRail'
import ProductCard from '../components/product/ProductCard'
import Sheet, { SheetHeader } from '../components/ui/Sheet'
import { AccordionItem, Breadcrumbs, QuantityStepper, Stars } from '../components/ui/Primitives'
import Reveal from '../components/ui/Reveal'
import NotFound from './NotFound'
import { isLive, stockLabel } from '../utils/catalog'
import { cx, formatPrice, sizesOf } from '../utils/format'

const SIZE_CHART = {
  men: [
    ['39', '6', '7', '25.0'],
    ['40', '6.5', '7.5', '25.5'],
    ['41', '7.5', '8.5', '26.3'],
    ['42', '8', '9', '27.0'],
    ['43', '9', '10', '27.6'],
    ['44', '9.5', '10.5', '28.3'],
    ['45', '10.5', '11.5', '29.0'],
    ['46', '11', '12', '29.6'],
  ],
  women: [
    ['35', '2.5', '5', '22.2'],
    ['36', '3.5', '6', '22.9'],
    ['37', '4', '6.5', '23.6'],
    ['38', '5', '7.5', '24.3'],
    ['39', '6', '8.5', '25.0'],
    ['40', '6.5', '9', '25.6'],
    ['41', '7.5', '10', '26.3'],
  ],
  kids: [
    ['26', '8.5', '9', '16.2'],
    ['28', '10', '11', '17.5'],
    ['30', '11.5', '12.5', '18.8'],
    ['32', '13', '13.5', '20.1'],
    ['34', '1.5', '2.5', '21.4'],
  ],
}

const REVIEW_POOL = [
  ['Exceptional craftsmanship', 'The leather is beautiful and the finishing is flawless. Comfortable from the first day — I have already ordered a second pair.', 'Marco B.', 'Milan'],
  ['Worth every penny', 'You can feel the quality the moment you open the box. Fits true to size; the packaging alone is a delight.', 'Claire D.', 'Paris'],
  ['My new favourites', 'Elegant without being loud. I receive compliments every time I wear them and they are getting better with age.', 'Henry W.', 'London'],
  ['Superb service', 'Exchanged a size with no fuss and the new pair arrived two days later. Lovely experience from start to finish.', 'Sofía R.', 'Madrid'],
]

function Lightbox({ images, index, onClose, onIndex, name }) {
  useEffect(() => {
    if (index == null) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onIndex((index + 1) % images.length)
      if (e.key === 'ArrowLeft') onIndex((index - 1 + images.length) % images.length)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [index, images.length, onClose, onIndex])

  if (index == null) return null
  return createPortal(
    <div className="fixed inset-0 z-[90] flex animate-fade-in items-center justify-center bg-ivory" role="dialog" aria-modal="true" aria-label={`${name} gallery`}>
      <button type="button" onClick={onClose} aria-label="Close gallery" className="absolute top-5 right-5 z-10 p-2">
        <X size={24} strokeWidth={1.3} />
      </button>
      <img key={index} src={images[index]} alt={name} className="max-h-[88vh] max-w-[92vw] animate-fade-in object-contain" />
      {images.length > 1 && (
        <>
          <button type="button" aria-label="Previous image" onClick={() => onIndex((index - 1 + images.length) % images.length)} className="absolute left-4 grid size-12 place-items-center border border-greige bg-ivory/80 hover:bg-white">
            <ArrowLeft size={18} strokeWidth={1.3} />
          </button>
          <button type="button" aria-label="Next image" onClick={() => onIndex((index + 1) % images.length)} className="absolute right-4 grid size-12 place-items-center border border-greige bg-ivory/80 hover:bg-white">
            <ArrowRight size={18} strokeWidth={1.3} />
          </button>
          <p className="absolute bottom-6 text-[11px] tracking-[0.24em]">
            {index + 1} / {images.length}
          </p>
        </>
      )}
    </div>,
    document.body,
  )
}

export default function ProductDetail() {
  const { slug } = useParams()
  const { products, categories } = useStore()
  const { addToCart, isWishlisted, toggleWishlist, addRecent, recentProducts, setCartOpen } = useShop()
  const toast = useToast()

  // admin "View" links add ?preview=1 so drafts can be checked before publishing
  const [params] = useSearchParams()
  const preview = params.get('preview') === '1'
  const product = products.find((p) => p.slug === slug && (isLive(p) || preview))
  const isDraft = !!product && !isLive(product)
  const [imgIdx, setImgIdx] = useState(0)
  const [color, setColor] = useState(null)
  const [size, setSize] = useState(null)
  const [qty, setQty] = useState(1)
  const [sizeError, setSizeError] = useState(false)
  const [guide, setGuide] = useState(false)
  const [zoom, setZoom] = useState(null)
  const [lightbox, setLightbox] = useState(null)

  useEffect(() => {
    setImgIdx(0)
    setSize(null)
    setQty(1)
    setSizeError(false)
    setColor(null)
    if (product) addRecent(product.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, product?.id])

  const related = useMemo(() => {
    if (!product) return []
    return products
      .filter((p) => isLive(p) && p.id !== product.id && p.department === product.department)
      .sort((a, b) => Number(b.style === product.style) - Number(a.style === product.style))
      .slice(0, 8)
  }, [products, product])

  if (!product) return <NotFound title="This piece is no longer available" />

  const dept = categories.find((c) => c.slug === product.department)
  const sizes = sizesOf(product)
  const selectedColor = color || product.colors[0]?.name
  const available = size ? product.inventory[size] || 0 : null
  const onSale = product.compareAtPrice && product.compareAtPrice > product.price
  const wished = isWishlisted(product.id)
  const recent = recentProducts.filter((p) => p.id !== product.id).slice(0, 4)
  const allSoldOut = sizes.every((s) => !product.inventory[s])
  const reviews = REVIEW_POOL.slice(0, 3).map(([title, text, author, city], i) => ({
    title,
    text,
    author,
    city,
    rating: i === 2 && product.rating < 4.8 ? 4 : 5,
  }))

  const handleAdd = () => {
    if (isDraft) {
      toast({ tone: 'error', title: 'This piece is a draft', description: 'Publish it in the admin before it can be added to a bag.' })
      return
    }
    if (!size) {
      setSizeError(true)
      return
    }
    const ok = addToCart(product, { size, color: selectedColor, qty })
    if (ok) {
      setCartOpen(true)
    } else {
      toast({ tone: 'error', title: 'Maximum available quantity reached', description: `Size EU ${size} has ${available} in stock.` })
    }
  }

  const handleWish = () => {
    const added = toggleWishlist(product.id)
    toast({
      title: added ? 'Saved to your wishlist' : 'Removed from your wishlist',
      description: product.name,
      image: product.images[0],
      action: added ? { label: 'View wishlist', to: '/wishlist' } : undefined,
    })
  }

  return (
    <>
      {isDraft && (
        <div className="bg-charcoal py-2.5 text-center text-xs tracking-wide text-ivory/85">
          Draft preview — this piece is hidden from shoppers and cannot be purchased.{' '}
          <Link to={`/admin/products/${product.id}`} className="underline underline-offset-4 hover:text-ivory">
            Edit in admin
          </Link>
        </div>
      )}
      <div className="container-luxe pt-6">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            dept ? { label: dept.name, to: `/collections/${dept.slug}` } : { label: 'Shop', to: '/shop' },
            { label: product.style, to: dept ? `/collections/${dept.slug}?style=${encodeURIComponent(product.style)}` : '/shop' },
            { label: product.name },
          ]}
        />
      </div>

      <section className="container-luxe grid gap-10 pt-8 pb-20 lg:grid-cols-12 lg:gap-14 xl:gap-20">
        {/* Gallery */}
        <div className="lg:col-span-7">
          {/* Mobile: swipe gallery */}
          <div className="-mx-5 sm:-mx-8 lg:hidden">
            <div
              className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
              onScroll={(e) => setImgIdx(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
            >
              {product.images.map((src, i) => (
                <button key={src + i} type="button" onClick={() => setLightbox(i)} className="w-full shrink-0 snap-center">
                  <img src={src} alt={`${product.name} — view ${i + 1}`} className="aspect-[4/5] w-full object-cover" />
                </button>
              ))}
            </div>
            <div className="mt-4 flex justify-center gap-2">
              {product.images.map((src, i) => (
                <span key={src + i} className={cx('h-px w-8 transition-colors', i === imgIdx ? 'bg-charcoal' : 'bg-greige')} />
              ))}
            </div>
          </div>

          {/* Desktop: thumbnails + zoom stage */}
          <div className="hidden gap-5 lg:flex">
            <div className="flex w-20 shrink-0 flex-col gap-3">
              {product.images.map((src, i) => (
                <button
                  key={src + i}
                  type="button"
                  onClick={() => setImgIdx(i)}
                  aria-label={`View image ${i + 1}`}
                  className={cx('overflow-hidden border transition-colors', i === imgIdx ? 'border-charcoal' : 'border-transparent opacity-70 hover:opacity-100')}
                >
                  <img src={src} alt="" className="aspect-[4/5] w-full object-cover" />
                </button>
              ))}
            </div>
            <div
              className="group relative flex-1 cursor-zoom-in overflow-hidden bg-ivory-2"
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect()
                setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 })
              }}
              onMouseLeave={() => setZoom(null)}
              onClick={() => setLightbox(imgIdx)}
            >
              <img
                key={imgIdx}
                src={product.images[imgIdx]}
                alt={product.name}
                className="aspect-[4/5] w-full animate-fade-in object-cover transition-transform duration-300 ease-out"
                style={zoom ? { transform: 'scale(1.9)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
              />
              <span className="pointer-events-none absolute right-4 bottom-4 flex items-center gap-2 bg-ivory/85 px-3 py-2 text-[10px] tracking-[0.22em] uppercase opacity-0 transition-opacity group-hover:opacity-100">
                <ZoomIn size={13} /> Click to enlarge
              </span>
            </div>
          </div>
        </div>

        {/* Purchase panel */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <div className="flex items-center gap-3">
              <p className="eyebrow">{product.style}</p>
              {product.badge && <span className="border border-bronze/50 px-2 py-0.5 text-[9px] tracking-[0.24em] text-bronze uppercase">{product.badge}</span>}
            </div>
            <h1 className="mt-4 font-display text-4xl leading-[1.05] font-light sm:text-5xl">{product.name}</h1>
            <div className="mt-4 flex items-center gap-4">
              <p className="text-lg">
                {onSale && <s className="mr-3 text-base text-stone">{formatPrice(product.compareAtPrice)}</s>}
                <span className={onSale ? 'text-bronze' : ''}>{formatPrice(product.price)}</span>
              </p>
              {product.reviews > 0 && (
                <a href="#reviews" className="flex items-center gap-2 text-xs text-taupe hover:text-charcoal">
                  <Stars rating={product.rating} /> {product.rating.toFixed(1)} ({product.reviews})
                </a>
              )}
            </div>
            <p className="mt-6 text-[15px] leading-relaxed text-charcoal/75">{product.description}</p>

            {/* Colour */}
            <div className="mt-8">
              <p className="text-[11px] tracking-[0.24em] uppercase">
                Colour: <span className="tracking-normal text-taupe normal-case">{selectedColor}</span>
              </p>
              <div className="mt-3 flex gap-3">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setColor(c.name)}
                    aria-label={c.name}
                    aria-pressed={selectedColor === c.name}
                    title={c.name}
                    className={cx(
                      'size-8 rounded-full ring-offset-[3px] ring-offset-ivory transition-all',
                      selectedColor === c.name ? 'ring-1 ring-charcoal' : 'ring-1 ring-black/10 hover:ring-stone',
                    )}
                    style={{ background: c.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Size */}
            <div className="mt-8">
              <div className="flex items-center justify-between">
                <p className="text-[11px] tracking-[0.24em] uppercase">
                  Size (EU){size && <span className="tracking-normal text-taupe normal-case">: {size}</span>}
                </p>
                <button type="button" onClick={() => setGuide(true)} className="flex items-center gap-1.5 text-xs text-taupe underline-offset-4 hover:text-charcoal hover:underline">
                  <Ruler size={13} strokeWidth={1.4} /> Size guide
                </button>
              </div>
              <div className={cx('mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6', sizeError && 'animate-[shake_0.4s_ease]')}>
                {sizes.map((s) => {
                  const qtyLeft = product.inventory[s] || 0
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={!qtyLeft}
                      onClick={() => {
                        setSize(s)
                        setSizeError(false)
                        setQty(1)
                      }}
                      aria-pressed={size === s}
                      className={cx(
                        'relative h-12 border text-sm transition-colors',
                        size === s ? 'border-charcoal bg-charcoal text-ivory' : 'border-greige bg-white hover:border-charcoal',
                        !qtyLeft && 'cursor-not-allowed bg-transparent text-stone line-through hover:border-greige',
                      )}
                    >
                      {s}
                      {qtyLeft > 0 && qtyLeft <= 2 && size !== s && <span className="absolute top-1 right-1 size-1.5 rounded-full bg-bronze" />}
                    </button>
                  )
                })}
              </div>
              <p className={cx('mt-3 min-h-5 text-xs', sizeError ? 'text-[#9b3b2f]' : available != null && available <= 3 ? 'text-bronze' : 'text-taupe')}>
                {sizeError
                  ? 'Please select your size.'
                  : allSoldOut
                    ? 'This style is currently sold out. Save it to your wishlist to be notified.'
                    : available != null
                      ? stockLabel(available).label + (available > 3 ? ' — ready to ship' : '')
                      : 'Dots indicate the last pairs in a size.'}
              </p>
            </div>

            <div className="mt-6 flex gap-3">
              <QuantityStepper value={qty} onChange={setQty} max={available || 1} />
              <button type="button" onClick={handleAdd} disabled={allSoldOut} className="btn btn-dark flex-1">
                {allSoldOut ? 'Sold out' : 'Add to bag'}
              </button>
              <button
                type="button"
                onClick={handleWish}
                aria-pressed={wished}
                aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
                className="grid size-12 shrink-0 place-items-center border border-greige bg-white transition-colors hover:border-charcoal"
              >
                <Heart size={18} strokeWidth={1.4} className={cx(wished && 'fill-charcoal')} />
              </button>
            </div>

            <ul className="mt-8 space-y-3 border-y border-greige py-6 text-sm text-charcoal/80">
              <li className="flex items-center gap-3">
                <Truck size={16} strokeWidth={1.3} className="text-bronze" /> Complimentary delivery in 3–5 business days
              </li>
              <li className="flex items-center gap-3">
                <RotateCcw size={16} strokeWidth={1.3} className="text-bronze" /> Free returns & exchanges within 30 days
              </li>
              <li className="flex items-center gap-3">
                <Gift size={16} strokeWidth={1.3} className="text-bronze" /> Presented in our signature keepsake box
              </li>
            </ul>

            <div>
              <AccordionItem title="Materials & construction" defaultOpen>
                <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
                  <dt className="text-taupe">Upper</dt>
                  <dd>{product.material}</dd>
                  <dt className="text-taupe">Sole</dt>
                  <dd>{product.sole}</dd>
                  <dt className="text-taupe">Origin</dt>
                  <dd>{product.origin}</dd>
                </dl>
                {product.details.length > 0 && (
                  <ul className="mt-4 list-disc space-y-1 pl-4">
                    {product.details.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                )}
              </AccordionItem>
              <AccordionItem title="Shipping & returns">
                Complimentary insured shipping on every order, with express and next-day options at checkout. Returns and exchanges are free
                within 30 days of delivery — simply use the prepaid label in your box.
              </AccordionItem>
              <AccordionItem title="Care">
                Rest your shoes for a day between wears and keep them on cedar shoe trees. Clean with a soft brush, nourish with a neutral cream
                every few weeks and protect suede with a water-repellent spray. Our atelier offers resoling and restoration for life.
              </AccordionItem>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews */}
      {product.reviews > 0 && (
        <section id="reviews" className="scroll-mt-28 border-t border-greige bg-white">
          <div className="container-luxe grid gap-12 py-20 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow">Client reviews</p>
              <p className="mt-5 font-display text-7xl font-light">{product.rating.toFixed(1)}</p>
              <Stars rating={product.rating} size={16} className="mt-2" />
              <p className="mt-3 text-sm text-taupe">Based on {product.reviews} verified reviews</p>
            </div>
            <div className="grid gap-10 sm:grid-cols-3 lg:col-span-8">
              {reviews.map(({ title, text, author, city, rating }) => (
                <Reveal key={author}>
                  <Stars rating={rating} />
                  <p className="mt-4 font-display text-xl">{title}</p>
                  <p className="mt-3 text-sm leading-relaxed text-charcoal/75">{text}</p>
                  <p className="mt-4 text-[10px] tracking-[0.22em] text-taupe uppercase">
                    {author} — {city}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="container-luxe py-20 lg:py-24">
          <h2 className="heading-md mb-10">You may also like</h2>
          <ProductRail products={related} />
        </section>
      )}

      {recent.length > 0 && (
        <section className="container-luxe border-t border-greige py-20">
          <h2 className="heading-md mb-10">Recently viewed</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {recent.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <Sheet open={guide} onClose={() => setGuide(false)} side="right" title="Size guide">
        <SheetHeader title="Size Guide" onClose={() => setGuide(false)} />
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <p className="text-sm leading-relaxed text-charcoal/75">
            Our {dept?.name?.toLowerCase() || ''} lasts fit true to size. If you are between sizes, we recommend the larger size for boots and the
            smaller for loafers, which relax with wear.
          </p>
          <table className="mt-6 w-full text-left text-sm">
            <thead>
              <tr className="border-b border-charcoal text-[10px] tracking-[0.22em] uppercase">
                <th className="py-3 font-normal">EU</th>
                <th className="py-3 font-normal">UK</th>
                <th className="py-3 font-normal">US</th>
                <th className="py-3 font-normal">Foot (cm)</th>
              </tr>
            </thead>
            <tbody>
              {(SIZE_CHART[product.department] || SIZE_CHART.men).map((row) => (
                <tr key={row[0]} className={cx('border-b border-greige', size === row[0] && 'bg-white font-normal')}>
                  {row.map((cell, i) => (
                    <td key={i} className="py-3">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-8 bg-ivory-2 p-5 text-sm leading-relaxed">
            <p className="font-display text-xl">How to measure</p>
            <p className="mt-2 text-charcoal/75">
              Stand on a sheet of paper and mark the tip of your longest toe and the back of your heel. Measure the distance in centimetres and
              compare with the chart.
            </p>
          </div>
          <Link to="/contact" onClick={() => setGuide(false)} className="link-under mt-8 inline-block">
            Ask a fitting specialist
          </Link>
        </div>
      </Sheet>

      <Lightbox images={product.images} index={lightbox} onClose={() => setLightbox(null)} onIndex={setLightbox} name={product.name} />
      <style>{'@keyframes shake{0%,100%{transform:none}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}'}</style>
    </>
  )
}
