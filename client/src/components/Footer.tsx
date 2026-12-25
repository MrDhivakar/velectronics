import { Link } from 'react-router'
import Logo from './Logo'
import ContactDetails from './ContactDetails'
const cols = [
  ['Shop', [['/products', 'All products'], ['/categories', 'Categories'], ['/brands', 'Manufacturers'], ['/track', 'Track order']]],
  ['Business', [['/bulk-enquiry', 'Bulk enquiry'], ['/bom-upload', 'BOM quotation'], ['/about', 'About'], ['/contact', 'Contact']]],
  ['Policies', [['/policies/privacy', 'Privacy'], ['/policies/terms', 'Terms'], ['/policies/shipping', 'Shipping'], ['/policies/returns', 'Returns & refunds']]],
] as const
export default function Footer() {
  return (
    <footer className="bg-ink text-slate-300">
      <div className="wrap grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.2fr]">
        <div><Logo /><p className="mt-4 font-mono text-xs tracking-widest text-cyan">BUILD • CONNECT • INNOVATE</p></div>
        {cols.map(([h, list]) => (
          <nav key={h} aria-label={h}>
            <h2 className="text-sm font-semibold text-white">{h}</h2>
            <ul className="mt-2 text-sm">{list.map(([to, l]) => <li key={to}><Link to={to} className="inline-block py-1.5 hover:text-cyan">{l}</Link></li>)}</ul>
          </nav>
        ))}
        <div className="text-sm"><h2 className="font-semibold text-white">Contact</h2><div className="mt-3"><ContactDetails /></div></div>
      </div>
      <p className="wrap border-t border-slate-800 py-5 text-xs text-slate-400">© {new Date().getFullYear()} V Electronics. All rights reserved.</p>
    </footer>
  )
}
