import { ErrorState } from '../components/States'
import { usePageMeta } from '../lib/usePageMeta'
export default function NotFound() {
  usePageMeta('Page not found')
  return <ErrorState title="Page not found" text="The page you are looking for does not exist." />
}
