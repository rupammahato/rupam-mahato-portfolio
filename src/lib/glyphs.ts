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
  // Browser window (window dots cut out of the title bar) with an image block and text lines.
  wireframing: {
    title: 'Wireframing',
    hex: 'FFB347', // sodium
    path:
      'M2.5 2.5h19a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5h-19a1.5 1.5 0 0 1-1.5-1.5v-16a1.5 1.5 0 0 1 1.5-1.5z' +
      'M2.75 19.75 21.25 19.75 21.25 7 2.75 7z' +
      'M3.1 4.75a.9.9 0 1 0 1.8 0a.9.9 0 1 0-1.8 0zM5.85 4.75a.9.9 0 1 0 1.8 0a.9.9 0 1 0-1.8 0zM8.6 4.75a.9.9 0 1 0 1.8 0a.9.9 0 1 0-1.8 0z' +
      'M4.5 8.75 11 8.75 11 18 4.5 18zM12.75 8.75 19.5 8.75 19.5 10.5 12.75 10.5z' +
      'M12.75 12.5 19.5 12.5 19.5 14.25 12.75 14.25zM12.75 16.25 17 16.25 17 18 12.75 18z',
  },
  // Round start node branching into two arrows that point at two screens.
  userflows: {
    title: 'User Flows',
    hex: 'FFB347', // sodium
    path:
      'M.25 12a3.5 3.5 0 1 1 7 0a3.5 3.5 0 1 1-7 0z' +
      'M17.75 .5h3.75a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-3.75a1.5 1.5 0 0 1-1.5-1.5v-4a1.5 1.5 0 0 1 1.5-1.5z' +
      'M17.75 16.5h3.75a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-3.75a1.5 1.5 0 0 1-1.5-1.5v-4a1.5 1.5 0 0 1 1.5-1.5z' +
      'M6 11 10 11 10 13 6 13zM9 3 11 3 11 21 9 21z' +
      'M9 3 12.5 3 12.5 5 9 5zM12 .75 15.25 4 12 7.25z' +
      'M9 19 12.5 19 12.5 21 9 21zM12 16.75 15.25 20 12 23.25z',
  },
  // Document (folded corner) with a title bar and bulleted sections cut out, and a tilted pen nib.
  brd: {
    title: 'BRD Authoring',
    hex: 'FFB347', // sodium
    path:
      'M1 1 9.75 1 13.5 4.75 13.5 23 1 23zM3.25 6 8.75 6 8.75 4 3.25 4z' +
      'M3.25 11.5 5.25 11.5 5.25 9.5 3.25 9.5zM6.75 11.5 11.25 11.5 11.25 9.5 6.75 9.5z' +
      'M3.25 16 5.25 16 5.25 14 3.25 14zM6.75 16 10 16 10 14 6.75 14z' +
      'M3.25 20.5 5.25 20.5 5.25 18.5 3.25 18.5zM6.75 20.5 11.25 20.5 11.25 18.5 6.75 18.5z' +
      'M18.51.18 23.85 1.51 21.55 10.72 16.22 9.39zM15.91 10.61 21.25 11.94 20.46 15.09 15.8 22.43 15.13 13.76z' +
      'M16.57 14.91a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0-2.2 0zM15.96 20.15 16.73 20.34 17.84 15.88 17.07 15.69z',
  },
  // Two columns of rows, linked by connectors (an X between the top pairs, straight at the bottom).
  traceability: {
    title: 'Requirements Traceability',
    hex: 'FFB347', // sodium
    path:
      'M2.25 1.5h3.5a1.25 1.25 0 0 1 1.25 1.25v2a1.25 1.25 0 0 1-1.25 1.25h-3.5a1.25 1.25 0 0 1-1.25-1.25v-2a1.25 1.25 0 0 1 1.25-1.25zM18.25 1.5h3.5a1.25 1.25 0 0 1 1.25 1.25v2a1.25 1.25 0 0 1-1.25 1.25h-3.5a1.25 1.25 0 0 1-1.25-1.25v-2a1.25 1.25 0 0 1 1.25-1.25z' +
      'M2.25 9.75h3.5a1.25 1.25 0 0 1 1.25 1.25v2a1.25 1.25 0 0 1-1.25 1.25h-3.5a1.25 1.25 0 0 1-1.25-1.25v-2a1.25 1.25 0 0 1 1.25-1.25zM18.25 9.75h3.5a1.25 1.25 0 0 1 1.25 1.25v2a1.25 1.25 0 0 1-1.25 1.25h-3.5a1.25 1.25 0 0 1-1.25-1.25v-2a1.25 1.25 0 0 1 1.25-1.25z' +
      'M2.25 18h3.5a1.25 1.25 0 0 1 1.25 1.25v2a1.25 1.25 0 0 1-1.25 1.25h-3.5a1.25 1.25 0 0 1-1.25-1.25v-2a1.25 1.25 0 0 1 1.25-1.25zM18.25 18h3.5a1.25 1.25 0 0 1 1.25 1.25v2a1.25 1.25 0 0 1-1.25 1.25h-3.5a1.25 1.25 0 0 1-1.25-1.25v-2a1.25 1.25 0 0 1 1.25-1.25z' +
      'M6.5 2.85 17.5 11.1 17.5 12.9 6.5 4.65zM6.5 11.1 17.5 2.85 17.5 4.65 6.5 12.9zM6.5 19.35 17.5 19.35 17.5 21.15 6.5 21.15z',
  },
  // Coin (rim + face) with a rising margin arrow cut out of the face.
  uniteconomics: {
    title: 'Unit-Economics Modeling',
    hex: 'FFB347', // sodium
    path: 'M.5 12a11.5 11.5 0 1 1 23 0a11.5 11.5 0 1 1-23 0zM2.25 12a9.75 9.75 0 1 0 19.5 0a9.75 9.75 0 1 0-19.5 0zM3.75 12a8.25 8.25 0 1 1 16.5 0a8.25 8.25 0 1 1-16.5 0zM6.74 15.74 9.5 12.98 12.5 15.98 16.74 11.74 17.94 12.94 18.4 8.6 14.06 9.06 15.26 10.26 12.5 13.02 9.5 10.02 5.26 14.26z',
  },
  // Padlock with a slanted hash (#) cut out of the body.
  bcrypt: {
    title: 'bcrypt',
    hex: '7FA7C9', // fog
    path: 'M6 11V7a6 6 0 0 1 12 0v4h-2V7a4 4 0 0 0-8 0v4zM5.25 10.5h13.5a2.25 2.25 0 0 1 2.25 2.25v8a2.25 2.25 0 0 1-2.25 2.25h-13.5a2.25 2.25 0 0 1-2.25-2.25v-8a2.25 2.25 0 0 1 2.25-2.25zM9.74 14 8 14 7.68 15.75 9.43 15.75 9.07 17.75 7.32 17.75 7 19.5 8.76 19.5 8.44 21.25 10.19 21.25 10.51 19.5 12.51 19.5 12.19 21.25 13.94 21.25 14.26 19.5 16 19.5 16.32 17.75 14.57 17.75 14.93 15.75 16.68 15.75 17 14 15.24 14 15.56 12.25 13.81 12.25 13.49 14 11.49 14 11.81 12.25 10.06 12.25zM11.18 15.75 13.18 15.75 12.82 17.75 10.82 17.75z',
  },
  // Spreadsheet grid whose large top-left (merged) cell is solid with a bold X cut out. Original motif, not the Excel logo.
  microsoftexcel: {
    title: 'Excel',
    hex: '7FA7C9', // fog
    path: 'M3.25 1.5h17.5a2.25 2.25 0 0 1 2.25 2.25v16.5a2.25 2.25 0 0 1-2.25 2.25h-17.5a2.25 2.25 0 0 1-2.25-2.25v-16.5a2.25 2.25 0 0 1 2.25-2.25zM15.75 8.25 21.25 8.25 21.25 3.25 15.75 3.25zM15.75 14.75 21.25 14.75 21.25 9.75 15.75 9.75zM2.75 20.75 8.25 20.75 8.25 16.25 2.75 16.25zM9.75 20.75 14.25 20.75 14.25 16.25 9.75 16.25zM15.75 20.75 21.25 20.75 21.25 16.25 15.75 16.25zM6.8 8.88 3.75 13.5 6.65 13.5 8.25 11.07 9.85 13.5 12.75 13.5 9.7 8.88 12.75 4.25 9.85 4.25 8.25 6.68 6.65 4.25 3.75 4.25z',
  },
  // Chat bubble with a six-point spark cut out (generative AI behind an API). Original motif, not the OpenAI logo.
  openai: {
    title: 'OpenAI API',
    hex: 'E8EAED', // text
    path: 'M5 1.5h14a4 4 0 0 1 4 4v8.5a4 4 0 0 1-4 4h-14a4 4 0 0 1-4-4v-8.5a4 4 0 0 1 4-4zM4.5 16 10.5 16 4.25 22.75zM12 3.5Q11.3 8.54 6.59 6.62Q10.6 9.75 6.59 12.88Q11.3 10.96 12 16Q12.7 10.96 17.41 12.88Q13.4 9.75 17.41 6.62Q12.7 8.54 12 3.5z',
  },
  // Pine cone of shingle scales (2-3-2-1 rows) under a stem. Original motif, not the Pinecone logo.
  pinecone: {
    title: 'Pinecone',
    hex: '7FA7C9', // fog
    path: 'M11 0h2v2.25h-2zM6.05 2.6h5.6v1.9a2.8 2.8 0 0 1-5.6 0zM12.35 2.6h5.6v1.9a2.8 2.8 0 0 1-5.6 0zM2.9 8h5.6v1.9a2.8 2.8 0 0 1-5.6 0zM9.2 8h5.6v1.9a2.8 2.8 0 0 1-5.6 0zM15.5 8h5.6v1.9a2.8 2.8 0 0 1-5.6 0zM6.05 13.4h5.6v1.9a2.8 2.8 0 0 1-5.6 0zM12.35 13.4h5.6v1.9a2.8 2.8 0 0 1-5.6 0zM9.2 18.8h5.6v1.9a2.8 2.8 0 0 1-5.6 0z',
  },
  // Bound document cover with index tabs of the pages behind it down the right edge and page edges stacked below. Original motif, not the LlamaIndex logo.
  llamaindex: {
    title: 'LlamaIndex',
    hex: '7FA7C9', // fog
    path: 'M3.25 1h11a1.75 1.75 0 0 1 1.75 1.75v14a1.75 1.75 0 0 1-1.75 1.75h-11a1.75 1.75 0 0 1-1.75-1.75v-14a1.75 1.75 0 0 1 1.75-1.75zM5 16.75 6.5 16.75 6.5 2.75 5 2.75zM2.5 19.75 16 19.75 16 21.25 2.5 21.25zM3.5 22.5 15 22.5 15 24 3.5 24zM16.75 2.25h4.25a1.5 1.5 0 0 1 1.5 1.5v1a1.5 1.5 0 0 1-1.5 1.5h-4.25zM16.75 8h4.25a1.5 1.5 0 0 1 1.5 1.5v1a1.5 1.5 0 0 1-1.5 1.5h-4.25zM16.75 13.75h4.25a1.5 1.5 0 0 1 1.5 1.5v1a1.5 1.5 0 0 1-1.5 1.5h-4.25z',
  },
  // Cursor arrow with a heat spot (ring and hot core) cut into it. Original motif, not the Clarity logo.
  microsoftclarity: {
    title: 'Microsoft Clarity',
    hex: 'FFB347', // sodium
    path: 'M20.25 14.4 11.65 14.4 14.75 21.4 10.95 23 7.65 15.5 2.75 20 2.75 .5zM4.22 11.34a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0-8.4 0zM5.82 11.34a2.6 2.6 0 1 1 5.2 0a2.6 2.6 0 1 1-5.2 0z',
  },
}
