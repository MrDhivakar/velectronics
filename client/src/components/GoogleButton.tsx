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
  return id ? <div ref={box} className="flex justify-center" /> : null
}
