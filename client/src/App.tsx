import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import AnnouncementBar from './components/AnnouncementBar'
import Navbar from './components/Navbar'
import TabBar from './components/TabBar'
import Footer from './components/Footer'
import ErrorBoundary from './components/ErrorBoundary'
import { LoadingState } from './components/States'
import Home from './pages/Home'
const Products = lazy(() => import('./pages/Products'))
const Categories = lazy(() => import('./pages/Categories'))
const CategoryPage = lazy(() => import('./pages/CategoryPage'))
const ProductPage = lazy(() => import('./pages/ProductPage'))
const Info = lazy(() => import('./pages/Info'))
const NotFound = lazy(() => import('./pages/NotFound'))
const Enquiry = lazy(() => import('./pages/Enquiry'))
const Cart = lazy(() => import('./pages/Cart'))
const Account = lazy(() => import('./pages/Account'))
const Track = lazy(() => import('./pages/Track'))
const Admin = lazy(() => import('./pages/admin/Admin'))

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return <ErrorBoundary><Suspense fallback={<LoadingState />}><Routes><Route path="/admin/*" element={<Admin />} /></Routes></Suspense></ErrorBoundary>
  return (
    <div className="flex min-h-screen flex-col pb-16 md:pb-0">
      <a href="#main" className="sr-only focus:not-sr-only focus:bg-cyan focus:p-2 focus:text-ink">Skip to content</a>
      <AnnouncementBar />
      <Navbar />
      <main id="main" className="flex-1">
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<LoadingState />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/products" element={<Products />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/categories/:slug" element={<CategoryPage />} />
              <Route path="/product/:slug" element={<ProductPage />} />
              {['brands', 'about', 'contact'].map((k) => <Route key={k} path={`/${k}`} element={<Info page={k} />} />)}
              <Route path="/account" element={<Account />} />
              <Route path="/track" element={<Track />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/bulk-enquiry" element={<Enquiry type="bulk" />} />
              <Route path="/bom-upload" element={<Enquiry type="bom" />} />
              <Route path="/policies/:slug" element={<Info page="policies" />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <TabBar />
    </div>
  )
}
