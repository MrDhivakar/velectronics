import type { Request, Response } from 'express'
import { Brand } from '../models/Brand.js'
import { Category } from '../models/Category.js'
import { Product } from '../models/Product.js'
import { listProducts, toPublic } from '../services/products.js'
import { HttpError } from '../utils/http.js'
import { listQuery } from '../validators/index.js'

export async function getProducts(req: Request, res: Response) {
  const result = await listProducts(listQuery.parse(req.query), true)
  res.json({ ...result, items: result.items.map(toPublic) })
}
export async function getProduct(req: Request, res: Response) {
  const p = await Product.findOne({ slug: String(req.params.slug), published: true }).lean()
  if (!p) throw new HttpError(404, 'Product not found')
  res.json(toPublic(p))
}
export async function getCategories(_req: Request, res: Response) {
  res.json(await Category.find({}, { _id: 0, slug: 1, name: 1 }).sort({ order: 1 }).lean())
}
export async function getBrands(_req: Request, res: Response) {
  const list = await Brand.find().sort({ name: 1 }).lean()
  res.json(list.map((b) => b.name))
}
