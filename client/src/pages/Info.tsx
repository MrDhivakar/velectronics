import { useParams } from 'react-router'
import BrandSection from '../components/BrandSection'
import ContactDetails from '../components/ContactDetails'
import NotFound from './NotFound'
import { pages } from '../data/policies'
import { usePageMeta } from '../lib/usePageMeta'
export default function Info({ page }: { page: string }) {
  const { slug } = useParams()
  const key = page === 'policies' ? slug! : page
  const entry = key === 'brands' ? { title: 'Manufacturers', summary: 'Browse parts by manufacturer.', sections: [] } : Object.hasOwn(pages, key) ? pages[key] : undefined
  usePageMeta(entry?.title ?? 'Page not found', entry?.summary)
  if (!entry) return <NotFound />
  return (
    <div className={`wrap py-14 ${key === 'brands' ? '' : '!max-w-3xl'}`}>
      <h1 className="text-3xl font-bold sm:text-4xl">{entry.title}</h1>
      <p className="mt-3 text-slate-600">{entry.summary}</p>
      {key === 'brands' && <div className="mt-8"><BrandSection /></div>}
      {key === 'contact' && <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6"><ContactDetails /></div>}
      {entry.sections.map(([h, t]) => <section key={h} className="mt-7"><h2 className="text-lg font-semibold">{h}</h2><p className="mt-1.5 break-words text-slate-700">{t}</p></section>)}
    </div>
  )
}
