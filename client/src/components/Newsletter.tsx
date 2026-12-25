import { useState, type FormEvent } from 'react'
export default function Newsletter() {
  const [msg, setMsg] = useState('')
  const submit = (e: FormEvent) => { e.preventDefault(); setMsg('Subscriptions are not open yet, so your email was not saved.') }
  return (
    <section className="border-y border-slate-200 bg-white">
      <div className="wrap grid gap-5 py-10 md:grid-cols-2 md:items-center">
        <div><h2 className="text-2xl font-bold">Newsletter</h2><p className="mt-1 text-slate-600">New parts and store updates by email.</p></div>
        <form onSubmit={submit}>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input type="email" required aria-label="Email address" placeholder="you@example.com" className="field" />
            <button className="btn btn-primary">Subscribe</button>
          </div>
          <p role="status" className="mt-2 text-sm text-amber-700">{msg}</p>
        </form>
      </div>
    </section>
  )
}
