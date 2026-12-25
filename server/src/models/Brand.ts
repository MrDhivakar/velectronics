import { Schema, model } from 'mongoose'
export const Brand = model('Brand', new Schema({ name: { type: String, required: true, unique: true } }))
