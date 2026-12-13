import { lazy } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import HomePage from './pages/HomePage'
import { SiteLayout } from './components/layout/SiteLayout'
import { SiteStructuredData } from './components/seo/SiteStructuredData'
import { AdminAuthProvider, RequireAdmin } from './components/admin/AdminAuth'
import { AdminLayout } from './components/admin/AdminLayout'
import { CustomerAuthProvider, RequireCustomerAuth } from './components/auth/CustomerAuth'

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
const RequestProductPage = lazy(() => import('./pages/RequestProductPage'))
const ServiceRequestPage = lazy(() => import('./pages/ServiceRequestPage'))
const AcademyEnquiryPage = lazy(() => import('./pages/AcademyEnquiryPage'))
const PartnershipEnquiryPage = lazy(() => import('./pages/PartnershipEnquiryPage'))
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'))
const AdminRequestsPage = lazy(() => import('./pages/AdminRequestsPage'))
const AdminRequestDetailPage = lazy(() => import('./pages/AdminRequestDetailPage'))
const AdminEnquiriesPage = lazy(() => import('./pages/AdminEnquiriesPage'))
const AdminEnquiryDetailPage = lazy(() => import('./pages/AdminEnquiryDetailPage'))
const AiHomePage = lazy(() => import('./pages/ai/AiHomePage'))
const AiMarketplacePage = lazy(() => import('./pages/ai/AiMarketplacePage'))
const AiAgentDetailPage = lazy(() => import('./pages/ai/AiAgentDetailPage'))
const AiCreatePage = lazy(() => import('./pages/ai/AiCreatePage'))
const AiPricingPage = lazy(() => import('./pages/ai/AiPricingPage'))
const AiDashboardPage = lazy(() => import('./pages/ai/AiDashboardPage'))
const AiBuildsPage = lazy(() => import('./pages/ai/AiBuildsPage'))
const AiBuildDetailPage = lazy(() => import('./pages/ai/AiBuildDetailPage'))
const AiAgentsPage = lazy(() => import('./pages/ai/AiAgentsPage'))
const AuthPage = lazy(() => import('./pages/AuthPage'))
const AccountPage = lazy(() => import('./pages/AccountPage'))

/** Keeps legacy /ai/auth links working while preserving mode/next params. */
function AiAuthRedirect() {
  const location = useLocation()
  return <Navigate to={`/auth${location.search}`} replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <CustomerAuthProvider>
      <SiteStructuredData />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route element={<SiteLayout />}>
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:slug" element={<ServiceDetailPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:slug" element={<ProductDetailPage />} />
          <Route path="/request-product" element={<RequestProductPage />} />
          <Route path="/request-service" element={<ServiceRequestPage />} />
          <Route path="/academy" element={<AcademyPage />} />
          <Route path="/academy/enquiry" element={<AcademyEnquiryPage />} />
          <Route path="/academy/:slug" element={<CourseDetailPage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/partnerships" element={<PartnershipsPage />} />
          <Route path="/partnerships/enquiry" element={<PartnershipEnquiryPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/ai" element={<AiHomePage />} />
          <Route path="/ai/marketplace" element={<AiMarketplacePage />} />
          <Route path="/ai/marketplace/:slug" element={<AiAgentDetailPage />} />
          <Route path="/ai/create" element={<AiCreatePage />} />
          <Route path="/ai/pricing" element={<AiPricingPage />} />
          <Route path="/ai/auth" element={<AiAuthRedirect />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/account" element={<RequireCustomerAuth><AccountPage /></RequireCustomerAuth>} />
          <Route path="/login" element={<Navigate to="/auth?mode=login" replace />} />
          <Route path="/signup" element={<Navigate to="/auth?mode=register" replace />} />
          <Route path="/dashboard/ai" element={<RequireCustomerAuth><AiDashboardPage /></RequireCustomerAuth>} />
          <Route path="/dashboard/ai/agents" element={<RequireCustomerAuth><AiAgentsPage /></RequireCustomerAuth>} />
          <Route path="/dashboard/ai/builds" element={<RequireCustomerAuth><AiBuildsPage /></RequireCustomerAuth>} />
          <Route path="/dashboard/ai/builds/:buildId" element={<RequireCustomerAuth><AiBuildDetailPage /></RequireCustomerAuth>} />
          <Route path="/dashboard/ai/create" element={<RequireCustomerAuth><AiCreatePage /></RequireCustomerAuth>} />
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

        {/* Private staff request desk. Kept outside the public site layout. */}
        <Route
          path="/admin"
          element={
            <AdminAuthProvider>
              <Outlet />
            </AdminAuthProvider>
          }
        >
          <Route path="login" element={<AdminLoginPage />} />
          <Route element={<RequireAdmin />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Navigate to="requests" replace />} />
              <Route path="requests" element={<AdminRequestsPage />} />
              <Route path="requests/:id" element={<AdminRequestDetailPage />} />
              <Route path="enquiries" element={<AdminEnquiriesPage />} />
              <Route path="enquiries/:id" element={<AdminEnquiryDetailPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/admin/requests" replace />} />
        </Route>
      </Routes>
      </CustomerAuthProvider>
    </BrowserRouter>
  )
}
