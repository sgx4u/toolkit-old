<div align="center">
<h1 align="center">📘 The Toolkit Manuals 📘</h1>

<h3 align="center">One manual per package, each a numbered series you read in order.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/START_HERE-2563eb?style=for-the-badge&labelColor=353535" alt="Start here" />
    <img src="https://img.shields.io/badge/59_PACKAGE_MANUALS-16a34a?style=for-the-badge&labelColor=353535" alt="59 package manuals" />
</p>
</div>

<br />

> [!NOTE]
> **How to use this folder:** keep the list of package manuals in step with the folders. The manual describes each package **as it is**; the task files in [`brain/modules/`](../brain/README.md) hold each module's plan.

<br />

<h2 id="welcome">👋 Welcome</h2>

The toolkit is a monorepo of small typed packages. Each library under `packages/` gets its own manual in `project/<pkg>/`, written for a newcomer in plain words. The package READMEs have the install steps and the function lists, and [CONTRIBUTING.md](../../CONTRIBUTING.md) has the rules for contributors.

<br />

<h2 id="reading-order">🔎 Reading order</h2>

If you will change or release anything, read these repository chapters first, in order; they cover what no single package owns. To use a package, open its manual below and read its chapters in order.

1. [The repository](./01-the-repository.md) — the layout, the runtimes and boundaries, the toolchain, hooks, the package generator and dependency updates.
2. [Checks and CI](./02-checks-and-ci.md) — the local checks, the CI jobs and which ones block a merge, and the security and protected-files workflows.
3. [Branches and releases](./03-branches-and-releases.md) — the branch model, versions, how a release publishes, and the GitHub settings the workflows rely on.

<br />

<h2 id="package-manuals">📦 Package manuals</h2>

