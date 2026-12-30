import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, CreditCard, Lock, ShoppingBag } from 'lucide-react'
import { useShop } from '../context/ShopContext'
import { useStore } from '../context/StoreContext'
import Logo from '../components/brand/Logo'
import { EmptyState, Field } from '../components/ui/Primitives'
import { PromoForm } from './Cart'
import { SHIPPING_METHODS } from '../data/orders'
import { cx, formatPrice, isEmail } from '../utils/format'

const COUNTRIES = ['United States', 'United Kingdom', 'France', 'Germany', 'Italy', 'Spain', 'Switzerland', 'Sweden', 'Netherlands', 'Japan', 'United Arab Emirates', 'Canada', 'Australia']

const formatCard = (v) =>
  v
    .replace(/\D/g, '')
    .slice(0, 19)
    .replace(/(.{4})/g, '$1 ')
    .trim()
const formatExpiry = (v) => {
  const d = v.replace(/\D/g, '').slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}
function luhn(num) {
  const digits = num.replace(/\D/g, '')
  let sum = 0
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i])
    if (i % 2) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
  }
  return digits.length >= 13 && sum % 10 === 0
}
function cardBrand(num) {
  const n = num.replace(/\D/g, '')
  if (/^4/.test(n)) return 'Visa'
  if (/^(5[1-5]|2[2-7])/.test(n)) return 'Mastercard'
  if (/^3[47]/.test(n)) return 'Amex'
  return 'Card'
}

function StepHeader({ n, title, done, active, onEdit, summary }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-start gap-4">
        <span
          className={cx(
            'grid size-8 shrink-0 place-items-center rounded-full border text-xs transition-colors',
            done ? 'border-charcoal bg-charcoal text-ivory' : active ? 'border-charcoal' : 'border-greige text-stone',
          )}
        >
          {done ? <Check size={14} /> : n}
        </span>
        <div>
          <h2 className={cx('font-display text-2xl font-light sm:text-3xl', !active && !done && 'text-stone')}>{title}</h2>
          {done && !active && summary && <div className="mt-2 text-sm leading-relaxed text-taupe">{summary}</div>}
        </div>
      </div>
      {done && !active && (
        <button type="button" onClick={onEdit} className="link-under shrink-0 text-[10px]">
          Edit
        </button>
      )}
    </div>
  )
}

