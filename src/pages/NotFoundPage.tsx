import { Link } from 'react-router-dom'
import { PageShell } from '../components/layout/PageShell'

export default function NotFoundPage() {
  return (
    <PageShell eyebrow="404" title="PAGE NOT FOUND" intro="The page you requested does not exist or has moved.">
      <Link to="/" className="btn-primary">[ RETURN HOME ]</Link>
    </PageShell>
  )
}
