import { createPortal } from 'react-dom'
import { business } from '../data/business'

export interface Order {
  _id: string; ref: string; status: string; amountPaise: number; subtotal: number; shipping: number; createdAt: string; testMode: boolean; stockIssue: boolean
  razorpayPaymentId?: string; courier?: string; trackingId?: string
  customer: { name: string; email: string; phone: string; address: string; city: string; state: string; pincode: string }
  items: { name: string; sku: string; price: number; quantity: number }[]
}
const rs = (n: number) => `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`

/** Hidden on screen; only these sheets come out when printing (one bill per page). */
export default function Bills({ orders }: { orders: Order[] }) {
  return createPortal(
    <div className="bills">
      {orders.map((o) => (
        <section key={o.ref} className="bill">
          <h1 className="text-2xl font-bold">{business.name}</h1>
          <p>{business.address} · {business.phone} · {business.email}</p>
          <h2 className="mt-4 border-y border-black py-1 font-bold">Bill {o.ref}{o.testMode && ' (TEST, not a real sale)'}</h2>
          <p className="mt-2">Date: {new Date(o.createdAt).toLocaleDateString('en-IN')} · Paid online{o.razorpayPaymentId && ` (${o.razorpayPaymentId})`}</p>
          <p className="mt-2"><strong>{o.customer.name}</strong>, {o.customer.phone}<br />{o.customer.address}, {o.customer.city}, {o.customer.state} {o.customer.pincode}</p>
          <table className="mt-4 w-full text-left">
            <thead><tr className="border-b border-black"><th>Item</th><th>Qty</th><th>Price</th><th className="text-right">Amount</th></tr></thead>
            <tbody>{o.items.map((i) => <tr key={i.sku} className="border-b border-slate-300"><td>{i.name} ({i.sku})</td><td>{i.quantity}</td><td>{rs(i.price)}</td><td className="text-right">{rs(i.price * i.quantity)}</td></tr>)}</tbody>
          </table>
          <p className="mt-3 text-right">Subtotal: {rs(o.subtotal)}<br />Delivery: {rs(o.shipping)}<br /><strong>Total paid: {rs(o.amountPaise / 100)}</strong></p>
          {o.trackingId && <p className="mt-3">Courier: {o.courier} · Tracking ID: {o.trackingId}</p>}
        </section>
      ))}
    </div>, document.body)
}
