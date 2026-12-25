import type { FormEvent } from 'react'
import { api } from '../lib/api'

export interface Saved { address: string; city: string; state: string; pincode: string }
export default function Profile({ me, done }: { me: { name: string; phone?: string; address?: Saved; hasPassword: boolean }; done: (m: string) => void }) {
  const save = async (e: FormEvent<HTMLFormElement>, path: string) => {
    e.preventDefault()
    const form = e.currentTarget
    try { await api(path, 'PUT', Object.fromEntries(new FormData(form))); if (path.endsWith('password')) form.reset(); done('Saved.') } catch (err) { done((err as Error).message) }
  }
  const input = (name: string, label: string, value?: string, type = 'text') => <label className="block text-sm font-medium">{label}<input name={name} type={type} defaultValue={value} required className="field mt-1" /></label>
  return (
    <>
      <details className="rounded-xl border border-slate-200 bg-white p-4"><summary className="cursor-pointer font-bold">My details and address</summary>
        <form className="mt-3 space-y-3" onSubmit={(e) => save(e, '/account/profile')}>
          {input('name', 'Full name', me.name)}{input('phone', 'Mobile number', me.phone, 'tel')}{input('address', 'Address', me.address?.address)}
          {input('city', 'City', me.address?.city)}{input('state', 'State', me.address?.state)}{input('pincode', 'PIN code', me.address?.pincode)}
          <button className="btn btn-primary">Save details</button>
        </form>
      </details>
      <details className="rounded-xl border border-slate-200 bg-white p-4"><summary className="cursor-pointer font-bold">{me.hasPassword ? 'Change password' : 'Set a password'}</summary>
        <form className="mt-3 space-y-3" onSubmit={(e) => save(e, '/account/password')}>
          {me.hasPassword && input('current', 'Current password', undefined, 'password')}{input('password', 'New password (8+ characters)', undefined, 'password')}
          <button className="btn btn-primary">Save password</button>
        </form>
      </details>
    </>
  )
}
