import { Link } from 'react-router'
import { FileSpreadsheet } from 'lucide-react'
const rows = [['U1', 'SAMPLE-MPN-001', '50'], ['Q1', 'SAMPLE-MPN-005', '200'], ['J1', 'SAMPLE-MPN-010', '100']]
export default function BOMSection() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-10">
      <FileSpreadsheet className="text-blue" />
      <h2 className="mt-4 text-2xl font-bold">Have a BOM?</h2>
      <p className="mt-2 text-slate-600">Send your Bill of Materials and get one quotation for the whole list.</p>
      <table className="mt-5 w-full text-left font-mono text-xs">
        <caption className="sr-only">Example BOM layout</caption>
        <thead><tr className="border-b border-slate-300 text-slate-500"><th className="py-2">Ref</th><th>MPN</th><th className="text-right">Qty</th></tr></thead>
        <tbody>{rows.map(([r, mpn, q]) => <tr key={r} className="border-b border-slate-100"><td className="py-2">{r}</td><td>{mpn}</td><td className="text-right">{q}</td></tr>)}</tbody>
      </table>
      <Link to="/bom-upload" className="btn btn-primary mt-6">BOM Quotation</Link>
    </div>
  )
}
