import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number
  title?: string
  animated?: boolean
}

function base({ size = 48, title, animated = true, className = '', ...rest }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 48 48',
    fill: 'none',
    role: title ? 'img' : 'presentation',
    'aria-label': title,
    'aria-hidden': title ? undefined : true,
    className: `anim-icon ${animated ? 'is-animated' : ''} ${className}`.trim(),
    ...rest,
  }
}

const stroke = 'currentColor'

export function AnimatedCodeIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      {props.title ? <title>{props.title}</title> : null}
      <rect x="6" y="8" width="36" height="28" rx="2" stroke={stroke} strokeOpacity="0.55" />
      <path d="M10 14h28" stroke={stroke} strokeOpacity="0.25" />
      <path d="M18 22l-4 4 4 4" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="ai-code-left" />
      <path d="M30 22l4 4-4 4" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="ai-code-right" />
      <path d="M26 20l-4 12" stroke={stroke} strokeOpacity="0.8" strokeWidth="1.4" strokeLinecap="round" className="ai-code-slash" />
      <circle cx="14" cy="11" r="1" fill={stroke} fillOpacity="0.5" />
      <circle cx="18" cy="11" r="1" fill={stroke} fillOpacity="0.35" />
      <circle cx="22" cy="11" r="1" fill={stroke} fillOpacity="0.2" />
    </svg>
  )
}

export function AnimatedAIIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      {props.title ? <title>{props.title}</title> : null}
      <circle cx="24" cy="24" r="5.5" stroke={stroke} strokeWidth="1.5" />
      <circle cx="24" cy="24" r="2" fill={stroke} className="ai-pulse" />
      <circle cx="10" cy="14" r="2.5" stroke={stroke} strokeOpacity="0.8" />
      <circle cx="38" cy="14" r="2.5" stroke={stroke} strokeOpacity="0.8" />
      <circle cx="10" cy="34" r="2.5" stroke={stroke} strokeOpacity="0.8" />
      <circle cx="38" cy="34" r="2.5" stroke={stroke} strokeOpacity="0.8" />
      <path d="M12.2 15.3 18.8 20M29.2 20l6.6-4.7M12.2 32.7 18.8 28M29.2 28l6.6 4.7" stroke={stroke} strokeOpacity="0.45" />
      <path d="M24 8v6M24 34v6M8 24h6M34 24h6" stroke={stroke} strokeOpacity="0.25" strokeLinecap="round" />
      <circle cx="24" cy="8" r="1.5" fill={stroke} fillOpacity="0.6" className="ai-orbit" />
    </svg>
  )
}

export function AnimatedAutomationIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      {props.title ? <title>{props.title}</title> : null}
      <rect x="7" y="10" width="10" height="8" rx="1.5" stroke={stroke} strokeOpacity="0.7" />
      <rect x="31" y="10" width="10" height="8" rx="1.5" stroke={stroke} strokeOpacity="0.7" />
      <rect x="19" y="30" width="10" height="8" rx="1.5" stroke={stroke} strokeOpacity="0.7" />
      <path d="M17 14h14M36 18v6c0 3-2 5-5 5h-2M12 18v6c0 3 2 5 5 5h2" stroke={stroke} strokeOpacity="0.4" />
      <path d="M20 14h4" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" className="ai-flow" />
      <circle cx="24" cy="14" r="1.8" fill={stroke} className="ai-flow-dot" />
    </svg>
  )
}

export function AnimatedNetworkIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      {props.title ? <title>{props.title}</title> : null}
      <circle cx="24" cy="12" r="3" stroke={stroke} />
      <circle cx="12" cy="34" r="3" stroke={stroke} />
      <circle cx="36" cy="34" r="3" stroke={stroke} />
      <circle cx="24" cy="26" r="2.5" stroke={stroke} strokeOpacity="0.7" />
      <path d="M22 14.5 14 31M26 14.5 34 31M15 34h18M24 15v8.5M14.5 32l7-4.5M33.5 32l-7-4.5" stroke={stroke} strokeOpacity="0.4" />
      <circle cx="24" cy="20" r="1.5" fill={stroke} className="ai-net-packet" />
    </svg>
  )
}

export function AnimatedCloudIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      {props.title ? <title>{props.title}</title> : null}
      <path d="M16 34h17a6 6 0 0 0 0-12h-.5A8.5 8.5 0 0 0 16.2 20 5.5 5.5 0 0 0 16 31" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M20 27l4-4 4 4M24 23v11" stroke={stroke} strokeOpacity="0.8" strokeLinecap="round" className="ai-cloud-arrow" />
    </svg>
  )
}

export function AnimatedDatabaseIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      {props.title ? <title>{props.title}</title> : null}
      <ellipse cx="24" cy="13" rx="11" ry="4" stroke={stroke} />
      <path d="M13 13v10c0 2.2 4.9 4 11 4s11-1.8 11-4V13" stroke={stroke} strokeOpacity="0.8" />
      <path d="M13 23v10c0 2.2 4.9 4 11 4s11-1.8 11-4V23" stroke={stroke} strokeOpacity="0.8" />
      <ellipse cx="24" cy="23" rx="11" ry="4" stroke={stroke} strokeOpacity="0.25" />
      <circle cx="24" cy="18" r="1.5" fill={stroke} className="ai-db-dot" />
    </svg>
  )
}

export function AnimatedRepairIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      {props.title ? <title>{props.title}</title> : null}
      <rect x="9" y="10" width="30" height="20" rx="2" stroke={stroke} strokeOpacity="0.7" />
      <path d="M18 34h12" stroke={stroke} strokeOpacity="0.5" strokeLinecap="round" />
      <path d="M27 16l4 4-6 6-4-4z" stroke={stroke} strokeWidth="1.4" className="ai-wrench" />
      <path d="M31 16l1.5 1.5M21 26l-1.5 1.5" stroke={stroke} strokeLinecap="round" />
      <path d="M13 15h6M13 18h4" stroke={stroke} strokeOpacity="0.35" strokeLinecap="round" />
    </svg>
  )
}

export function AnimatedSecurityIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      {props.title ? <title>{props.title}</title> : null}
      <path d="M24 9l10 4v8c0 7-4.5 11.5-10 14-5.5-2.5-10-7-10-14v-8l10-4Z" stroke={stroke} strokeWidth="1.4" />
      <path d="M20 24l3 3 6-7" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="ai-shield-check" />
    </svg>
  )
}

export function AnimatedChatIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      {props.title ? <title>{props.title}</title> : null}
      <path d="M10 14a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H18l-6 6v-6h-2a4 4 0 0 1-4-4V14Z" stroke={stroke} strokeWidth="1.4" />
      <circle cx="19" cy="20" r="1.5" fill={stroke} className="ai-chat-dot ai-chat-dot-1" />
      <circle cx="24" cy="20" r="1.5" fill={stroke} className="ai-chat-dot ai-chat-dot-2" />
      <circle cx="29" cy="20" r="1.5" fill={stroke} className="ai-chat-dot ai-chat-dot-3" />
    </svg>
  )
}
