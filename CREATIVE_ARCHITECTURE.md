# CREATIVE_ARCHITECTURE

**Date:** 2026-12-14  
**Status:** Proposed/partially implemented (frontend foundation only). No production deployment.

## 1. Principles
- Preserve existing TechStuff app, routes, auth, AI Agent Factory, APIs, and DB.
- No heavy creative rendering in the browser request path or public API request path.
- Progressive enhancement: core content works without 3D/video/audio.
- Mobile-first, lazy-loaded, reduced-motion-aware, GPU-conscious.
- No secrets in frontend; no public access to Blender/Python/filesystem/render workers.

## 2. Frontend (existing React/Vite app)

### Implemented foundation
- `src/components/motion/*` — reusable motion primitives.
- `src/components/creative/InteractiveTechCanvas.tsx` — lazy, no-dep interactive canvas accent.
- `src/components/sections/Hero.tsx` — uses lazy canvas + existing SVG visual + cinematic copy/CTA hierarchy.
- CSS in `src/index.css` for animated text, floating elements, hero canvas, reduced-motion fallbacks.

### Planned (safe next)
- `ThreeDHero` / `InteractiveLogo` using React Three Fiber + React Three Rapier, loaded via `React.lazy()` and only after capability checks (`prefers-reduced-motion`, WebGL support, viewport/device heuristics).
- `VideoShowcase` / `EducationalAnimationPlayer` with poster, `preload="metadata"`, click-to-play, captions/transcript slot.
- `ProductShowcase3D` for GLB models (Draco/meshopt) with static image fallback.

### Capability gate (required before any WebGL scene)
```ts
const canUse3D =
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
  !!window.WebGLRenderingContext &&
  !/LowMemory|Android.*(Go)/i.test(navigator.userAgent) // heuristic only; also use runtime FPS guard
```
Also add runtime FPS guard: if frame budget degrades, unmount scene and show fallback.

## 3. Backend (existing Express app)

### Existing (preserve)
- Auth, AI Agent Factory, request/enquiry APIs, uploads, SQLite DB, notifications.
- No changes required for current creative-foundation UI.

### Proposed creative job API (future, authorized only)
- `POST /api/v1/creative/jobs` — validate request, authz, enqueue job.
- `GET /api/v1/creative/jobs/:id` — status/progress/result metadata.
- `GET /api/v1/creative/jobs/:id/asset` — signed/authorized asset URL.
- `POST /api/v1/creative/webhooks/:provider` — signed internal callbacks (HMAC, timestamp, idempotency) where needed.

All endpoints: auth required, role/ownership checks, input schema validation, rate limits, file size/type limits, audit logs.

## 4. Creative services (isolated workers)

| Service | Tech | Input | Output | Runs where |
|---|---|---|---|---|
| Video renderer | Remotion / Video ShotCraft templates | JSON storyboard/template + assets | MP4/WebM + poster | Node worker container |
| Technical explainer renderer | Manim | Scene spec/template | MP4/WebM/GIF | Python worker container |
| 3D asset builder | Blender (MCP-assisted in controlled env) | prompt/spec + brand constraints | GLB/PNG poster | isolated creative workstation/worker |
| Audio analyzer | librosa | user-uploaded audio (opt-in) | JSON beats/segments/features | Python worker container |
| Pixel effect renderer | pixelfx workflow (if adopted) | effect config | sprite sheet/video/JS demo | frontend build or worker |

Workers consume jobs from a queue (SQLite-backed simple queue initially, or Redis/BullMQ/SQS later). Never execute arbitrary user scripts.

## 5. Asset delivery
- Store generated assets in existing compatible storage/object storage (private by default).
- Serve via signed URLs or authorized API routes.
- Use CDN caching for public marketing assets only.
- Deliver responsive variants: WebP/AVIF posters, compressed MP4/WebM, GLB with Draco/meshopt.

## 6. Security controls
- AuthN/AuthZ on every creative job endpoint.
- Strict schema validation; allowlisted templates only.
- No raw shell/python/blender command execution from user input.
- File scanning/size/type limits for uploads.
- Resource limits (CPU/memory/timeouts/concurrency).
- Signed webhooks, idempotency keys, audit trail.
- Secrets in env vars only.
- Private assets remain private.

## 7. AI Creative Studio (feasibility boundary)
Can be added as an integrated TechStuff module (`/studio/*`) under existing auth/account model, but only after:
- approved job infrastructure,
- storage quota/billing decisions,
- moderation/safety policy,
- template allowlist,
- performance budget,
- E2E tests.
No public incomplete generation UI shipped.
