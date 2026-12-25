import type { Request, Response } from 'express'
import { isValidObjectId } from 'mongoose'
import { Category } from '../models/Category.js'
import { Product } from '../models/Product.js'
import { listProducts } from '../services/products.js'
import { HttpError, slugify } from '../utils/http.js'
import { listQuery, productInput } from '../validators/index.js'

async function parse(req: Request) {
  const data = productInput.parse(req.body)
  if (!(await Category.exists({ slug: data.category }))) throw new HttpError(400, 'Unknown category. Run the seed command first.')
  return data
}
const idOf = (req: Request) => {
  const id = String(req.params.id)
  if (!isValidObjectId(id)) throw new HttpError(404, 'Product not found')
  return id
}

export async function adminList(req: Request, res: Response) {
  res.json(await listProducts(listQuery.parse(req.query), false))
}
export async function adminGet(req: Request, res: Response) {
  const p = await Product.findById(idOf(req)).lean()
  if (!p) throw new HttpError(404, 'Product not found')
  res.json(p)
}
export async function adminCreate(req: Request, res: Response) {
  const data = await parse(req)
  const p = await Product.create({ ...data, slug: slugify(`${data.name}-${data.sku}`) })
  res.status(201).json(p)
}
export async function adminUpdate(req: Request, res: Response) {
  const id = idOf(req)
  const data = await parse(req)
  // slug stays fixed so existing links keep working; an edited product is no longer a sample
  const p = await Product.findByIdAndUpdate(id, { ...data, isSample: req.body.isSample === true }, { returnDocument: 'after', runValidators: true })
  if (!p) throw new HttpError(404, 'Product not found')
  res.json(p)
}
export async function adminDelete(req: Request, res: Response) {
  if (!(await Product.findByIdAndDelete(idOf(req)))) throw new HttpError(404, 'Product not found')
  res.status(204).end()
}
