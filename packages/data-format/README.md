<div align="center">
<h1 align="center">⚙️ @sgx4u/data-format-toolkit ⚙️</h1>

<h3 align="center">Reads and writes CSV, .env, logfmt and subtitle text.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/data-format-toolkit/v1/packages/data-format/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/data-format-toolkit` is 16 functions that turn CSV, `.env`, logfmt and subtitle text into plain values and write the values back. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/data-format-toolkit       # pnpm
npm install @sgx4u/data-format-toolkit    # npm
yarn add @sgx4u/data-format-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    formatCsv,
    formatLogfmt,
    parseCsv,
    parseDotenv,
} from "@sgx4u/data-format-toolkit";

parseCsv({ text: "name,city\nAda,London\n", header: true });
// [{ name: "Ada", city: "London" }]

formatCsv({ rows: [["a", "x,y"]] });
// 'a,"x,y"\r\n'

parseDotenv('PORT=3000\nNAME="Ada L"\n');
// { PORT: "3000", NAME: "Ada L" }

formatLogfmt({ level: "info", msg: "user saved" });
// 'level=info msg="user saved"'
```

An uploaded file that is too large for memory is read row by row:

```ts
import {
    createCsvParseStream,
    matchCsvHeader,
} from "@sgx4u/data-format-toolkit";

// `file` is the uploaded `File`.
const rows = file
    .stream()
    .pipeThrough(new TextDecoderStream())
    .pipeThrough(createCsvParseStream());
const columns = [{ name: "email", aliases: ["mail"], isRequired: true }];
let indexes: Record<string, number> | undefined;
for await (const row of rows) {
    if (indexes === undefined) {
        ({ indexes } = matchCsvHeader({ header: row, columns }));
        continue;
    }
    console.log(row[indexes["email"] ?? -1]);
}
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list or object it returns is a separate one. Text that does not fit the format is read as far as it can be, as each function's JSDoc says.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.
- **Values are text.** A reader gives strings and does not guess a number or a date: `"3000"` stays `"3000"`. The exceptions are a bare logfmt key, which is `true`, and the times of a subtitle cue, which are milliseconds. `castCsvValues` converts CSV cells when you ask.
- **What is written reads back.** `parseCsv` reads what `formatCsv` writes, and the same holds for the `.env` and logfmt pairs. A `.env` value or a logfmt key that its format cannot hold is left out by the writer, and `updateDotenv`, which edits a file in place, returns `undefined` instead. Subtitle tags are removed when read.
- **Spreadsheets run formulas.** Pass `guardFormulas: true` to `formatCsv` when the file will be opened in a spreadsheet and the text came from someone else.
- **Argument shape.** A function whose only required argument is the text takes it bare or as one flat object with options.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/data-format-toolkit/v1/packages/data-format/FUNCTIONS.md) lists all 16 in one table; `pnpm functions` writes it and these lines.

<h3 id="csv">CSV</h3>

Read, write and check comma-separated text.

- [`parseCsv`](https://github.com/sgx4u/toolkit/blob/release/data-format-toolkit/v1/packages/data-format/src/parse-csv/parse-csv.ts) — Reads CSV by RFC 4180.
- [`formatCsv`](https://github.com/sgx4u/toolkit/blob/release/data-format-toolkit/v1/packages/data-format/src/format-csv/format-csv.ts) — Writes CSV by RFC 4180, matching `parseCsv`.
- [`escapeCsv`](https://github.com/sgx4u/toolkit/blob/release/data-format-toolkit/v1/packages/data-format/src/escape-csv/escape-csv.ts) — Quotes a CSV field when the field would otherwise split or break a line.
- [`detectDelimiter`](https://github.com/sgx4u/toolkit/blob/release/data-format-toolkit/v1/packages/data-format/src/detect-delimiter/detect-delimiter.ts) — Guesses the delimiter of CSV text: comma, semicolon, tab or pipe.
- [`findCsvProblems`](https://github.com/sgx4u/toolkit/blob/release/data-format-toolkit/v1/packages/data-format/src/find-csv-problems/find-csv-problems.ts) — Lists what is wrong in a CSV file, so a user can fix it before an import.
- [`matchCsvHeader`](https://github.com/sgx4u/toolkit/blob/release/data-format-toolkit/v1/packages/data-format/src/match-csv-header/match-csv-header.ts) — Matches the header of an uploaded CSV file to the columns an import expects.
- [`castCsvValues`](https://github.com/sgx4u/toolkit/blob/release/data-format-toolkit/v1/packages/data-format/src/cast-csv-values/cast-csv-values.ts) — Turns the text cells of parsed records into numbers, booleans, `null` and dates.
- [`createCsvParseStream`](https://github.com/sgx4u/toolkit/blob/release/data-format-toolkit/v1/packages/data-format/src/create-csv-parse-stream/create-csv-parse-stream.ts) — Creates a `TransformStream` from CSV text to one row at a time, for a file too large for memory.
- [`createCsvFormatStream`](https://github.com/sgx4u/toolkit/blob/release/data-format-toolkit/v1/packages/data-format/src/create-csv-format-stream/create-csv-format-stream.ts) — Creates a `TransformStream` from rows or records to CSV text, for a file too large for memory.

<h3 id="environment-files">Environment files</h3>

Read, write and change `.env` text.

- [`parseDotenv`](https://github.com/sgx4u/toolkit/blob/release/data-format-toolkit/v1/packages/data-format/src/parse-dotenv/parse-dotenv.ts) — Reads a `.env` file the way the `dotenv` package parses it.
- [`formatDotenv`](https://github.com/sgx4u/toolkit/blob/release/data-format-toolkit/v1/packages/data-format/src/format-dotenv/format-dotenv.ts) — Writes a record as `.env` text, one `KEY=value` line each.
- [`updateDotenv`](https://github.com/sgx4u/toolkit/blob/release/data-format-toolkit/v1/packages/data-format/src/update-dotenv/update-dotenv.ts) — Changes, adds or removes values of `.env` text and keeps the rest.

<h3 id="logfmt">Logfmt</h3>

Read and write one line of `key=value` fields.

- [`parseLogfmt`](https://github.com/sgx4u/toolkit/blob/release/data-format-toolkit/v1/packages/data-format/src/parse-logfmt/parse-logfmt.ts) — Reads one logfmt line as a record of keys to values.
- [`formatLogfmt`](https://github.com/sgx4u/toolkit/blob/release/data-format-toolkit/v1/packages/data-format/src/format-logfmt/format-logfmt.ts) — Writes a record as one logfmt line.

<h3 id="subtitles">Subtitles</h3>

Read and write SRT and WebVTT cues.

- [`parseSubtitles`](https://github.com/sgx4u/toolkit/blob/release/data-format-toolkit/v1/packages/data-format/src/parse-subtitles/parse-subtitles.ts) — Reads the cues of SRT or WebVTT subtitle text.
- [`formatSubtitles`](https://github.com/sgx4u/toolkit/blob/release/data-format-toolkit/v1/packages/data-format/src/format-subtitles/format-subtitles.ts) — Writes cues as SRT or WebVTT text.

<br />

<h2 id="runtime-support">🌐 Runtime support</h2>

Runtime: `universal`. Universal code uses web standards and runs in browsers, workers, and Node. Node code may use Node built-ins.

<br />

<h2 id="contributing">🤝 Contributing</h2>

Repository rules are in [CONTRIBUTING.md](https://github.com/sgx4u/toolkit/blob/develop/CONTRIBUTING.md).

Owner: `@sgx4u`

<br />

<h2 id="license">📄 License</h2>

[MIT](https://github.com/sgx4u/toolkit/blob/develop/LICENSE) © 2026 Subhajit Ghosh
