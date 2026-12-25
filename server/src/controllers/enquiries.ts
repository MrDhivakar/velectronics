import { randomBytes } from 'node:crypto'
import type { Request, Response } from 'express'
import { isValidObjectId } from 'mongoose'
import { Enquiry } from '../models/Enquiry.js'
import { HttpError } from '../utils/http.js'
import { enquiryInput, enquiryQuery, statusInput } from '../validators/index.js'

export async function createEnquiry(req: Request, res: Response) {
  const { website, ...data } = enquiryInput.parse(req.body)
  const ref = `VE-${randomBytes(4).toString('hex').toUpperCase()}`
  if (!website) await Enquiry.create({ ...data, ref })
  res.status(201).json({ ref })
}
export async function listEnquiries(req: Request, res: Response) {
  const { page, ...filter } = enquiryQuery.parse(req.query)
  const clean = Object.fromEntries(Object.entries(filter).filter(([, v]) => v))
  const limit = 20
  const [items, total] = await Promise.all([
    Enquiry.find(clean).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Enquiry.countDocuments(clean),
  ])
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) })
}
const idOf = (req: Request) => {
  const id = String(req.params.id)
  if (!isValidObjectId(id)) throw new HttpError(404, 'Enquiry not found')
  return id
}
export async function updateEnquiry(req: Request, res: Response) {
  const { status } = statusInput.parse(req.body)
  const e = await Enquiry.findByIdAndUpdate(idOf(req), { status }, { returnDocument: 'after' })
  if (!e) throw new HttpError(404, 'Enquiry not found')
  res.json(e)
}
export async function deleteEnquiry(req: Request, res: Response) {
  if (!(await Enquiry.findByIdAndDelete(idOf(req)))) throw new HttpError(404, 'Enquiry not found')
  res.status(204).end()
}
