# Function reference

Every function `@sgx4u/version-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                            | What it does                                                                                                                  |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| [`compareVersions`](./src/compare-versions/compare-versions.ts)                     | Says which of two versions is the higher: `-1` when `first` is lower, `0` when they are equal and `1` when `first` is higher. |
| [`extractVersion`](./src/extract-version/extract-version.ts)                        | Finds the first version in a text and gives it with three numeric parts, or `undefined` when there is none.                   |
| [`findLatestVersion`](./src/find-latest-version/find-latest-version.ts)             | Gives the highest version of a list, as it was written, or `undefined` when none fits.                                        |
| [`getVersionDifference`](./src/get-version-difference/get-version-difference.ts)    | Names the highest part in which two versions differ.                                                                          |
| [`incrementVersion`](./src/increment-version/increment-version.ts)                  | Gives the next version after `version`, or `undefined` when the text is not a version with three numeric parts.               |
| [`parseVersion`](./src/parse-version/parse-version.ts)                              | Reads a SemVer 2.0.0 version into its parts, or gives `undefined` when the text is not one.                                   |
| [`satisfiesVersionRange`](./src/satisfies-version-range/satisfies-version-range.ts) | Reports whether a version fits a range written as in a `package.json`.                                                        |
