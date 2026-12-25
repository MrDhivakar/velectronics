import HeroSection from '../components/HeroSection'
import Section from '../components/Section'
import CategoryCard from '../components/CategoryCard'
import ProductFeed from '../components/ProductFeed'
import BrandSection from '../components/BrandSection'
import BulkQuoteSection from '../components/BulkQuoteSection'
import BOMSection from '../components/BOMSection'
import TrustSection from '../components/TrustSection'
import Newsletter from '../components/Newsletter'
import { categories } from '../data/catalog'
import { usePageMeta } from '../lib/usePageMeta'
export default function Home() {
  usePageMeta('Electronics Components & Semiconductor Solutions')
  return (
    <>
      <HeroSection />
      <Section title="Shop by category" to="/categories" linkLabel="All categories">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">{categories.map((c) => <CategoryCard key={c.slug} category={c} />)}</div>
      </Section>
      <Section title="Featured products" to="/products" linkLabel="All products">
        <ProductFeed query="featured=true&limit=4" />
      </Section>
      <Section title="Best sellers">
        <ProductFeed query="bestSeller=true&limit=4" />
      </Section>
      <Section title="Featured manufacturers" to="/brands" linkLabel="All manufacturers"><BrandSection /></Section>
      <div className="wrap grid gap-4 py-6 lg:grid-cols-2"><BulkQuoteSection /><BOMSection /></div>
      <Section title="Why choose V Electronics"><TrustSection /></Section>
      <Newsletter />
    </>
  )
}
