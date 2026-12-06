import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage'
import { SiteLayout } from './components/layout/SiteLayout'
import AboutPage from './pages/AboutPage'
import ServicesPage from './pages/ServicesPage'
import ServiceDetailPage from './pages/ServiceDetailPage'
import ProductsPage from './pages/ProductsPage'
import ProductDetailPage from './pages/ProductDetailPage'
import AcademyPage from './pages/AcademyPage'
import CourseDetailPage from './pages/CourseDetailPage'
import PortfolioPage from './pages/PortfolioPage'
import PartnershipsPage from './pages/PartnershipsPage'
import ContactPage from './pages/ContactPage'
import FaqPage from './pages/FaqPage'
import PrivacyPage from './pages/PrivacyPage'
import TermsPage from './pages/TermsPage'
import AccessibilityPage from './pages/AccessibilityPage'
import NotFoundPage from './pages/NotFoundPage'
import LegacyDivisionRedirect from './pages/LegacyDivisionRedirect'

export default function App() {
  return (
    <BrowserRouter>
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
