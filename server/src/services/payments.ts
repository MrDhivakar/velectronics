import { createHmac, timingSafeEqual } from 'node:crypto'
import type { Razorpay } from '../config/env.js'
import { Order } from '../models/Order.js'
import { Product } from '../models/Product.js'
import { HttpError } from '../utils/http.js'

export function signatureMatches(payload: string | Buffer, signature: string, secret: string) {
  const expected = Buffer.from(createHmac('sha256', secret).update(payload).digest('hex'))
  const given = Buffer.from(signature)
  return expected.length === given.length && timingSafeEqual(expected, given)
}

export async function createRazorpayOrder(rzp: Razorpay, amount: number, receipt: string): Promise<string> {
  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Basic ${Buffer.from(`${rzp.keyId}:${rzp.keySecret}`).toString('base64')}` },
    body: JSON.stringify({ amount, currency: 'INR', receipt }),
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null)
  const data: any = await res?.json().catch(() => null)
  if (!res?.ok || !data?.id) {
    console.error('Razorpay order failed', res?.status, data?.error?.description)
    throw new HttpError(502, 'Payment service is unavailable. You have not been charged.')
  }
  return data.id
}

/** Marks an order paid exactly once (browser callback and webhook can both arrive), then reduces stock. */
export async function markPaid(razorpayOrderId: string, paymentId: string) {
  const order = await Order.findOneAndUpdate({ razorpayOrderId, status: 'pending' }, { status: 'paid', razorpayPaymentId: paymentId }, { returnDocument: 'after' })
  if (!order) return Order.findOne({ razorpayOrderId })
  for (const item of order.items) {
    const done = await Product.updateOne({ _id: item.productId, quantity: { $gte: item.quantity! } }, { $inc: { quantity: -item.quantity! } })
    if (!done.modifiedCount) await Order.updateOne({ _id: order._id }, { stockIssue: true })
  }
  return order
}
