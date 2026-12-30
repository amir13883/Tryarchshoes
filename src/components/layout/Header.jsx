import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowRight, Heart, Menu, Search, ShoppingBag, User, X, ChevronRight } from 'lucide-react'
import Logo from '../brand/Logo'
import Sheet from '../ui/Sheet'
import { useStore } from '../../context/StoreContext'
import { useShop } from '../../context/ShopContext'
import { inCategory, isLive } from '../../utils/catalog'
import { cx } from '../../utils/format'
import { responsive } from '../../utils/images'

function IconButton({ label, onClick, to, count, children, className = '' }) {
  const inner = (
    <>
      {children}
      {count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-bronze px-1 text-[9px] font-normal text-ivory">
          {count}
        </span>
      )}
    </>
  )
  const cls = cx('relative grid size-10 place-items-center text-charcoal transition-colors hover:text-bronze', className)
  return to ? (
    <Link to={to} aria-label={label} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type="button" onClick={onClick} aria-label={label} className={cls}>
      {inner}
    </button>
  )
}

export default function Header() {
  const { categories, products } = useStore()
  const { cartCount, wishlist, user, setCartOpen, setSearchOpen } = useShop()
  const [scrolled, setScrolled] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [mega, setMega] = useState(null)
  const closeTimer = useRef(null)
  const location = useLocation()

  useEffect(() => {
    setMobile(false)
    setMega(null)
  }, [location.pathname, location.search])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const live = useMemo(() => products.filter(isLive), [products])
  const nav = categories.filter((c) => c.visible)
  const departments = nav.filter((c) => c.type === 'department')
  const collections = nav.filter((c) => c.type === 'collection')

  const openMega = (key) => {
    clearTimeout(closeTimer.current)
    setMega(key)
  }
  const scheduleClose = () => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setMega(null), 160)
  }

  const activeDept = departments.find((d) => d.slug === mega)
  const megaData = useMemo(() => {
    if (!activeDept) return null
    const scoped = live.filter((p) => inCategory(p, activeDept))
    const styles = {}
    scoped.forEach((p) => (styles[p.style] = (styles[p.style] || 0) + 1))
    const featured = scoped.find((p) => p.featured) || scoped[0]
    const inCollections = collections.filter((c) => scoped.some((p) => p.collections.includes(c.slug)))
    return { styles: Object.entries(styles).sort((a, b) => b[1] - a[1]), featured, inCollections, count: scoped.length }
  }, [activeDept, live, collections])

  const navLink =
    'link-line flex h-full items-center text-[11px] tracking-[0.26em] uppercase transition-colors hover:text-bronze aria-[current=page]:text-charcoal'

  return (
    <>
      {/* service ledger: scrolls away, the header below stays */}
      <div className="bg-bottle text-ivory/85">
        <div className="container-luxe flex h-9 items-center justify-center gap-6 font-mono text-[11px] tracking-[0.04em] sm:justify-between">
          <span className="hidden sm:inline">Complimentary delivery · 30-day returns</span>
          <span>Hand-lasted · Goodyear welted · Lifetime resoling</span>
          <Link to="/contact#faq" className="hidden transition-colors hover:text-gold-light sm:inline">
            Find your size
          </Link>
        </div>
      </div>
      <header
        className={cx(
          'sticky top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-500',
          scrolled || mega ? 'border-greige bg-ivory/95 shadow-[0_14px_34px_-20px_rgba(60,44,26,0.45)] backdrop-blur-md' : 'border-transparent bg-ivory',
        )}
        onMouseLeave={scheduleClose}
      >
        <div
          className={cx(
            'container-luxe grid grid-cols-[1fr_auto_1fr] items-center transition-[height] duration-500 ease-luxe',
            scrolled ? 'h-16' : 'h-[76px] lg:h-[88px]',
          )}
        >
          {/* Left */}
          <div className="flex h-full items-center">
            <button type="button" className="-ml-2 grid size-10 place-items-center lg:hidden" aria-label="Open menu" onClick={() => setMobile(true)}>
              <Menu size={20} strokeWidth={1.4} />
            </button>
            <IconButton label="Search" onClick={() => setSearchOpen(true)} className="lg:hidden">
              <Search size={19} strokeWidth={1.4} />
            </IconButton>
            <nav className="hidden h-full items-center gap-8 lg:flex xl:gap-10" aria-label="Primary">
              {departments.map((d) => (
                <NavLink
                  key={d.id}
                  to={`/collections/${d.slug}`}
                  className={navLink}
                  onMouseEnter={() => openMega(d.slug)}
                  onFocus={() => openMega(d.slug)}
                >
                  {d.name}
                </NavLink>
              ))}
              {collections.length > 0 && (
                <button
                  type="button"
                  className={cx(navLink, mega === '__collections' && 'text-bronze')}
                  onMouseEnter={() => openMega('__collections')}
                  onFocus={() => openMega('__collections')}
                  onClick={() => setMega((m) => (m === '__collections' ? null : '__collections'))}
                  aria-expanded={mega === '__collections'}
                >
                  Collections
                </button>
              )}
            </nav>
          </div>

          {/* Logo */}
          <Link to="/" aria-label="TRIARCH — home" className="justify-self-center" onMouseEnter={scheduleClose}>
            <Logo />
          </Link>

          {/* Right */}
          <div className="flex h-full items-center justify-end gap-0.5 sm:gap-1" onMouseEnter={scheduleClose}>
            <NavLink to="/about" className={cx(navLink, 'mr-6 hidden xl:flex')}>
              Our Story
            </NavLink>
            <IconButton label="Search" onClick={() => setSearchOpen(true)} className="hidden lg:grid">
              <Search size={19} strokeWidth={1.4} />
            </IconButton>
            <IconButton label={user ? 'My account' : 'Sign in'} to={user ? '/account' : '/login'} className="hidden sm:grid">
              <User size={19} strokeWidth={1.4} />
            </IconButton>
            <IconButton label="Wishlist" to="/wishlist" count={wishlist.length} className="hidden sm:grid">
              <Heart size={19} strokeWidth={1.4} />
            </IconButton>
            <IconButton label="Shopping bag" onClick={() => setCartOpen(true)} count={cartCount}>
              <ShoppingBag size={19} strokeWidth={1.4} />
            </IconButton>
          </div>
        </div>

        {/* Mega menu */}
        <div
          className={cx(
            'absolute inset-x-0 top-full hidden border-b border-greige bg-ivory transition-all duration-500 ease-luxe lg:block',
            mega ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0',
          )}
          onMouseEnter={() => clearTimeout(closeTimer.current)}
        >
          {activeDept && megaData && (
            <div className="container-luxe grid grid-cols-12 gap-10 py-12">
              <div className="col-span-3">
                <p className="eyebrow mb-6">Shop by style</p>
                <ul className="space-y-3">
                  <li>
                    <Link to={`/collections/${activeDept.slug}`} className="font-display text-2xl transition-colors hover:text-bronze">
                      All {activeDept.name} <span className="text-sm text-stone">({megaData.count})</span>
                    </Link>
                  </li>
                  {megaData.styles.map(([style, n]) => (
                    <li key={style}>
                      <Link
                        to={`/collections/${activeDept.slug}?style=${encodeURIComponent(style)}`}
                        className="font-display text-2xl transition-colors hover:text-bronze"
                      >
                        {style}s <span className="text-sm text-stone">({n})</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="col-span-3">
                <p className="eyebrow mb-6">Edits</p>
                <ul className="space-y-3 text-sm">
                  {/* the admin's collections (New Arrivals, Summer, Winter…) that hold pieces from this department */}
                  {megaData.inCollections.map((c) => (
                    <li key={c.id}>
                      <Link to={`/collections/${c.slug}?dept=${activeDept.slug}`} className="link-line">
                        {c.name}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link to={`/collections/${activeDept.slug}?sort=rating`} className="link-line">
                      Most loved
                    </Link>
                  </li>
                  <li>
                    <Link to={`/collections/${activeDept.slug}?stock=1`} className="link-line">
                      Ready to ship
                    </Link>
                  </li>
                </ul>
              </div>
              <Link to={`/collections/${activeDept.slug}`} className="group col-span-3 block">
                <div className="aspect-[4/5] overflow-hidden bg-ivory-2">
                  <img {...responsive(activeDept.hero, '25vw')} alt="" className="size-full object-cover" />
                </div>
                <p className="mt-3 font-display text-xl">{activeDept.tagline}</p>
              </Link>
              {megaData.featured && (
                <Link to={`/product/${megaData.featured.slug}`} className="group col-span-3 block">
                  <div className="aspect-[4/5] overflow-hidden bg-ivory-2">
                    <img
                      src={megaData.featured.images[0]}
                      alt=""
                      className="size-full object-cover"
                    />
                  </div>
                  <p className="mt-3 font-display text-xl">{megaData.featured.name}</p>
                  <p className="text-xs text-taupe">The signature piece</p>
                </Link>
              )}
            </div>
          )}
          {mega === '__collections' && (
            <div className="container-luxe grid grid-cols-12 gap-8 py-12">
              <div className="col-span-3">
                <p className="eyebrow mb-6">The collections</p>
                <ul className="space-y-3">
                  {collections.map((c) => (
                    <li key={c.id}>
                      <Link to={`/collections/${c.slug}`} className="font-display text-3xl transition-colors hover:text-bronze">
                        {c.name}
                      </Link>
                    </li>
                  ))}
                  <li className="pt-4">
                    <Link to="/shop" className="link-under">
                      Shop all footwear
                    </Link>
                  </li>
                </ul>
              </div>
              {collections.slice(0, 3).map((c) => (
                <Link key={c.id} to={`/collections/${c.slug}`} className="group col-span-3 block">
                  <div className="aspect-[4/5] overflow-hidden bg-ivory-2">
                    <img {...responsive(c.hero, '25vw')} alt="" className="size-full object-cover" />
                  </div>
                  <p className="mt-3 font-display text-xl">{c.name}</p>
                  <p className="text-xs text-taupe">{c.tagline}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Mobile navigation */}
      <Sheet open={mobile} onClose={() => setMobile(false)} side="left" title="Menu">
        <div className="flex items-center justify-between border-b border-greige px-6 py-4">
          <Logo size="sm" />
          <button type="button" onClick={() => setMobile(false)} aria-label="Close menu" className="-mr-2 p-2">
            <X size={20} strokeWidth={1.4} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          <nav className="px-6 py-6" aria-label="Mobile">
            {[...departments, ...collections].map((c) => (
              <Link key={c.id} to={`/collections/${c.slug}`} className="group flex items-center gap-4 border-b border-greige/70 py-3.5">
                <img {...responsive(c.hero, '44px')} alt="" loading="lazy" className="h-14 w-11 object-cover" />
                <span className="flex-1 font-display text-2xl">{c.name}</span>
                <ChevronRight size={16} strokeWidth={1.2} className="text-stone" />
              </Link>
            ))}
            <Link to="/shop" className="flex items-center justify-between border-b border-greige/70 py-4 font-display text-2xl">
              Shop all <ArrowRight size={16} strokeWidth={1.2} />
            </Link>
          </nav>
          <div className="space-y-3.5 px-6 pb-8 text-[11px] tracking-[0.24em] uppercase">
            <Link to={user ? '/account' : '/login'} className="flex items-center gap-3">
              <User size={15} strokeWidth={1.4} /> {user ? 'My account' : 'Sign in / Register'}
            </Link>
            <Link to="/wishlist" className="flex items-center gap-3">
              <Heart size={15} strokeWidth={1.4} /> Wishlist ({wishlist.length})
            </Link>
            <Link to="/track-order" className="block pt-3 text-taupe">
              Track order
            </Link>
            <Link to="/about" className="block text-taupe">
              Our story
            </Link>
            <Link to="/contact" className="block text-taupe">
              Contact & boutiques
            </Link>
          </div>
        </div>
      </Sheet>
    </>
  )
}
