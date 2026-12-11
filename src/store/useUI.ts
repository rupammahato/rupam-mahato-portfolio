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
  activeCategory: number // Skills: the selected tab and the open belt pouch (6.2), index into Object.keys(skills)
  activeTrophy: number // Trophy Room: the lit case and the story shown (7.3), index into trophies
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
  activeCategory: 0,
  activeTrophy: 0,
  set,
}))
