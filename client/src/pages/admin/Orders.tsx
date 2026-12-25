import { useState } from 'react'
import { flushSync } from 'react-dom'
import Bills, { type Order } from '../../components/Bill'
import { LoadingState } from '../../components/States'
import { api, useApi } from '../../lib/api'
import type { ProductList as List } from '../../data/catalog'

export default function Orders() {
  const [status, setStatus] = useState('paid')
  const [page, setPage] = useState(1)
  const { data, error, reload } = useApi<List<Order>>(`/admin/orders?page=${page}${status && `&status=${status}`}`)
  const [failed, setFailed] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  const [courier, setCourier] = useState<Record<string, string>>({})
  const [tracking, setTracking] = useState<Record<string, string>>({})
  const [printing, setPrinting] = useState<Order[]>([])
  const selected = data?.items.filter((o) => picked.includes(o._id)) ?? []
  const print = (orders: Order[]) => { flushSync(() => setPrinting(orders)); window.print() }
  const save = async (orders: Order[], status: string) => {
    setFailed('')
    const missing = status !== 'cancelled' && orders.find((o) => !(courier[o._id] ?? o.courier)?.trim() || !(tracking[o._id] ?? o.trackingId)?.trim())
    if (missing) return setFailed(`Enter courier service and tracking ID for ${missing.ref}.`)
    const errors: string[] = []
    for (const o of orders) {
      try { await api(`/admin/orders/${o._id}`, 'PATCH', { status, courier: courier[o._id] ?? o.courier, trackingId: tracking[o._id] ?? o.trackingId }) }
      catch (e) { errors.push(`${o.ref}: ${(e as Error).message}`) }
    }
    setFailed(errors.join(' ')); setPicked([]); reload()
  }
  return (
    <>
      <h1 className="text-2xl font-bold">Orders {data && <span className="text-slate-500">({data.total})</span>}</h1>
      <div className="mt-4 flex gap-2">
        <select aria-label="Order filter" className="field max-w-52" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); setPicked([]) }}>
          <option value="">All</option><option value="paid">Paid (to ship)</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option><option value="pending">Unpaid</option>
        </select>
        <button onClick={reload} className="btn btn-primary">Refresh</button>
      </div>
      <p role="alert" className="my-2 text-sm text-red-700">{failed || error?.message}</p>
      {!data && !error && <LoadingState />}
      {data && !data.items.length && <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">No orders found.</p>}
      {selected.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
          <strong>{selected.length} selected</strong>
          <button className="btn btn-primary" onClick={() => print(selected)}>Print bills</button>
          <button className="btn btn-primary" onClick={() => save(selected.filter((o) => o.status === 'paid'), 'shipped')}>Mark shipped</button>
          <button className="btn btn-primary" onClick={() => save(selected.filter((o) => o.status !== 'cancelled'), 'delivered')}>Mark delivered</button>
        </div>
      )}
      <Bills orders={printing} />
      <div className="space-y-3">
        {data?.items.map((o) => (
          <div key={o._id} className="flex items-start gap-2">
          <input type="checkbox" aria-label={`Select ${o.ref}`} className="mt-5 size-5" disabled={o.status === 'pending'} checked={picked.includes(o._id)} onChange={(e) => setPicked(e.target.checked ? [...picked, o._id] : picked.filter((id) => id !== o._id))} />
          <details className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white p-4 text-sm">
            <summary className="cursor-pointer"><span className="font-mono font-semibold">{o.ref}</span> · ₹{(o.amountPaise / 100).toLocaleString('en-IN')} · {o.customer.name} · <span className="font-semibold text-blue capitalize">{o.status}</span>{o.testMode && ' · TEST'}{o.stockIssue && <strong className="text-red-700"> · STOCK PROBLEM</strong>}<span className="block text-xs text-slate-500">{new Date(o.createdAt).toLocaleString('en-IN')}</span></summary>
            <div className="mt-3 space-y-2 break-words">
              <p>{o.customer.phone} · {o.customer.email}</p>
              <p>{o.customer.address}, {o.customer.city}, {o.customer.state} {o.customer.pincode}</p>
              <ul>{o.items.map((i) => <li key={i.sku}>{i.quantity} × {i.name} ({i.sku}) @ ₹{i.price}</li>)}</ul>
              {o.razorpayPaymentId && <p className="font-mono text-xs">Payment: {o.razorpayPaymentId}</p>}
              {o.status !== 'pending' && o.status !== 'cancelled' && <>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input aria-label={`Courier service for ${o.ref}`} placeholder="Courier service (DTDC, India Post…)" maxLength={80} className="field" value={courier[o._id] ?? o.courier ?? ''} onChange={(e) => setCourier({ ...courier, [o._id]: e.target.value })} />
                  <input aria-label={`Tracking ID for ${o.ref}`} placeholder="Tracking ID" maxLength={80} className="field" value={tracking[o._id] ?? o.trackingId ?? ''} onChange={(e) => setTracking({ ...tracking, [o._id]: e.target.value })} />
                </div>
                <div className="flex flex-wrap gap-2">
                  {o.status !== 'delivered' && <button className="btn btn-primary" onClick={() => save([o], 'shipped')}>{o.status === 'shipped' ? 'Update tracking' : 'Mark shipped'}</button>}
                  <button className="btn btn-primary" onClick={() => save([o], 'delivered')}>{o.status === 'delivered' ? 'Update tracking' : 'Mark delivered'}</button>
                  <button className="btn btn-primary" onClick={() => print([o])}>Print bill</button>
                  {o.status === 'paid' && o.stockIssue && <button className="btn btn-primary" onClick={() => save([o], 'cancelled')}>Cancel (no stock)</button>}
                </div>
                {o.stockIssue && <p className="text-xs text-slate-500">If you cancel for no stock, refund the customer in the Razorpay dashboard.</p>}
              </>}
            </div>
          </details>
          </div>
        ))}
      </div>
      {data && data.pages > 1 && (
        <div className="mt-4 flex items-center gap-3">
          <button className="btn btn-ghost disabled:opacity-40" disabled={page <= 1} onClick={() => { setPage(page - 1); setPicked([]) }}>Previous</button>
          <span>{page} / {data.pages}</span>
          <button className="btn btn-ghost disabled:opacity-40" disabled={page >= data.pages} onClick={() => { setPage(page + 1); setPicked([]) }}>Next</button>
        </div>
      )}
    </>
  )
}
