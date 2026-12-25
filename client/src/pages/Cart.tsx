import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { CheckCircle2, Trash2 } from 'lucide-react'
import { api, useApi, ApiError } from '../lib/api'
import { useCart } from '../lib/cart'
import { imageFor, type Product } from '../data/catalog'
import { price } from '../components/ProductCard'
import { LoadingState } from '../components/States'
import { usePageMeta } from '../lib/usePageMeta'

declare global { interface Window { Razorpay?: new (options: object) => { open: () => void } } }
const loadCheckout = () => new Promise<void>((resolve, reject) => {
  if (window.Razorpay) return resolve()
  const s = document.createElement('script')
  s.src = 'https://checkout.razorpay.com/v1/checkout.js'
  s.onload = () => resolve()
  s.onerror = () => { s.remove(); reject(new Error('Could not load Razorpay. Check your internet connection.')) }
  document.body.append(s)
})

export default function Cart() {
  usePageMeta('Cart and checkout')
  const cart = useCart()
  const config = useApi<{ enabled: boolean; testMode: boolean; shippingFee: number }>('/checkout/config')
  const me = useApi<{ name: string; email: string; phone?: string; address?: Record<string, string> }>('/account/me')
  const [products, setProducts] = useState<Record<string, Product | null>>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [paid, setPaid] = useState('')
  const [loadFailed, setLoadFailed] = useState(false)

  const slugs = cart.lines.map((l) => l.slug).join(',')
  useEffect(() => {
    let live = true
    setLoadFailed(false)
    for (const slug of slugs.split(',').filter(Boolean)) {
      api<Product>(`/products/${encodeURIComponent(slug)}`)
        .then((p) => { if (live) setProducts((m) => ({ ...m, [slug]: p })) })
        .catch((e) => { if (!live) return; if (e instanceof ApiError && e.status === 404) setProducts((m) => ({ ...m, [slug]: null })); else setLoadFailed(true) })
    }
    return () => { live = false }
  }, [slugs])

  if (paid) return (
    <div role="status" className="wrap py-20 text-center">
      <CheckCircle2 className="mx-auto text-emerald-600" size={44} />
      <h1 className="mt-3 text-2xl font-bold">Payment successful</h1>
      <p className="mt-2 text-slate-600">Your order number is <strong className="font-mono">{paid}</strong>. Please note it down to track your order.</p>
      <Link to={`/track?ref=${paid}`} className="btn btn-primary mt-6 mr-3">Track order and bill</Link>
      <Link to="/products" className="btn btn-primary mt-6">Continue shopping</Link>
    </div>
  )
  if (!cart.lines.length) return <div className="wrap py-20 text-center"><h1 className="text-2xl font-bold">Your cart is empty</h1><Link to="/products" className="btn btn-primary mt-6">Explore products</Link></div>
  if (loadFailed) return <div role="alert" className="wrap py-20 text-center"><p>Your cart could not be loaded. Please reload the page.</p></div>
  if (cart.lines.some((l) => products[l.slug] === undefined) || config.loading || me.loading) return <LoadingState />

  const unavailable = cart.lines.filter((l) => !products[l.slug] || products[l.slug]!.stock === 'out')
  const subtotal = cart.lines.reduce((n, l) => n + (products[l.slug]?.price ?? 0) * l.quantity, 0)
  const shipping = config.data?.shippingFee ?? 0

  const pay = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setError('')
    const customer = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    try {
      await loadCheckout()
      const order = await api<{ ref: string; razorpayOrderId: string; amountPaise: number; keyId: string }>('/checkout', 'POST', { customer, items: cart.lines })
      new window.Razorpay!({
        key: order.keyId, order_id: order.razorpayOrderId, amount: order.amountPaise, currency: 'INR',
        name: 'V Electronics', description: `Order ${order.ref}`, image: `${location.origin}/icon-192.png`,
        prefill: { name: customer.name, email: customer.email, contact: customer.phone },
        theme: { color: '#1556C9' },
        modal: { ondismiss: () => setBusy(false) },
        handler: async (response: object) => {
          try { const done = await api<{ ref: string }>('/checkout/verify', 'POST', response); cart.clear(); setPaid(done.ref) }
          catch { setError(`We could not confirm the payment for order ${order.ref}. If money was debited, do not pay again; contact us with this number.`) }
          finally { setBusy(false) }
        },
      }).open()
    } catch (err) { setError((err as Error).message); setBusy(false) }
  }
  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block text-sm font-medium">{label}<input name={name} defaultValue={({ ...me.data?.address, name: me.data?.name, email: me.data?.email, phone: me.data?.phone } as Record<string, string | undefined>)[name]} required className="field mt-1" {...props} /></label>
  )
  return (
    <div className="wrap grid gap-8 py-10 lg:grid-cols-[1.2fr_1fr]">
      <section>
        <h1 className="text-2xl font-bold">Your cart</h1>
        <ul className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {cart.lines.map((l) => {
            const p = products[l.slug]
            return (
              <li key={l.slug} className="flex items-center gap-3 p-3">
                {p && <img src={imageFor(p)} alt="" className="size-16 rounded object-cover" />}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold break-words">{p?.name ?? 'No longer available'}</p>
                  {p && <p className="text-sm text-slate-600">{price(p.price)}{p.isSample && ' · sample'}{p.stock === 'out' && ' · out of stock'}</p>}
                </div>
                <input type="number" min={1} max={10000} aria-label={`Quantity of ${p?.name ?? l.slug}`} value={l.quantity} onChange={(e) => { const n = Math.floor(Number(e.target.value)); if (n >= 1) cart.set(l.slug, Math.min(n, 10000)) }} className="field !w-20" />
                <button aria-label={`Remove ${p?.name ?? l.slug}`} onClick={() => cart.set(l.slug, 0)} className="p-2 text-slate-500 hover:text-red-700"><Trash2 size={18} /></button>
              </li>
            )
          })}
        </ul>
        <dl className="mt-4 space-y-1 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{price(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{shipping ? price(shipping) : 'Free'}</dd></div>
          <div className="flex justify-between text-lg font-bold"><dt>Total</dt><dd>{price(subtotal + shipping)}</dd></div>
        </dl>
      </section>
      <form onSubmit={pay} className="space-y-3">
        <h2 className="text-xl font-bold">Delivery details</h2>
        {field('name', 'Full name', { autoComplete: 'name', maxLength: 100 })}
        <div className="grid gap-3 sm:grid-cols-2">
          {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
          {field('phone', 'Mobile number', { type: 'tel', autoComplete: 'tel' })}
        </div>
        {field('address', 'Address', { autoComplete: 'street-address', maxLength: 300 })}
        <div className="grid gap-3 sm:grid-cols-3">
          {field('city', 'City', { autoComplete: 'address-level2' })}
          {field('state', 'State', { autoComplete: 'address-level1' })}
          {field('pincode', 'PIN code', { inputMode: 'numeric', autoComplete: 'postal-code', maxLength: 6 })}
        </div>
        <label className="flex gap-2 text-sm"><input type="checkbox" required className="mt-1" /><span>I understand a paid order cannot be cancelled or returned, except for wrong, damaged or defective items. <Link to="/policies/returns" target="_blank" className="text-blue underline">Policy</Link></span></label>
        <p role="alert" className="text-sm font-medium text-red-700">{error || (unavailable.length ? 'Remove unavailable items to continue.' : '')}</p>
        <button disabled={!me.data || busy || !config.data?.enabled || unavailable.length > 0} className="btn btn-primary w-full disabled:opacity-50">{config.data?.enabled ? (busy ? 'Please wait…' : `Pay ${price(subtotal + shipping)}`) : 'Online payment not available yet'}</button>
        {!me.loading && !me.data && <Link to="/account?next=cart" className="btn btn-primary w-full">Sign in or register to order</Link>}
        <p className="text-xs text-slate-500">Payments are processed by Razorpay. We never see your card or UPI details.</p>
      </form>
    </div>
  )
}
