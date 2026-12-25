/** Adds categories and brand names. With --samples also adds clearly marked demo products. Safe to re-run. */
import mongoose from 'mongoose'
import { connectDb } from './config/db.js'
import { Brand } from './models/Brand.js'
import { Category } from './models/Category.js'
import { Order } from './models/Order.js'
import { Enquiry } from './models/Enquiry.js'
import { Product } from './models/Product.js'
import { slugify } from './utils/http.js'

const uri = process.env.MONGODB_URI
if (!uri) throw new Error('MONGODB_URI is not set')
await connectDb(uri)

const categories = ['Semiconductor ICs', 'Microcontrollers', 'Transistors & Diodes', 'Sensors & Modules', 'Arduino & ESP32', 'Raspberry Pi', 'Development Boards', 'Power Supplies', 'Robotics Components', 'Connectors & Cables', 'Projectors & Display Modules', 'Electronic Tools']
for (const [order, name] of categories.entries()) await Category.updateOne({ slug: slugify(name) }, { name, order }, { upsert: true })
for (const name of ['STMicroelectronics', 'Texas Instruments', 'Microchip', 'Espressif', 'Arduino', 'Raspberry Pi', 'NXP', 'onsemi']) await Brand.updateOne({ name }, { name }, { upsert: true })

if (process.argv.includes('--samples')) {
  const rows: [string, string, number, number, boolean, boolean][] = [
    ['32-bit Microcontroller', 'microcontrollers', 189, 40, true, false],
    ['Wi-Fi Development Board', 'arduino-esp32', 449, 25, true, true],
    ['Ultrasonic Distance Sensor', 'sensors-modules', 79, 60, true, true],
    ['Quad Op-Amp IC', 'semiconductor-ics', 24, 3, true, false],
    ['NPN Transistor Pack', 'transistors-diodes', 49, 100, false, true],
    ['Single Board Computer', 'raspberry-pi', 4999, 0, false, false],
    ['12V Switching Power Supply', 'power-supplies', 389, 12, false, true],
    ['OLED Display Module', 'projectors-display-modules', 229, 4, false, false],
  ]
  for (const [i, [name, category, price, quantity, featured, bestSeller]] of rows.entries()) {
    const n = String(i + 1).padStart(3, '0')
    const sku = `VE-DEMO-${n}`
    await Product.updateOne({ sku }, { $setOnInsert: { slug: slugify(`sample-${name}`), name, category, price, quantity, featured, bestSeller, sku, mpn: `SAMPLE-MPN-${n}`, manufacturer: 'Sample Manufacturer', published: true, isSample: true } }, { upsert: true })
  }
}
await Promise.all([Product.init(), Category.init(), Brand.init(), Enquiry.init(), Order.init()])
console.log('Seed complete')
await mongoose.disconnect()
