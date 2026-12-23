# Function reference

Every function `@sgx4u/india-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                               | What it does                                                                   |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| [`calculateGst`](./src/calculate-gst/calculate-gst.ts)                 | Splits an amount into its taxable value and Indian GST.                        |
| [`formatUpiLink`](./src/format-upi-link/format-upi-link.ts)            | Writes the `upi://pay` link of a payment, to open or to put in a QR code.      |
| [`getIfscBankName`](./src/get-ifsc-bank-name/get-ifsc-bank-name.ts)    | Finds the name of the bank of an Indian Financial System Code.                 |
| [`getPinCodeRegion`](./src/get-pin-code-region/get-pin-code-region.ts) | Reads the postal region and circle of an Indian PIN code.                      |
| [`getPinCodeStates`](./src/get-pin-code-states/get-pin-code-states.ts) | Finds the states and union territories of an Indian PIN code.                  |
| [`parseCin`](./src/parse-cin/parse-cin.ts)                             | Reads an Indian Corporate Identification Number of a company.                  |
| [`parseGstin`](./src/parse-gstin/parse-gstin.ts)                       | Reads an Indian GST identification number and verifies its check digit.        |
| [`parseIfsc`](./src/parse-ifsc/parse-ifsc.ts)                          | Reads an Indian Financial System Code into its bank and branch codes.          |
| [`parsePan`](./src/parse-pan/parse-pan.ts)                             | Reads an Indian Permanent Account Number and the kind of its holder.           |
| [`parseUpiLink`](./src/parse-upi-link/parse-upi-link.ts)               | Reads the fields of a `upi://pay` link, such as the text of a payment QR code. |
