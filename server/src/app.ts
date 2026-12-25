import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import express from 'express'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import type { Env } from './config/env.js'
import { checkout } from './controllers/checkout.js'
import { errorHandler } from './middleware/errors.js'
import { apiRoutes } from './routes/index.js'

export function createApp(env: Env) {
  const app = express()
  if (env.production) app.set('trust proxy', 1)
  app.use(helmet({ referrerPolicy: { policy: 'strict-origin-when-cross-origin' }, crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' }, contentSecurityPolicy: { directives: { 'img-src': ["'self'", 'data:', 'https:'], 'script-src': ["'self'", 'https://checkout.razorpay.com', 'https://accounts.google.com/gsi/client'], 'style-src': ["'self'", "'unsafe-inline'", 'https:'], 'frame-src': ['https://accounts.google.com/gsi/', 'https://*.razorpay.com'], 'connect-src': ['https://accounts.google.com/gsi/', "'self'", 'https://*.razorpay.com'], ...(env.production ? {} : { 'upgrade-insecure-requests': null }) } } }))
  // The webhook signature is computed over the raw body, so it must come before the JSON parser.
  app.post('/api/webhooks/razorpay', express.raw({ type: '*/*', limit: '200kb' }), checkout(env).webhook)
  app.use(express.json({ limit: '200kb' }))
  app.use(cookieParser())
  app.use('/api', apiRoutes(env))

  // One service in production: the API also serves the built website.
  const dist = fileURLToPath(new URL('../../client/dist', import.meta.url))
  if (existsSync(dist)) {
    app.use(express.static(dist))
    app.use((req, res, next) => { if (req.method === 'GET' && req.accepts('html')) res.sendFile('index.html', { root: dist }); else next() })
  }
  app.use(errorHandler)
  return app
}
