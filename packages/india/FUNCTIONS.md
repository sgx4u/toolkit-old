# Function reference

Every function `@sgx4u/india-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                               | What it does                                                            |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| [`getPinCodeRegion`](./src/get-pin-code-region/get-pin-code-region.ts) | Reads the postal region and circle of an Indian PIN code.               |
| [`parseGstin`](./src/parse-gstin/parse-gstin.ts)                       | Reads an Indian GST identification number and verifies its check digit. |
| [`parseIfsc`](./src/parse-ifsc/parse-ifsc.ts)                          | Reads an Indian Financial System Code into its bank and branch codes.   |
| [`parsePan`](./src/parse-pan/parse-pan.ts)                             | Reads an Indian Permanent Account Number and the kind of its holder.    |
