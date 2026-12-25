import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'
import { HttpError } from '../utils/http.js'

export const COOKIE = 'customer'
/** Only a signed-in user whose role is admin in the database. Everyone else gets 404. */
export const requireAdmin = (secret: string) => async (req: Request, res: Response, next: NextFunction) => {
  let t: any
  try { t = jwt.verify(req.cookies?.[COOKIE] ?? '', `${secret}:customer`, { algorithms: ['HS256'] }) }
  catch { throw new HttpError(404, 'Not found') }
  const user = await User.findById(t.sub).lean()
  if (!user || user.tokenVersion !== t.v || user.role !== 'admin') throw new HttpError(404, 'Not found')
  res.locals.admin = user
  next()
}
