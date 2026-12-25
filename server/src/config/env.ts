export interface Razorpay { keyId: string; keySecret: string; webhookSecret: string; test: boolean }
export interface Env { port: number; mongoUri: string; jwtSecret: string; production: boolean; razorpay: Razorpay | null; shippingFee: number }
export function loadEnv(): Env {
  const { PORT, MONGODB_URI, JWT_SECRET, NODE_ENV } = process.env
  if (!MONGODB_URI) throw new Error('MONGODB_URI is not set. Copy server/.env.example to server/.env and fill it in.')
  if (!JWT_SECRET || JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be at least 32 characters.')
  const { RAZORPAY_KEY_ID: keyId, RAZORPAY_KEY_SECRET: keySecret, RAZORPAY_WEBHOOK_SECRET: webhookSecret = '', SHIPPING_FEE = '0' } = process.env
  const razorpay = keyId && keySecret ? { keyId, keySecret, webhookSecret, test: keyId.startsWith('rzp_test_') } : null
  if (razorpay && !razorpay.test && !webhookSecret) throw new Error('RAZORPAY_WEBHOOK_SECRET is required with live keys.')
  const shippingFee = Number(SHIPPING_FEE)
  if (!Number.isFinite(shippingFee) || shippingFee < 0) throw new Error('SHIPPING_FEE must be a number, 0 or more.')
  return { razorpay, shippingFee, port: Number(PORT) || 5000, mongoUri: MONGODB_URI, jwtSecret: JWT_SECRET, production: NODE_ENV === 'production' }
}
