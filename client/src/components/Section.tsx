import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
export default function Section({ title, note, to, linkLabel, children }: { title: string; note?: string; to?: string; linkLabel?: string; children: ReactNode }) {
  return (
    <section className="wrap py-12 lg:py-16">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>{note && <p className="mt-1.5 text-slate-600">{note}</p>}</div>
        {to && <Link to={to} className="flex items-center gap-1.5 text-sm font-semibold text-blue hover:underline">{linkLabel} <ArrowRight size={15} /></Link>}
      </div>
      {children}
    </section>
  )
}
