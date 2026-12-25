import Section from '../components/Section'
import CategoryCard from '../components/CategoryCard'
import { categories } from '../data/catalog'
import { usePageMeta } from '../lib/usePageMeta'
export default function Categories() {
  usePageMeta('Categories', 'All electronic component categories at V Electronics.')
  return <Section title="All categories"><div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">{categories.map((c) => <CategoryCard key={c.slug} category={c} />)}</div></Section>
}
