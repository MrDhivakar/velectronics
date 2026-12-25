import { Schema, model } from 'mongoose'
const schema = new Schema({
  slug: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  manufacturer: { type: String, required: true },
  mpn: { type: String, required: true },
  sku: { type: String, required: true, unique: true },
  category: { type: String, required: true, index: true },
  description: { type: String, default: '' },
  image: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 0 },
  lowStockAt: { type: Number, default: 5, min: 0 },
  featured: { type: Boolean, default: false },
  bestSeller: { type: Boolean, default: false },
  published: { type: Boolean, default: false },
  isSample: { type: Boolean, default: false },
}, { timestamps: true })
export const Product = model('Product', schema)
