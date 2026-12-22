# Function reference

Every function `@sgx4u/http-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                      | What it does                                                                 |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [`negotiateLanguage`](./src/negotiate-language/negotiate-language.ts)         | Picks the best supported language for an `Accept-Language` header.           |
| [`parseAcceptLanguage`](./src/parse-accept-language/parse-accept-language.ts) | Reads an `Accept-Language` header as language ranges, highest quality first. |
| [`parseLinkHeader`](./src/parse-link-header/parse-link-header.ts)             | Reads an HTTP `Link` header (RFC 8288) as a list of links, in order.         |
