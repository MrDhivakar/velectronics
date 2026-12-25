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
// Shrinks phone photos to at most 1000px before uploading.
async function upload(file: File) {
  const bitmap = await createImageBitmap(file).catch(() => { throw new Error('This file type is not supported. Use JPG, PNG or WebP.') })
  const scale = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height))
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(bitmap.width * scale), height: Math.round(bitmap.height * scale) })
  const g = canvas.getContext('2d')!
  g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height); g.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.82))
  const res = await fetch('/api/admin/images', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'image/jpeg' }, body: blob })
  const data = await res.json().catch(() => null)
  if (!res.ok || !data?.url) throw new Error(data?.error ?? 'Upload failed. Try again.')
  return data.url as string
}
function Form({ product: p }: { product?: AdminProduct }) {
  const go = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [image, setImage] = useState(p?.image ?? '')
  const [uploading, setUploading] = useState(false)
  const pick = async (file?: File) => {
    if (!file) return
    setUploading(true); setError('')
    try { setImage(await upload(file)) } catch (err) { setError((err as Error).message) }
    finally { setUploading(false) }
  }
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
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-medium">Product photo (optional)<input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = '' }} className="field mt-1" /></label>
        {uploading && <p role="status" className="text-sm">Uploading…</p>}
        {image && <div className="flex items-center gap-3"><img src={image} alt="Product preview" className="size-28 rounded border border-slate-200 object-cover" /><button type="button" className="btn btn-ghost" onClick={() => setImage('')}>Remove photo</button></div>}
        <label className="block text-sm">Or paste an image link<input name="image" value={image} onChange={(e) => setImage(e.target.value)} className="field mt-1" /></label>
      </div>
      <label className="block text-sm font-medium">Description<textarea name="description" rows={4} maxLength={3000} defaultValue={p?.description} className="field mt-1" /></label>
      <div className="flex flex-wrap gap-5">{check('published', 'Published on website')}{check('featured', 'Featured')}{check('bestSeller', 'Best seller')}{p?.isSample && check('isSample', 'Still a sample')}</div>
      <p role="alert" className="text-sm text-red-700">{error}</p>
      <div className="flex gap-3"><button disabled={busy || uploading} className="btn btn-primary">{busy ? 'Saving…' : 'Save'}</button><Link to="/admin" className="btn btn-ghost">Cancel</Link></div>
    </form>
  )
}
