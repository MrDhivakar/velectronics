import { useEffect, useRef } from 'react'
import { api, useApi } from '../lib/api'

export default function GoogleButton({ onDone, onError }: { onDone: () => void; onError: (m: string) => void }) {
  const { data } = useApi<{ googleClientId: string }>('/account/config')
  const box = useRef<HTMLDivElement>(null)
  const id = data?.googleClientId
  useEffect(() => {
    if (!id) return
    const draw = () => {
      const g = (window as any).google?.accounts.id
      if (!g || !box.current) return
      g.initialize({ client_id: id, callback: (r: { credential: string }) => api('/account/google', 'POST', { credential: r.credential }).then(onDone, (e) => onError(e.message)) })
      g.renderButton(box.current, { theme: 'outline', size: 'large', text: 'continue_with', width: 300 })
    }
    if ((window as any).google) return draw()
    const s = Object.assign(document.createElement('script'), { src: 'https://accounts.google.com/gsi/client', async: true, onload: draw })
    document.body.append(s)
  }, [id])
  if (id) return <div ref={box} className="flex min-h-11 justify-center" />
  return <button type="button" className="btn w-full border border-slate-300 bg-white" onClick={() => onError('Google sign-in is not set up yet. Use email and password.')}><span aria-hidden="true" className="font-bold text-blue">G</span> Continue with Google</button>
}
