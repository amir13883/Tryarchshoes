import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check } from 'lucide-react'
import { LogoArtwork } from '../brand/Logo'
import { useStore } from '../../context/StoreContext'
import { isEmail } from '../../utils/format'

export default function Footer() {
  const { categories } = useStore()
  const [email, setEmail] = useState('')
  const [state, setState] = useState('idle')

  const subscribe = (e) => {
    e.preventDefault()
    if (!isEmail(email)) return setState('error')
    setState('done')
    setEmail('')
  }

  const visible = categories.filter((c) => c.visible)

  const columns = [
    {
      title: 'Shop',
      links: [
        // every visible department and collection (incl. New Arrivals), in the admin's order
        ...visible.map((c) => ({ label: c.name, to: `/collections/${c.slug}` })),
        { label: 'All footwear', to: '/shop' },
      ],
    },
    {
      title: 'Client Services',
      links: [
        { label: 'Contact us', to: '/contact' },
        { label: 'Track your order', to: '/track-order' },
        { label: 'Shipping & returns', to: '/contact#faq' },
        { label: 'Size guide', to: '/contact#faq' },
        { label: 'My account', to: '/account' },
      ],
    },
    {
      title: 'The House',
      links: [
        { label: 'Our story', to: '/about' },
        { label: 'Craftsmanship', to: '/about#craft' },
        { label: 'Boutiques', to: '/contact#boutiques' },
        { label: 'Wishlist', to: '/wishlist' },
      ],
    },
  ]

  return (
    <footer className="bg-charcoal text-ivory">
      <div className="container-luxe grid gap-14 border-b border-white/10 py-16 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-5">
          <LogoArtwork className="h-auto w-44 sm:w-52" />
          <p className="mt-8 max-w-sm text-sm leading-relaxed text-ivory/60">
            Fine footwear, handcrafted in small European ateliers since 1987. Made slowly, by hand, to be worn for a lifetime.
          </p>
        </div>
        <div className="lg:col-span-7">
          <p className="font-display text-3xl font-light sm:text-4xl">Join the House of TRIARCH</p>
          <p className="mt-3 max-w-md text-sm text-ivory/60">
            Private previews of new collections, atelier stories and invitations to client events.
          </p>
          <form onSubmit={subscribe} className="mt-8 flex max-w-lg items-center border-b border-ivory/40 focus-within:border-ivory" noValidate>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (state !== 'idle') setState('idle')
              }}
              placeholder="Your email address"
              aria-label="Email address"
              className="h-12 flex-1 bg-transparent text-sm text-ivory placeholder:text-ivory/40 focus:outline-none"
            />
            <button type="submit" aria-label="Subscribe" className="flex h-12 items-center gap-2 text-[11px] tracking-[0.26em] uppercase transition-colors hover:text-gold-light">
              Subscribe <ArrowRight size={14} />
            </button>
          </form>
          {state === 'done' && (
            <p className="mt-3 flex items-center gap-2 text-xs text-gold-light">
              <Check size={13} /> Thank you — welcome to the House.
            </p>
          )}
          {state === 'error' && <p className="mt-3 text-xs text-[#e4a08f]">Please enter a valid email address.</p>}
        </div>
      </div>

      <div className="container-luxe grid grid-cols-2 gap-10 py-14 sm:grid-cols-4">
        {columns.map((col) => (
          <div key={col.title}>
            <p className="mb-5 text-[10px] tracking-[0.3em] text-gold-light uppercase">{col.title}</p>
            <ul className="space-y-3 text-sm text-ivory/70">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="transition-colors hover:text-ivory">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <p className="mb-5 text-[10px] tracking-[0.3em] text-gold-light uppercase">Flagship</p>
          <address className="space-y-1 text-sm leading-relaxed text-ivory/70 not-italic">
            <p>Via della Spiga 22</p>
            <p>20121 Milan, Italy</p>
            <p className="pt-3">+39 02 7600 1987</p>
            <p>care@triarch.example</p>
          </address>
        </div>
      </div>

      <div className="container-luxe flex flex-col gap-4 border-t border-white/10 py-6 text-[11px] tracking-[0.16em] text-ivory/50 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} TRIARCH. All rights reserved.</p>
        <div className="flex flex-wrap gap-x-6 gap-y-2 uppercase">
          <a href="#instagram" className="hover:text-ivory">Instagram</a>
          <a href="#pinterest" className="hover:text-ivory">Pinterest</a>
          <a href="#youtube" className="hover:text-ivory">YouTube</a>
          <Link to="/contact#faq" className="hover:text-ivory">Privacy</Link>
          <Link to="/contact#faq" className="hover:text-ivory">Terms</Link>
        </div>
      </div>
    </footer>
  )
}
