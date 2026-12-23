# Function reference

Every function `@sgx4u/zip-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                      | What it does                                                                        |
| --------------------------------------------- | ----------------------------------------------------------------------------------- |
| [`createZip`](./src/create-zip/create-zip.ts) | Packs files into one ZIP archive, for a "download all" button or an export.         |
| [`readZip`](./src/read-zip/read-zip.ts)       | Reads the files of a ZIP archive, such as an upload, and says why when it will not. |
