import ProductCard from './ProductCard'
import { EmptyState } from './States'
import type { Product } from '../data/catalog'
export default function ProductGrid({ items }: { items: Product[] }) {
  if (!items.length) return <EmptyState title="No matching products" text="Try another name, MPN or SKU, or send us a bulk enquiry." />
  return <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">{items.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
}
