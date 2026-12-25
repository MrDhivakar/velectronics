import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import Bills, { type Order } from '../components/Bill'
import { api } from '../lib/api'
import { usePageMeta } from '../lib/usePageMeta'

const steps = ['paid', 'shipped', 'delivered']
const label: Record<string, string> = { paid: 'Order paid', shipped: 'Shipped', delivered: 'Delivered' }
export default function Track() {
  usePageMeta('Track order')
  const [params] = useSearchParams()
  const [order, setOrder] = useState<Order>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setError(''); setOrder(undefined)
    try { setOrder(await api<Order>('/orders/track', 'POST', Object.fromEntries(new FormData(e.currentTarget)))) }
    catch (err) { setError((err as Error).message) }
    finally { setBusy(false) }
  }
  return (
    <div className="wrap !max-w-xl py-10">
      <h1 className="text-2xl font-bold">Track your order</h1>
      <form onSubmit={submit} className="mt-4 space-y-3">
        <label className="block text-sm font-medium">Order number<input name="ref" required defaultValue={params.get('ref') ?? ''} placeholder="VO-1A2B3C4D" className="field mt-1" /></label>
        <label className="block text-sm font-medium">Mobile number used for the order<input name="phone" type="tel" required className="field mt-1" /></label>
        <button disabled={busy} className="btn btn-primary w-full">{busy ? 'Checking…' : 'Track order'}</button>
      </form>
      <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>
      {order && (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="font-bold">{order.ref}</h2>
          {order.status === 'cancelled' ? <p className="mt-2">This order was cancelled. Contact us about your refund.</p> : (
            <ol className="mt-3 grid grid-cols-3 gap-2 text-sm">
              {steps.map((s, i) => <li key={s} aria-current={s === order.status ? 'step' : undefined} className={`border-t-4 pt-2 ${i <= steps.indexOf(order.status) ? 'border-blue font-semibold' : 'border-slate-200 text-slate-500'}`}>{label[s]}</li>)}
            </ol>
          )}
          {order.trackingId && <p className="mt-4 break-words">Courier: <strong>{order.courier}</strong><br />Tracking ID: <strong className="font-mono select-all">{order.trackingId}</strong></p>}
          <ul className="mt-4 text-sm">{order.items.map((i) => <li key={i.sku}>{i.quantity} × {i.name}</li>)}</ul>
          <p className="mt-2 font-bold">Total paid: ₹{(order.amountPaise / 100).toLocaleString('en-IN')}</p>
          <button onClick={() => window.print()} className="btn btn-primary mt-4">Print bill</button>
          <Bills orders={[order]} />
        </div>
      )}
    </div>
  )
}
