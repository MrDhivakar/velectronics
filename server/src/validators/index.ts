import { z } from 'zod'
const text = (max: number) => z.string().trim().min(1).max(max)
export const productInput = z.object({
  name: text(150),
  manufacturer: text(80),
  mpn: text(80),
  sku: text(40).regex(/^[A-Za-z0-9_-]+$/, 'SKU: letters, numbers, - and _ only'),
  category: text(60),
  description: z.string().trim().max(3000).default(''),
  image: z.string().trim().max(500).refine((v) => v === '' || v.startsWith('https://') || v.startsWith('/images/') || /^\/api\/images\/[a-f0-9]{24}$/.test(v), 'Upload a photo or use an https:// link').default(''),
  price: z.number().min(0).max(10_000_000),
  quantity: z.number().int().min(0).max(10_000_000),
  lowStockAt: z.number().int().min(0).max(100_000).default(5),
  featured: z.boolean().default(false),
  bestSeller: z.boolean().default(false),
  published: z.boolean().default(false),
})
export const listQuery = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().max(60).optional(),
  featured: z.enum(['true']).optional(),
  bestSeller: z.enum(['true']).optional(),
  sort: z.enum(['newest', 'price-asc', 'price-desc', 'name']).default('newest'),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
})
export const loginInput = z.object({ email: z.string().trim().toLowerCase().max(200), password: z.string().min(1).max(200) })
export const enquiryInput = z.object({
  type: z.enum(['bulk', 'bom']),
  name: text(100),
  email: z.string().trim().toLowerCase().max(200).email('Enter a valid email'),
  phone: z.string().trim().max(20).regex(/^[0-9+() -]{7,20}$/, 'Enter a valid phone number'),
  company: z.string().trim().max(150).default(''),
  message: z.string().trim().max(2000).default(''),
  items: z.array(z.object({ mpn: text(100), quantity: z.number().int().min(1).max(10_000_000), note: z.string().trim().max(150).default('') })).min(1, 'Add at least one part').max(500, 'Maximum 500 lines'),
  website: z.string().max(200).default(''), // honeypot: real visitors never see this field
})
export const enquiryQuery = z.object({
  type: z.enum(['bulk', 'bom']).optional(),
  status: z.enum(['new', 'quoted', 'closed']).optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
})
export const statusInput = z.object({ status: z.enum(['new', 'quoted', 'closed']) })
export const checkoutInput = z.object({
  customer: z.object({
    name: text(100),
    email: z.string().trim().toLowerCase().max(200).email('Enter a valid email'),
    phone: z.string().trim().regex(/^(\+91[ -]?)?[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
    address: text(300),
    city: text(80),
    state: text(80),
    pincode: z.string().trim().regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit PIN code'),
  }),
  items: z.array(z.object({ slug: text(200), quantity: z.number().int().min(1).max(10_000) })).min(1).max(50),
})
export const verifyInput = z.object({ razorpay_order_id: text(100), razorpay_payment_id: text(100), razorpay_signature: text(200) })
export const orderQuery = z.object({ status: z.enum(['pending', 'paid', 'shipped', 'delivered', 'cancelled']).optional(), page: z.coerce.number().int().min(1).max(10_000).default(1) })
export const orderStatusInput = z.discriminatedUnion('status', [
  z.object({ status: z.enum(['shipped', 'delivered']), courier: text(80), trackingId: text(80) }),
  z.object({ status: z.literal('cancelled') }),
])
export const trackInput = z.object({ ref: text(20).transform((v) => v.toUpperCase()), phone: text(20) })
