import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { LoadingState } from '../../components/States'
import { api, useApi } from '../../lib/api'
import { categories } from '../../data/catalog'
import type { AdminProduct } from './types'

export default function ProductForm({ id }: { id?: string }) {
  return id ? <Existing id={id} /> : <Form />
}
function Existing({ id }: { id: string }) {
  const { data, error } = useApi<AdminProduct>(`/admin/products/${id}`)
  if (error) return <p role="alert">{error.message}</p>
  return data ? <Form product={data} /> : <LoadingState />
}
function Form({ product: p }: { product?: AdminProduct }) {
  const go = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setError('')
    const f = new FormData(e.currentTarget)
    const s = (k: string) => String(f.get(k) ?? '')
    const body = {
      name: s('name'), manufacturer: s('manufacturer'), mpn: s('mpn'), sku: s('sku'), category: s('category'), description: s('description'), image: s('image'),
      price: Number(s('price')), quantity: Number(s('quantity')), lowStockAt: Number(s('lowStockAt')),
      featured: f.has('featured'), bestSeller: f.has('bestSeller'), published: f.has('published'), isSample: f.has('isSample'),
    }
    try { await api(p ? `/admin/products/${p._id}` : '/admin/products', p ? 'PUT' : 'POST', body); go('/admin') }
    catch (err) { setError((err as Error).message); setBusy(false) }
  }
  const input = (name: keyof AdminProduct, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block text-sm font-medium">{label}<input name={name} defaultValue={p ? String(p[name]) : undefined} required className="field mt-1" {...props} /></label>
  )
  const check = (name: 'featured' | 'bestSeller' | 'published' | 'isSample', label: string) => (
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" name={name} defaultChecked={p?.[name]} className="size-4" />{label}</label>
  )
  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">{p ? 'Edit product' : 'Add product'}</h1>
      {input('name', 'Name', { maxLength: 150 })}
      <div className="grid gap-4 sm:grid-cols-2">
        {input('manufacturer', 'Manufacturer', { maxLength: 80 })}
        <label className="block text-sm font-medium">Category
          <select name="category" required defaultValue={p?.category ?? ''} className="field mt-1"><option value="" disabled>Choose</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
        </label>
        {input('mpn', 'MPN', { maxLength: 80 })}
        {input('sku', 'SKU', { maxLength: 40, pattern: '[A-Za-z0-9_\\-]+', title: 'Letters, numbers, - and _ only' })}
        {input('price', 'Price (₹)', { type: 'number', min: 0, step: '0.01' })}
        {input('quantity', 'Stock quantity', { type: 'number', min: 0, step: 1 })}
        {input('lowStockAt', 'Low stock warning at', { type: 'number', min: 0, step: 1, defaultValue: p?.lowStockAt ?? 5 })}
        {input('image', 'Image link (https://, optional)', { required: false, type: 'text' })}
      </div>
      <label className="block text-sm font-medium">Description<textarea name="description" rows={4} maxLength={3000} defaultValue={p?.description} className="field mt-1" /></label>
      <div className="flex flex-wrap gap-5">{check('published', 'Published on website')}{check('featured', 'Featured')}{check('bestSeller', 'Best seller')}{p?.isSample && check('isSample', 'Still a sample')}</div>
      <p role="alert" className="text-sm text-red-700">{error}</p>
      <div className="flex gap-3"><button disabled={busy} className="btn btn-primary">{busy ? 'Saving…' : 'Save'}</button><Link to="/admin" className="btn btn-ghost">Cancel</Link></div>
    </form>
  )
}
