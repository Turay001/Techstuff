import { Link } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'

export default function NotFoundPage() {
  return (
    <PageShell
      eyebrow="404"
      title="Page not found"
      intro="The page you requested does not exist or has moved."
      noindex
    >
      <div className="flex flex-wrap gap-3">
        <Link to="/" className="btn-primary">[ RETURN HOME ]</Link>
        <Link to="/services" className="btn-secondary">[ EXPLORE SERVICES ]</Link>
        <Link to="/contact" className="btn-secondary">[ CONTACT ]</Link>
      </div>
    </PageShell>
  )
}
