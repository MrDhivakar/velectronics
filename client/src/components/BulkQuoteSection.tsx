import { Link } from 'react-router'
import { Boxes } from 'lucide-react'
export default function BulkQuoteSection() {
  return (
    <div className="flex flex-col rounded-2xl bg-surface p-7 text-white sm:p-10">
      <Boxes className="text-cyan" />
      <h2 className="mt-4 text-2xl font-bold">Buying in bulk?</h2>
      <p className="mt-2 flex-1 text-slate-300">For colleges, workshops, resellers and production runs. Tell us the parts and quantities and we will quote for the full order.</p>
      <Link to="/bulk-enquiry" className="btn btn-cyan mt-6 self-start">Request Bulk Quote</Link>
    </div>
  )
}
