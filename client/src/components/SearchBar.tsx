import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Search } from 'lucide-react'
export default function SearchBar({ onDone }: { onDone?: () => void }) {
  const [q, setQ] = useState('')
  const go = useNavigate()
  const submit = (e: FormEvent) => { e.preventDefault(); go(q.trim() ? `/products?q=${encodeURIComponent(q.trim())}` : '/products'); onDone?.() }
  return (
    <form role="search" onSubmit={submit} className="flex w-full overflow-hidden rounded-lg border border-slate-600 bg-surface focus-within:border-cyan">
      <input value={q} onChange={(e) => setQ(e.target.value)} type="search" aria-label="Search products" placeholder="Search by name, MPN or SKU" className="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-sm text-white placeholder:text-slate-400" />
      <button className="bg-blue px-4 text-white hover:bg-[#104399]" aria-label="Search"><Search size={18} /></button>
    </form>
  )
}
