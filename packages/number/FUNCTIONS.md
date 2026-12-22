# Function reference

Every function `@sgx4u/number-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                                       | What it does                                                                             |
| ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [`addPrecise`](./src/add-precise/add-precise.ts)                                               | Adds two numbers as the decimals they are written as.                                    |
| [`allocateByWeights`](./src/allocate-by-weights/allocate-by-weights.ts)                        | Splits an integer total into integers, one per weight, that add up to the total exactly. |
| [`applyPercentage`](./src/apply-percentage/apply-percentage.ts)                                | Returns a percentage of a number, in decimal.                                            |
| [`areAlmostEqual`](./src/are-almost-equal/are-almost-equal.ts)                                 | Tells whether two numbers are equal within a small tolerance.                            |
| [`clamp`](./src/clamp/clamp.ts)                                                                | Keeps a number between two bounds.                                                       |
| [`damp`](./src/damp/damp.ts)                                                                   | Moves a value towards a target by exponential smoothing, at any frame rate.              |
| [`decreaseByPercentage`](./src/decrease-by-percentage/decrease-by-percentage.ts)               | Takes a percentage of a number off it, in decimal.                                       |
| [`dividePrecise`](./src/divide-precise/divide-precise.ts)                                      | Divides one number by another as the decimals they are written as.                       |
| [`extractNumbers`](./src/extract-numbers/extract-numbers.ts)                                   | Finds numbers written in the text.                                                       |
| [`formatBytes`](./src/format-bytes/format-bytes.ts)                                            | Writes a number of bytes with the unit that fits it.                                     |
| [`fromBase`](./src/from-base/from-base.ts)                                                     | Reads an integer written in a base from 2 to 36.                                         |
| [`fromRomanNumeral`](./src/from-roman-numeral/from-roman-numeral.ts)                           | Reads a standard Roman numeral as an integer from 1 to 3999.                             |
| [`getCurrencySymbol`](./src/get-currency-symbol/get-currency-symbol.ts)                        | Returns the symbol a locale writes for a currency.                                       |
| [`getGreatestCommonDivisor`](./src/get-greatest-common-divisor/get-greatest-common-divisor.ts) | Returns the greatest common divisor of a list of integers.                               |
| [`getLeastCommonMultiple`](./src/get-least-common-multiple/get-least-common-multiple.ts)       | Returns the least common multiple of a list of integers.                                 |
| [`getLocaleNumberSymbols`](./src/get-locale-number-symbols/get-locale-number-symbols.ts)       | Returns the digits and signs a locale writes numbers with.                               |
| [`getNextPowerOfTwo`](./src/get-next-power-of-two/get-next-power-of-two.ts)                    | Returns the smallest power of two that is at least a number.                             |
| [`getPercentage`](./src/get-percentage/get-percentage.ts)                                      | Returns what percentage one number is of another.                                        |
| [`getPercentageChange`](./src/get-percentage-change/get-percentage-change.ts)                  | Returns the change from one number to another as a percentage.                           |
| [`increaseByPercentage`](./src/increase-by-percentage/increase-by-percentage.ts)               | Adds a percentage of a number to it, in decimal.                                         |
| [`interpolateAlongValues`](./src/interpolate-along-values/interpolate-along-values.ts)         | Blends along a list of values, such as the stops of an animation.                        |
| [`interpolateAngle`](./src/interpolate-angle/interpolate-angle.ts)                             | Turns from one angle towards another the short way round.                                |
| [`interpolateInverse`](./src/interpolate-inverse/interpolate-inverse.ts)                       | Returns where a value sits between `start` and `end`, as an amount.                      |
| [`interpolateLinear`](./src/interpolate-linear/interpolate-linear.ts)                          | Returns the value a given part of the way from `start` to `end`.                         |
| [`interpolateSmootherstep`](./src/interpolate-smootherstep/interpolate-smootherstep.ts)        | Blends from `start` to `end` with a very soft start and stop.                            |
| [`interpolateSmoothstep`](./src/interpolate-smoothstep/interpolate-smoothstep.ts)              | Blends from `start` to `end` with a soft start and stop.                                 |
| [`isEven`](./src/is-even/is-even.ts)                                                           | Tells whether a number is an even integer.                                               |
| [`isInRange`](./src/is-in-range/is-in-range.ts)                                                | Tells whether a number lies between two bounds.                                          |
| [`isMultipleOf`](./src/is-multiple-of/is-multiple-of.ts)                                       | Tells whether a number is a whole multiple of another.                                   |
| [`isOdd`](./src/is-odd/is-odd.ts)                                                              | Tells whether a number is an odd integer.                                                |
| [`isPowerOfTwo`](./src/is-power-of-two/is-power-of-two.ts)                                     | Tells whether a number is 1, 2, 4, 8 and so on.                                          |
| [`isPrime`](./src/is-prime/is-prime.ts)                                                        | Tells whether a number is a prime.                                                       |
| [`multiplyPrecise`](./src/multiply-precise/multiply-precise.ts)                                | Multiplies two numbers as the decimals they are written as.                              |
| [`parseBytes`](./src/parse-bytes/parse-bytes.ts)                                               | Reads a byte size as a number of bytes.                                                  |
| [`parseCurrency`](./src/parse-currency/parse-currency.ts)                                      | Reads an amount of money.                                                                |
| [`parseLocaleNumber`](./src/parse-locale-number/parse-locale-number.ts)                        | Reads a number written for `locale`.                                                     |
| [`parseNumber`](./src/parse-number/parse-number.ts)                                            | Reads a plain decimal number from text.                                                  |
| [`parsePercent`](./src/parse-percent/parse-percent.ts)                                         | Reads a percentage as a ratio.                                                           |
| [`remapRange`](./src/remap-range/remap-range.ts)                                               | Moves a number from one range to the same place in another.                              |
| [`roundNumber`](./src/round-number/round-number.ts)                                            | Rounds a number to decimal places, as its decimal text reads.                            |
| [`roundToIncrement`](./src/round-to-increment/round-to-increment.ts)                           | Rounds a number to a multiple of a step, in decimal.                                     |
| [`subtractPrecise`](./src/subtract-precise/subtract-precise.ts)                                | Subtracts one number from another as the decimals they are written as.                   |
| [`toDegrees`](./src/to-degrees/to-degrees.ts)                                                  | Converts an angle from radians to degrees.                                               |
| [`toFraction`](./src/to-fraction/to-fraction.ts)                                               | Writes a number as the closest fraction with a limited denominator.                      |
| [`toRadians`](./src/to-radians/to-radians.ts)                                                  | Converts an angle from degrees to radians.                                               |
| [`toRomanNumeral`](./src/to-roman-numeral/to-roman-numeral.ts)                                 | Writes an integer from 1 to 3999 as a Roman numeral.                                     |
| [`wrapNumber`](./src/wrap-number/wrap-number.ts)                                               | Wraps a number around a range, as an angle wraps around 360.                             |
