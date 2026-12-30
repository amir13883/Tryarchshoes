import { Link } from 'react-router-dom'
import { Emblem } from '../components/brand/Logo'

export default function NotFound({ title = 'This page has walked away', text }) {
  return (
    <section className="container-luxe flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <Emblem className="h-10 w-auto opacity-80" />
      <p className="eyebrow mt-10">Error 404</p>
      <h1 className="heading-lg mt-4">{title}</h1>
      <p className="mt-5 max-w-md text-sm leading-relaxed text-taupe">
        {text || 'The page you are looking for may have moved, or the product is no longer available.'}
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn btn-dark">
          Return home
        </Link>
        <Link to="/shop" className="btn btn-outline">
          Shop all
        </Link>
      </div>
    </section>
  )
}
