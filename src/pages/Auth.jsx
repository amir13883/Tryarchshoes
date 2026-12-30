import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { editorial, responsive } from '../utils/images'
import { Eye, EyeOff } from 'lucide-react'
import { useShop } from '../context/ShopContext'
import { useToast } from '../context/ToastContext'
import { Field } from '../components/ui/Primitives'
import { isEmail } from '../utils/format'

function AuthShell({ image, eyebrow, title, text, children }) {
  return (
    <section className="grid min-h-[calc(100vh-124px)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <img {...responsive(image, '50vw')} alt="" className="absolute inset-0 size-full animate-fade-in object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/10 to-transparent" />
        <div className="absolute inset-x-12 bottom-12 max-w-md text-ivory">
          <p className="text-[11px] tracking-[0.32em] text-ivory/75 uppercase">The House of TRIARCH</p>
          <p className="mt-4 font-display text-4xl leading-tight font-light">Private previews, saved sizes and a lifetime of care for your pairs.</p>
        </div>
      </div>
      <div className="flex items-center justify-center px-5 py-16 sm:px-10">
        <div className="w-full max-w-md animate-fade-up">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="heading-lg mt-4">{title}</h1>
          {text && <p className="mt-4 text-sm leading-relaxed text-taupe">{text}</p>}
          {children}
        </div>
      </div>
    </section>
  )
}

function PasswordInput({ id, value, onChange, autoComplete }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input id={id} type={show ? 'text' : 'password'} autoComplete={autoComplete} className="field pr-10" value={value} onChange={onChange} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute top-1/2 right-0 -translate-y-1/2 p-1 text-stone hover:text-charcoal"
      >
        {show ? <EyeOff size={16} strokeWidth={1.4} /> : <Eye size={16} strokeWidth={1.4} />}
      </button>
    </div>
  )
}

export function Login() {
  const { login } = useShop()
  const toast = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [form, setForm] = useState({ email: '', password: '', remember: true })
  const [errors, setErrors] = useState({})
  const [resetSent, setResetSent] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    if (!isEmail(form.email)) errs.email = 'Enter a valid email address.'
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    const session = login({ email: form.email })
    toast({ title: `Welcome back, ${session.name.split(' ')[0]}` })
    navigate(params.get('next') || '/account', { replace: true })
  }

  return (
    <AuthShell
      image={editorial('women-patent-pump')}
      eyebrow="My account"
      title={<>Welcome <em>back</em></>}
      text="Sign in to view orders, save addresses and keep your wishlist across devices."
    >
      <form onSubmit={submit} className="mt-10 space-y-7" noValidate>
        <Field label="Email" error={errors.email} htmlFor="li-email">
          <input id="li-email" type="email" autoComplete="email" className="field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field label="Password" error={errors.password} htmlFor="li-pass">
          <PasswordInput id="li-pass" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </Field>
        <div className="flex items-center justify-between text-sm">
          <label className="flex cursor-pointer items-center gap-2.5 text-charcoal/80">
            <input type="checkbox" checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })} className="size-4 accent-charcoal" />
            Remember me
          </label>
          <button
            type="button"
            onClick={() => (isEmail(form.email) ? setResetSent(true) : setErrors({ email: 'Enter your email to receive a reset link.' }))}
            className="text-taupe underline-offset-4 hover:text-charcoal hover:underline"
          >
            Forgot password?
          </button>
        </div>
        {resetSent && <p className="bg-ivory-2 p-4 text-sm">If an account exists for {form.email}, a reset link is on its way.</p>}
        <button type="submit" className="btn btn-dark w-full">
          Sign in
        </button>
        <p className="text-center text-xs text-taupe">Demo mode — any valid email and a 6+ character password will sign you in.</p>
      </form>
      <div className="mt-10 border-t border-greige pt-8 text-center">
        <p className="text-sm text-taupe">New to TRIARCH?</p>
        <Link to={`/register${params.get('next') ? `?next=${params.get('next')}` : ''}`} className="btn btn-outline mt-4 w-full">
          Create an account
        </Link>
      </div>
    </AuthShell>
  )
}

