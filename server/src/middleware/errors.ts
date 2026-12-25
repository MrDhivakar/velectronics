import type { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'
import { HttpError } from '../utils/http.js'

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) { res.status(400).json({ error: err.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') }); return }
  if (err instanceof HttpError) { res.status(err.status).json({ error: err.message }); return }
  if (err?.code === 11000) { res.status(409).json({ error: 'This record already exists (check the SKU)' }); return }
  if (err?.status >= 400 && err?.status < 500) { res.status(err.status).json({ error: 'Bad request' }); return }
  console.error(err)
  res.status(500).json({ error: 'Server error' })
}
