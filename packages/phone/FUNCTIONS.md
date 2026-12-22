# Function reference

Every function `@sgx4u/phone-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                                       | What it does                                                              |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| [`formatPhoneNumber`](./src/format-phone-number/format-phone-number.ts)                        | Writes a telephone number in E.164, international or national form.       |
| [`isPhoneNumber`](./src/is-phone-number/is-phone-number.ts)                                    | Reports whether text is a telephone number in a country's numbering plan. |
| [`listPhoneNumberCountries`](./src/list-phone-number-countries/list-phone-number-countries.ts) | Lists the countries `isPhoneNumber` knows.                                |
