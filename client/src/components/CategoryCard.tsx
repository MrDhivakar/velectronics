import { Link } from 'react-router'
import type { Category } from '../data/catalog'
export default function CategoryCard({ category: c }: { category: Category }) {
  return (
    <Link to={`/categories/${c.slug}`} className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-blue hover:shadow-lg">
      <img src={`/images/${c.art}.svg`} alt="" width={400} height={300} loading="lazy" className="aspect-[4/3] w-full object-cover" />
      <div className="border-t border-slate-100 p-3 sm:p-4">
        <h3 className="text-sm font-semibold group-hover:text-blue sm:text-base">{c.name}</h3>
        <p className="mt-1 hidden text-xs text-slate-600 sm:block">{c.blurb}</p>
      </div>
    </Link>
  )
}
