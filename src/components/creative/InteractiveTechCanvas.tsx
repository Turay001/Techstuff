import { useEffect, useRef } from 'react'

type Node = { x: number; y: number; z: number; vx: number; vy: number }

/**
 * Lightweight interactive "technology network" canvas.
 * - No dependencies, no WebGL required.
 * - Responds subtly to pointer.
 * - Pauses when offscreen / reduced-motion / hidden.
 * - Cleans up all listeners and RAF.
 */
export function InteractiveTechCanvas({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let raf = 0
    let running = false
    let visible = true
    const pointer = { x: 0, y: 0, active: false }

    const nodes: Node[] = Array.from({ length: 28 }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: 0.4 + Math.random() * 0.8,
      vx: (Math.random() - 0.5) * 0.00035,
      vy: (Math.random() - 0.5) * 0.00035,
    }))

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, Math.floor(rect.width))
      height = Math.max(1, Math.floor(rect.height))
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      // soft grid
      ctx.strokeStyle = 'rgba(124,232,255,0.06)'
      ctx.lineWidth = 1
      const step = Math.max(48, Math.min(90, width / 6))
      for (let x = 0; x < width + step; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke()
      }
      for (let y = 0; y < height + step; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke()
      }

      const pts = nodes.map((n) => {
        const px = pointer.active ? (pointer.x / width - 0.5) * 18 * n.z : 0
        const py = pointer.active ? (pointer.y / height - 0.5) * 18 * n.z : 0
        return { x: n.x * width + px, y: n.y * height + py, z: n.z }
      })

      // connections
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x
          const dy = pts[i].y - pts[j].y
          const d = Math.hypot(dx, dy)
          const max = Math.min(width, height) * 0.28
          if (d < max) {
            const a = (1 - d / max) * 0.18
            ctx.strokeStyle = `rgba(124,232,255,${a.toFixed(3)})`
            ctx.lineWidth = 1
            ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke()
          }
        }
      }

      // nodes
      for (const p of pts) {
        ctx.fillStyle = `rgba(124,232,255,${(0.18 + p.z * 0.35).toFixed(3)})`
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.2 + p.z * 1.4, 0, Math.PI * 2); ctx.fill()
      }

      // core ring
      const cx = width * 0.72
      const cy = height * 0.45
      const r = Math.min(width, height) * 0.18
      ctx.strokeStyle = 'rgba(124,232,255,0.16)'
      ctx.lineWidth = 1
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke()
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2); ctx.stroke()
      ctx.strokeStyle = 'rgba(124,232,255,0.10)'
      ctx.beginPath(); ctx.moveTo(cx - r - 18, cy); ctx.lineTo(cx + r + 18, cy); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(cx, cy - r - 18); ctx.lineTo(cx, cy + r + 18); ctx.stroke()
    }

    const tick = () => {
      if (!running) return
      for (const n of nodes) {
        n.x += n.vx
        n.y += n.vy
        if (n.x < 0.05 || n.x > 0.95) n.vx *= -1
        if (n.y < 0.05 || n.y > 0.95) n.vy *= -1
      }
      draw()
      raf = window.requestAnimationFrame(tick)
    }

    const start = () => {
      if (running || !visible) return
      running = true
      if (reduce) { draw(); running = false; return }
      raf = window.requestAnimationFrame(tick)
    }
    const stop = () => { running = false; window.cancelAnimationFrame(raf) }

    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
      pointer.active = true
    }
    const onLeave = () => { pointer.active = false }

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting)
      if (visible) { resize(); start() } else { stop() }
    }, { threshold: 0.05 })

    const ro = new ResizeObserver(() => { resize(); if (!running) draw() })
    ro.observe(canvas)
    io.observe(canvas)
    canvas.addEventListener('pointermove', onPointer)
    canvas.addEventListener('pointerleave', onLeave)
    window.addEventListener('resize', resize, { passive: true })

    resize()
    draw()
    start()

    return () => {
      stop()
      io.disconnect()
      ro.disconnect()
      canvas.removeEventListener('pointermove', onPointer)
      canvas.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
