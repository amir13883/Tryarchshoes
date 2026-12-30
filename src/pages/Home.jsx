import { useEffect, useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Gift, RotateCcw, ShieldCheck } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { Emblem } from '../components/brand/Logo'
import ProductRail from '../components/product/ProductRail'
import ProductCard from '../components/product/ProductCard'
import Reveal from '../components/ui/Reveal'
import Surface from '../components/ui/Surface'
import { SectionHeading } from '../components/ui/Primitives'
import { inCategory, isLive, sortProducts } from '../utils/catalog'
import { FEATURED_IDS } from '../data/categories'
import { editorial, responsive } from '../utils/images'

const HERO_IMAGE = editorial('hero-brown-oxford')

/**
 * Pointer depth: the photograph drifts a few pixels against the cursor and the copy drifts with it,
 * so the hero reads as layered space. Off on touch screens and when the visitor prefers reduced motion.
 */
function useDepth() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--px', x.toFixed(3))
        el.style.setProperty('--py', y.toFixed(3))
      })
    }
    const onLeave = () => {
      el.style.setProperty('--px', '0')
      el.style.setProperty('--py', '0')
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [])
  return ref
}

/** Full-bleed hero: a burnished brown cap-toe oxford on the right, copy set over a deep shade on the left. */
function Hero() {
  const ref = useDepth()
  return (
    <section ref={ref} className="depth relative isolate overflow-hidden bg-ink text-ivory" aria-label="Premium Shoes for a Greater You">
      <img
        {...responsive(HERO_IMAGE)}
        alt="Burnished brown cap-toe oxford with hand-stitched broguing"
        fetchPriority="high"
        decoding="async"
        className="depth-far absolute inset-0 -z-10 size-full animate-fade-in object-cover object-[72%_55%]"
      />
      {/* shadow side: keeps the copy legible without veiling the leather */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/70 to-ink/25 lg:bg-gradient-to-r lg:from-ink/95 lg:from-15% lg:via-ink/65 lg:via-45% lg:to-ink/5" />

      <div className="container-luxe depth-near flex min-h-[calc(100svh-76px)] flex-col justify-end pt-40 pb-12 lg:min-h-[calc(100svh-88px)] lg:justify-center lg:pb-16">
        <div className="max-w-[40rem]">
          <h1 className="animate-fade-up font-display text-[46px] leading-[1.0] font-light tracking-[-0.015em] [animation-delay:90ms] sm:text-7xl xl:text-[92px]">
            Premium Shoes
            <br />
            <em className="font-light">for a Greater You</em>
          </h1>
          <p className="mt-6 max-w-md animate-fade-up text-[15px] leading-relaxed text-ivory/75 [animation-delay:180ms]">
            Timeless design, unmatched comfort. Cut on our own lasts, stitched and burnished by hand, and made to be resoled for decades.
          </p>
          <div className="mt-10 flex animate-fade-up flex-wrap items-center gap-x-8 gap-y-5 [animation-delay:260ms]">
            <Link to="/shop" className="btn btn-light h-14 px-10">
              Shop Now
              <ArrowRight size={17} strokeWidth={1.3} />
            </Link>
          </div>
        </div>

        {/* the house promises, set as a ledger line */}
        <dl className="mt-16 hidden max-w-3xl grid-cols-3 border-t border-ivory/20 pt-6 sm:grid lg:mt-24">
          {[
            ['Construction', 'Goodyear welted'],
            ['Finish', 'Burnished by hand'],
            ['Aftercare', 'Lifetime resoling'],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="numero-light text-ivory/50">{k}</dt>
              <dd className="mt-1.5 font-display text-xl font-light">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export default function Home() {
  const { products, categories } = useStore()
  const live = useMemo(() => products.filter(isLive), [products])
  // visible categories by stable id: sections for a hidden or deleted category simply don't render
  const byId = useMemo(() => Object.fromEntries(categories.filter((c) => c.visible).map((c) => [c.id, c])), [categories])
  const newCat = byId[FEATURED_IDS.newArrivals]
  const summer = byId[FEATURED_IDS.summer]
  const winter = byId[FEATURED_IDS.winter]
  const newest = useMemo(() => (newCat ? sortProducts(live.filter((p) => inCategory(p, newCat)), 'newest').slice(0, 10) : []), [live, newCat])
  const signatures = useMemo(() => live.filter((p) => p.featured).slice(0, 4), [live])
  const departments = categories.filter((c) => c.type === 'department' && c.visible)
  const summerPicks = useMemo(() => (summer ? live.filter((p) => inCategory(p, summer)).slice(0, 3) : []), [live, summer])

  return (
    <>
      <Hero />

      {/* Departments — three full-height panels; the one under the pointer opens wider */}
      {departments.length > 0 && (
        <section aria-labelledby="departments-title">
          <div className="container-luxe py-20 lg:py-24">
            <Reveal>
              <SectionHeading eyebrow="The Collections" title={<span id="departments-title">Crafted for <em>every</em> step</span>} />
              <span className="rule mt-8" aria-hidden="true" />
            </Reveal>
          </div>
          <div className="grid gap-px bg-ink sm:grid-cols-2 lg:flex lg:h-[84vh] lg:max-h-[880px] lg:min-h-[560px]">
            {departments.slice(0, 3).map((d, i) => (
              <Link
                key={d.id}
                to={`/collections/${d.slug}`}
                className="group relative block h-[118vw] max-h-[640px] overflow-hidden sm:h-[64vw] sm:last:col-span-2 lg:h-auto lg:max-h-none lg:flex-1 lg:basis-0 lg:transition-[flex-grow] lg:duration-1000 lg:ease-luxe lg:hover:grow-[1.65] lg:focus-visible:grow-[1.65]"
              >
                <img
                  {...responsive(d.hero, '(min-width: 1024px) 55vw, (min-width: 640px) 50vw, 100vw')}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="zoom-soft absolute inset-0 size-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/15 to-transparent" />
                <div className="absolute inset-x-6 bottom-8 text-ivory sm:inset-x-8 lg:inset-x-10 lg:bottom-12">
                  <p className="numero-light">N° {String(i + 1).padStart(2, '0')}</p>
                  <h3 className="mt-2 font-display text-5xl font-light lg:text-6xl">{d.name}</h3>
                  <p className="mt-2 max-w-xs text-sm text-ivory/75">{d.tagline}</p>
                  <span className="mt-6 inline-flex items-center gap-3 border-b border-ivory/60 pb-1 text-[11px] tracking-[0.28em] uppercase">
                    Shop {d.name}
                    <ArrowRight size={14} strokeWidth={1.4} className="nudge" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* New arrivals — the admin-managed New Arrivals collection */}
      {newest.length > 0 && (
        <section className="bg-white py-24 lg:py-28">
          <div className="container-luxe">
            <Reveal>
              <SectionHeading
                eyebrow={newCat.tagline || 'Just arrived'}
                title={newCat.name}
                action={
                  <Link to={`/collections/${newCat.slug}`} className="link-under self-start sm:self-auto">
                    View all
                  </Link>
                }
              />
            </Reveal>
            <div className="mt-12">
              <ProductRail products={newest} />
            </div>
          </div>
        </section>
      )}

      {/* Winter editorial */}
      {winter && (
        <section className="container-luxe py-24 lg:py-36">
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-7">
              <Surface as={Link} to={`/collections/${winter.slug}`} className="group block overflow-hidden">
                <img
                  {...responsive(winter.hero, '(min-width: 1024px) 58vw, 100vw')}
                  alt="Black leather Chelsea boots in low winter light on dark oak"
                  loading="lazy"
                  decoding="async"
                  className="zoom-soft aspect-[4/5] w-full object-cover"
                />
              </Surface>
            </Reveal>
            <div className="lg:col-span-5 lg:pt-24">
              <Reveal>
                <p className="numero">N° 012 · Editorial</p>
                <h2 className="heading-lg mt-5">
                  The Winter <em>Edit</em>
                </h2>
                <span className="rule mt-7" aria-hidden="true" />
                <p className="mt-7 max-w-md text-[15px] leading-relaxed text-charcoal/75">
                  Country boots in waxed calf. Heeled ankle boots in croc-embossed leather. Pieces designed for frost-bright mornings and
                  candle-lit evenings — and built to return season after season.
                </p>
                <Link to={`/collections/${winter.slug}`} className="btn btn-dark mt-9">
                  Shop the edit
                </Link>
              </Reveal>
              <Reveal delay={150} className="mt-14 grid grid-cols-2 gap-5">
                <img
                  {...responsive(editorial('winter-croc-bootie'), '(min-width: 1024px) 20vw, 50vw')}
                  alt="Dark brown heeled ankle boot with croc-embossed heel"
                  loading="lazy"
                  className="shadow-depth aspect-[3/4] w-full object-cover"
                />
                <img
                  {...responsive(editorial('winter-rugged-boots'), '(min-width: 1024px) 20vw, 50vw')}
                  alt="Weathered tan leather lace-up boots"
                  loading="lazy"
                  className="shadow-depth mt-16 aspect-[3/4] w-full object-cover object-[60%_50%]"
                />
              </Reveal>
            </div>
          </div>
        </section>
      )}

      {/* Brand statement */}
      <section className="bg-bottle py-24 text-ivory lg:py-32">
        <Reveal className="container-luxe flex flex-col items-center text-center">
          <Emblem className="animate-float h-12 w-auto drop-shadow-[0_10px_14px_rgba(0,0,0,0.35)]" />
          <blockquote className="mt-10 max-w-4xl font-display text-3xl leading-[1.2] font-light sm:text-4xl lg:text-5xl">
            “A shoe should be made slowly, by hand, by people who care — and then worn for a lifetime.”
          </blockquote>
          <p className="numero-light mt-8">Elena Varga — Creative Director</p>
          <Link to="/about" className="link-under mt-10 text-ivory hover:text-gold-light">
            Discover our story
          </Link>
        </Reveal>
      </section>

      {/* Signatures */}
      {signatures.length > 0 && (
        <section className="container-luxe py-24 lg:py-32">
          <Reveal>
            <SectionHeading
              eyebrow="The House Signatures"
              title="Pieces We Are Known For"
              action={
                <Link to="/shop?sort=rating" className="link-under self-start sm:self-auto">
                  Shop bestsellers
                </Link>
              }
            />
          </Reveal>
          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
            {signatures.map((p, i) => (
              <Reveal key={p.id} delay={i * 90}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Summer split */}
      {summer && (
        <section className="grid bg-charcoal text-ivory lg:grid-cols-2">
          <div className="flex flex-col justify-center px-5 py-20 sm:px-10 lg:px-16 xl:px-24">
            <Reveal>
              <p className="numero-light">{summer.tagline}</p>
              <h2 className="heading-lg mt-5">
                The {summer.name} <em>Collection</em>
              </h2>
              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ivory/70">{summer.description}</p>
            </Reveal>
            {summerPicks.length > 0 && (
              <Reveal delay={120} className="mt-10 grid max-w-lg grid-cols-3 gap-4">
                {summerPicks.map((p) => (
                  <Link key={p.id} to={`/product/${p.slug}`} className="group">
                    <div className="aspect-[4/5] overflow-hidden shadow-[0_18px_34px_-14px_rgba(0,0,0,0.7)]">
                      <img src={p.images[0]} alt={p.name} loading="lazy" decoding="async" className="zoom-soft size-full object-cover" />
                    </div>
                    <p className="mt-2 font-display text-base leading-tight text-ivory/90">{p.name}</p>
                  </Link>
                ))}
              </Reveal>
            )}
            <Reveal delay={200}>
              <Link to={`/collections/${summer.slug}`} className="btn btn-outline-light mt-10">
                Explore the collection
              </Link>
            </Reveal>
          </div>
          <div className="relative min-h-[520px] overflow-hidden lg:min-h-[760px]">
            <img {...responsive(summer.hero, '(min-width: 1024px) 50vw, 100vw')} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
          </div>
        </section>
      )}

      {/* The atelier — full-bleed workshop photograph, craft steps set in its shadow */}
      <section className="relative isolate overflow-hidden bg-ink text-ivory">
        <img
          {...responsive(editorial('atelier-lasts'))}
          alt="A shoemaker at his bench behind a row of wooden lasts"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 -z-10 size-full object-cover object-[62%_50%]"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/70 to-ink/20 lg:bg-gradient-to-r lg:from-ink/95 lg:via-ink/70 lg:to-transparent" />
        <div className="container-luxe grid gap-14 py-28 lg:grid-cols-12 lg:py-40">
          <Reveal className="lg:col-span-5">
            <p className="numero-light">The Atelier</p>
            <h2 className="heading-lg mt-5">
              Over two hundred steps.
              <br />
              <em>Not one rushed.</em>
            </h2>
            <span className="rule mt-8" aria-hidden="true" />
            <p className="mt-8 max-w-md text-[15px] leading-relaxed text-ivory/75">
              Each pair passes through the hands of more than twenty artisans before it leaves our atelier. We would rather make fewer shoes,
              better.
            </p>
            <ol className="mt-12 space-y-7">
              {[
                ['Selected hides', 'Full-grain calf from family-run tanneries in Italy and France, chosen hide by hide.'],
                ['Hand-lasted', 'Uppers are pulled over wooden lasts by hand and left to rest, so the shoe remembers its shape.'],
                ['Goodyear welted', 'A welt stitched through insole, upper and sole — flexible, durable and resoleable for decades.'],
                ['Patinated by hand', 'Colour built up in thin layers of cream and wax, burnished until it glows from within.'],
              ].map(([title, text], i) => (
                <li key={title} className="grid grid-cols-[3.5rem_1fr] gap-4 border-t border-ivory/15 pt-6">
                  <span className="numero-light pt-1.5">N° {String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="font-display text-2xl font-light">{title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ivory/65">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link to="/about#craft" className="link-under mt-12 inline-block text-ivory hover:text-gold-light">
              Inside the atelier
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Services */}
      <section className="border-t border-greige bg-white">
        <div className="container-luxe grid gap-y-10 py-14 sm:grid-cols-3">
          {[
            [RotateCcw, '30-day returns', 'Easy, prepaid and insured'],
            [ShieldCheck, 'Lifetime care', 'Resoling & restoration service'],
            [Gift, 'Signature packaging', 'Presented in our keepsake box'],
          ].map(([Icon, title, text]) => (
            <div key={title} className="flex flex-col items-center px-3 text-center">
              <span className="coin size-16">
                <Icon size={22} strokeWidth={1.1} className="text-bronze" />
              </span>
              <p className="mt-5 text-[11px] tracking-[0.24em] uppercase">{title}</p>
              <p className="mt-1.5 text-xs text-taupe">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
