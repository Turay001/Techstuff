import { Navigate, useParams } from 'react-router-dom'

const legacyDivisionMap: Record<string, string> = {
  'software-development': '/services/software-web-development',
  'networking-it-infrastructure': '/services/networking-infrastructure',
  'hardware-repair': '/services/it-support-computer-services',
  'technical-training': '/academy',
  'creative-design': '/services/creative-digital-services',
  retail: '/products',
}

export default function LegacyDivisionRedirect() {
  const { slug } = useParams()
  const destination = (slug && legacyDivisionMap[slug]) || '/services'
  return <Navigate to={destination} replace />
}
