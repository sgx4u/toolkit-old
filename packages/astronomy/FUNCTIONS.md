# Function reference

Every function `@sgx4u/astronomy-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                                | What it does                                                                          |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| [`getMoonPhase`](./src/get-moon-phase/get-moon-phase.ts)                                | Returns the moon phase at an instant.                                                 |
| [`getNextMoonPhase`](./src/get-next-moon-phase/get-next-moon-phase.ts)                  | Returns the next new moon, first quarter, full moon or last quarter after an instant. |
| [`getSunPosition`](./src/get-sun-position/get-sun-position.ts)                          | Returns the height and the compass direction of the sun at an instant.                |
| [`getSunTimes`](./src/get-sun-times/get-sun-times.ts)                                   | Returns sunrise, sunset, solar noon, and civil twilight for one day.                  |
| [`getSunTimesAtAltitude`](./src/get-sun-times-at-altitude/get-sun-times-at-altitude.ts) | Returns when the sun passes an altitude in the morning and in the evening of one day. |
