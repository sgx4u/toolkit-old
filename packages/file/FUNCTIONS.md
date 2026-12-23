# Function reference

Every function `@sgx4u/file-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                   | What it does                                                          |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| [`detectFileType`](./src/detect-file-type/detect-file-type.ts)             | Tells what a file is from its content, not from its name.             |
| [`getImageDimensions`](./src/get-image-dimensions/get-image-dimensions.ts) | Reads the width and height of a picture without decoding it.          |
| [`matchesFileAccept`](./src/matches-file-accept/matches-file-accept.ts)    | Tells whether a file fits an `accept` list, as a file input reads it. |
| [`splitFileName`](./src/split-file-name/split-file-name.ts)                | Splits a file name before its last extension.                         |
