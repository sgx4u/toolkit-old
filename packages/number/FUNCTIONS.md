# Function reference

Every function `@sgx4u/number-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                | What it does                                                                             |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [`allocateByWeights`](./src/allocate-by-weights/allocate-by-weights.ts) | Splits an integer total into integers, one per weight, that add up to the total exactly. |
| [`extractNumbers`](./src/extract-numbers/extract-numbers.ts)            | Finds numbers written in the text.                                                       |
| [`fromRomanNumeral`](./src/from-roman-numeral/from-roman-numeral.ts)    | Reads a standard Roman numeral as an integer from 1 to 3999.                             |
| [`parseLocaleNumber`](./src/parse-locale-number/parse-locale-number.ts) | Reads a number written for `locale`.                                                     |
| [`toRomanNumeral`](./src/to-roman-numeral/to-roman-numeral.ts)          | Writes an integer from 1 to 3999 as a Roman numeral.                                     |
