import { Schema, model } from 'mongoose'
export const Category = model('Category', new Schema({
  slug: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  order: { type: Number, default: 0 },
}))
