# ANIMATION_DESIGN_SYSTEM

## Brand alignment
- Uses existing TechStuff tokens: `--void`, `--obsidian`, `--frost`, `--cryo`, `--ice-line`, `--muted`.
- No new color system. Cyan is used for active/technical accents; frost/muted for text.
- Typography remains Syne (display) / Space Mono (labels) / system sans (body).

## Motion principles
- **Purposeful:** every motion explains a concept (flow, processing, connection, repair, automation).
- **Subtle:** small transforms/opacity/stroke-draw; no bounce/flash/constant 3D spin.
- **Consistent:** 1.4s–6s loops, ease-in-out, cyan accent, same stroke language.
- **Performant:** CSS/SVG/canvas only, no animation libraries, no layout-shifting properties.
- **Accessible:** respects `prefers-reduced-motion: reduce`; meaningful content never depends on animation.

## Timing tokens (practical)
- Micro/hover: 150–220ms.
- Icon loops: 1.4s–2.8s.
- Ambient orbit: 6s linear.
- Hero entrance: 420ms (existing).
- Reveal: 420ms (existing).

## Component rules
- Icons accept `size`, `title`, `animated`, `className`.
- Decorative visuals use `aria-hidden` or descriptive `title`/`aria-label`.
- Heavy visuals lazy-load (`React.lazy`/dynamic import).
- 3D/WebGL (future): gate on reduced-motion + WebGL + viewport + FPS guard; static fallback required.
- No autoplay audio.

## Visual metaphors
- Code: editor + brackets/cursor.
- AI: core node + connected nodes.
- Automation: linked tasks with moving signal.
- Network: nodes exchanging packets.
- Cloud: cloud + upload arrow.
- Database: stacked cylinders + record flow.
- Repair: device + tool.
- Security: shield + check.
- Chat/agent input: message bubble + typing dots.
- Agent workflow: input -> agent core -> tools/knowledge/deploy.
