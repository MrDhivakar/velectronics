import { Link } from 'react-router'
import symbol from '../assets/logo-symbol.png'
import wordmark from '../assets/logo-wordmark.png'
/** Official artwork, extracted from the supplied logo. Use on dark backgrounds. */
export default function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="V-ELECTRO home">
      <img src={symbol} alt="" width={46} height={37} className="h-9 w-auto" />
      <img src={wordmark} alt="V-ELECTRO" width={140} height={18} className="h-3.5 w-auto sm:h-[18px]" />
    </Link>
  )
}
