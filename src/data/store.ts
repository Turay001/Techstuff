import { create } from 'zustand'

export type QualityTier = 'full' | 'balanced' | 'lite' | 'static'
export type StageIndex = 0 | 1 | 2 | 3 | 4 | 5
export type ArtifactId = 'intelligence' | 'interfaces' | 'infrastructure' | null

export const scrollState = {
  progress: 0,
  targetProgress: 0,
}

export const cursorState = { label: '' }

type UIState = {
  activeStage: StageIndex
  inspectedArtifact: ArtifactId
  indexOpen: boolean
  audioEnabled: boolean
  qualityTier: QualityTier
  reducedMotion: boolean
  webglReady: boolean
  webglFailed: boolean
  loaded: boolean
  loadProgress: number
  setActiveStage: (s: StageIndex) => void
  setInspectedArtifact: (id: ArtifactId) => void
  setIndexOpen: (open: boolean) => void
  toggleAudio: () => void
  setAudioEnabled: (v: boolean) => void
  setQualityTier: (t: QualityTier) => void
  setReducedMotion: (v: boolean) => void
  setWebglReady: (v: boolean) => void
  setWebglFailed: (v: boolean) => void
  setLoaded: (v: boolean) => void
  setLoadProgress: (v: number) => void
}

export const useUI = create<UIState>((set) => ({
  activeStage: 0,
  inspectedArtifact: null,
  indexOpen: false,
  audioEnabled: false,
  qualityTier: 'full',
  reducedMotion: false,
  webglReady: false,
  webglFailed: false,
  loaded: false,
  loadProgress: 0,
  setActiveStage: (activeStage) => set({ activeStage }),
  setInspectedArtifact: (inspectedArtifact) => set({ inspectedArtifact }),
  setIndexOpen: (indexOpen) => set({ indexOpen }),
  toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),
  setAudioEnabled: (audioEnabled) => set({ audioEnabled }),
  setQualityTier: (qualityTier) => set({ qualityTier }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setWebglReady: (webglReady) => set({ webglReady }),
  setWebglFailed: (webglFailed) => set({ webglFailed }),
  setLoaded: (loaded) => set({ loaded }),
  setLoadProgress: (loadProgress) => set({ loadProgress }),
}))
