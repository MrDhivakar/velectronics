import { Schema, model } from 'mongoose'
// Kept in MongoDB so uploads survive redeploys (most hosts wipe local disk).
export const Image = model('Image', new Schema({ data: { type: Buffer, required: true }, type: { type: String, required: true } }, { timestamps: true }))
