import type { z } from 'zod'
import { Product } from '../models/Product.js'
import { escapeRegex } from '../utils/http.js'
import type { listQuery } from '../validators/index.js'

const sorts = { newest: { createdAt: -1 }, 'price-asc': { price: 1 }, 'price-desc': { price: -1 }, name: { name: 1 } } as const

export async function listProducts(query: z.infer<typeof listQuery>, publishedOnly: boolean) {
  const filter: Record<string, unknown> = {}
  if (publishedOnly) filter.published = true
  if (query.category) filter.category = query.category
  if (query.featured) filter.featured = true
  if (query.bestSeller) filter.bestSeller = true
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i')
    filter.$or = [{ name: rx }, { mpn: rx }, { sku: rx }, { manufacturer: rx }]
  }
  const [items, total] = await Promise.all([
    Product.find(filter).sort(sorts[query.sort]).skip((query.page - 1) * query.limit).limit(query.limit).lean(),
    Product.countDocuments(filter),
  ])
  return { items, total, page: query.page, pages: Math.max(1, Math.ceil(total / query.limit)) }
}

/** Public view: never exposes exact stock quantity or internal fields. */
export function toPublic(p: any) {
  const stock = p.quantity === 0 ? 'out' : p.quantity <= p.lowStockAt ? 'low' : 'in'
  const { slug, name, manufacturer, mpn, sku, category, description, image, price, isSample } = p
  return { slug, name, manufacturer, mpn, sku, category, description, image, price, isSample, stock }
}
