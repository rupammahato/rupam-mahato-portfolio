import { create } from 'zustand'

export type Quality = 'high' | 'medium' | 'low'
export type Device = 'phone' | 'tablet' | 'desktop'

type UI = {
  device: Device
  quality: Quality
  reducedMotion: boolean
  webgl: boolean
  sound: boolean
  section: string
  set: (patch: Partial<Omit<UI, 'set'>>) => void
}

// Shared UI state. Server render and first client render use the safest values (no 3D);
// src/lib/capability.ts fills in the real ones after hydration.
export const useUI = create<UI>((set) => ({
  device: 'phone',
  quality: 'low',
  reducedMotion: true,
  webgl: false,
  sound: false,
  section: 'hero',
  set,
}))
