import { useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Heart, LogOut, Package } from 'lucide-react'
import { useShop } from '../context/ShopContext'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import { EmptyState, Field } from '../components/ui/Primitives'
import { StatusPill } from './TrackOrder'
import { cx, formatDate, formatPrice } from '../utils/format'

export default function Account() {
  const { user, logout, wishlistProducts, login } = useShop()
  const { orders, customers, upsertCustomer } = useStore()
  const toast = useToast()
  const [tab, setTab] = useState('orders')
  const customer = user && customers.find((c) => c.email === user.email)
  const myOrders = useMemo(() => (user ? orders.filter((o) => o.customer.email.toLowerCase() === user.email) : []), [orders, user])
  const [profile, setProfile] = useState(() => ({
    name: customer?.name || user?.name || '',
    phone: customer?.phone || '',
    line1: customer?.address?.line1 || '',
    city: customer?.address?.city || '',
    postcode: customer?.address?.postcode || '',
    country: customer?.address?.country || '',
  }))

  if (!user) return <Navigate to="/login?next=/account" replace />

  const saveProfile = (e) => {
    e.preventDefault()
    upsertCustomer({
      email: user.email,
      name: profile.name,
      phone: profile.phone,
      address: { line1: profile.line1, city: profile.city, postcode: profile.postcode, country: profile.country },
    })
    login({ email: user.email, name: profile.name })
    toast({ title: 'Your details have been saved' })
  }

  const set = (k) => (e) => setProfile({ ...profile, [k]: e.target.value })
  const spent = myOrders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.total, 0)

  return (
    <section className="container-luxe py-12 lg:py-16">
      <div className="flex flex-col gap-6 border-b border-greige pb-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">My account</p>
          <h1 className="heading-lg mt-4">
            Good day, <em>{(customer?.name || user.name || '').split(' ')[0]}</em>
          </h1>
          <p className="mt-3 text-sm text-taupe">
            {customer?.tier || 'Classic'} client · Member since {formatDate(customer?.joined || user.since, { month: 'long', year: 'numeric' })}
          </p>
        </div>
        <button type="button" onClick={logout} className="flex items-center gap-2 self-start text-[11px] tracking-[0.24em] uppercase hover:text-bronze sm:self-auto">
          <LogOut size={14} /> Sign out
        </button>
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav className="flex gap-6 overflow-x-auto border-b border-greige lg:flex-col lg:gap-1 lg:border-0" aria-label="Account sections">
            {[
              ['orders', `Orders (${myOrders.length})`],
              ['profile', 'Profile & address'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={cx(
                  'shrink-0 py-3 text-left text-[11px] tracking-[0.24em] uppercase transition-colors lg:border-l-2 lg:pl-4',
                  tab === id ? 'border-charcoal text-charcoal' : 'border-transparent text-taupe hover:text-charcoal',
                )}
              >
                {label}
              </button>
            ))}
            <Link to="/wishlist" className="shrink-0 py-3 text-[11px] tracking-[0.24em] text-taupe uppercase hover:text-charcoal lg:border-l-2 lg:border-transparent lg:pl-4">
              Wishlist ({wishlistProducts.length})
            </Link>
            <Link to="/track-order" className="shrink-0 py-3 text-[11px] tracking-[0.24em] text-taupe uppercase hover:text-charcoal lg:border-l-2 lg:border-transparent lg:pl-4">
              Track an order
            </Link>
          </nav>
          <div className="mt-8 hidden grid-cols-2 gap-3 lg:grid">
            <div className="card-surface p-4">
              <p className="label">Orders</p>
              <p className="font-display text-3xl">{myOrders.length}</p>
            </div>
            <div className="card-surface p-4">
              <p className="label">Spent</p>
              <p className="font-display text-3xl">{formatPrice(spent)}</p>
            </div>
          </div>
        </aside>

        <div className="lg:col-span-9">
          {tab === 'orders' &&
            (myOrders.length === 0 ? (
              <EmptyState
                icon={Package}
                title="No orders yet"
                text="When you place an order it will appear here, with live tracking."
                action={
                  <Link to="/shop" className="btn btn-dark">
                    Start shopping
                  </Link>
                }
              />
            ) : (
              <ul className="space-y-5">
                {myOrders.map((o) => (
                  <li key={o.id} className="card-surface p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-greige pb-4">
                      <div>
                        <p className="font-display text-2xl">{o.id}</p>
                        <p className="text-xs text-taupe">Placed {formatDate(o.createdAt)} · {formatPrice(o.total)}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <StatusPill status={o.status} />
                        <Link to={`/track-order?order=${o.id}&email=${encodeURIComponent(o.customer.email)}`} className="link-under text-[10px]">
                          Track
                        </Link>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-4">
                      {o.items.map((it) => (
                        <Link key={`${it.productId}-${it.size}`} to={`/product/${it.slug}`} className="flex items-center gap-3">
                          <img src={it.image} alt="" className="h-16 w-13 object-cover" />
                          <span className="text-sm">
                            {it.name}
                            <span className="block text-xs text-taupe">EU {it.size} · ×{it.qty}</span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            ))}

          {tab === 'profile' && (
            <form onSubmit={saveProfile} className="card-surface grid gap-x-6 gap-y-7 p-6 sm:grid-cols-2 sm:p-8">
              <Field label="Full name" className="sm:col-span-2" htmlFor="ac-name">
                <input id="ac-name" className="field" value={profile.name} onChange={set('name')} />
              </Field>
              <Field label="Email" htmlFor="ac-email">
                <input id="ac-email" className="field text-taupe" value={user.email} readOnly />
              </Field>
              <Field label="Phone" htmlFor="ac-phone">
                <input id="ac-phone" className="field" value={profile.phone} onChange={set('phone')} />
              </Field>
              <Field label="Address" className="sm:col-span-2" htmlFor="ac-line1">
                <input id="ac-line1" className="field" value={profile.line1} onChange={set('line1')} />
              </Field>
              <Field label="City" htmlFor="ac-city">
                <input id="ac-city" className="field" value={profile.city} onChange={set('city')} />
              </Field>
              <Field label="Postcode" htmlFor="ac-post">
                <input id="ac-post" className="field" value={profile.postcode} onChange={set('postcode')} />
              </Field>
              <Field label="Country" className="sm:col-span-2" htmlFor="ac-country">
                <input id="ac-country" className="field" value={profile.country} onChange={set('country')} />
              </Field>
              <div className="flex items-center gap-4 sm:col-span-2">
                <button type="submit" className="btn btn-dark">
                  Save details
                </button>
                <Link to="/wishlist" className="flex items-center gap-2 text-sm text-taupe hover:text-charcoal">
                  <Heart size={14} /> {wishlistProducts.length} saved pieces
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
