import { useState } from 'react'
import { LoadingState } from '../../components/States'
import { api, useApi } from '../../lib/api'
import type { ProductList as List } from '../../data/catalog'
import type { AdminEnquiry } from './types'

/** Quote every cell and neutralise spreadsheet formulas typed by visitors. */
const cell = (v: string | number) => `"${String(v).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`
function download(e: AdminEnquiry) {
  const csv = [['MPN', 'Qty', 'Note'], ...e.items.map((i) => [i.mpn, i.quantity, i.note])].map((r) => r.map(cell).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv' }))
  Object.assign(document.createElement('a'), { href: url, download: `${e.ref}.csv` }).click()
  URL.revokeObjectURL(url)
}

export default function Enquiries() {
  const [type, setType] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const { data, error, reload } = useApi<List<AdminEnquiry>>(`/admin/enquiries?page=${page}${type && `&type=${type}`}${status && `&status=${status}`}`)
  const [failed, setFailed] = useState('')
  const run = async (action: () => Promise<unknown>) => {
    setFailed('')
    try { await action(); reload() } catch (e) { setFailed((e as Error).message) }
  }
  return (
    <>
      <h1 className="text-2xl font-bold">Enquiries {data && <span className="text-slate-500">({data.total})</span>}</h1>
      <div className="mt-4 flex gap-2">
        <select aria-label="Type" className="field max-w-44" value={type} onChange={(e) => { setType(e.target.value); setPage(1) }}><option value="">All types</option><option value="bulk">Bulk</option><option value="bom">BOM</option></select>
        <select aria-label="Status filter" className="field max-w-44" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }}><option value="">All statuses</option><option value="new">New</option><option value="quoted">Quoted</option><option value="closed">Closed</option></select>
        <button onClick={reload} className="btn btn-primary">Refresh</button>
      </div>
      <p role="alert" className="my-2 text-sm text-red-700">{failed || error?.message}</p>
      {!data && !error && <LoadingState />}
      {data && !data.items.length && <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">No enquiries found.</p>}
      <div className="space-y-3">
        {data?.items.map((e) => (
          <details key={e._id} className="rounded-xl border border-slate-200 bg-white p-4">
            <summary className="cursor-pointer text-sm">
              <span className="font-mono font-semibold">{e.ref}</span> · {e.type.toUpperCase()} · {e.name} · {e.items.length} line(s) · <span className="font-semibold text-blue capitalize">{e.status}</span>
              <span className="block text-xs text-slate-500">{new Date(e.createdAt).toLocaleString('en-IN')}</span>
            </summary>
            <div className="mt-3 space-y-3 text-sm break-words">
              <p><a className="text-blue underline" href={`mailto:${encodeURIComponent(e.email)}?subject=${encodeURIComponent(`V Electronics quotation ${e.ref}`)}`}>{e.email}</a> · <a className="text-blue underline" href={`tel:${e.phone}`}>{e.phone}</a>{e.company && ` · ${e.company}`}</p>
              {e.message && <p className="whitespace-pre-line">{e.message}</p>}
              <div className="max-h-80 overflow-auto">
                <table className="w-full text-left"><thead><tr className="border-b text-slate-500"><th className="py-1">MPN</th><th>Qty</th><th>Note</th></tr></thead>
                  <tbody>{e.items.map((i, n) => <tr key={n} className="border-b border-slate-100"><td className="py-1 pr-2 font-mono">{i.mpn}</td><td className="pr-2">{i.quantity}</td><td>{i.note}</td></tr>)}</tbody></table>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <select aria-label={`Status of ${e.ref}`} className="field max-w-40" value={e.status} onChange={(x) => run(() => api(`/admin/enquiries/${e._id}`, 'PATCH', { status: x.target.value }))}><option value="new">New</option><option value="quoted">Quoted</option><option value="closed">Closed</option></select>
                <button onClick={() => download(e)} className="font-semibold text-blue">Download CSV</button>
                <button onClick={() => window.confirm(`Delete ${e.ref}? This cannot be undone.`) && run(() => api(`/admin/enquiries/${e._id}`, 'DELETE'))} className="font-semibold text-red-700">Delete</button>
              </div>
            </div>
          </details>
        ))}
      </div>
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
