import mongoose from 'mongoose'
export async function connectDb(uri: string) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 })
}
