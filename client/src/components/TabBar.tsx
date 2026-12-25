import { NavLink } from 'react-router'
import { Home, LayoutGrid, PackageSearch, ShoppingCart } from 'lucide-react'
import { useCart } from '../lib/cart'

const tabs = [['/', 'Home', Home], ['/categories', 'Categories', LayoutGrid], ['/cart', 'Cart', ShoppingCart], ['/account', 'Account', PackageSearch]] as const
/** App-style bottom navigation for phones. */
export default function TabBar() {
  const { count } = useCart()
  return (
    <nav aria-label="Quick links" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      {tabs.map(([to, label, Icon]) => (
        <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${isActive ? 'text-blue' : 'text-slate-500'}`}>
          <span className="relative"><Icon size={22} />{to === '/cart' && count > 0 && <span className="absolute -top-1 -right-2.5 grid h-4 min-w-4 place-items-center rounded-full bg-blue px-1 text-[10px] text-white">{count}</span>}</span>
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
