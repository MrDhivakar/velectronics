import ProductGrid from './ProductGrid'
import { LoadingState } from './States'
import { useApi } from '../lib/api'
import type { ProductList } from '../data/catalog'
export default function ProductFeed({ query, pager }: { query: string; pager?: (page: number) => void }) {
  const { data, error, reload } = useApi<ProductList>(`/products?${query}`)
  if (error) return <div role="alert" className="rounded-xl border border-slate-200 bg-white p-8 text-center"><p className="font-semibold">Products could not be loaded.</p><button onClick={reload} className="btn btn-primary mt-4">Try again</button></div>
  if (!data) return <LoadingState />
  return (
    <>
      <ProductGrid items={data.items} />
      {pager && data.pages > 1 && (
        <nav className="mt-8 flex items-center justify-center gap-4" aria-label="Pagination">
          <button className="btn btn-ghost disabled:opacity-40" disabled={data.page <= 1} onClick={() => pager(data.page - 1)}>Previous</button>
          <span className="text-sm">Page {data.page} of {data.pages}</span>
          <button className="btn btn-ghost disabled:opacity-40" disabled={data.page >= data.pages} onClick={() => pager(data.page + 1)}>Next</button>
        </nav>
      )}
    </>
  )
}