export function Register() {
  const { login } = useShop()
  const toast = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [form, setForm] = useState({ first: '', last: '', email: '', password: '', confirm: '', terms: false, news: true })
  const [errors, setErrors] = useState({})
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.first.trim()) errs.first = 'Required.'
    if (!form.last.trim()) errs.last = 'Required.'
    if (!isEmail(form.email)) errs.email = 'Enter a valid email address.'
    if (form.password.length < 8) errs.password = 'Use at least 8 characters.'
    else if (!/\d/.test(form.password) || !/[a-zA-Z]/.test(form.password)) errs.password = 'Include at least one letter and one number.'
    if (form.confirm !== form.password) errs.confirm = 'Passwords do not match.'
    if (!form.terms) errs.terms = 'Please accept the terms to continue.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    const name = `${form.first.trim()} ${form.last.trim()}`
    login({ email: form.email, name })
    toast({ title: `Welcome to TRIARCH, ${form.first.trim()}`, description: 'Your account has been created.' })
    navigate(params.get('next') || '/account', { replace: true })
  }

  const strength = [form.password.length >= 8, /\d/.test(form.password), /[A-Z]/.test(form.password), /[^a-zA-Z0-9]/.test(form.password)].filter(Boolean).length

  return (
    <AuthShell
      image={editorial('men-cognac-loafers')}
      eyebrow="Create account"
      title={<>Join the <em>House</em></>}
      text="Enjoy faster checkout, order tracking and early access to new collections."
    >
      <form onSubmit={submit} className="mt-10 grid gap-x-6 gap-y-7 sm:grid-cols-2" noValidate>
        <Field label="First name" error={errors.first} htmlFor="rg-first">
          <input id="rg-first" autoComplete="given-name" className="field" value={form.first} onChange={set('first')} />
        </Field>
        <Field label="Last name" error={errors.last} htmlFor="rg-last">
          <input id="rg-last" autoComplete="family-name" className="field" value={form.last} onChange={set('last')} />
        </Field>
        <Field label="Email" error={errors.email} className="sm:col-span-2" htmlFor="rg-email">
          <input id="rg-email" type="email" autoComplete="email" className="field" value={form.email} onChange={set('email')} />
        </Field>
        <Field label="Password" error={errors.password} className="sm:col-span-2" htmlFor="rg-pass">
          <PasswordInput id="rg-pass" autoComplete="new-password" value={form.password} onChange={set('password')} />
          {form.password && (
            <div className="mt-2 flex items-center gap-2">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={`h-0.5 flex-1 transition-colors ${i < strength ? 'bg-bronze' : 'bg-greige'}`} />
              ))}
              <span className="w-14 text-right text-[10px] tracking-wider text-taupe uppercase">{['Weak', 'Weak', 'Fair', 'Good', 'Strong'][strength]}</span>
            </div>
          )}
        </Field>
        <Field label="Confirm password" error={errors.confirm} className="sm:col-span-2" htmlFor="rg-confirm">
          <input id="rg-confirm" type="password" autoComplete="new-password" className="field" value={form.confirm} onChange={set('confirm')} />
        </Field>
        <div className="space-y-3 text-sm text-charcoal/80 sm:col-span-2">
          <label className="flex cursor-pointer items-start gap-2.5">
            <input type="checkbox" checked={form.news} onChange={set('news')} className="mt-0.5 size-4 accent-charcoal" />
            Send me news of collections, events and atelier stories
          </label>
          <label className="flex cursor-pointer items-start gap-2.5">
            <input type="checkbox" checked={form.terms} onChange={set('terms')} className="mt-0.5 size-4 accent-charcoal" />
            I accept the terms of service and privacy policy
          </label>
          {errors.terms && <p className="field-error">{errors.terms}</p>}
        </div>
        <button type="submit" className="btn btn-dark w-full sm:col-span-2">
          Create account
        </button>
      </form>
      <p className="mt-8 text-center text-sm text-taupe">
        Already registered?{' '}
        <Link to="/login" className="text-charcoal underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </AuthShell>
  )
}
