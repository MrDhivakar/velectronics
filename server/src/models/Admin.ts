import { Schema, model } from 'mongoose'
export const Admin = model('Admin', new Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  tokenVersion: { type: Number, default: 0 },
}))
