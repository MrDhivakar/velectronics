import { Link } from 'react-router'
import { useApi } from '../lib/api'
export default function BrandSection() {
  const { data, error } = useApi<string[]>('/brands')
  if (error) return <p className="text-slate-600">Manufacturer list could not be loaded.</p>
  return (
    <>
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 md:grid-cols-4">
        {(data ?? []).map((b) => <li key={b} className="bg-white"><Link to={`/products?q=${encodeURIComponent(b)}`} className="grid h-20 place-items-center px-3 text-center font-display font-semibold break-words text-slate-700 hover:text-blue">{b}</Link></li>)}
      </ul>
      <p className="mt-3 text-xs text-slate-500">Names are trademarks of their owners. Listing them does not mean V Electronics is an authorised distributor.</p>
    </>
  )
}
