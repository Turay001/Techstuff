import { Vector3 } from 'three'

export type CameraKey = {
  t: number
  position: [number, number, number]
  target: [number, number, number]
  fov: number
}

export const cameraKeys: CameraKey[] = [
  { t: 0, position: [0, 0.25, 7.5], target: [0, 0.2, 0], fov: 42 },
  { t: 0.2, position: [0.8, 0.35, 5.2], target: [0, 0.2, 0], fov: 40 },
  { t: 0.35, position: [1.6, 0.2, 4.2], target: [0.2, 0.1, 0], fov: 38 },
  { t: 0.5, position: [2.4, 0.1, 3.4], target: [0.8, 0, 0], fov: 36 },
  { t: 0.65, position: [-1.8, 0.4, 4.0], target: [-0.4, 0.1, 0], fov: 38 },
  { t: 0.85, position: [-0.6, 0.8, 5.8], target: [0, 0.15, 0], fov: 40 },
  { t: 1, position: [0, 0.5, 8.2], target: [0, 0.2, 0], fov: 44 },
]

export const cameraPoints = cameraKeys.map((k) => new Vector3(...k.position))
export const targetPoints = cameraKeys.map((k) => new Vector3(...k.target))
