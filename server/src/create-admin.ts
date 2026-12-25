/** Creates (or resets) the single owner account from ADMIN_EMAIL and ADMIN_PASSWORD. */
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import { connectDb } from './config/db.js'
import { Admin } from './models/Admin.js'

const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
if (!MONGODB_URI) throw new Error('MONGODB_URI is not set')
const email = ADMIN_EMAIL?.trim().toLowerCase()
if (!email || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters) in server/.env')

await connectDb(MONGODB_URI)
const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12)
await Admin.deleteMany({ email: { $ne: email } })
await Admin.updateOne({ email }, { $set: { passwordHash }, $inc: { tokenVersion: 1 } }, { upsert: true })
console.log('Admin ready. Now remove ADMIN_PASSWORD from server/.env.')
await mongoose.disconnect()
