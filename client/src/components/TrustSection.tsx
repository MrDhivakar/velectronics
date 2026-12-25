import { FileSpreadsheet, Layers, SearchCheck, UserRound } from 'lucide-react'
const items = [
  [SearchCheck, 'Search by part number', 'Find parts by name, MPN or SKU.'],
  [Layers, 'Retail to wholesale', 'Buy one piece or ask for volume pricing.'],
  [FileSpreadsheet, 'BOM quotations', 'One request for your whole parts list.'],
  [UserRound, 'Owner-run store', 'Enquiries are handled by the owner directly.'],
] as const
export default function TrustSection() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(([Icon, title, text]) => (
        <div key={title} className="border-t-2 border-blue pt-4">
          <Icon className="text-blue" size={22} />
          <h3 className="mt-3 font-semibold">{title}</h3>
          <p className="mt-1 text-sm text-slate-600">{text}</p>
        </div>
      ))}
    </div>
  )
}
