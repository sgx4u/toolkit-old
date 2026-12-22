# Function reference

Every function `@sgx4u/color-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                               | What it does                                                                                                                       |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| [`blendColors`](./src/blend-colors/blend-colors.ts)                                    | Returns the solid color that a see-through color shows as over a background.                                                       |
| [`findConfusableColors`](./src/find-confusable-colors/find-confusable-colors.ts)       | Lists the pairs of a palette whose CIEDE2000 difference is under a threshold, for normal vision and for simulated color blindness. |
| [`formatColor`](./src/format-color/format-color.ts)                                    | Writes a color as CSS text.                                                                                                        |
| [`getColorDifference`](./src/get-color-difference/get-color-difference.ts)             | Returns the CIEDE2000 difference of two colors.                                                                                    |
| [`parseColor`](./src/parse-color/parse-color.ts)                                       | Parses a CSS color into sRGB channels from 0 to 255 and an alpha from 0 to 1.                                                      |
| [`simulateColorBlindness`](./src/simulate-color-blindness/simulate-color-blindness.ts) | Returns a color as seen with protanopia, deuteranopia, tritanopia or achromatopsia.                                                |
