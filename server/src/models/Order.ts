import { Schema, model } from 'mongoose'
const schema = new Schema({
  ref: { type: String, required: true, unique: true },
  razorpayOrderId: { type: String, required: true, unique: true },
  razorpayPaymentId: String,
  status: { type: String, enum: ['pending', 'paid', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
  customer: { name: String, email: String, phone: String, address: String, city: String, state: String, pincode: String },
  items: [{ _id: false, productId: Schema.Types.ObjectId, name: String, sku: String, price: Number, quantity: Number }],
  subtotal: Number,
  shipping: Number,
  amountPaise: { type: Number, required: true },
  stockIssue: { type: Boolean, default: false },
  testMode: Boolean,
  userId: { type: Schema.Types.ObjectId, index: true },
  courier: String,
  trackingId: String,
  shippedAt: Date,
  deliveredAt: Date,
}, { timestamps: true })
export const Order = model('Order', schema)
