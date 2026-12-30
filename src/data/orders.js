import { seedProducts } from './products'
import { daysAgo } from '../utils/format'

export const ORDER_FLOW = ['Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered']
export const ORDER_STATUSES = [...ORDER_FLOW, 'Cancelled']

export const SHIPPING_METHODS = [
  { id: 'standard', name: 'Complimentary Standard', eta: '3–5 business days', price: 0 },
  { id: 'express', name: 'Express', eta: '1–2 business days', price: 35 },
  { id: 'nextday', name: 'Next Day', eta: 'Order before 2pm', price: 55 },
]

export const PROMO_CODES = {
  TRIARCH10: { label: '10% off', rate: 0.1 },
  WELCOME15: { label: 'Welcome — 15% off', rate: 0.15 },
}

const STATUS_NOTES = {
  Placed: 'Order received and payment authorised.',
  Processing: 'Your pair is being inspected and hand-packed in our atelier.',
  Shipped: 'Handed to our courier partner.',
  'Out for Delivery': 'With the courier for delivery today.',
  Delivered: 'Delivered. We hope you enjoy every step.',
  Cancelled: 'Order cancelled and payment refunded.',
}

export function statusNote(status) {
  return STATUS_NOTES[status] || ''
}

function buildTimeline(status, placedAt) {
  const start = new Date(placedAt).getTime()
  if (status === 'Cancelled') {
    return [
      { status: 'Placed', date: new Date(start).toISOString(), note: STATUS_NOTES.Placed },
      { status: 'Cancelled', date: new Date(start + 5 * 3600000).toISOString(), note: STATUS_NOTES.Cancelled },
    ]
  }
  const reached = ORDER_FLOW.indexOf(status)
  return ORDER_FLOW.slice(0, reached + 1).map((s, i) => ({
    status: s,
    date: new Date(start + i * 26 * 3600000).toISOString(),
    note: STATUS_NOTES[s],
  }))
}

export const seedCustomers = [
  { id: 'cu-001', name: 'Alessandro Ricci', email: 'alessandro.ricci@example.com', phone: '+39 345 210 8841', address: { line1: 'Via della Spiga 14', city: 'Milan', postcode: '20121', country: 'Italy' }, joined: '2025-03-14', tier: 'Atelier' },
  { id: 'cu-002', name: 'Charlotte Moreau', email: 'charlotte.moreau@example.com', phone: '+33 6 12 44 90 21', address: { line1: '18 Rue du Faubourg Saint-Honoré', city: 'Paris', postcode: '75008', country: 'France' }, joined: '2025-06-02', tier: 'Atelier' },
  { id: 'cu-003', name: 'James Whitfield', email: 'james.whitfield@example.com', phone: '+44 7700 900 412', address: { line1: '22 Jermyn Street', city: 'London', postcode: 'SW1Y 6HP', country: 'United Kingdom' }, joined: '2025-01-21', tier: 'Classic' },
  { id: 'cu-004', name: 'Sofia Navarro', email: 'sofia.navarro@example.com', phone: '+34 612 330 118', address: { line1: 'Calle de Serrano 41', city: 'Madrid', postcode: '28001', country: 'Spain' }, joined: '2025-09-09', tier: 'Classic' },
  { id: 'cu-005', name: 'Daniel Okafor', email: 'daniel.okafor@example.com', phone: '+1 212 555 0148', address: { line1: '740 Madison Avenue', city: 'New York', postcode: '10065', country: 'United States' }, joined: '2025-11-30', tier: 'Atelier' },
  { id: 'cu-006', name: 'Emma Lindqvist', email: 'emma.lindqvist@example.com', phone: '+46 70 123 45 67', address: { line1: 'Biblioteksgatan 5', city: 'Stockholm', postcode: '111 46', country: 'Sweden' }, joined: '2026-02-11', tier: 'Classic' },
  { id: 'cu-007', name: 'Hiroshi Tanaka', email: 'hiroshi.tanaka@example.com', phone: '+81 90 1234 5678', address: { line1: '5-2-1 Ginza', city: 'Tokyo', postcode: '104-0061', country: 'Japan' }, joined: '2026-04-03', tier: 'Classic' },
  { id: 'cu-008', name: 'Olivia Bennett', email: 'olivia.bennett@example.com', phone: '+1 310 555 0192', address: { line1: '9600 Wilshire Blvd', city: 'Beverly Hills', postcode: '90212', country: 'United States' }, joined: '2026-05-18', tier: 'Classic' },
  { id: 'cu-009', name: 'Lukas Hoffmann', email: 'lukas.hoffmann@example.com', phone: '+49 151 2345 6789', address: { line1: 'Maximilianstraße 12', city: 'Munich', postcode: '80539', country: 'Germany' }, joined: '2026-07-07', tier: 'Classic' },
  { id: 'cu-010', name: 'Amélie Laurent', email: 'amelie.laurent@example.com', phone: '+41 79 555 21 08', address: { line1: 'Bahnhofstrasse 30', city: 'Zurich', postcode: '8001', country: 'Switzerland' }, joined: '2026-08-25', tier: 'Classic' },
]

// Deterministic pseudo-random sequence so the demo data is stable between reloads.
function prng(seed) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

function buildSeedOrders() {
  const rand = prng(20261226)
  const byDept = {
    men: seedProducts.filter((p) => p.department === 'men'),
    women: seedProducts.filter((p) => p.department === 'women'),
    kids: seedProducts.filter((p) => p.department === 'kids'),
  }
  const womenCustomers = new Set(['cu-002', 'cu-004', 'cu-006', 'cu-008', 'cu-010'])
  const orders = []
  const COUNT = 68

  for (let i = 0; i < COUNT; i++) {
    const age = Math.round((COUNT - 1 - i) * 0.88) // oldest first → ~60 days of history
    const customer = seedCustomers[(i * 7) % seedCustomers.length]
    const pool = rand() < 0.12 ? byDept.kids : womenCustomers.has(customer.id) ? byDept.women : byDept.men
    const lineCount = rand() < 0.3 ? 2 : 1
    const items = []
    for (let l = 0; l < lineCount; l++) {
      const product = pool[Math.floor(rand() * pool.length)]
      if (items.some((it) => it.productId === product.id)) continue
      const sizes = Object.keys(product.inventory)
      items.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.images[0],
        price: product.price,
        size: sizes[Math.floor(rand() * sizes.length)],
        color: product.colors[0].name,
        qty: rand() < 0.1 ? 2 : 1,
      })
    }

    let status = 'Delivered'
    if (age <= 1) status = rand() < 0.5 ? 'Placed' : 'Processing'
    else if (age <= 3) status = 'Shipped'
    else if (age <= 4) status = 'Out for Delivery'
    if (i === 9 || i === 31 || i === 52) status = 'Cancelled'

    const method = rand() < 0.25 ? SHIPPING_METHODS[1] : SHIPPING_METHODS[0]
    const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0)
    const createdAt = daysAgo(age, 9 + Math.floor(rand() * 10))

    orders.push({
      id: `TR-${104800 + i}`,
      createdAt,
      status,
      customer: { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone },
      shippingAddress: { ...customer.address },
      shippingMethod: method.name,
      items,
      subtotal,
      discount: 0,
      shipping: method.price,
      total: subtotal + method.price,
      payment: rand() < 0.5 ? 'Visa •••• 4242' : 'Mastercard •••• 5100',
      trackingNumber: `TRX${(9820450 + i * 137).toString()}EU`,
      timeline: buildTimeline(status, createdAt),
    })
  }
  return orders.reverse() // newest first
}

export const seedOrders = buildSeedOrders()
