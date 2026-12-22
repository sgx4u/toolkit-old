# Function reference

Every function `@sgx4u/data-format-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                               | What it does                                                             |
| ------------------------------------------------------ | ------------------------------------------------------------------------ |
| [`escapeCsv`](./src/escape-csv/escape-csv.ts)          | Quotes a CSV field when the field would otherwise split or break a line. |
| [`formatCsv`](./src/format-csv/format-csv.ts)          | Writes CSV by RFC 4180, matching `parseCsv`.                             |
| [`formatDotenv`](./src/format-dotenv/format-dotenv.ts) | Writes a record as `.env` text, one `KEY=value` line each.               |
| [`formatLogfmt`](./src/format-logfmt/format-logfmt.ts) | Writes a record as one logfmt line.                                      |
| [`parseCsv`](./src/parse-csv/parse-csv.ts)             | Reads CSV by RFC 4180.                                                   |
| [`parseDotenv`](./src/parse-dotenv/parse-dotenv.ts)    | Reads a `.env` file the way the `dotenv` package parses it.              |
| [`parseLogfmt`](./src/parse-logfmt/parse-logfmt.ts)    | Reads one logfmt line as a record of keys to values.                     |
