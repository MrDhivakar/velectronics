export interface Category { slug: string; name: string; blurb: string; art: string }
export const categories: Category[] = [
  { slug: 'semiconductor-ics', name: 'Semiconductor ICs', blurb: 'Logic, analog, interface and power ICs', art: 'ic' },
  { slug: 'microcontrollers', name: 'Microcontrollers', blurb: '8, 16 and 32-bit MCUs', art: 'mcu' },
  { slug: 'transistors-diodes', name: 'Transistors & Diodes', blurb: 'BJT, MOSFET, rectifier and Zener', art: 'transistor' },
  { slug: 'sensors-modules', name: 'Sensors & Modules', blurb: 'Distance, motion, temperature and more', art: 'sensor' },
  { slug: 'arduino-esp32', name: 'Arduino & ESP32', blurb: 'Boards, shields and wireless modules', art: 'arduino' },
  { slug: 'raspberry-pi', name: 'Raspberry Pi', blurb: 'Boards, HATs and accessories', art: 'pi' },
  { slug: 'development-boards', name: 'Development Boards', blurb: 'Evaluation and prototyping kits', art: 'board' },
  { slug: 'power-supplies', name: 'Power Supplies', blurb: 'Adapters, SMPS and regulators', art: 'psu' },
  { slug: 'robotics-components', name: 'Robotics Components', blurb: 'Motors, drivers, chassis and wheels', art: 'robot' },
  { slug: 'connectors-cables', name: 'Connectors & Cables', blurb: 'Headers, terminals, USB and jumpers', art: 'cable' },
  { slug: 'projectors-display-modules', name: 'Projectors & Display Modules', blurb: 'LCD, OLED, TFT and projection', art: 'display' },
  { slug: 'electronic-tools', name: 'Electronic Tools', blurb: 'Soldering, measuring and hand tools', art: 'tool' },
]

export type Stock = 'in' | 'low' | 'out'
export interface Product { slug: string; name: string; manufacturer: string; mpn: string; sku: string; price: number; stock: Stock; category: string; description: string; image: string; isSample: boolean }
export interface ProductList<T = Product> { items: T[]; total: number; page: number; pages: number }
export const imageFor = (p: { image: string; category: string }) => p.image || `/images/${categories.find((c) => c.slug === p.category)?.art ?? 'ic'}.svg`
