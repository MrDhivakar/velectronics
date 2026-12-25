import { useParams, Link } from 'react-router'
import NotFound from './NotFound'
import { categories, imageFor, type Product } from '../data/catalog'
import { price } from '../components/ProductCard'
import { ErrorState, LoadingState } from '../components/States'
import { useApi } from '../lib/api'
import { useCart } from '../lib/cart'
import { usePageMeta } from '../lib/usePageMeta'
export default function ProductPage() {
  const { slug } = useParams()
  const { data: p, error } = useApi<Product>(`/products/${encodeURIComponent(slug!)}`)
  const { add } = useCart()
  usePageMeta(p?.name ?? 'Product', p?.description || undefined)
  if (error?.status === 404) return <NotFound />
  if (error) return <ErrorState />
  if (!p) return <LoadingState />
  const c = categories.find((x) => x.slug === p.category)
  return (
    <div className="wrap grid gap-8 py-12 md:grid-cols-2">
      <img src={imageFor(p)} alt={p.name} width={400} height={300} className="w-full rounded-xl border border-slate-200" />
      <div>
        {c && <Link to={`/categories/${c.slug}`} className="text-sm font-semibold text-blue">{c.name}</Link>}
        <h1 className="mt-2 text-3xl font-bold break-words">{p.name}</h1>
        {p.isSample && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Sample product for design preview. It is not for sale.</p>}
        <dl className="mt-5 divide-y divide-slate-200 text-sm">
          {[['Manufacturer', p.manufacturer], ['MPN', p.mpn], ['SKU', p.sku], ['Price', price(p.price)], ['Availability', { in: 'In stock', low: 'Low stock', out: 'Out of stock' }[p.stock]]].map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-slate-600">{k}</dt><dd className="text-right font-mono break-all">{v}</dd></div>)}
        </dl>
        <button onClick={() => add(p.slug)} disabled={p.stock === 'out'} className="btn btn-primary mt-5 mr-3 disabled:opacity-50">Add to Cart</button>
        <Link to={`/bulk-enquiry?mpn=${encodeURIComponent(p.mpn)}`} className="btn btn-ghost mt-5">Request bulk quote</Link>
        {p.description && <p className="mt-5 whitespace-pre-line text-slate-700">{p.description}</p>}
      </div>
    </div>
  )
}
