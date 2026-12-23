type Props = { className?: string; title?: string }

/** Concept illustration: user intent -> agent core -> tools/output. CSS-animated, reduced-motion safe. */
export function AgentWorkflowIllustration({ className = '', title = 'AI agent workflow illustration' }: Props) {
  return (
    <svg viewBox="0 0 520 220" role="img" aria-label={title} className={`w-full h-auto ${className}`}>
      <title>{title}</title>
      <defs>
        <linearGradient id="aw-line" x1="0" x2="1">
          <stop offset="0%" stopColor="rgba(124,232,255,0)" />
          <stop offset="50%" stopColor="rgba(124,232,255,0.7)" />
          <stop offset="100%" stopColor="rgba(124,232,255,0)" />
        </linearGradient>
      </defs>
      {/* input */}
      <g transform="translate(30 58)">
        <rect x="0" y="0" width="120" height="84" rx="2" fill="rgba(124,232,255,0.03)" stroke="rgba(124,232,255,0.35)" />
        <text x="14" y="24" fill="rgba(232,238,242,0.82)" fontSize="11" fontFamily="Space Mono, monospace">INPUT</text>
        <text x="14" y="46" fill="rgba(232,238,242,0.55)" fontSize="10" fontFamily="Segoe UI, sans-serif">Describe the</text>
        <text x="14" y="60" fill="rgba(232,238,242,0.55)" fontSize="10" fontFamily="Segoe UI, sans-serif">agent you need</text>
        <circle cx="96" cy="64" r="3" fill="rgba(124,232,255,0.8)" className="ai-pulse" />
      </g>

      {/* flow lines */}
      <path d="M150 100H210" stroke="url(#aw-line)" strokeWidth="2" />
      <path d="M310 100H370" stroke="url(#aw-line)" strokeWidth="2" />
      <circle cx="180" cy="100" r="3" fill="rgba(124,232,255,0.9)" className="aw-flow-a" />
      <circle cx="340" cy="100" r="3" fill="rgba(124,232,255,0.9)" className="aw-flow-b" />

      {/* core */}
      <g transform="translate(210 45)">
        <circle cx="50" cy="55" r="46" fill="rgba(124,232,255,0.03)" stroke="rgba(124,232,255,0.28)" />
        <circle cx="50" cy="55" r="30" fill="rgba(124,232,255,0.03)" stroke="rgba(124,232,255,0.45)" />
        <circle cx="50" cy="55" r="10" fill="rgba(124,232,255,0.16)" stroke="rgba(124,232,255,0.8)" />
        <path d="M50 25v10M50 75v10M20 55h10M70 55h10" stroke="rgba(124,232,255,0.55)" strokeLinecap="round" />
        <path d="M31 36l7 7M62 67l7 7M69 36l-7 7M38 67l-7 7" stroke="rgba(124,232,255,0.35)" strokeLinecap="round" />
        <text x="50" y="122" textAnchor="middle" fill="rgba(232,238,242,0.72)" fontSize="10" fontFamily="Space Mono, monospace">AGENT CORE</text>
      </g>

      {/* outputs */}
      <g transform="translate(370 34)">
        <rect x="0" y="0" width="120" height="38" rx="2" fill="rgba(124,232,255,0.03)" stroke="rgba(124,232,255,0.28)" />
        <text x="12" y="23" fill="rgba(232,238,242,0.7)" fontSize="10" fontFamily="Segoe UI, sans-serif">Tools & integrations</text>
        <rect x="0" y="50" width="120" height="38" rx="2" fill="rgba(124,232,255,0.03)" stroke="rgba(124,232,255,0.28)" />
        <text x="12" y="73" fill="rgba(232,238,242,0.7)" fontSize="10" fontFamily="Segoe UI, sans-serif">Knowledge & rules</text>
        <rect x="0" y="100" width="120" height="38" rx="2" fill="rgba(124,232,255,0.03)" stroke="rgba(124,232,255,0.28)" />
        <text x="12" y="123" fill="rgba(232,238,242,0.7)" fontSize="10" fontFamily="Segoe UI, sans-serif">Deploy & monitor</text>
      </g>
      <style>{`
        .aw-flow-a { animation: awFlowA 2.4s ease-in-out infinite; }
        .aw-flow-b { animation: awFlowB 2.4s ease-in-out infinite; animation-delay: .6s; }
        @keyframes awFlowA { 0%{transform:translateX(0);opacity:.2} 50%{transform:translateX(24px);opacity:1} 100%{transform:translateX(48px);opacity:.2} }
        @keyframes awFlowB { 0%{transform:translateX(0);opacity:.2} 50%{transform:translateX(24px);opacity:1} 100%{transform:translateX(48px);opacity:.2} }
        @media (prefers-reduced-motion: reduce) { .aw-flow-a,.aw-flow-b { animation: none !important; } }
      `}</style>
    </svg>
  )
}
