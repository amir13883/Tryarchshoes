import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import ProductListing from '../components/product/ProductListing'
import { Breadcrumbs, PageHeader } from '../components/ui/Primitives'
import { isLive } from '../utils/catalog'

export default function Shop() {
  const { products } = useStore()
  const [params] = useSearchParams()
  const live = useMemo(() => products.filter(isLive), [products])
  const q = params.get('q')

  return (
    <>
      <div className="container-luxe pt-6">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: q ? 'Search' : 'All footwear' }]} />
      </div>
      <PageHeader
        eyebrow={q ? 'Search results' : 'The complete collection'}
        title={q ? <>Results for <em>“{q}”</em></> : <>All <em>Footwear</em></>}
        text={
          q
            ? 'Refine your search with the filters below.'
            : 'Every style from our men’s, women’s and children’s ateliers — search, filter and sort to find your pair.'
        }
      />
      <ProductListing products={live} showDepartment showCollection />
    </>
  )
}
