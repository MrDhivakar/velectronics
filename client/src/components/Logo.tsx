import { Link } from 'react-router'
import symbol from '../assets/logo-symbol.png'
/** Official artwork, extracted from the supplied logo. Use on dark backgrounds. */
export default function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="V Electronics home">
      <img src={symbol} alt="" width={46} height={37} className="h-9 w-auto" />
      <span className="font-display text-lg font-bold whitespace-nowrap text-white sm:text-xl">V Electronics</span>
    </Link>
  )
}
