import { useState } from 'react'
import { Link } from 'react-router'
import { Check, Plus } from 'lucide-react'
import { imageFor, type Product } from '../data/catalog'
import { useCart } from '../lib/cart'
const stock = { in: ['In stock', 'text-emerald-700'], low: ['Low stock', 'text-amber-700'], out: ['Out of stock', 'text-red-700'] } as const
export const price = (n: number) => `₹${n.toLocaleString('en-IN')}`
export default function ProductCard({ product: p }: { product: Product }) {
  const { add } = useCart()
  const [done, setDone] = useState(false)
  const [label, tone] = stock[p.stock]
  const click = () => { add(p.slug); setDone(true); setTimeout(() => setDone(false), 1200) }
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-blue hover:shadow-lg">
      <Link to={`/product/${p.slug}`} className="relative block">
        <img src={imageFor(p)} alt={p.name} width={400} height={300} loading="lazy" className="aspect-[4/3] w-full object-contain" />
        {p.isSample && <span className="absolute top-2 left-2 rounded bg-ink px-2 py-0.5 text-[10px] font-bold tracking-wide text-white">SAMPLE</span>}
      </Link>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="text-xs text-slate-600">{p.manufacturer}</p>
        <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug sm:text-base"><Link to={`/product/${p.slug}`} className="hover:text-blue">{p.name}</Link></h3>
        <dl className="mt-2 space-y-0.5 font-mono text-[11px] break-all text-slate-600">
          <div><dt className="inline">MPN </dt><dd className="inline">{p.mpn}</dd></div>
          <div><dt className="inline">SKU </dt><dd className="inline">{p.sku}</dd></div>
        </dl>
        <div className="mt-auto pt-3">
          <p className="text-lg font-bold">{price(p.price)} {p.isSample && <span className="text-[11px] font-normal text-slate-500">sample price</span>}</p>
          <p className={`text-xs font-semibold ${tone}`}>{label}{p.isSample && ' (demo)'}</p>
          <button onClick={click} disabled={p.stock === 'out'} className="btn btn-primary mt-3 w-full !px-2 !py-2.5 disabled:cursor-not-allowed disabled:!bg-slate-300 disabled:text-slate-600">
            {done ? <><Check size={15} /> Added</> : <><Plus size={15} /> Add to Cart</>}
          </button>
          <Link to={`/product/${p.slug}`} className="mt-2 block text-center text-xs font-semibold text-blue hover:underline">Product details</Link>
        </div>
      </div>
    </article>
  )
}
