import { useEffect, useState, type FormEvent } from 'react'
import { Link, NavLink, Route, Routes, useNavigate, useParams } from 'react-router'
import Logo from '../../components/Logo'
import { LoadingState } from '../../components/States'
import { api, useApi } from '../../lib/api'
import { usePageMeta } from '../../lib/usePageMeta'
import ProductList from './ProductList'
import ProductForm from './ProductForm'
import Manage from './Manage'
import Orders from './Orders'
import Enquiries from './Enquiries'

function Login({ onDone }: { onDone: () => void }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setError('')
    try { await api('/auth/login', 'POST', Object.fromEntries(new FormData(e.currentTarget))); onDone() }
    catch (err) { setError((err as Error).message) }
    finally { setBusy(false) }
  }
  return (
    <div className="grid min-h-screen place-items-center bg-ink p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-700 bg-surface p-6 text-white">
        <Logo />
        <h1 className="text-xl font-bold">Owner sign in</h1>
        <label className="block text-sm">Email<input name="email" type="email" required autoComplete="username" className="field mt-1" /></label>
        <label className="block text-sm">Password<input name="password" type="password" required autoComplete="current-password" className="field mt-1" /></label>
        <p role="alert" className="text-sm text-amber-400">{error}</p>
        <button disabled={busy} className="btn btn-primary w-full">{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  )
}

function Edit() {
  const { id } = useParams()
  return <ProductForm key={id ?? 'new'} id={id} />
}

export default function Admin() {
  usePageMeta('Admin')
  useEffect(() => {
    const tag = Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex, nofollow' })
    document.head.append(tag)
    return () => tag.remove()
  }, [])
  const me = useApi<{ email: string }>('/auth/me')
  const go = useNavigate()
  if (me.loading) return <LoadingState />
  if (!me.data) return <Login onDone={me.reload} />
  const logout = async () => { await api('/auth/logout', 'POST').catch(() => {}); me.reload(); go('/admin') }
  return (
    <div className="min-h-screen">
      <header className="bg-ink text-white">
        <div className="wrap flex h-16 items-center justify-between gap-3">
          <Logo />
          <div className="flex items-center gap-4 text-sm"><Link to="/" className="hidden hover:text-cyan sm:block">View site</Link><button onClick={logout} className="btn btn-ghost !py-2">Sign out</button></div>
        </div>
      </header>
      <nav className="wrap flex gap-2 overflow-x-auto border-b border-slate-200 py-2 text-sm font-semibold" aria-label="Admin">{[['/admin', 'Products'], ['/admin/orders', 'Orders'], ['/admin/enquiries', 'Enquiries'], ['/admin/manage', 'Manage']].map(([to, label]) => <NavLink key={to} to={to} end className={({ isActive }) => `rounded-lg px-4 py-2 ${isActive ? 'bg-blue text-white' : 'hover:bg-slate-200'}`}>{label}</NavLink>)}</nav>
      <main className="wrap py-8">
        <Routes>
          <Route index element={<ProductList />} />
          <Route path="manage" element={<Manage />} />
          <Route path="orders" element={<Orders />} />
          <Route path="enquiries" element={<Enquiries />} />
          <Route path="new" element={<Edit />} />
          <Route path="edit/:id" element={<Edit />} />
          <Route path="*" element={<ProductList />} />
        </Routes>
      </main>
    </div>
  )
}
