import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { LoadingState } from '../../components/States'
import { api, useApi } from '../../lib/api'
import type { ProductList as List } from '../../data/catalog'
import type { AdminProduct } from './types'

export default function ProductList() {
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const { data, error, reload } = useApi<List<AdminProduct>>(`/admin/products?limit=20&page=${page}&q=${encodeURIComponent(q)}`)
  const [failed, setFailed] = useState('')
  const search = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); setPage(1); setQ(String(new FormData(e.currentTarget).get('q'))) }
  const remove = async (p: AdminProduct) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return
    setFailed('')
    try { await api(`/admin/products/${p._id}`, 'DELETE'); reload() }
    catch (e) { setFailed((e as Error).message) }
  }
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Products {data && <span className="text-slate-500">({data.total})</span>}</h1>
        <Link to="/admin/new" className="btn btn-primary">Add product</Link>
      </div>
      <form onSubmit={search} className="mt-4 flex gap-2"><input name="q" type="search" aria-label="Search products" placeholder="Name, MPN, SKU" className="field" /><button className="btn btn-primary">Search</button></form>
      <p role="alert" className="mt-2 text-sm text-red-700">{failed || error?.message}</p>
      {!data && !error && <LoadingState />}
      {data && !data.items.length && <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">No products found.</p>}
      <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white empty:hidden">
        {data?.items.map((p) => (
          <li key={p._id} className="flex flex-wrap items-center gap-x-6 gap-y-2 p-4">
            <div className="min-w-0 flex-1 basis-60">
              <p className="font-semibold break-words">{p.name}</p>
              <p className="font-mono text-xs break-all text-slate-600">{p.sku} · {p.mpn}</p>
            </div>
            <p className="text-sm">₹{p.price.toLocaleString('en-IN')} · Qty {p.quantity}</p>
            <p className={`text-xs font-semibold ${p.published ? 'text-emerald-700' : 'text-slate-500'}`}>{p.published ? 'Published' : 'Draft'}{p.isSample && ' · Sample'}</p>
            <div className="flex gap-3 text-sm font-semibold"><Link to={`/admin/edit/${p._id}`} className="text-blue">Edit</Link><button onClick={() => remove(p)} className="text-red-700">Delete</button></div>
          </li>
        ))}
      </ul>
      {data && data.pages > 1 && (
        <div className="mt-4 flex items-center gap-3">
          <button className="btn btn-ghost disabled:opacity-40" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="text-sm">{page} / {data.pages}</span>
          <button className="btn btn-ghost disabled:opacity-40" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </>
  )
}
