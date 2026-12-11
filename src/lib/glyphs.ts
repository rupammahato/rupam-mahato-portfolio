// Original glyphs for skills with no brand logo (steps 1.3–1.13).
// Spec: 24×24 viewBox, one filled path, one noir-palette hex. Same shape as a Simple Icon,
// so TechIcon renders both the same way.
export type Glyph = { title: string; path: string; hex: string }

export const glyphs: Record<string, Glyph> = {}
