import express, { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import type { Env } from '../config/env.js'
import * as pub from '../controllers/public.js'
import * as adm from '../controllers/admin.js'
import { checkout, listOrders, trackOrder, updateOrder } from '../controllers/checkout.js'
import * as enq from '../controllers/enquiries.js'
import { getImage, uploadImage } from '../controllers/images.js'
import { accountRoutes } from '../controllers/account.js'
import { requireAdmin } from '../middleware/auth.js'
import { HttpError } from '../utils/http.js'

export function apiRoutes(env: Env) {
  const r = Router()
  const guard = requireAdmin(env.jwtSecret)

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

  r.use('/admin', guard)
  r.post('/admin/images', express.raw({ type: 'image/jpeg', limit: '1mb' }), uploadImage)
  r.get('/admin/products', adm.adminList)
  r.post('/admin/products', adm.adminCreate)
  r.get('/admin/products/:id', adm.adminGet)
  r.put('/admin/products/:id', adm.adminUpdate)
  r.delete('/admin/products/:id', adm.adminDelete)

  r.get('/admin/enquiries', enq.listEnquiries)
  r.patch('/admin/enquiries/:id', enq.updateEnquiry)
  r.delete('/admin/enquiries/:id', enq.deleteEnquiry)

  r.get('/admin/orders', listOrders)
  r.patch('/admin/orders/:id', updateOrder)

  r.use((_req, _res) => { throw new HttpError(404, 'Not found') })
  return r
}
