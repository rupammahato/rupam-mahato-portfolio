// Current value of a palette token from src/index.css (e.g. token('signal') → '#f5c518'). Browser only, so kept
// out of color.ts, which the Node audit script also type-checks.
export const token = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim()
