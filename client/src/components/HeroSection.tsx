import { Link } from 'react-router'
import { m } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useApi } from '../lib/api'
import symbol from '../assets/logo-symbol.png'
const rows = [['Retail', 'Single pieces for makers and students'], ['Wholesale', 'Volume supply for shops and resellers'], ['Bulk quote', 'Pricing on large quantities'], ['BOM quote', 'Send your parts list, get one quotation']]
export default function HeroSection() {
  const { data } = useApi<{ offer?: string; heading?: string }>('/home')
  return (
    <section className="grid-board bg-ink text-white">
      <div className="wrap grid items-center gap-10 py-8 lg:grid-cols-[1.25fr_1fr] lg:py-20">
        <m.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <p className="font-mono text-xs tracking-[0.2em] text-cyan">BUILD • CONNECT • INNOVATE</p>
          <h1 className="mt-4 text-3xl font-bold leading-[1.08] sm:text-5xl lg:text-6xl">{data?.heading || 'Electronics Components & Semiconductor Solutions'}</h1>
          {data?.offer && <p className="mt-4 inline-block rounded-lg bg-cyan px-4 py-2 font-bold text-ink">{data.offer}</p>}
          <p className="mt-5 max-w-xl text-lg text-slate-300">Discover quality semiconductor ICs, microcontrollers, sensors, development boards and electronic components.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/products" className="btn btn-primary">Explore Products <ArrowRight size={16} /></Link>
            <Link to="/bulk-enquiry" className="btn btn-ghost">Request Bulk Quote</Link>
          </div>
        </m.div>
        <div className="hidden rounded-2xl border border-slate-700 bg-surface p-6 lg:block">
          <div className="flex items-center gap-4 border-b border-slate-700 pb-5">
            <img src={symbol} alt="" width={76} height={60} className="h-14 w-auto" />
            <div><h2 className="text-lg font-semibold">Ways to buy</h2><p className="text-sm text-slate-400">One store, four order types</p></div>
          </div>
          <dl className="divide-y divide-slate-800">
            {rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3 py-4">
                <dt className="font-mono text-sm text-cyan">{k}</dt><dd className="text-sm text-slate-300">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
