import { Schema, model } from 'mongoose'
export const Admin = model('Admin', new Schema({
  email: { type: String, required: true, unique: true },
  role: { type: String, enum: ['owner', 'staff'], default: 'owner' }, passwordHash: { type: String, required: true },
  tokenVersion: { type: Number, default: 0 },
}))
