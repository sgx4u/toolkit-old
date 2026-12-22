# Function reference

Every function `@sgx4u/contrast-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                                 | What it does                                                                                                                       |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| [`blendColors`](./src/blend-colors/blend-colors.ts)                                      | Returns the solid color that a see-through color shows as over a background.                                                       |
| [`createContrastScale`](./src/create-contrast-scale/create-contrast-scale.ts)            | Returns shades of a color that reach given WCAG 2.2 contrast ratios on a background.                                               |
| [`findConfusableColors`](./src/find-confusable-colors/find-confusable-colors.ts)         | Lists the pairs of a palette whose CIEDE2000 difference is under a threshold, for normal vision and for simulated color blindness. |
| [`formatColor`](./src/format-color/format-color.ts)                                      | Writes a color as CSS text.                                                                                                        |
| [`getColorDifference`](./src/get-color-difference/get-color-difference.ts)               | Returns the CIEDE2000 difference of two colors.                                                                                    |
| [`getContrastGrid`](./src/get-contrast-grid/get-contrast-grid.ts)                        | Lists the WCAG 2.2 contrast of every foreground on every background.                                                               |
| [`getContrastRatio`](./src/get-contrast-ratio/get-contrast-ratio.ts)                     | Returns the WCAG 2.2 contrast ratio of a foreground color on a background color.                                                   |
| [`getGradientContrast`](./src/get-gradient-contrast/get-gradient-contrast.ts)            | Returns the lowest WCAG 2.2 contrast of a text color over a gradient.                                                              |
| [`getMostReadableColor`](./src/get-most-readable-color/get-most-readable-color.ts)       | Returns the candidate color with the highest WCAG 2.2 contrast on a background.                                                    |
| [`getNearestPassingColor`](./src/get-nearest-passing-color/get-nearest-passing-color.ts) | Returns the color nearest to a foreground whose contrast on a background meets a WCAG 2.2 threshold.                               |
| [`getRelativeLuminance`](./src/get-relative-luminance/get-relative-luminance.ts)         | Returns the WCAG 2.2 relative luminance of a color.                                                                                |
| [`getWcagContrastLevel`](./src/get-wcag-contrast-level/get-wcag-contrast-level.ts)       | Gives the strongest WCAG 2.2 level the contrast of two colors meets for a usage.                                                   |
| [`meetsWcagContrast`](./src/meets-wcag-contrast/meets-wcag-contrast.ts)                  | Tells whether two colors have enough contrast for a WCAG 2.2 level and usage.                                                      |
| [`parseColor`](./src/parse-color/parse-color.ts)                                         | Parses a CSS color into sRGB channels from 0 to 255 and an alpha from 0 to 1.                                                      |
| [`simulateColorBlindness`](./src/simulate-color-blindness/simulate-color-blindness.ts)   | Returns a color as seen with protanopia, deuteranopia, tritanopia or achromatopsia.                                                |
