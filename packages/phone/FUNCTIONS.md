# Function reference

Every function `@sgx4u/phone-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                                       | What it does                                                                             |
| ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [`findPhoneNumbers`](./src/find-phone-numbers/find-phone-numbers.ts)                           | Finds the telephone numbers in a text, such as a message or a signature.                 |
| [`formatPartialPhoneNumber`](./src/format-partial-phone-number/format-partial-phone-number.ts) | Groups a telephone number while it is being typed.                                       |
| [`formatPhoneNumber`](./src/format-phone-number/format-phone-number.ts)                        | Writes a telephone number in E.164, international or national form.                      |
| [`isPhoneNumber`](./src/is-phone-number/is-phone-number.ts)                                    | Reports whether text is a telephone number in a country's numbering plan.                |
| [`listPhoneNumberCountries`](./src/list-phone-number-countries/list-phone-number-countries.ts) | Lists the countries `isPhoneNumber` knows.                                               |
| [`parsePhoneNumber`](./src/parse-phone-number/parse-phone-number.ts)                           | Splits a telephone number into its country, calling code, national number and line type. |
