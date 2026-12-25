import { Link } from 'react-router'
import { m } from 'framer-motion'
import { categories } from '../data/catalog'
export default function MegaMenu({ onSelect }: { onSelect: () => void }) {
  return (
    <m.div id="mega-menu" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.15 }} className="absolute inset-x-0 top-full z-40 border-t border-slate-700 bg-surface text-white shadow-2xl">
      <ul className="wrap grid grid-cols-3 gap-2 py-6 xl:grid-cols-4">
        {categories.map((c) => (
          <li key={c.slug}>
            <Link to={`/categories/${c.slug}`} onClick={onSelect} className="block rounded-lg border border-transparent p-3 hover:border-slate-600 hover:bg-ink">
              <span className="block text-sm font-semibold">{c.name}</span>
              <span className="mt-0.5 block text-xs text-slate-400">{c.blurb}</span>
            </Link>
          </li>
        ))}
      </ul>
    </m.div>
  )
}
