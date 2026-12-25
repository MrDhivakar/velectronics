import { useEffect } from 'react'
import { Link, NavLink, Route, Routes, useNavigate, useParams } from 'react-router'
import Logo from '../../components/Logo'
import { LoadingState } from '../../components/States'
import { api, useApi } from '../../lib/api'
import { usePageMeta } from '../../lib/usePageMeta'
import ProductList from './ProductList'
import ProductForm from './ProductForm'
import NotFound from '../NotFound'
import Manage from './Manage'
import Orders from './Orders'
import Enquiries from './Enquiries'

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
  const me = useApi<{ role: string }>('/account/me')
  const go = useNavigate()
  if (me.loading) return <LoadingState />
  if (me.data?.role !== 'admin') return <NotFound />
  const logout = async () => { await api('/account/logout', 'POST').catch(() => {}); go('/') }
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
