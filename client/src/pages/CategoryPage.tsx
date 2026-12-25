import { useParams, useSearchParams } from 'react-router'
import Section from '../components/Section'
import ProductFeed from '../components/ProductFeed'
import NotFound from './NotFound'
import { categories } from '../data/catalog'
import { usePageMeta } from '../lib/usePageMeta'
export default function CategoryPage() {
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  const c = categories.find((x) => x.slug === slug)
  usePageMeta(c?.name ?? 'Category not found', c?.blurb)
  if (!c) return <NotFound />
  const page = params.get('page') ?? '1'
  return <Section title={c.name} note={c.blurb} to="/categories" linkLabel="All categories"><ProductFeed query={`category=${c.slug}&page=${encodeURIComponent(page)}`} pager={(n) => setParams({ page: String(n) })} /></Section>
}
