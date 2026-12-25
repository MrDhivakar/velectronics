import { createApp } from './app.js'
import { connectDb } from './config/db.js'
import { loadEnv } from './config/env.js'

const env = loadEnv()
await connectDb(env.mongoUri)
createApp(env).listen(env.port, () => console.log(`Server listening on port ${env.port}`))
