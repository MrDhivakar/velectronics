import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { Admin } from '../models/Admin.js'
import { HttpError } from '../utils/http.js'

export const COOKIE = 've_admin'
export const requireAdmin = (secret: string) => async (req: Request, _res: Response, next: NextFunction) => {
  let payload: { sub: string; v: number }
  try { payload = jwt.verify(req.cookies?.[COOKIE] ?? '', secret, { algorithms: ['HS256'] }) as unknown as { sub: string; v: number } }
  catch { throw new HttpError(401, 'Please sign in') }
  const admin = await Admin.findById(payload.sub).lean()
  if (!admin || admin.tokenVersion !== payload.v) throw new HttpError(401, 'Please sign in')
  _res.locals.admin = admin
  next()
}
