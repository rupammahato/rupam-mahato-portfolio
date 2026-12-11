// Layout of the project placeholder screen, shared by the canvas texture (screenPlaceholder.ts) and its DOM twin
// (ScreenPlaceholder.tsx). Kept free of three.js so the DOM version doesn't pull it into the main chunk.
// Sizes are fractions of the screen width; positions are fractions of width (x) and height (y). 16:10.
export const screenLayout = {
  aspect: 16 / 10,
  pad: 0.045,
  status: { size: 0.026, y: 0.09 },
  title: { size: 0.06, y: 0.44, maxWidth: 0.8, lineHeight: 1.15 },
  stamp: { size: 0.03, y: 0.72, rotate: -6, spacing: 0.25 },
  id: { size: 0.02, y: 0.93 },
  scanline: 0.004, // line period
}
