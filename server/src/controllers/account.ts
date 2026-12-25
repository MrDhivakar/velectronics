import { createPublicKey, randomBytes } from 'node:crypto'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { Router, type RequestHandler, type Response } from 'express'
import { rateLimit } from 'express-rate-limit'
import { isValidObjectId } from 'mongoose'
import { z } from 'zod'
import type { Env } from '../config/env.js'
import { Order } from '../models/Order.js'
import { Complaint, Setting, User } from '../models/User.js'
import { HttpError } from '../utils/http.js'

const email = z.string().trim().toLowerCase().max(200).email('Enter a valid email')
const password = z.string().min(8, 'Password: at least 8 characters').max(72)
const text = (max: number) => z.string().trim().min(1).max(max)

export function accountRoutes(env: Env, adminGuard: RequestHandler) {
  const r = Router()
  const secret = `${env.jwtSecret}:customer`
  const cookie = { httpOnly: true, sameSite: 'strict', secure: env.production, path: '/api' } as const
  const limit = rateLimit({ windowMs: 15 * 60_000, limit: 10, message: { error: 'Too many attempts. Try again in 15 minutes.' } })
  const signIn = (res: Response, u: { id: string; tokenVersion: number; name?: string | null; email: string }) =>
    res.cookie('customer', jwt.sign({ sub: u.id, v: u.tokenVersion }, secret, { expiresIn: '7d' }), { ...cookie, maxAge: 7 * 86400_000 }).json({ name: u.name, email: u.email })
  const user: RequestHandler = async (req, res, next) => {
    let t: any
    try { t = jwt.verify(req.cookies?.customer, secret, { algorithms: ['HS256'] }) } catch { throw new HttpError(401, 'Please sign in.') }
    const u = await User.findById(t.sub)
    if (!u || u.tokenVersion !== t.v) throw new HttpError(401, 'Please sign in.')
    res.locals.user = u; next()
  }
  r.post('/account/register', limit, async (req, res) => {
    const b = z.object({ name: text(100), email, phone: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit mobile number'), password }).parse(req.body)
    if (await User.exists({ email: b.email })) throw new HttpError(409, 'This email is already registered. Sign in.')
    signIn(res, await User.create({ ...b, passwordHash: await bcrypt.hash(b.password, 12) }))
  })
  r.post('/account/login', limit, async (req, res) => {
    const b = z.object({ email, password: z.string().max(72) }).parse(req.body)
    const u = await User.findOne({ email: b.email })
    if (!u || !(await bcrypt.compare(b.password, u.passwordHash))) throw new HttpError(401, 'Wrong email or password')
    signIn(res, u)
  })
  r.post('/account/logout', user, async (_req, res) => { await User.updateOne({ _id: res.locals.user._id }, { $inc: { tokenVersion: 1 } }); res.clearCookie('customer', cookie).status(204).end() })
  r.get('/account/me', user, async (_req, res) => {
    const { _id, name, email, phone, role, address, hasPassword } = res.locals.user
    const [orders, complaints] = await Promise.all([
      Order.find({ userId: _id, status: { $ne: 'pending' } }).sort({ createdAt: -1 }).limit(50).select('-razorpayOrderId -userId').lean(),
      Complaint.find({ userId: _id }).sort({ createdAt: -1 }).limit(50).lean()])
    res.json({ name, email, phone, role, address, hasPassword, orders, complaints })
  })
  r.post('/account/complaints', limit, user, async (req, res) => {
    const b = z.object({ ref: text(20), message: text(1000) }).parse(req.body)
    const { _id, email } = res.locals.user
    if (!(await Order.exists({ ref: b.ref, userId: _id }))) throw new HttpError(404, 'Order not found')
    res.status(201).json(await Complaint.create({ ...b, userId: _id, email }))
  })

  r.put('/account/profile', user, async (req, res) => {
    const b = z.object({ name: text(100), phone: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit mobile number'), address: text(300), city: text(80), state: text(80), pincode: z.string().trim().regex(/^[1-9]\d{5}$/, 'Enter a valid PIN code') }).parse(req.body)
    const { name, phone, ...address } = b
    await User.updateOne({ _id: res.locals.user._id }, { name, phone, address }); res.json({ ok: true })
  })
  r.put('/account/password', limit, user, async (req, res) => {
    const b = z.object({ current: z.string().max(72).default(''), password }).parse(req.body)
    const u = res.locals.user
    if (u.hasPassword && !(await bcrypt.compare(b.current, u.passwordHash))) throw new HttpError(400, 'Current password is wrong.')
    u.passwordHash = await bcrypt.hash(b.password, 12); u.hasPassword = true; u.tokenVersion += 1
    await u.save(); signIn(res, u) // signs out every other device
  })

  const clientId = process.env.GOOGLE_CLIENT_ID ?? ''
  r.get('/account/config', (_req, res) => { res.json({ googleClientId: clientId }) })
  r.post('/account/google', limit, async (req, res) => {
    const { credential } = z.object({ credential: text(4000) }).parse(req.body)
    let g: any
    try {
      if (!clientId) throw new Error('off')
      const kid = jwt.decode(credential, { complete: true })?.header.kid
      const certs: any = await (await fetch('https://www.googleapis.com/oauth2/v3/certs', { signal: AbortSignal.timeout(10_000) })).json()
      const key = createPublicKey({ key: certs.keys.find((k: any) => k.kid === kid), format: 'jwk' })
      g = jwt.verify(credential, key, { algorithms: ['RS256'], audience: clientId, issuer: ['https://accounts.google.com', 'accounts.google.com'] })
    } catch { throw new HttpError(401, 'Google sign-in failed.') }
    const mail = String(g.email).toLowerCase()
    // Only addresses Google itself controls may be matched to an existing account.
    if (!g.email_verified || !(mail.endsWith('@gmail.com') || g.hd)) throw new HttpError(401, 'Use a Gmail account, or register with a password.')
    let u = await User.findOne({ email: mail })
    const random = () => bcrypt.hash(randomBytes(32).toString('hex'), 12)
    if (!u) u = await User.create({ email: mail, name: g.name, googleId: g.sub, hasPassword: false, passwordHash: await random() })
    else if (!u.googleId) {
      // Password sign-ups are not email-verified, so the Google owner takes over: old password and sessions end.
      u.googleId = g.sub; u.hasPassword = false; u.passwordHash = await random(); u.tokenVersion += 1; await u.save()
    }
    signIn(res, u)
  })

  r.get('/home', async (_req, res) => { res.json((await Setting.findById('home').lean()) ?? {}) })
  r.put('/admin/home', adminGuard, async (req, res) => {
    const b = z.object({ offer: z.string().trim().max(150), heading: z.string().trim().max(100) }).parse(req.body)
    await Setting.updateOne({ _id: 'home' }, b, { upsert: true }); res.json(b)
  })
  r.get('/admin/complaints', adminGuard, async (_req, res) => { res.json(await Complaint.find().sort({ status: -1, createdAt: -1 }).limit(100).lean()) })
  r.patch('/admin/complaints/:id', adminGuard, async (req, res) => {
    const { reply } = z.object({ reply: text(1000) }).parse(req.body)
    if (!isValidObjectId(req.params.id)) throw new HttpError(404, 'Not found')
    await Complaint.updateOne({ _id: req.params.id }, { reply, status: 'closed' }); res.json({ ok: true })
  })
  return { router: r, user }
}
