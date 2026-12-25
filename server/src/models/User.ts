import { Schema, model } from 'mongoose'
export const User = model('User', new Schema({ name: String, email: { type: String, unique: true, required: true }, phone: String, passwordHash: { type: String, required: true }, tokenVersion: { type: Number, default: 0 } }, { timestamps: true }))
export const Complaint = model('Complaint', new Schema({ userId: { type: Schema.Types.ObjectId, index: true }, email: String, ref: String, message: String, reply: { type: String, default: '' }, status: { type: String, default: 'open' } }, { timestamps: true }))
export const Setting = model('Setting', new Schema({ _id: String, offer: String, heading: String }))
