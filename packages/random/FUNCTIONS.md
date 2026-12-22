# Function reference

Every function `@sgx4u/random-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                                          | What it does                                                                                         |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [`createSeededRandom`](./src/create-seeded-random/create-seeded-random.ts)                        | Returns a random source that repeats the same sequence for the same seed.                            |
| [`createUniqueRandomInteger`](./src/create-unique-random-integer/create-unique-random-integer.ts) | Returns a function that draws every integer of a range once, in random order, and then starts again. |
| [`getSecureRandom`](./src/get-secure-random/get-secure-random.ts)                                 | Returns a number from 0 up to 1 from the system's secure random source.                              |
| [`randomGaussian`](./src/random-gaussian/random-gaussian.ts)                                      | Returns a random number from a normal distribution, the bell curve.                                  |
| [`randomInteger`](./src/random-integer/random-integer.ts)                                         | Returns a random integer from `lower` to `upper`, both included.                                     |
| [`randomNumber`](./src/random-number/random-number.ts)                                            | Returns a random number from `lower` up to `upper`.                                                  |
