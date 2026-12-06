import { useCallback, useEffect } from 'react'
import { useUI } from '../data/store'

type AudioNodes = {
  ctx: AudioContext
  master: GainNode
  hum: OscillatorNode
}

let nodes: AudioNodes | null = null

async function ensureNodes(): Promise<AudioNodes | null> {
  if (nodes) return nodes
  const Ctx = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) return null
  const ctx = new Ctx()
  const master = ctx.createGain()
  master.gain.value = 0.0001
  master.connect(ctx.destination)

  const bufferSize = 2 * ctx.sampleRate
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const out = noiseBuffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) out[i] = Math.random() * 2 - 1
  const noise = ctx.createBufferSource()
  noise.buffer = noiseBuffer
  noise.loop = true
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 420
  const wind = ctx.createGain()
  wind.gain.value = 0.035
  noise.connect(filter); filter.connect(wind); wind.connect(master); noise.start()

  const hum = ctx.createOscillator()
  hum.type = 'sine'; hum.frequency.value = 55
  const humGain = ctx.createGain(); humGain.gain.value = 0.015
  hum.connect(humGain); humGain.connect(master); hum.start()

  nodes = { ctx, master, hum }
  return nodes
}

export function useAudio() {
  const enabled = useUI((s) => s.audioEnabled)
  const setAudioEnabled = useUI((s) => s.setAudioEnabled)

  useEffect(() => {
    let cancelled = false
    const sync = async () => {
      if (enabled) {
        const n = await ensureNodes()
        if (!n || cancelled) return
        if (n.ctx.state === 'suspended') await n.ctx.resume()
        n.master.gain.cancelScheduledValues(n.ctx.currentTime)
        n.master.gain.setTargetAtTime(0.6, n.ctx.currentTime, 0.08)
        localStorage.setItem('ts-audio', 'on')
      } else {
        localStorage.setItem('ts-audio', 'off')
        const n = nodes
        if (n) { n.master.gain.cancelScheduledValues(n.ctx.currentTime); n.master.gain.setTargetAtTime(0.0001, n.ctx.currentTime, 0.05) }
      }
    }
    void sync()
    return () => { cancelled = true }
  }, [enabled])

  useEffect(() => {
    const onVis = () => {
      const n = nodes
      if (!n) return
      if (document.hidden) void n.ctx.suspend()
      else if (useUI.getState().audioEnabled) void n.ctx.resume()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  const tick = useCallback(async () => {
    if (!useUI.getState().audioEnabled) return
    const n = await ensureNodes()
    if (!n) return
    if (n.ctx.state === 'suspended') await n.ctx.resume()
    const osc = n.ctx.createOscillator()
    const g = n.ctx.createGain()
    osc.type = 'triangle'; osc.frequency.value = 880
    g.gain.setValueAtTime(0.0001, n.ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.03, n.ctx.currentTime + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, n.ctx.currentTime + 0.08)
    osc.connect(g); g.connect(n.master); osc.start(); osc.stop(n.ctx.currentTime + 0.09)
  }, [])

  return { enabled, setAudioEnabled, tick }
}
