import { useApi } from '../lib/api'
export default function AnnouncementBar() {
  const { data } = useApi<{ enabled: boolean; testMode: boolean }>('/checkout/config')
  const note = data?.enabled ? (data.testMode ? 'Test mode: no real money is charged.' : 'Secure online payment through Razorpay.') : 'Online payment is not open yet.'
  return <div className="bg-blue px-4 py-2 text-center text-xs font-medium text-white">{note} Items marked SAMPLE are not real stock.</div>
}
