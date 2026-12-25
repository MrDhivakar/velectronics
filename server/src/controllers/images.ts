import type { Request, Response } from 'express'
import { isValidObjectId } from 'mongoose'
import { Image } from '../models/Image.js'
import { HttpError } from '../utils/http.js'

export async function uploadImage(req: Request, res: Response) {
  const data = req.body
  // Check the file's first bytes, not the header the browser sends.
  if (!Buffer.isBuffer(data) || data[0] !== 0xff || data[1] !== 0xd8 || data[2] !== 0xff) throw new HttpError(400, 'Upload a valid photo.')
  const image = await Image.create({ data, type: 'image/jpeg' })
  res.status(201).json({ url: `/api/images/${image.id}` })
}
export async function getImage(req: Request, res: Response) {
  const id = String(req.params.id)
  const image = isValidObjectId(id) ? await Image.findById(id) : null
  if (!image) throw new HttpError(404, 'Image not found')
  res.set('Cache-Control', 'public, max-age=31536000, immutable').type(image.type).send(image.data)
}
