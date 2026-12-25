import { useState, type FormEvent } from 'react'
import { api, useApi } from '../../lib/api'

export default function Manage() {
  const home = useApi<{ offer?: string; heading?: string }>('/home')
  const staff = useApi<{ _id: string; email: string }[]>('/admin/staff')
  const complaints = useApi<{ _id: string; ref: string; email: string; message: string; reply: string }[]>('/admin/complaints')
  const [msg, setMsg] = useState('')
  const run = async (job: () => Promise<unknown>, done: () => void) => { try { await job(); setMsg('Saved.'); done() } catch (e) { setMsg((e as Error).message) } }
  const send = (e: FormEvent<HTMLFormElement>, path: string, method: string, done: () => void) => {
    e.preventDefault(); const form = e.currentTarget
    run(() => api(path, method, Object.fromEntries(new FormData(form))), () => { if (method === 'POST') form.reset(); done() })
  }
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <p role="status" className="font-semibold">{msg}</p>
      <h2 className="text-xl font-bold">Complaints</h2>
      {complaints.data?.map((c) => (
        <form key={c._id} className="space-y-2 rounded-xl bg-white p-3 text-sm" onSubmit={(e) => send(e, `/admin/complaints/${c._id}`, 'PATCH', complaints.reload)}>
          <p><strong>{c.ref}</strong> {c.email}<br />{c.message}</p>
          <input name="reply" required defaultValue={c.reply} placeholder="Reply" aria-label="Reply" className="field" />
          <button className="btn btn-primary">Send reply</button>
        </form>
      ))}
      {staff.data && <>
        <h2 className="text-xl font-bold">Home page</h2>
        {home.data && <form className="space-y-2" onSubmit={(e) => send(e, '/admin/home', 'PUT', () => {})}>
          <input name="heading" defaultValue={home.data.heading} placeholder="Main heading" aria-label="Main heading" className="field" />
          <input name="offer" defaultValue={home.data.offer} placeholder="Offer text (empty = no offer)" aria-label="Offer text" className="field" />
          <button className="btn btn-primary">Save home page</button>
        </form>}
        <h2 className="text-xl font-bold">Staff</h2>
        {staff.data.map((s) => <p key={s._id} className="flex justify-between text-sm">{s.email}<button className="text-red-700" onClick={() => run(() => api(`/admin/staff/${s._id}`, 'DELETE'), staff.reload)}>Remove</button></p>)}
        <form className="space-y-2" onSubmit={(e) => send(e, '/admin/staff', 'POST', staff.reload)}>
          <input name="email" type="email" required placeholder="Staff email" aria-label="Staff email" className="field" />
          <input name="password" type="password" required minLength={8} placeholder="Password" aria-label="Staff password" className="field" />
          <button className="btn btn-primary">Add staff</button>
        </form>
      </>}
    </div>
  )
}
