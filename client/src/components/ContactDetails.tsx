import { business } from '../data/business'
export default function ContactDetails() {
  return (
    <address className="space-y-1 break-words not-italic">
      <p className="font-semibold">{business.name}</p>
      <p>{business.address}</p>
      <p>Phone: <a href={`tel:+91${business.phone}`} className="underline hover:text-cyan">+91 {business.phone}</a></p>
      <p>Email: <a href={`mailto:${business.email}`} className="underline hover:text-cyan">{business.email}</a></p>
    </address>
  )
}