export default function Checkout() {
  const { purchasableItems, cartItems, subtotal, discount, promoCode, clearCart, user } = useShop()
  const { customers, placeOrder } = useStore()
  const navigate = useNavigate()
  const known = user && customers.find((c) => c.email === user.email)

  const [step, setStep] = useState(1)
  const [maxStep, setMaxStep] = useState(1)
  const [processing, setProcessing] = useState(false)
  const [errors, setErrors] = useState({})
  const [info, setInfo] = useState(() => {
    const [first = '', ...rest] = (known?.name || user?.name || '').split(' ')
    return {
      email: user?.email || '',
      firstName: first,
      lastName: rest.join(' '),
      phone: known?.phone || '',
      line1: known?.address?.line1 || '',
      line2: '',
      city: known?.address?.city || '',
      postcode: known?.address?.postcode || '',
      country: known?.address?.country || 'United States',
      newsletter: true,
    }
  })
  const [method, setMethod] = useState(SHIPPING_METHODS[0].id)
  const [payType, setPayType] = useState('card')
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvc: '' })

  useEffect(() => {
    document.title = 'Secure checkout — TRIARCH'
    return () => {
      document.title = 'TRIARCH — Fine European Footwear'
    }
  }, [])

  const shipping = SHIPPING_METHODS.find((m) => m.id === method)
  const total = subtotal - discount + shipping.price
  const soldOutLines = useMemo(() => cartItems.filter((l) => l.soldOut), [cartItems])

  const set = (key) => (e) => setInfo((s) => ({ ...s, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const setC = (key, fmt) => (e) => setCard((s) => ({ ...s, [key]: fmt ? fmt(e.target.value) : e.target.value }))

  const validateInfo = () => {
    const e = {}
    if (!isEmail(info.email)) e.email = 'Enter a valid email address.'
    if (!info.firstName.trim()) e.firstName = 'Required.'
    if (!info.lastName.trim()) e.lastName = 'Required.'
    if (info.phone.replace(/\D/g, '').length < 7) e.phone = 'Enter a valid phone number.'
    if (!info.line1.trim()) e.line1 = 'Required.'
    if (!info.city.trim()) e.city = 'Required.'
    if (!info.postcode.trim()) e.postcode = 'Required.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const validatePayment = () => {
    if (payType !== 'card') return true
    const e = {}
    if (!luhn(card.number)) e.number = 'Enter a valid card number (test: 4242 4242 4242 4242).'
    if (!card.name.trim()) e.name = 'Name as it appears on the card.'
    const [mm, yy] = card.expiry.split('/')
    const exp = mm && yy ? new Date(2000 + Number(yy), Number(mm)) : null
    if (!exp || Number(mm) < 1 || Number(mm) > 12 || exp < new Date()) e.expiry = 'Enter a valid future date (MM/YY).'
    if (!/^\d{3,4}$/.test(card.cvc)) e.cvc = '3–4 digits.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const go = (n) => {
    setStep(n)
    setMaxStep((m) => Math.max(m, n))
    setErrors({})
    setTimeout(() => document.getElementById(`step-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
  }

  const placeOrderNow = () => {
    if (!validatePayment()) return
    setProcessing(true)
    setTimeout(() => {
      const order = placeOrder({
        customer: {
          name: `${info.firstName.trim()} ${info.lastName.trim()}`,
          email: info.email.trim().toLowerCase(),
          phone: info.phone.trim(),
        },
        shippingAddress: {
          line1: [info.line1, info.line2].filter(Boolean).join(', '),
          city: info.city,
          postcode: info.postcode,
          country: info.country,
        },
        shippingMethod: shipping.name,
        items: purchasableItems.map((l) => ({
          productId: l.productId,
          slug: l.product.slug,
          name: l.product.name,
          image: l.product.images[0],
          price: l.product.price,
          size: l.size,
          color: l.color,
          qty: l.qty,
        })),
        subtotal,
        discount,
        shipping: shipping.price,
        total,
        promoCode,
        payment:
          payType === 'card'
            ? `${cardBrand(card.number)} •••• ${card.number.replace(/\D/g, '').slice(-4)}`
            : payType === 'paypal'
              ? 'PayPal'
              : 'Apple Pay',
      })
      clearCart()
      navigate(`/order-confirmation/${order.id}`, { replace: true })
    }, 1400)
  }

  if (purchasableItems.length === 0 && !processing) {
    return (
      <div className="container-luxe py-16">
        <EmptyState
          icon={ShoppingBag}
          title={soldOutLines.length ? 'Items in your bag are sold out' : 'Your bag is empty'}
          text="Add a pair to your bag to begin checkout."
          action={
            <Link to={soldOutLines.length ? '/cart' : '/shop'} className="btn btn-dark">
              {soldOutLines.length ? 'Review your bag' : 'Discover the collection'}
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="bg-ivory">
      <div className="container-luxe flex items-center justify-between border-b border-greige py-5">
        <Link to="/cart" className="text-[11px] tracking-[0.24em] uppercase hover:text-bronze">
          ← Back to bag
        </Link>
        <span className="flex items-center gap-2 text-[11px] tracking-[0.24em] text-taupe uppercase">
          <Lock size={13} /> Secure checkout
        </span>
      </div>

      <div className="container-luxe grid gap-12 py-12 lg:grid-cols-12 lg:gap-16">
        <div className="space-y-6 lg:col-span-7">
          {soldOutLines.length > 0 && (
            <p className="border border-[#9b3b2f]/30 bg-white p-4 text-sm text-[#9b3b2f]">
              {soldOutLines.length} item(s) in your bag sold out and will not be included in this order.
            </p>
          )}

          {/* Step 1 */}
          <section id="step-1" className="card-surface scroll-mt-28 p-6 sm:p-8">
            <StepHeader
              n={1}
              title="Contact & delivery"
              active={step === 1}
              done={maxStep > 1}
              onEdit={() => go(1)}
              summary={
                <>
                  {info.firstName} {info.lastName} · {info.email}
                  <br />
                  {info.line1}, {info.city} {info.postcode}, {info.country}
                </>
              }
            />
            {step === 1 && (
              <form
                className="mt-8 grid animate-fade-in gap-x-6 gap-y-6 sm:grid-cols-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (validateInfo()) go(2)
                }}
                noValidate
              >
                <Field label="Email" error={errors.email} className="sm:col-span-2" htmlFor="co-email">
                  <input id="co-email" type="email" autoComplete="email" className="field" value={info.email} onChange={set('email')} />
                </Field>
                {!user && (
                  <p className="-mt-3 text-xs text-taupe sm:col-span-2">
                    Have an account?{' '}
                    <Link to="/login?next=/checkout" className="underline underline-offset-4">
                      Sign in
                    </Link>{' '}
                    for faster checkout.
                  </p>
                )}
                <Field label="First name" error={errors.firstName} htmlFor="co-first">
                  <input id="co-first" autoComplete="given-name" className="field" value={info.firstName} onChange={set('firstName')} />
                </Field>
                <Field label="Last name" error={errors.lastName} htmlFor="co-last">
                  <input id="co-last" autoComplete="family-name" className="field" value={info.lastName} onChange={set('lastName')} />
                </Field>
                <Field label="Address" error={errors.line1} className="sm:col-span-2" htmlFor="co-line1">
                  <input id="co-line1" autoComplete="address-line1" className="field" value={info.line1} onChange={set('line1')} />
                </Field>
                <Field label="Apartment, suite (optional)" className="sm:col-span-2" htmlFor="co-line2">
                  <input id="co-line2" autoComplete="address-line2" className="field" value={info.line2} onChange={set('line2')} />
                </Field>
                <Field label="City" error={errors.city} htmlFor="co-city">
                  <input id="co-city" autoComplete="address-level2" className="field" value={info.city} onChange={set('city')} />
                </Field>
                <Field label="Postcode" error={errors.postcode} htmlFor="co-post">
                  <input id="co-post" autoComplete="postal-code" className="field" value={info.postcode} onChange={set('postcode')} />
                </Field>
                <Field label="Country" htmlFor="co-country">
                  <select id="co-country" autoComplete="country-name" className="field cursor-pointer" value={info.country} onChange={set('country')}>
                    {COUNTRIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Phone" error={errors.phone} htmlFor="co-phone">
                  <input id="co-phone" type="tel" autoComplete="tel" className="field" value={info.phone} onChange={set('phone')} />
                </Field>
                <label className="flex cursor-pointer items-center gap-3 text-sm text-charcoal/80 sm:col-span-2">
                  <input type="checkbox" checked={info.newsletter} onChange={set('newsletter')} className="size-4 accent-charcoal" />
                  Keep me informed of new collections and private events
                </label>
                <div className="sm:col-span-2">
                  <button type="submit" className="btn btn-dark w-full sm:w-auto">
                    Continue to delivery
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Step 2 */}
          <section id="step-2" className="card-surface scroll-mt-28 p-6 sm:p-8">
            <StepHeader
              n={2}
              title="Delivery method"
              active={step === 2}
              done={maxStep > 2}
              onEdit={() => go(2)}
              summary={`${shipping.name} — ${shipping.eta} · ${shipping.price ? formatPrice(shipping.price) : 'Free'}`}
            />
            {step === 2 && (
              <div className="mt-8 animate-fade-in space-y-3">
                {SHIPPING_METHODS.map((m) => (
                  <label
                    key={m.id}
                    className={cx(
                      'flex cursor-pointer items-center gap-4 border p-5 transition-colors',
                      method === m.id ? 'border-charcoal bg-ivory' : 'border-greige hover:border-stone',
                    )}
                  >
                    <input type="radio" name="ship" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} className="size-4 accent-charcoal" />
                    <span className="flex-1">
                      <span className="block text-sm">{m.name}</span>
                      <span className="block text-xs text-taupe">{m.eta}</span>
                    </span>
                    <span className="text-sm">{m.price ? formatPrice(m.price) : 'Free'}</span>
                  </label>
                ))}
                <p className="pt-2 text-xs text-taupe">All orders are insured, signature-on-delivery, and presented in our keepsake box.</p>
                <button type="button" onClick={() => go(3)} className="btn btn-dark mt-4 w-full sm:w-auto">
                  Continue to payment
                </button>
              </div>
            )}
          </section>

          {/* Step 3 */}
          <section id="step-3" className="card-surface scroll-mt-28 p-6 sm:p-8">
            <StepHeader n={3} title="Payment" active={step === 3} done={false} />
            {step === 3 && (
              <div className="mt-8 animate-fade-in">
                <div className="grid grid-cols-3 gap-2">
                  {[
                    ['card', 'Card'],
                    ['paypal', 'PayPal'],
                    ['applepay', 'Apple Pay'],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setPayType(id)
                        setErrors({})
                      }}
                      aria-pressed={payType === id}
                      className={cx(
                        'h-12 border text-[11px] tracking-[0.2em] uppercase transition-colors',
                        payType === id ? 'border-charcoal bg-charcoal text-ivory' : 'border-greige hover:border-charcoal',
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {payType === 'card' ? (
                  <div className="mt-8 grid gap-6 sm:grid-cols-2">
                    <Field label="Card number" error={errors.number} className="sm:col-span-2" htmlFor="cc-num">
                      <div className="relative">
                        <input
                          id="cc-num"
                          inputMode="numeric"
                          autoComplete="cc-number"
                          placeholder="1234 5678 9012 3456"
                          className="field pr-20"
                          value={card.number}
                          onChange={setC('number', formatCard)}
                        />
                        <span className="absolute top-1/2 right-0 flex -translate-y-1/2 items-center gap-1.5 text-xs text-taupe">
                          <CreditCard size={15} strokeWidth={1.3} /> {cardBrand(card.number)}
                        </span>
                      </div>
                    </Field>
                    <Field label="Name on card" error={errors.name} className="sm:col-span-2" htmlFor="cc-name">
                      <input id="cc-name" autoComplete="cc-name" className="field" value={card.name} onChange={setC('name')} />
                    </Field>
                    <Field label="Expiry (MM/YY)" error={errors.expiry} htmlFor="cc-exp">
                      <input id="cc-exp" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" className="field" value={card.expiry} onChange={setC('expiry', formatExpiry)} />
                    </Field>
                    <Field label="Security code" error={errors.cvc} htmlFor="cc-cvc">
                      <input
                        id="cc-cvc"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        placeholder="CVC"
                        className="field"
                        value={card.cvc}
                        onChange={setC('cvc', (v) => v.replace(/\D/g, '').slice(0, 4))}
                      />
                    </Field>
                    <p className="text-xs text-taupe sm:col-span-2">
                      Demo checkout — no payment is processed. Use test card 4242 4242 4242 4242 with any future date.
                    </p>
                  </div>
                ) : (
                  <p className="mt-8 bg-ivory-2 p-5 text-sm text-charcoal/80">
                    You will be redirected to {payType === 'paypal' ? 'PayPal' : 'Apple Pay'} to complete your purchase securely. (Simulated in this
                    demo.)
                  </p>
                )}

                <button type="button" onClick={placeOrderNow} disabled={processing} className="btn btn-dark mt-8 w-full">
                  {processing ? (
                    <span className="flex items-center gap-3">
                      <span className="size-4 animate-spin rounded-full border border-ivory/30 border-t-ivory" /> Processing…
                    </span>
                  ) : (
                    <>
                      <Lock size={13} /> Place order · {formatPrice(total)}
                    </>
                  )}
                </button>
                <p className="mt-4 text-center text-xs text-taupe">
                  By placing your order you agree to our terms of sale and privacy policy.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <div className="mb-6 hidden lg:block">
              <Logo size="sm" />
            </div>
            <div className="card-surface p-6 sm:p-8">
              <h2 className="font-display text-2xl font-light">
                Your order <span className="text-base text-taupe">({purchasableItems.reduce((n, l) => n + l.qty, 0)})</span>
              </h2>
              <ul className="mt-6 max-h-80 space-y-5 overflow-y-auto pr-1">
                {purchasableItems.map((l) => (
                  <li key={l.key} className="flex gap-4">
                    <div className="relative shrink-0">
                      <img src={l.product.images[0]} alt="" className="h-20 w-16 object-cover" />
                      <span className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-charcoal text-[10px] text-ivory">{l.qty}</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-display text-lg leading-tight">{l.product.name}</p>
                      <p className="text-xs text-taupe">
                        {l.color} · EU {l.size}
                      </p>
                    </div>
                    <p className="text-sm">{formatPrice(l.product.price * l.qty)}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-6 border-t border-greige pt-5">
                <PromoForm />
              </div>
              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-taupe">Subtotal</dt>
                  <dd>{formatPrice(subtotal)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-bronze">
                    <dt>Promotion</dt>
                    <dd>−{formatPrice(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-taupe">Shipping</dt>
                  <dd>{shipping.price ? formatPrice(shipping.price) : 'Complimentary'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-taupe">Duties & taxes</dt>
                  <dd>Included</dd>
                </div>
              </dl>
              <div className="mt-5 flex items-baseline justify-between border-t border-greige pt-5">
                <span className="text-[11px] tracking-[0.24em] uppercase">Total</span>
                <span className="font-display text-3xl">{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
