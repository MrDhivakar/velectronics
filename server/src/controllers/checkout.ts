import { randomBytes } from 'node:crypto'
import type { Request, Response } from 'express'
import { isValidObjectId } from 'mongoose'
import type { Env } from '../config/env.js'
import { Order } from '../models/Order.js'
import { Product } from '../models/Product.js'
import { createRazorpayOrder, markPaid, signatureMatches } from '../services/payments.js'
import { HttpError } from '../utils/http.js'
import { checkoutInput, orderQuery, orderStatusInput, trackInput, verifyInput } from '../validators/index.js'

export const checkout = (env: Env) => ({
  config: (_req: Request, res: Response) => {
    res.json({ enabled: !!env.razorpay, testMode: env.razorpay?.test ?? false, shippingFee: env.shippingFee })
  },

  create: async (req: Request, res: Response) => {
    const rzp = env.razorpay
    if (!rzp) throw new HttpError(503, 'Online payment is not enabled yet.')
    const { customer, items } = checkoutInput.parse(req.body)
    const wanted = new Map<string, number>()
    for (const i of items) wanted.set(i.slug, (wanted.get(i.slug) ?? 0) + i.quantity)
    const found = await Product.find({ slug: { $in: [...wanted.keys()] }, published: true }).lean()
    if (found.length !== wanted.size) throw new HttpError(409, 'A product in your cart is no longer available.')
    // Prices and stock always come from the database, never from the browser.
    const lines = found.map((p) => {
      const quantity = wanted.get(p.slug)!
      if (p.isSample && !rzp.test) throw new HttpError(409, `${p.name} is a sample and cannot be bought.`)
      if (quantity > p.quantity) throw new HttpError(409, `Not enough stock for ${p.name}.`)
      return { productId: p._id, name: p.name, sku: p.sku, price: p.price, quantity }
    })
    const subtotalPaise = lines.reduce((sum, l) => sum + Math.round(l.price * 100) * l.quantity, 0)
    const amountPaise = subtotalPaise + Math.round(env.shippingFee * 100)
    if (amountPaise < 100) throw new HttpError(400, 'The minimum order is 1 rupee.')
    const ref = `VO-${randomBytes(4).toString('hex').toUpperCase()}`
    const razorpayOrderId = await createRazorpayOrder(rzp, amountPaise, ref)
    await Order.create({ userId: res.locals.user._id, ref, razorpayOrderId, customer, items: lines, subtotal: subtotalPaise / 100, shipping: env.shippingFee, amountPaise, testMode: rzp.test })
    res.status(201).json({ ref, razorpayOrderId, amountPaise, keyId: rzp.keyId })
  },

  verify: async (req: Request, res: Response) => {
    if (!env.razorpay) throw new HttpError(503, 'Online payment is not enabled yet.')
    const b = verifyInput.parse(req.body)
    if (!signatureMatches(`${b.razorpay_order_id}|${b.razorpay_payment_id}`, b.razorpay_signature, env.razorpay.keySecret)) throw new HttpError(400, 'Payment could not be verified.')
    const order = await markPaid(b.razorpay_order_id, b.razorpay_payment_id)
    if (!order) throw new HttpError(404, 'Order not found')
    res.json({ ref: order.ref })
  },

  webhook: async (req: Request, res: Response) => {
    const secret = env.razorpay?.webhookSecret
    if (!secret || !Buffer.isBuffer(req.body) || !signatureMatches(req.body, req.get('x-razorpay-signature') ?? '', secret)) throw new HttpError(400, 'Bad signature')
    const event = JSON.parse(req.body.toString('utf8'))
    const payment = event.payload?.payment?.entity
    if ((event.event === 'payment.captured' || event.event === 'order.paid') && payment?.order_id) {
      const order = await Order.findOne({ razorpayOrderId: payment.order_id }).lean()
      if (order && payment.amount === order.amountPaise) await markPaid(payment.order_id, payment.id)
    }
    res.json({ ok: true })
  },
})

export async function listOrders(req: Request, res: Response) {
  const { page, status } = orderQuery.parse(req.query)
  const filter = status ? { status } : {}
  const [items, total] = await Promise.all([Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 20).limit(20).lean(), Order.countDocuments(filter)])
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / 20)) })
}
export async function updateOrder(req: Request, res: Response) {
  const id = String(req.params.id)
  const body = orderStatusInput.parse(req.body)
  if (!isValidObjectId(id)) throw new HttpError(404, 'Order not found')
  // Status only moves forward. A paid order is cancelled only when it cannot be supplied (stock problem).
  const from = body.status === 'shipped' ? { status: { $in: ['paid', 'shipped'] } }
    : body.status === 'delivered' ? { status: { $in: ['paid', 'shipped', 'delivered'] } }
    : { status: 'paid', stockIssue: true }
  const stamp = body.status === 'shipped' ? { shippedAt: new Date() } : body.status === 'delivered' ? { deliveredAt: new Date() } : {}
  const order = await Order.findOneAndUpdate(Object.assign({ _id: id }, from) as Record<string, unknown>, { ...body, ...stamp }, { returnDocument: 'after' })
  if (!order) throw new HttpError(409, 'This status change is not allowed. Refresh and check the order.')
  res.json(order)
}

/** Customers see their own order by giving both the order number and the mobile number used for it. */
export async function trackOrder(req: Request, res: Response) {
  const { ref, phone } = trackInput.parse(req.body)
  const order = await Order.findOne({ ref, status: { $ne: 'pending' } }).select('-_id -razorpayOrderId -stockIssue -items.productId').lean()
  const last10 = (v: string) => v.replace(/\D/g, '').slice(-10)
  if (!order || last10(order.customer?.phone ?? '') !== last10(phone)) throw new HttpError(404, 'No paid order matches that order number and mobile number.')
  res.json(order)
}
