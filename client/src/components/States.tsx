import { Link } from 'react-router'
import { AlertTriangle, Loader2, PackageSearch } from 'lucide-react'
export function LoadingState() {
  return <div role="status" className="grid min-h-[40vh] place-items-center text-slate-600"><span className="flex items-center gap-2"><Loader2 className="animate-spin" size={18} /> Loading…</span></div>
}
export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <PackageSearch className="mx-auto text-blue" />
      <h3 className="mt-3 text-lg font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-slate-600">{text}</p>
      <Link to="/products" className="btn btn-primary mt-5">View all products</Link>
    </div>
  )
}
export function ErrorState({ title = 'Something went wrong', text = 'Please reload the page and try again.' }) {
  return (
    <div role="alert" className="wrap py-20 text-center">
      <AlertTriangle className="mx-auto text-amber-600" />
      <h1 className="mt-3 text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-slate-600">{text}</p>
      <a href="/" className="btn btn-primary mt-6">Back to home</a>
    </div>
  )
}
