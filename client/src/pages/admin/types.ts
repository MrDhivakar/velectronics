export interface AdminProduct {
  _id: string; name: string; manufacturer: string; mpn: string; sku: string; category: string; description: string; image: string
  price: number; quantity: number; lowStockAt: number; featured: boolean; bestSeller: boolean; published: boolean; isSample: boolean
}
export interface AdminEnquiry {
  _id: string; ref: string; type: 'bulk' | 'bom'; status: 'new' | 'quoted' | 'closed'; name: string; email: string; phone: string; company: string; message: string; createdAt: string
  items: { mpn: string; quantity: number; note: string }[]
}
