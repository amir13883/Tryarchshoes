import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import ProductListing from '../components/product/ProductListing'
import { Breadcrumbs } from '../components/ui/Primitives'
import NotFound from './NotFound'
import { inCategory, isLive } from '../utils/catalog'
import { cx } from '../utils/format'
import { responsive } from '../utils/images'
import { NEW_ARRIVALS_ID } from '../data/categories'

export default function Collection() {
  const { slug } = useParams()
  const [params] = useSearchParams()
  const { categories, products } = useStore()
  const category = categories.find((c) => c.slug === slug)

  const scoped = useMemo(
    () => (category ? products.filter((p) => isLive(p) && inCategory(p, category)) : []),
    [products, category],
  )
  const styles = useMemo(() => [...new Set(scoped.map((p) => p.style))], [scoped])

  if (!category) return <NotFound />
  if (!category.visible) return <NotFound title="Not available" text="This collection is not on display at the moment. Explore the rest of the house below." />

  const activeStyle = params.get('style')
  const isDept = category.type === 'department'

  return (
    <>
      <section className="container-luxe pt-6 pb-16 lg:pt-8 lg:pb-24">
        <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="order-2 lg:order-1 lg:col-span-5 lg:pb-10">
            <Breadcrumbs
              items={[
                { label: 'Home', to: '/' },
                { label: isDept ? 'Shop' : 'Collections', to: '/shop' },
                { label: category.name },
              ]}
            />
            <p className="eyebrow mt-10 animate-fade-up">{category.tagline}</p>
            <h1 className="heading-xl mt-5 animate-fade-up [animation-delay:80ms]">
              {isDept || /\b(collection|arrivals|edit|edition)\b/i.test(category.name) ? category.name : <>{category.name} <em>Collection</em></>}
            </h1>
            <p className="mt-7 max-w-md animate-fade-up text-[15px] leading-relaxed text-charcoal/75 [animation-delay:160ms]">
              {category.description}
            </p>
            {styles.length > 1 && (
              <div className="mt-9 flex animate-fade-up flex-wrap gap-2 [animation-delay:240ms]">
                <Link
                  to={`/collections/${category.slug}`}
                  className={cx(
                    'h-9 border px-4 text-[11px] leading-[34px] tracking-[0.18em] uppercase transition-colors',
                    !activeStyle ? 'border-charcoal bg-charcoal text-ivory' : 'border-greige hover:border-charcoal',
                  )}
                >
                  All
                </Link>
                {styles.map((s) => (
                  <Link
                    key={s}
                    to={`/collections/${category.slug}?style=${encodeURIComponent(s)}`}
                    className={cx(
                      'h-9 border px-4 text-[11px] leading-[34px] tracking-[0.18em] uppercase transition-colors',
                      activeStyle === s ? 'border-charcoal bg-charcoal text-ivory' : 'border-greige hover:border-charcoal',
                    )}
                  >
                    {s}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="relative order-1 lg:order-2 lg:col-span-7">
            <div className="aspect-[4/5] overflow-hidden bg-ivory-2 sm:aspect-[16/11] lg:aspect-[5/4]">
              <img {...responsive(category.hero, '(min-width: 1024px) 58vw, 100vw')} alt="" fetchPriority="high" className="size-full animate-fade-in object-cover" />
            </div>
            {category.secondary && (
              <div className="absolute -bottom-10 -left-8 hidden w-[30%] border-[10px] border-ivory shadow-[0_20px_50px_-25px_rgba(0,0,0,0.4)] xl:block">
                <img {...responsive(category.secondary, '18vw')} alt="" loading="lazy" className="aspect-[3/4] w-full object-cover" />
              </div>
            )}
          </div>
        </div>
      </section>

      <ProductListing
        products={scoped}
        defaultSort={category.id === NEW_ARRIVALS_ID ? 'newest' : 'featured'}
        showDepartment={!isDept}
        showCollection={isDept}
        editorial={
          category.secondary && {
            image: category.secondary,
            eyebrow: 'The Journal',
            title: `${category.tagline}`,
            to: '/about',
            cta: 'Read the story',
          }
        }
      />
    </>
  )
}
