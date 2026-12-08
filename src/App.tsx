import { lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage'
import { SiteLayout } from './components/layout/SiteLayout'
import { SiteStructuredData } from './components/seo/SiteStructuredData'

const AboutPage = lazy(() => import('./pages/AboutPage'))
const ServicesPage = lazy(() => import('./pages/ServicesPage'))
const ServiceDetailPage = lazy(() => import('./pages/ServiceDetailPage'))
const ProductsPage = lazy(() => import('./pages/ProductsPage'))
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'))
const AcademyPage = lazy(() => import('./pages/AcademyPage'))
const CourseDetailPage = lazy(() => import('./pages/CourseDetailPage'))
const PortfolioPage = lazy(() => import('./pages/PortfolioPage'))
const PartnershipsPage = lazy(() => import('./pages/PartnershipsPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const FaqPage = lazy(() => import('./pages/FaqPage'))
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'))
const TermsPage = lazy(() => import('./pages/TermsPage'))
const AccessibilityPage = lazy(() => import('./pages/AccessibilityPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const LegacyDivisionRedirect = lazy(() => import('./pages/LegacyDivisionRedirect'))

export default function App() {
  return (
    <BrowserRouter>
      <SiteStructuredData />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route element={<SiteLayout />}>
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:slug" element={<ServiceDetailPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:slug" element={<ProductDetailPage />} />
          <Route path="/academy" element={<AcademyPage />} />
          <Route path="/academy/:slug" element={<CourseDetailPage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/partnerships" element={<PartnershipsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/accessibility" element={<AccessibilityPage />} />

          {/* Legacy routes kept as redirects so existing links do not break. */}
          <Route path="/divisions" element={<Navigate to="/services" replace />} />
          <Route path="/divisions/:slug" element={<LegacyDivisionRedirect />} />
          <Route path="/projects" element={<Navigate to="/portfolio" replace />} />
          <Route path="/shop" element={<Navigate to="/products" replace />} />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
