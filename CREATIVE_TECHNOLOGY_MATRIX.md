# CREATIVE_TECHNOLOGY_MATRIX

**Date:** 2026-12-14  
**Method:** Official README/docs review (GitHub raw READMEs fetched) + TechStuff codebase audit. Versions/licenses should be re-verified before dependency adoption.

| Repository | What it actually is | Best use for TechStuff | Runtime fit | Integration mode | Risk / constraints | Recommendation |
|---|---|---|---|---|---|---|
| **Lemo Opuscar** (lemomo-ai/lemo-opuscar) | Collection of 99 cinematic film-style prompt/code recipes for coding agents (Remotion-based style workflows; not a runtime library). | Inspiration for cinematic hero/storytelling/motion language; generate promo/video concepts offline. | Creative production / dev-time | **Adapt** (design language, storyboard/motion patterns), not install as app dependency | Not a drop-in web component; output quality depends on generation workflow; licensing/content review needed per asset. | **ADAPT** for visual direction and future Remotion promos. |
| **Manim** (ManimCommunity/manim) | Python engine for programmatic math/technical animations; renders video/gif. | Educational explainers (AI, web, databases, algorithms) as pre-rendered MP4/WebM assets. | Backend/worker or offline render only | **Adapt** via asset pipeline (render offline/worker, serve optimized video) | Python/toolchain dependency (ffmpeg/LaTeX often needed); too heavy for request path/browser. | **ADAPT** as offline/worker render pipeline. No browser runtime. |
| **pixelfx** (patch-gg/pixelfx) | Pixel-art effects/animations (code-driven) with gallery; can be used in browser games/effects. | Optional small creative Easter-egg/retro accent section only; not core brand style. | Frontend (selective) | **Evaluate then adapt** (isolated component/demo only) | Can clash with TechStuff premium brand; needs license/size/API verification before adding. | **DEFER** for core UI; optional isolated experiment later. |
| **librosa** (librosa/librosa) | Python audio/MIR analysis library (beat/onset/spectrum/feature extraction). | User-initiated audio analysis for future creative/audio studio; generate timing metadata for visuals. | Backend/worker only | **Adapt** via backend job (upload -> analyze -> JSON timings) | Python runtime; CPU cost; no automatic audio playback; privacy/size limits required. | **ADAPT** as backend worker proof-of-concept only when feature approved. |
| **Video ShotCraft** (Vincentwei1021/video-shotcraft) | Remotion-based AI video production workflow/skill for motion graphics and shot-crafted videos. | Product promos, company intro, social/demo videos; reusable video templates. | Creative production / Node render worker | **Adapt** (use Remotion patterns/templates in controlled render service) | Requires Node/Remotion/ffmpeg; long-running renders must be background jobs; asset rights/review needed. | **ADAPT** for controlled video production pipeline. |
| **Blender MCP** (ahujasid/mcp-for-blender) | MCP integration allowing AI-assisted Blender control (modeling/scene/material/animation). | Produce 3D logo/product assets (GLB/posters) in controlled creative environment. | Dev/creative workstation or isolated worker only | **Adapt** as creative-production tool (not runtime dependency) | Security-sensitive (tool control/filesystem); not for public runtime; requires human review. | **ADAPT** for asset production only. Never expose to public users. |
| **React Three Rapier** (pmndrs/react-three-rapier) | React bindings for Rapier physics in React Three Fiber ecosystem. | Small interactive 3D hero/product object scene with physics (desktop-first, lazy). | Frontend (lazy, capability-gated) | **Direct integration candidate** (with R3F/Three) when approved | Adds bundle/GPU cost; needs mobile fallback, reduced-motion, cleanup, WebGL check. | **CANDIDATE** for a scoped lazy scene; not required for core content. |

## Compatibility summary

| Capability | Browser-safe now | Needs backend/worker | Needs creative production env | Implemented now |
|---|---:|---:|---:|---:|
| CSS/SVG/canvas motion + hero interaction | Yes | No | No | Yes |
| R3F + Rapier 3D scene | Yes (lazy) | No | Optional for assets | No (deferred) |
| Manim explainer videos | Playback only | Render pipeline | Yes | No (cataloged) |
| Remotion/Video ShotCraft videos | Playback only | Render pipeline | Yes | No (cataloged) |
| librosa audio analysis | No | Yes | Yes/Python | No (proposal) |
| Blender MCP asset generation | No | No (not runtime) | Yes | No (proposal) |
| pixelfx effect | Possibly | No | No | No (deferred) |

## License / due-diligence note
Licenses and maintenance status were not fully validated by automated license scan in this pass. Before adding any dependency or shipping generated assets, verify: license compatibility, package version, maintenance activity, bundle size, security advisories, and asset rights.
