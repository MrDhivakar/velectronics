import { useState, type FormEvent } from 'react'
import { LogOut } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import GoogleButton from '../components/GoogleButton'
import Profile, { type Saved } from '../components/Profile'
import Bills, { type Order } from '../components/Bill'
import { LoadingState } from '../components/States'
import { api, useApi } from '../lib/api'

interface Me { name: string; email: string; phone: string; role: string; address?: Saved; hasPassword: boolean; orders: Order[]; complaints: { _id: string; ref: string; message: string; reply: string; status: string }[] }
export default function Account() {
  const me = useApi<Me>('/account/me')
  const [isNew, setNew] = useState(false)
  const [msg, setMsg] = useState('')
  const [bill, setBill] = useState<Order[]>([])
  const [params] = useSearchParams()
  const go = useNavigate()
  const send = async (e: FormEvent<HTMLFormElement>, path: string, done: () => void) => {
    e.preventDefault(); setMsg('')
    const form = e.currentTarget
    try { await api(path, 'POST', Object.fromEntries(new FormData(form))); form.reset(); done() } catch (err) { setMsg((err as Error).message) }
  }
  const input = (name: string, label: string, type = 'text') => <label className="block text-sm font-medium">{label}<input name={name} type={type} required className="field mt-1" /></label>
  if (me.loading) return <LoadingState />
  if (!me.data) return (
    <form className="wrap !max-w-md space-y-3 py-10" onSubmit={(e) => send(e, isNew ? '/account/register' : '/account/login', () => params.get('next') === 'cart' ? go('/cart') : me.reload())}>
      <h1 className="text-2xl font-bold">{isNew ? 'Create account' : 'Sign in'}</h1>
      {isNew && <>{input('name', 'Full name')}{input('phone', 'Mobile number', 'tel')}</>}
      {input('email', 'Email', 'email')}{input('password', 'Password', 'password')}
      <p role="alert" className="text-sm text-red-700">{msg}</p>
      <button className="btn btn-primary w-full">{isNew ? 'Create account' : 'Sign in'}</button>
      <GoogleButton onDone={() => params.get('next') === 'cart' ? go('/cart') : me.reload()} onError={setMsg} />
      <button type="button" className="w-full text-sm font-semibold text-blue" onClick={() => { setNew(!isNew); setMsg('') }}>{isNew ? 'I already have an account' : 'New customer? Register'}</button>
    </form>
  )
  const u = me.data
  return (
    <div className="wrap !max-w-2xl space-y-4 py-8">
      <h1 className="text-2xl font-bold">{u.name}</h1>
      <p className="text-sm">{u.email} · {u.phone}</p>
      <button className="btn w-full border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 sm:w-auto" onClick={async () => { await api('/account/logout', 'POST'); me.reload() }}><LogOut size={18} /> Log out</button>
      <p role="status" className="text-sm font-medium">{msg}</p>
      {u.role === 'admin' && <Link to="/admin" className="btn btn-primary">Open admin panel</Link>}
      <Profile me={u} done={(m) => { setMsg(m); if (m === 'Saved.') me.reload() }} />
      <h2 className="text-lg font-bold">My orders</h2>
      {!u.orders.length && <p className="text-sm">No orders yet.</p>}
      {u.orders.map((o) => (
        <div key={o.ref} className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 text-sm">
          <p className="font-bold">{o.ref} · ₹{(o.amountPaise / 100).toLocaleString('en-IN')} · <span className="capitalize">{o.status}</span></p>
          <p>{o.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}</p>
          {o.trackingId && <p>{o.courier}: <span className="select-all font-mono">{o.trackingId}</span></p>}
          <button className="font-semibold text-blue" onClick={() => { setBill([o]); setTimeout(() => window.print(), 100) }}>Print bill</button>
          <details><summary className="cursor-pointer font-semibold">Raise a complaint</summary>
            <form className="mt-2 space-y-2" onSubmit={(e) => send(e, '/account/complaints', () => { me.reload(); setMsg('Complaint sent.') })}>
              <input type="hidden" name="ref" value={o.ref} />
              <textarea name="message" required maxLength={1000} aria-label="Complaint" className="field" />
              <button className="btn btn-primary">Send complaint</button>
            </form>
          </details>
        </div>
      ))}
      {u.complaints.length > 0 && <h2 className="text-lg font-bold">My complaints</h2>}
      {u.complaints.map((c) => <p key={c._id} className="rounded-xl bg-white p-3 text-sm">{c.ref}: {c.message}<br /><strong>{c.reply || 'Waiting for reply'}</strong></p>)}
      <Bills orders={bill} />
    </div>
  )
}
