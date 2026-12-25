import { Schema, model } from 'mongoose'
/** Bulk and BOM quotation requests from the website. */
export const Enquiry = model('Enquiry', new Schema({
  ref: { type: String, required: true, unique: true },
  company: String,
  type: { type: String, enum: ['bulk', 'bom'], required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: String,
  message: String,
  items: [{ _id: false, mpn: String, quantity: Number, note: String }],
  status: { type: String, enum: ['new', 'quoted', 'closed'], default: 'new' },
}, { timestamps: true }))
