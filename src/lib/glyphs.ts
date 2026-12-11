// Original glyphs for skills with no brand logo (steps 1.3–1.13).
// Spec: 24×24 viewBox, one filled path, one noir-palette hex. Same shape as a Simple Icon,
// so TechIcon renders both the same way.
export type Glyph = { title: string; path: string; hex: string }

export const glyphs: Record<string, Glyph> = {
  // Three-band database cylinder with a query chevron.
  sql: {
    title: 'SQL',
    hex: '7FA7C9', // fog
    path:
      'M1 4.75a6.5 2.75 0 1 0 13 0a6.5 2.75 0 1 0-13 0z' +
      'M1 6.5a6.5 2.75 0 0 0 13 0v5.5a6.5 2.75 0 0 1-13 0z' +
      'M1 13.75a6.5 2.75 0 0 0 13 0v5.5a6.5 2.75 0 0 1-13 0z' +
      'M15.6 9.2 17.3 7.4l6.2 5.6-6.2 5.6-1.7-1.8 4.2-3.8z',
  },
}
