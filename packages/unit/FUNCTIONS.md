# Function reference

Every function `@sgx4u/unit-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                            | What it does                                                                                       |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| [`convertUnit`](./src/convert-unit/convert-unit.ts) | Converts a measure from one unit to another, such as miles to kilometers or Celsius to Fahrenheit. |
| [`splitUnit`](./src/split-unit/split-unit.ts)       | Writes one measure in several units, such as 182.6 cm as 5 ft 11.9 in.                             |
