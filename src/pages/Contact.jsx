import { useState } from 'react'
import { Check, Clock, Mail, MapPin, MessageSquare, Phone } from 'lucide-react'
import { AccordionItem, Field, PageHeader } from '../components/ui/Primitives'
import Reveal from '../components/ui/Reveal'
import { isEmail } from '../utils/format'
import { editorial, responsive } from '../utils/images'

const BOUTIQUES = [
  { city: 'Milan', name: 'Flagship', address: 'Via della Spiga 22, 20121 Milan', phone: '+39 02 7600 1987', hours: 'Mon–Sat 10:00–19:30' },
  { city: 'Paris', name: 'Saint-Honoré', address: '231 Rue Saint-Honoré, 75001 Paris', phone: '+33 1 42 60 19 87', hours: 'Mon–Sat 10:30–19:00' },
  { city: 'London', name: 'Mayfair', address: '14 Burlington Arcade, London W1J 0QJ', phone: '+44 20 7499 1987', hours: 'Mon–Sat 10:00–19:00' },
  { city: 'New York', name: 'Madison Avenue', address: '812 Madison Avenue, New York, NY 10065', phone: '+1 212 555 1987', hours: 'Mon–Sat 11:00–19:00' },
]

const FAQ = [
  ['How long does delivery take?', 'Complimentary standard delivery arrives within 3–5 business days. Express (1–2 days) and next-day options are available at checkout. All orders are insured and require a signature.'],
  ['What is your returns policy?', 'You may return or exchange unworn shoes in their original packaging within 30 days of delivery. A prepaid returns label is included in every box.'],
  ['How do I find my size?', 'Our lasts fit true to EU sizing. Each product page includes a size guide with UK, US and centimetre conversions. Our client advisors are happy to help with fit.'],
  ['Can my shoes be resoled?', 'Yes. All Goodyear-welted styles can be resoled and restored at our atelier. Contact client services to arrange a complimentary collection.'],
  ['How should I care for my shoes?', 'Use cedar shoe trees, rest pairs between wears, and nourish leather every few weeks with a neutral cream. Suede should be brushed and protected with a water-repellent spray.'],
  ['How is my data used?', 'We only use your information to fulfil orders and, if you choose, to share news of collections. This demo store keeps all data in your browser only.'],
]

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: 'Product enquiry', order: '', message: '' })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.name.trim()) errs.name = 'Please tell us your name.'
    if (!isEmail(form.email)) errs.email = 'Enter a valid email address.'
    if (form.message.trim().length < 10) errs.message = 'Please write a little more (10+ characters).'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setSending(true)
    setTimeout(() => {
      setSending(false)
      setSent(true)
    }, 900)
  }

  return (
    <>
      <PageHeader
        eyebrow="Client services"
        title={<>We are here <em>to help</em></>}
        text="Our advisors are available six days a week for fittings, orders, aftercare and private appointments."
      />

      <section className="container-luxe grid gap-14 pb-24 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-7">
          {sent ? (
            <div className="card-surface flex animate-fade-up flex-col items-center p-12 text-center">
              <span className="grid size-14 place-items-center rounded-full bg-charcoal text-ivory">
                <Check size={22} strokeWidth={1.4} />
              </span>
              <h2 className="heading-md mt-6">Thank you, {form.name.split(' ')[0]}</h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-taupe">
                Your message has been received. A client advisor will reply to {form.email} within one business day.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false)
                  setForm({ name: '', email: '', subject: 'Product enquiry', order: '', message: '' })
                }}
                className="btn btn-outline mt-8"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="card-surface grid gap-x-6 gap-y-7 p-6 sm:grid-cols-2 sm:p-10" noValidate>
              <h2 className="font-display text-3xl font-light sm:col-span-2">Write to us</h2>
              <Field label="Full name" error={errors.name} htmlFor="ct-name">
                <input id="ct-name" autoComplete="name" className="field" value={form.name} onChange={set('name')} />
              </Field>
              <Field label="Email" error={errors.email} htmlFor="ct-email">
                <input id="ct-email" type="email" autoComplete="email" className="field" value={form.email} onChange={set('email')} />
              </Field>
              <Field label="Subject" htmlFor="ct-subject">
                <select id="ct-subject" className="field cursor-pointer" value={form.subject} onChange={set('subject')}>
                  {['Product enquiry', 'Order & delivery', 'Returns & exchanges', 'Sizing & fit', 'Repairs & resoling', 'Private appointment', 'Press'].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>
              <Field label="Order number (optional)" htmlFor="ct-order">
                <input id="ct-order" className="field" value={form.order} onChange={set('order')} placeholder="TR-000000" />
              </Field>
              <Field label="Message" error={errors.message} className="sm:col-span-2" htmlFor="ct-msg">
                <textarea id="ct-msg" rows={5} className="field h-auto resize-none py-3" value={form.message} onChange={set('message')} />
              </Field>
              <div className="sm:col-span-2">
                <button type="submit" disabled={sending} className="btn btn-dark">
                  {sending ? 'Sending…' : 'Send message'}
                </button>
              </div>
            </form>
          )}
        </div>

        <aside className="space-y-8 lg:col-span-5">
          {[
            [Phone, 'Call us', '+39 02 7600 1987', 'Mon–Sat, 9:00–19:00 CET'],
            [Mail, 'Email', 'care@triarch.example', 'Replies within one business day'],
            [MessageSquare, 'Live advisor', 'Chat with a stylist', 'Mon–Fri, 10:00–18:00 CET'],
          ].map(([Icon, title, main, sub]) => (
            <div key={title} className="flex gap-5 border-b border-greige pb-8">
              <span className="grid size-12 shrink-0 place-items-center rounded-full border border-greige text-bronze">
                <Icon size={18} strokeWidth={1.3} />
              </span>
              <div>
                <p className="eyebrow">{title}</p>
                <p className="mt-2 font-display text-2xl">{main}</p>
                <p className="mt-1 text-sm text-taupe">{sub}</p>
              </div>
            </div>
          ))}
          <img {...responsive(editorial('summer-sunlit-brogue'), '(min-width: 1024px) 45vw, 100vw')} alt="Tan wingtip brogues in afternoon light" loading="lazy" className="aspect-[4/3] w-full object-cover" />
        </aside>
      </section>

      <section id="boutiques" className="scroll-mt-24 bg-white py-24">
        <div className="container-luxe">
          <Reveal>
            <p className="eyebrow">Visit us</p>
            <h2 className="heading-lg mt-5">Our boutiques</h2>
          </Reveal>
          <div className="mt-14 grid gap-px bg-greige sm:grid-cols-2 lg:grid-cols-4">
            {BOUTIQUES.map((b, i) => (
              <Reveal key={b.city} delay={i * 90} className="bg-white p-8">
                <p className="text-[11px] tracking-[0.26em] text-bronze uppercase">{b.name}</p>
                <h3 className="mt-3 font-display text-4xl font-light">{b.city}</h3>
                <ul className="mt-6 space-y-3 text-sm text-charcoal/80">
                  <li className="flex gap-3">
                    <MapPin size={15} strokeWidth={1.3} className="mt-0.5 shrink-0 text-taupe" /> {b.address}
                  </li>
                  <li className="flex gap-3">
                    <Phone size={15} strokeWidth={1.3} className="mt-0.5 shrink-0 text-taupe" /> {b.phone}
                  </li>
                  <li className="flex gap-3">
                    <Clock size={15} strokeWidth={1.3} className="mt-0.5 shrink-0 text-taupe" /> {b.hours}
                  </li>
                </ul>
                <a
                  href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(b.address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="link-under mt-6 inline-block text-[10px]"
                >
                  Get directions
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="container-luxe scroll-mt-24 py-24">
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow">Frequently asked</p>
            <h2 className="heading-lg mt-5">
              Shipping, returns <em>&amp; care</em>
            </h2>
          </Reveal>
          <div className="border-t border-greige lg:col-span-8">
            {FAQ.map(([q, a], i) => (
              <AccordionItem key={q} title={q} defaultOpen={i === 0}>
                {a}
              </AccordionItem>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