- [`@sgx4u/array-toolkit`](./array/README.md) — Immutable array helpers for grouping, sorting, sets, diffing, sampling and async work, with types that say what a call takes and returns.
- [`@sgx4u/astronomy-toolkit`](./astronomy/README.md) — Sunrise, sunset, twilight and the position of the sun for a place, and the phases of the Moon.
- [`@sgx4u/async-toolkit`](./async/README.md) — Retries, waits, time limits, locks, queues and rate limits for async work, and helpers for async iterables.
- [`@sgx4u/boolean-toolkit`](./boolean/README.md) — Reads a boolean from text, writes one as a word, and answers questions about lists of booleans and predicates.
- [`@sgx4u/cache-toolkit`](./cache/README.md) — In-memory and storage caches with a size limit and an expiry, shared async calls and stale-while-revalidate.
- [`@sgx4u/chunk-toolkit`](./chunk/README.md) — Splits text, Markdown, code, HTML, JSON, tables and transcripts into chunks that fit a token limit, and cuts text, Markdown, JSON or a chat history down to that limit.
- [`@sgx4u/codemap-toolkit`](./codemap/README.md) — Turns a TypeScript repository into a drill-down code map, checks its agent-written notes and its docs in CI, and draws it as one HTML file.
- [`@sgx4u/color-toolkit`](./color/README.md) — Reads, converts, adjusts and mixes CSS colors, makes scales and palettes, finds the main colors of an image, and compares colors, also for color-blind eyes.
- [`@sgx4u/contrast-toolkit`](./contrast/README.md) — Measures the WCAG 2.2 contrast of two colors, checks it against the AA and AAA thresholds, finds a color that passes, and rates whole palettes.
- [`@sgx4u/crypto-toolkit`](./crypto/README.md) — Hashes, signs, encrypts, hashes passwords and makes one-time codes with safe defaults, on Web Crypto only.
- [`@sgx4u/data-format-toolkit`](./data-format/README.md) — Reads and writes CSV, .env, logfmt and subtitle text.
- [`@sgx4u/date-time-toolkit`](./date-time/README.md) — Dates, durations, intervals, time zones, business time, holidays, cron, recurrence rules and English date phrases, built on Date and Intl.
- [`@sgx4u/diff-toolkit`](./diff/README.md) — Compares two texts by line, word or character, lists the rows of a diff view, and writes, reads, applies and reverts unified diffs.
- [`@sgx4u/email-toolkit`](./email/README.md) — Reads and writes email addresses and replies, suggests fixes for typos, and spots disposable, free and role addresses.
- [`@sgx4u/embedding-toolkit`](./embedding/README.md) — Compares, searches, shrinks and groups embedding vectors in memory, and embeds texts in batches with your own model call.
- [`@sgx4u/emoji-toolkit`](./emoji/README.md) — Finds, names and searches emoji, sets their skin tone, and turns them into shortcodes such as :smile: and back.
- [`@sgx4u/encoding-toolkit`](./encoding/README.md) — Encodes and decodes Base64, URL-safe Base64, Base32, hex and Punycode, for text and bytes.
- [`@sgx4u/error-toolkit`](./error/README.md) — Turns any thrown value into an error, returns typed results, and writes errors as JSON.
- [`@sgx4u/event-toolkit`](./event/README.md) — A typed event emitter, observable values, a small store, undo history and a flat state machine.
- [`@sgx4u/file-toolkit`](./file/README.md) — Tells what a file is from its bytes, reads picture sizes, checks accept lists and splits file names.
- [`@sgx4u/function-toolkit`](./function/README.md) — Runs a function once, keeps its results, delays or limits its runs, and passes a value through functions.
- [`@sgx4u/geo-toolkit`](./geo/README.md) — Measures distances and areas on the earth, finds the nearest place, and encodes points and paths.
- [`@sgx4u/git-toolkit`](./git/README.md) — Reads commit messages and repository URLs, and checks ignore rules and branch names.
- [`@sgx4u/glob-toolkit`](./glob/README.md) — Matches paths against glob patterns, turns a glob into a regular expression, and escapes names.
- [`@sgx4u/holiday-toolkit`](./holiday/README.md) — Public holidays of 22 countries by year, with the rules behind them.
- [`@sgx4u/html-toolkit`](./html/README.md) — Escapes, parses, searches, cleans, shortens and writes HTML, takes its text and page details, and links the addresses in plain text.
- [`@sgx4u/http-toolkit`](./http/README.md) — Reads and writes HTTP headers, cookies, statuses, media types, errors and CORS.
- [`@sgx4u/id-toolkit`](./id/README.md) — Creates and reads ids: UUIDs, ULIDs, nano ids, snowflakes, prefixed ids and readable codes, from the secure random source.
- [`@sgx4u/india-toolkit`](./india/README.md) — Reads Indian identifiers such as PAN, GSTIN, IFSC, CIN and PIN code, works out GST, and writes and reads UPI payment links.
- [`@sgx4u/json-toolkit`](./json/README.md) — Repairs and parses JSON from language models and streams, keeps types through it, and queries, patches and hashes it.
- [`@sgx4u/language-toolkit`](./language/README.md) — English word forms, numbers in words, syllables, readability and phonetic codes, plus stop words, keywords and language detection.
- [`@sgx4u/llm-toolkit`](./llm/README.md) — Builds tool definitions for OpenAI, Anthropic, Gemini and MCP, and reads the plain and streamed replies and the errors of the model providers.
- [`@sgx4u/locale-data-toolkit`](./locale-data/README.md) — Countries, currencies, calling codes, languages and subdivisions as typed data, with names in any locale.
- [`@sgx4u/markdown-toolkit`](./markdown/README.md) — Reads headings, sections, links, tables, code blocks and front matter from Markdown, changes its links, strips it to plain text, closes a cut-off reply, writes code blocks, tables and escaped text, and converts HTML to Markdown.
- [`@sgx4u/money-toolkit`](./money/README.md) — Adds, splits, taxes, discounts, converts, formats and parses money as exact integers of minor units, with loan, interest and rate of return calculations.
- [`@sgx4u/number-toolkit`](./number/README.md) — Decimal arithmetic, rounding and interpolation, numbers and arithmetic read from text, ranges, axis ticks, Roman numerals, and a total split by weights.
- [`@sgx4u/object-toolkit`](./object/README.md) — Reads, writes, merges, compares and reshapes plain objects by key or by path, without changing them.
- [`@sgx4u/password-toolkit`](./password/README.md) — Checks passwords against a policy and a list of common passwords, and scores how hard they are to guess.
- [`@sgx4u/phone-toolkit`](./phone/README.md) — Checks, splits, formats and finds phone numbers of 245 countries and regions.
- [`@sgx4u/prompt-toolkit`](./prompt/README.md) — Builds prompts and message lists for language models, converts them between providers, and reads tagged answers.
- [`@sgx4u/qr-code-toolkit`](./qr-code/README.md) — Makes QR codes, as a grid of modules or as an SVG picture.
- [`@sgx4u/random-toolkit`](./random/README.md) — Random integers, numbers and normal samples, from a seed, from the system's secure source or from Math.random.
- [`@sgx4u/redact-toolkit`](./redact/README.md) — Masks and redacts personal data and secrets in text, objects and URLs, and puts redacted values back.
- [`@sgx4u/search-toolkit`](./search/README.md) — Searches lists of text and objects: typo-tolerant search, query filters, quote finding, fuzzy matches, BM25 ranking and rank fusion.
- [`@sgx4u/shell-toolkit`](./shell/README.md) — Reads a POSIX shell command line into its commands and arguments, and quotes an argument for one.
- [`@sgx4u/sse-toolkit`](./sse/README.md) — Reads, writes and serves server-sent events, and keeps a fetch event stream open with reconnects.
- [`@sgx4u/statistics-toolkit`](./statistics/README.md) — Statistics for lists of numbers: averages, spread, percentiles, histograms, outliers, correlation, regression and chart downsampling.
- [`@sgx4u/string-toolkit`](./string/README.md) — Grapheme-safe text helpers: case, slicing, search and replace, comparison, wrapping, slugs and quoting, built on Intl.
- [`@sgx4u/token-toolkit`](./token/README.md) — Counts the tokens of OpenAI's o200k_base encoding, and estimates a token count from the characters of a text.
- [`@sgx4u/tree-toolkit`](./tree/README.md) — Builds, edits, sorts, lists, filters, maps, totals and searches trees of plain objects.
- [`@sgx4u/types-toolkit`](./types/README.md) — Utility types for objects, unions, JSON, arrays, strings and paths, with no runtime code.
- [`@sgx4u/unicode-toolkit`](./unicode/README.md) — Finds, removes and reveals hidden characters, and spots look-alike and mixed-script text.
- [`@sgx4u/unit-toolkit`](./unit/README.md) — Converts units of length, area, volume, mass, temperature, speed, pressure, energy, power and fuel use, and splits one measure into several units.
- [`@sgx4u/url-toolkit`](./url/README.md) — Builds, reads, matches and checks URLs, query strings, path patterns and data URLs, and finds registrable domains.
- [`@sgx4u/validate-toolkit`](./validate/README.md) — Format checks for text: email, URL, UUID, IP address, IBAN, card number, postal code and more, with Zod's rules where Zod has the format.
- [`@sgx4u/version-toolkit`](./version/README.md) — Reads and compares versions, tests them against npm ranges and makes the next one.
- [`@sgx4u/xml-toolkit`](./xml/README.md) — Reads XML into a tree, finds elements in it, and writes a tree back as XML.
- [`@sgx4u/yaml-toolkit`](./yaml/README.md) — Reads YAML 1.2 exactly or refuses it with a line number, and writes YAML that 1.1 and 1.2 readers read the same.
- [`@sgx4u/zip-toolkit`](./zip/README.md) — Writes ZIP archives and reads uploaded ones safely, in browsers, Workers and Node, with no dependencies.

<br />

<h2 id="after-the-manual">🔭 After the manual</h2>

- The [glossary](../glossary.md) defines every word with a special meaning.
- The [brain](../brain/README.md#next-up) shows what is being built now and what comes next.
