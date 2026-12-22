# Function reference

Every function `@sgx4u/data-format-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                              | What it does                                                                                     |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| [`castCsvValues`](./src/cast-csv-values/cast-csv-values.ts)                           | Turns the text cells of parsed records into numbers, booleans, `null` and dates.                 |
| [`createCsvFormatStream`](./src/create-csv-format-stream/create-csv-format-stream.ts) | Creates a `TransformStream` from rows or records to CSV text, for a file too large for memory.   |
| [`createCsvParseStream`](./src/create-csv-parse-stream/create-csv-parse-stream.ts)    | Creates a `TransformStream` from CSV text to one row at a time, for a file too large for memory. |
| [`detectDelimiter`](./src/detect-delimiter/detect-delimiter.ts)                       | Guesses the delimiter of CSV text: comma, semicolon, tab or pipe.                                |
| [`escapeCsv`](./src/escape-csv/escape-csv.ts)                                         | Quotes a CSV field when the field would otherwise split or break a line.                         |
| [`findCsvProblems`](./src/find-csv-problems/find-csv-problems.ts)                     | Lists what is wrong in a CSV file, so a user can fix it before an import.                        |
| [`formatCsv`](./src/format-csv/format-csv.ts)                                         | Writes CSV by RFC 4180, matching `parseCsv`.                                                     |
| [`formatDotenv`](./src/format-dotenv/format-dotenv.ts)                                | Writes a record as `.env` text, one `KEY=value` line each.                                       |
| [`formatLogfmt`](./src/format-logfmt/format-logfmt.ts)                                | Writes a record as one logfmt line.                                                              |
| [`formatSubtitles`](./src/format-subtitles/format-subtitles.ts)                       | Writes cues as SRT or WebVTT text.                                                               |
| [`matchCsvHeader`](./src/match-csv-header/match-csv-header.ts)                        | Matches the header of an uploaded CSV file to the columns an import expects.                     |
| [`parseCsv`](./src/parse-csv/parse-csv.ts)                                            | Reads CSV by RFC 4180.                                                                           |
| [`parseDotenv`](./src/parse-dotenv/parse-dotenv.ts)                                   | Reads a `.env` file the way the `dotenv` package parses it.                                      |
| [`parseLogfmt`](./src/parse-logfmt/parse-logfmt.ts)                                   | Reads one logfmt line as a record of keys to values.                                             |
| [`parseSubtitles`](./src/parse-subtitles/parse-subtitles.ts)                          | Reads the cues of SRT or WebVTT subtitle text.                                                   |
| [`updateDotenv`](./src/update-dotenv/update-dotenv.ts)                                | Changes, adds or removes values of `.env` text and keeps the rest.                               |
