import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { ChevronDown, LayoutGrid, Menu, ShoppingCart, X } from 'lucide-react'
import Logo from './Logo'
import SearchBar from './SearchBar'
import MegaMenu from './MegaMenu'
import { useCart } from '../lib/cart'
import { categories } from '../data/catalog'

const links = [['/products', 'Products'], ['/brands', 'Brands'], ['/bulk-enquiry', 'Bulk Enquiry'], ['/bom-upload', 'BOM Upload'], ['/about', 'About'], ['/contact', 'Contact']]

export default function Navbar() {
  const [mega, setMega] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const { pathname, search } = useLocation()
  const { count } = useCart()
  useEffect(() => { setMega(false); setDrawer(false) }, [pathname, search])
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMega(false); setDrawer(false) } }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])
  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-ink text-white">
      <div className="wrap flex h-16 items-center gap-4 lg:h-20 lg:gap-10">
        <Logo />
        <div className="hidden flex-1 md:block"><SearchBar /></div>
        <div className="ml-auto flex items-center gap-1">
          <Link to="/account" className="hidden p-2 text-sm font-semibold md:block">Account</Link>
          <Link to="/cart" className="relative p-2" aria-label={`Cart, ${count} items`}>
            <ShoppingCart size={22} />
            {count > 0 && <span className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-cyan px-1 text-[11px] font-bold text-ink">{count}</span>}
          </Link>
          <button className="p-2 lg:hidden" onClick={() => setDrawer(!drawer)} aria-expanded={drawer} aria-label="Toggle menu">{drawer ? <X /> : <Menu />}</button>
        </div>
      </div>
      <div className="wrap pb-3 md:hidden"><SearchBar /></div>
      <div className="relative hidden border-t border-slate-800 lg:block" onMouseLeave={() => setMega(false)}>
        <nav className="wrap flex items-center gap-8 text-sm" aria-label="Main">
          <button onClick={() => setMega(!mega)} onMouseEnter={() => setMega(true)} aria-expanded={mega} aria-controls="mega-menu" className="flex items-center gap-2 py-3 font-semibold text-cyan">
            <LayoutGrid size={16} /> All Categories <ChevronDown size={14} />
          </button>
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} onMouseEnter={() => setMega(false)} className={({ isActive }) => `py-3 ${isActive ? 'text-cyan' : 'text-slate-300 hover:text-white'}`}>{label}</NavLink>
          ))}
        </nav>
        {mega && <MegaMenu onSelect={() => setMega(false)} />}
      </div>
      {drawer && (
        <nav className="max-h-[calc(100dvh-8rem)] overflow-y-auto border-t border-slate-800 lg:hidden" aria-label="Mobile">
          <div className="wrap py-3">
            {links.map(([to, label]) => <Link key={to} to={to} className="block border-b border-slate-800 py-3">{label}</Link>)}
            <details className="py-3">
              <summary className="cursor-pointer font-semibold text-cyan">Categories</summary>
              {categories.map((c) => <Link key={c.slug} to={`/categories/${c.slug}`} className="block py-2.5 pl-3 text-sm text-slate-300">{c.name}</Link>)}
            </details>
          </div>
        </nav>
      )}
    </header>
  )
}
