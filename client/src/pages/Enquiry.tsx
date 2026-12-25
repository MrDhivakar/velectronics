import EnquiryForm from '../components/EnquiryForm'
import { usePageMeta } from '../lib/usePageMeta'
const text = {
  bulk: ['Bulk quotation', 'Tell us the parts and quantities and we will quote for the full order.'],
  bom: ['BOM quotation', 'Upload your Bill of Materials, check the lines, and send one request.'],
}
export default function Enquiry({ type }: { type: 'bulk' | 'bom' }) {
  const [title, intro] = text[type]
  usePageMeta(title, intro)
  return (
    <div className="wrap !max-w-3xl py-12">
      <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
      <p className="mt-3 mb-8 text-slate-600">{intro}</p>
      <EnquiryForm key={type} type={type} />
    </div>
  )
}
