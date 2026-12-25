import { useState, type FormEvent } from 'react'
import { api, useApi } from '../../lib/api'

export default function Manage() {
  const home = useApi<{ offer?: string; heading?: string }>('/home')
  const complaints = useApi<{ _id: string; ref: string; email: string; message: string; reply: string }[]>('/admin/complaints')
  const [msg, setMsg] = useState('')
  const run = async (job: () => Promise<unknown>, done: () => void) => { try { await job(); setMsg('Saved.'); done() } catch (e) { setMsg((e as Error).message) } }
  const send = (e: FormEvent<HTMLFormElement>, path: string, method: string, done: () => void) => {
    e.preventDefault(); const form = e.currentTarget
    run(() => api(path, method, Object.fromEntries(new FormData(form))), () => { done() })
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
        <h2 className="text-xl font-bold">Home page</h2>
        {home.data && <form className="space-y-2" onSubmit={(e) => send(e, '/admin/home', 'PUT', () => {})}>
          <input name="heading" defaultValue={home.data.heading} placeholder="Main heading" aria-label="Main heading" className="field" />
          <input name="offer" defaultValue={home.data.offer} placeholder="Offer text (empty = no offer)" aria-label="Offer text" className="field" />
          <button className="btn btn-primary">Save home page</button>
        </form>}
    </div>
  )
}
