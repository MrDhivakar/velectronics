import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
export interface CartLine { slug: string; quantity: number }
interface Cart { lines: CartLine[]; count: number; add: (slug: string) => void; set: (slug: string, quantity: number) => void; clear: () => void }
const KEY = 've-cart'
const load = (): CartLine[] => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((l) => typeof l?.slug === 'string' && l.quantity > 0) : []
  } catch { return [] }
}
const Ctx = createContext<Cart>(null!)
export const useCart = () => useContext(Ctx)
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(lines)) } catch { /* storage blocked */ } }, [lines])
  const set = (slug: string, quantity: number) => setLines((l) => (quantity < 1 ? l.filter((x) => x.slug !== slug) : l.map((x) => (x.slug === slug ? { ...x, quantity } : x))))
  const add = (slug: string) => setLines((l) => (l.some((x) => x.slug === slug) ? l.map((x) => (x.slug === slug ? { ...x, quantity: x.quantity + 1 } : x)) : [...l, { slug, quantity: 1 }]))
  return <Ctx.Provider value={{ lines, count: lines.reduce((n, l) => n + l.quantity, 0), add, set, clear: () => setLines([]) }}>{children}</Ctx.Provider>
}
