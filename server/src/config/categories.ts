import { Category } from '../models/Category.js'
import { slugify } from '../utils/http.js'

const names = ['Semiconductor ICs', 'Microcontrollers', 'Transistors & Diodes', 'Sensors & Modules', 'Arduino & ESP32', 'Raspberry Pi', 'Development Boards', 'Power Supplies', 'Robotics Components', 'Connectors & Cables', 'Projectors & Display Modules', 'Electronic Tools']
/** Safe to run on every start: adds or updates the fixed category list. */
export async function ensureCategories() {
  for (const [order, name] of names.entries()) await Category.updateOne({ slug: slugify(name) }, { name, order }, { upsert: true })
}
