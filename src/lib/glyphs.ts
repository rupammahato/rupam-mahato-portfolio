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
  // Four bars with a dotted line series floating above them (not the Recharts logo).
  recharts: {
    title: 'Recharts',
    hex: 'FFB347', // sodium
    path:
      'M1.5 15h3.5v7.5h-3.5zM7 11h3.5v11.5h-3.5zM12.5 13h3.5v9.5h-3.5zM18 8h3.5v14.5h-3.5z' +
      'M2.62 10.23 8.12 5.73 9.38 7.27 3.88 11.77zM9.16 5.59 14.66 8.09 13.84 9.91 8.34 7.41zM13.51 8.32 19.01 2.32 20.49 3.68 14.99 9.68z' +
      'M1.25 11a2 2 0 1 1 4 0a2 2 0 1 1-4 0zM6.75 6.5a2 2 0 1 1 4 0a2 2 0 1 1-4 0zM12.25 9a2 2 0 1 1 4 0a2 2 0 1 1-4 0zM17.75 3a2 2 0 1 1 4 0a2 2 0 1 1-4 0z',
  },
  // Document stack (text lines cut out) with a retrieval arrow rising into a spark.
  rag: {
    title: 'RAG',
    hex: '7FA7C9', // fog
    path:
      'M1 6 11 6 11 7.5 2.5 7.5 2.5 21 1 21zM4 9 11 9 14 12 14 23 4 23z' +
      'M6 15.5 12 15.5 12 14 6 14zM6 18.5 12 18.5 12 17 6 17zM6 21.5 10 21.5 10 20 6 20z' +
      'M18 13 20 13 20 19.5 18 19.5zM15.5 13.25 19 9.5 22.5 13.25z' +
      'M19 0.25 20.25 2.75 23 4 20.25 5.25 19 7.75 17.75 5.25 15 4 17.75 2.75z',
  },
}
