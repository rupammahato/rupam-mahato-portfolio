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
  selectedProject: string | null // Batcomputer screen flown in to (4.4)
  focusedProject: string | null // project whose keyboard mirror button has focus: its screen lights up like hover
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
  selectedProject: null,
  focusedProject: null,
  set,
}))
