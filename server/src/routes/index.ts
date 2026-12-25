import express, { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { rateLimit } from 'express-rate-limit'
import type { Env } from '../config/env.js'
import * as pub from '../controllers/public.js'
import * as adm from '../controllers/admin.js'
import { checkout, listOrders, trackOrder, updateOrder } from '../controllers/checkout.js'
import * as enq from '../controllers/enquiries.js'
import { getImage, uploadImage } from '../controllers/images.js'
import { accountRoutes } from '../controllers/account.js'
import { COOKIE, requireAdmin } from '../middleware/auth.js'
import { Admin } from '../models/Admin.js'
import { HttpError } from '../utils/http.js'
import { loginInput } from '../validators/index.js'

export function apiRoutes(env: Env) {
  const r = Router()
  const guard = requireAdmin(env.jwtSecret)
  const cookie = { httpOnly: true, sameSite: 'strict', secure: env.production, path: '/api' } as const

  r.use(rateLimit({ windowMs: 15 * 60_000, limit: 600, message: { error: 'Too many requests. Please slow down.' } }))
  const account = accountRoutes(env, guard)
  r.use(account.router)
  r.get('/health', (_req, res) => { res.json({ status: 'ok' }) })
  r.get('/products', pub.getProducts)
  r.get('/products/:slug', pub.getProduct)
  r.get('/categories', pub.getCategories)
  r.get('/brands', pub.getBrands)
  r.get('/images/:id', getImage)

  const enquiryLimiter = rateLimit({ windowMs: 60 * 60_000, limit: 5, skipFailedRequests: true, message: { error: 'Too many requests from your network. Please try again in an hour.' } })
  r.post('/enquiries', enquiryLimiter, enq.createEnquiry)

  const pay = checkout(env)
  const payLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 30, message: { error: 'Too many attempts. Please wait a few minutes.' } })
  r.get('/checkout/config', pay.config)
  r.post('/checkout', payLimiter, account.user, pay.create)
  r.post('/checkout/verify', pay.verify)

  const trackLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 20, message: { error: 'Too many attempts. Please wait a few minutes.' } })
  r.post('/orders/track', trackLimiter, trackOrder)

  const limiter = rateLimit({ windowMs: 15 * 60_000, limit: 10, skipSuccessfulRequests: true, message: { error: 'Too many attempts. Try again in 15 minutes.' } })
  r.post('/auth/login', limiter, async (req, res) => {
    const { email, password } = loginInput.parse(req.body)
    const admin = await Admin.findOne({ email })
    if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) throw new HttpError(401, 'Wrong email or password')
    const token = jwt.sign({ sub: admin.id, v: admin.tokenVersion }, env.jwtSecret, { algorithm: 'HS256', expiresIn: '8h' })
    res.cookie(COOKIE, token, { ...cookie, maxAge: 8 * 3600_000 }).json({ email: admin.email })
  })
  r.get('/auth/me', guard, (_req, res) => { res.json({ email: res.locals.admin.email }) })
  r.post('/auth/logout', guard, async (_req, res) => {
    await Admin.updateOne({ _id: res.locals.admin._id }, { $inc: { tokenVersion: 1 } })
    res.clearCookie(COOKIE, cookie).status(204).end()
  })

  r.use('/admin', guard)
  r.post('/admin/images', express.raw({ type: 'image/jpeg', limit: '1mb' }), uploadImage)
  r.get('/admin/products', adm.adminList)
  r.post('/admin/products', adm.adminCreate)
  r.get('/admin/products/:id', adm.adminGet)
  r.put('/admin/products/:id', adm.adminUpdate)
  r.delete('/admin/products/:id', account.owner, adm.adminDelete)

  r.get('/admin/enquiries', enq.listEnquiries)
  r.patch('/admin/enquiries/:id', enq.updateEnquiry)
  r.delete('/admin/enquiries/:id', enq.deleteEnquiry)

  r.get('/admin/orders', listOrders)
  r.patch('/admin/orders/:id', updateOrder)

  r.use((_req, _res) => { throw new HttpError(404, 'Not found') })
  return r
}
