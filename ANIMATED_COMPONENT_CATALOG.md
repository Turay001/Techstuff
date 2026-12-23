# ANIMATED_COMPONENT_CATALOG

## Shared
| Component | Path | Purpose | Props | Notes |
|---|---|---|---|---|
| `Reveal` (existing) | `src/components/ui/Reveal.tsx` | Scroll reveal | `children,className,delay` | IntersectionObserver + reduced-motion |
| `useInView` | `src/components/animations/shared/useInView.ts` | Viewport state hook | `options` | For future viewport-activated animations |

## Motion (foundation)
| Component | Path | Purpose | Props |
|---|---|---|---|
| `MotionSection` | `src/components/motion/MotionSection.tsx` | Semantic reveal wrapper | `children,className,delay,as` |
| `AnimatedText` | `src/components/motion/AnimatedText.tsx` | Cinematic word stagger | `text,className,stagger,as` |
| `FloatingElements` | `src/components/motion/FloatingElements.tsx` | Decorative ambient dots | `className,count` |

## Animated icons (`src/components/animations/icons/AnimatedIcons.tsx`)
| Export | Concept | Used in |
|---|---|---|
| `AnimatedCodeIcon` | Software/web development | Services cards (home/services) |
| `AnimatedAIIcon` | AI/agent intelligence | Services cards, AI Home step |
| `AnimatedAutomationIcon` | Automation/workflow | Services cards, AI Home step |
| `AnimatedNetworkIcon` | Networking/connectivity | Services cards |
| `AnimatedCloudIcon` | Cloud/digital services | Services cards |
| `AnimatedDatabaseIcon` | Data/database (available) | Available for service/detail use |
| `AnimatedRepairIcon` | IT support/repair | Services cards |
| `AnimatedSecurityIcon` | Security (available) | Available for trust sections |
| `AnimatedChatIcon` | Chat/agent input | AI Home step |

Common props: `size?: number`, `title?: string`, `animated?: boolean`, `className?: string`, plus standard SVG props.

## Illustrations
| Component | Path | Purpose | Used in |
|---|---|---|---|
| `AgentWorkflowIllustration` | `src/components/animations/illustrations/AgentWorkflowIllustration.tsx` | Input -> agent core -> tools/knowledge/deploy | AI Agent Factory home (`AiHomePage`) |
| `InteractiveTechCanvas` | `src/components/creative/InteractiveTechCanvas.tsx` | Interactive technology network accent | Homepage hero (lazy) |

## Accessibility/performance behavior
- `prefers-reduced-motion`: CSS disables icon/canvas/flow animations.
- `aria-hidden` for decorative canvas/dots; icons support `title`.
- No layout-shifting animation properties (transform/opacity/stroke only).
- Lazy loading used for canvas.
