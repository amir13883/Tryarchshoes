import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Boxes, ClipboardList, ExternalLink, LayoutDashboard, Layers, Menu, Package, RefreshCw, Search, Users, X } from 'lucide-react'
import { LogoArtwork } from '../components/brand/Logo'
import Sheet from '../components/ui/Sheet'
import { ConfirmDialog } from './ui'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import { cx } from '../utils/format'

function SidebarContent({ onNavigate }) {
  const { orders, products, resetDemoData } = useStore()
  const toast = useToast()
  const [confirm, setConfirm] = useState(false)
  const pending = orders.filter((o) => o.status === 'Placed' || o.status === 'Processing').length
  // same rule as Inventory's "Needs attention" filter: any size at 2 pairs or fewer
  const lowStock = products.filter((p) => Object.values(p.inventory).some((q) => q <= 2)).length

  const nav = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/products', label: 'Products', icon: Package },
    { to: '/admin/categories', label: 'Categories & Collections', icon: Layers },
    { to: '/admin/inventory', label: 'Inventory', icon: Boxes, badge: lowStock },
    { to: '/admin/orders', label: 'Orders', icon: ClipboardList, badge: pending },
    { to: '/admin/customers', label: 'Customers', icon: Users },
  ]

  return (
    <div className="flex h-full flex-col bg-charcoal text-ivory">
      <div className="px-7 pt-8 pb-6">
        <Link to="/admin" onClick={onNavigate} className="block">
          <LogoArtwork className="w-32" />
        </Link>
        <p className="mt-4 text-[10px] tracking-[0.32em] text-gold-light/80 uppercase">Atelier Console</p>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3" aria-label="Admin">
        {nav.map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cx(
                'flex items-center gap-3 px-4 py-3 text-[13px] transition-colors',
                isActive ? 'bg-white/[0.08] text-ivory' : 'text-ivory/60 hover:bg-white/[0.04] hover:text-ivory',
              )
            }
          >
            <Icon size={17} strokeWidth={1.4} />
            <span className="flex-1">{label}</span>
            {badge > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold/90 px-1.5 text-[10px] text-ink">{badge}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="space-y-1 border-t border-white/10 p-3">
        <Link to="/" target="_blank" className="flex items-center gap-3 px-4 py-2.5 text-[13px] text-ivory/60 hover:text-ivory">
          <ExternalLink size={16} strokeWidth={1.4} /> View storefront
        </Link>
        <button type="button" onClick={() => setConfirm(true)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[13px] text-ivory/60 hover:text-ivory">
          <RefreshCw size={16} strokeWidth={1.4} /> Reset demo data
        </button>
      </div>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Reset all demo data?"
        text="Products, categories, inventory, orders and customers will return to the original catalogue. Your edits will be lost."
        confirmLabel="Reset data"
        onConfirm={() => {
          resetDemoData()
          toast({ title: 'Demo data restored' })
        }}
      />
    </div>
  )
}

const TITLES = {
  '/admin': 'Dashboard',
  '/admin/products': 'Products',
  '/admin/products/new': 'New product',
  '/admin/categories': 'Categories & Collections',
  '/admin/inventory': 'Inventory',
  '/admin/orders': 'Orders',
  '/admin/customers': 'Customers',
}

export default function AdminLayout() {
  const [mobile, setMobile] = useState(false)
  const [q, setQ] = useState('')
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    document.title = 'Atelier Console — TRIARCH'
    return () => {
      document.title = 'TRIARCH — Fine European Footwear'
    }
  }, [])
  useEffect(() => {
    window.scrollTo(0, 0)
    setMobile(false)
  }, [pathname])

  const title = TITLES[pathname] || (pathname.startsWith('/admin/products/') ? 'Edit product' : 'Admin')

  const search = (e) => {
    e.preventDefault()
    const term = q.trim()
    if (!term) return
    navigate(/^tr-\d/i.test(term) ? `/admin/orders?q=${encodeURIComponent(term)}` : `/admin/products?q=${encodeURIComponent(term)}`)
    setQ('')
  }

  return (
    <div className="min-h-screen bg-ivory">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        <SidebarContent />
      </aside>
      <Sheet open={mobile} onClose={() => setMobile(false)} side="left" title="Admin menu">
        <div className="relative h-full">
          <button type="button" onClick={() => setMobile(false)} aria-label="Close menu" className="absolute top-6 right-5 z-10 text-ivory">
            <X size={20} />
          </button>
          <SidebarContent onNavigate={() => setMobile(false)} />
        </div>
      </Sheet>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-greige bg-ivory/90 backdrop-blur-md">
          <div className="flex h-16 items-center gap-4 px-5 sm:px-8">
            <button type="button" className="-ml-2 p-2 lg:hidden" aria-label="Open admin menu" onClick={() => setMobile(true)}>
              <Menu size={20} strokeWidth={1.4} />
            </button>
            <p className="hidden text-[11px] tracking-[0.24em] text-taupe uppercase sm:block">
              Admin <span className="mx-2 text-stone">/</span>
              <span className="text-charcoal">{title}</span>
            </p>
            <form onSubmit={search} className="ml-auto flex w-full max-w-xs items-center gap-2 border border-greige bg-white px-3">
              <Search size={14} className="text-stone" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search products or TR- order…"
                aria-label="Search admin"
                className="h-9 w-full bg-transparent text-sm placeholder:text-stone focus:outline-none"
              />
            </form>
            <div className="hidden items-center gap-3 sm:flex">
              <span className="grid size-9 place-items-center rounded-full bg-charcoal font-brand text-xs text-gold-light">AD</span>
              <div className="hidden leading-tight xl:block">
                <p className="text-sm">Atelier Admin</p>
                <p className="text-[11px] text-taupe">admin@triarch.example</p>
              </div>
            </div>
          </div>
        </header>
        <main className="animate-fade-in px-5 py-8 sm:px-8 lg:py-10" key={pathname}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
