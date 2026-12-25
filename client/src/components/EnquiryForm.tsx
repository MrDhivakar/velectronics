import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { CheckCircle2, Plus, Trash2 } from 'lucide-react'
import { api } from '../lib/api'
import { parseBom, type Line } from '../lib/csv'

const blank = (mpn = ''): Line => ({ mpn, quantity: '', note: '' })
export default function EnquiryForm({ type }: { type: 'bulk' | 'bom' }) {
  const [params] = useSearchParams()
  const [lines, setLines] = useState<Line[]>(type === 'bulk' ? [blank(params.get('mpn') ?? '')] : [])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [ref, setRef] = useState('')

  const edit = (i: number, key: keyof Line, value: string) => setLines((l) => l.map((x, n) => (n === i ? { ...x, [key]: value } : x)))
  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target
    const file = input.files?.[0]
    if (!file) return
    setError('')
    try {
      if (!/\.(csv|txt|tsv)$/i.test(file.name)) throw new Error('Please choose a CSV file. In Excel: File, Save As, CSV.')
      if (file.size > 200_000) throw new Error('The file is too large (limit 200 KB).')
      setLines(parseBom(await file.text()))
    } catch (err) { setError((err as Error).message) }
    input.value = ''
  }
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setError('')
    const bad = lines.findIndex((l) => !l.mpn.trim() || !/^[1-9]\d*$/.test(l.quantity))
    if (!lines.length) return setError('Add at least one part.')
    if (bad >= 0) return setError(`Line ${bad + 1}: enter a part number and a whole quantity of 1 or more.`)
    setBusy(true)
    try {
      const body = { ...Object.fromEntries(new FormData(e.currentTarget)), type, items: lines.map((l) => ({ ...l, quantity: Number(l.quantity) })) }
      setRef((await api<{ ref: string }>('/enquiries', 'POST', body)).ref)
    } catch (err) { setError((err as Error).message) }
    finally { setBusy(false) }
  }

  if (ref) return (
    <div role="status" className="rounded-xl border border-slate-200 bg-white p-8 text-center">
      <CheckCircle2 className="mx-auto text-emerald-600" size={36} />
      <h2 className="mt-3 text-xl font-bold">Request received</h2>
      <p className="mt-2 text-slate-600">Your reference number is <strong className="font-mono text-surface">{ref}</strong>. Please note it down. We will contact you with a quotation.</p>
    </div>
  )
  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block text-sm font-medium">{label}<input name={name} required className="field mt-1" {...props} /></label>
  )
  return (
    <form onSubmit={submit} className="space-y-6">
      {type === 'bom' && (
        <div className="rounded-xl border-2 border-dashed border-slate-300 bg-white p-5">
          <label className="block font-semibold">Upload your BOM (CSV)<input type="file" accept=".csv,.tsv,.txt" onChange={upload} className="mt-3 block w-full text-sm" /></label>
          <p className="mt-2 text-sm text-slate-600">Columns: MPN, Qty, and optionally Reference. <a href="/bom-template.csv" download className="font-semibold text-blue underline">Download template</a></p>
        </div>
      )}
      <fieldset className="space-y-3">
        <legend className="mb-2 text-lg font-semibold">Parts {lines.length > 0 && `(${lines.length})`}</legend>
        <div className="max-h-96 space-y-3 overflow-y-auto p-1">
          {lines.map((l, i) => (
            <div key={i} className="grid grid-cols-[1fr_5.5rem_2.5rem] gap-2 sm:grid-cols-[1.5fr_7rem_1fr_2.5rem]">
              <input aria-label={`Part ${i + 1}`} placeholder="Part name or MPN" maxLength={100} value={l.mpn} onChange={(e) => edit(i, 'mpn', e.target.value)} className="field" />
              <input aria-label={`Quantity ${i + 1}`} placeholder="Qty" inputMode="numeric" value={l.quantity} onChange={(e) => edit(i, 'quantity', e.target.value)} className="field" />
              <input aria-label={`Note ${i + 1}`} placeholder="Note / reference" maxLength={150} value={l.note} onChange={(e) => edit(i, 'note', e.target.value)} className="field col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto" />
              <button type="button" aria-label={`Remove line ${i + 1}`} onClick={() => setLines(lines.filter((_, n) => n !== i))} className="grid place-items-center text-slate-500 hover:text-red-700"><Trash2 size={18} /></button>
            </div>
          ))}
        </div>
        <button type="button" disabled={lines.length >= 500} onClick={() => setLines([...lines, blank()])} className="flex items-center gap-1 text-sm font-semibold text-blue"><Plus size={16} /> Add part</button>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        {field('name', 'Your name', { maxLength: 100, autoComplete: 'name' })}
        {field('company', 'Company / college (optional)', { required: false, maxLength: 150, autoComplete: 'organization' })}
        {field('email', 'Email', { type: 'email', maxLength: 200, autoComplete: 'email' })}
        {field('phone', 'Phone', { type: 'tel', maxLength: 20, autoComplete: 'tel' })}
      </div>
      <label className="block text-sm font-medium">Message (optional)<textarea name="message" rows={3} maxLength={2000} className="field mt-1" /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
      <p className="text-sm text-slate-600">We use these details only to reply to your quotation request.</p>
      <p role="alert" className="text-sm font-medium text-red-700">{error}</p>
      <button disabled={busy} className="btn btn-primary w-full sm:w-auto">{busy ? 'Sending…' : 'Request quotation'}</button>
    </form>
  )
}
