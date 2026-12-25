import { useSearchParams } from 'react-router'
import Section from '../components/Section'
import ProductFeed from '../components/ProductFeed'
import { categories } from '../data/catalog'
import { usePageMeta } from '../lib/usePageMeta'
export default function Products() {
  const [params, setParams] = useSearchParams()
  const q = (params.get('q') ?? '').trim()
  usePageMeta(q ? `Search: ${q}` : 'Products', 'Browse electronic components by name, MPN or SKU.')
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value); else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }
  return (
    <Section title={q ? `Results for “${q}”` : 'All products'}>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <select aria-label="Category" className="field sm:max-w-xs" value={params.get('category') ?? ''} onChange={(e) => set('category', e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <select aria-label="Sort by" className="field sm:max-w-xs" value={params.get('sort') ?? 'newest'} onChange={(e) => set('sort', e.target.value)}>
          <option value="newest">Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="name">Name</option>
        </select>
      </div>
      <ProductFeed query={params.toString()} pager={(page) => set('page', String(page))} />
    </Section>
  )
}
