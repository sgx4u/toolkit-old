<div align="center">
<h1 align="center">📘 The Toolkit Manuals 📘</h1>

<h3 align="center">One manual per package, each a numbered series you read in order.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/START_HERE-2563eb?style=for-the-badge&labelColor=353535" alt="Start here" />
    <img src="https://img.shields.io/badge/11_PACKAGE_MANUALS-16a34a?style=for-the-badge&labelColor=353535" alt="11 package manuals" />
</p>
</div>

<br />

> [!NOTE]
> **How to use this folder:** keep the list of package manuals in step with the folders. The manual describes each package **as it is**; the task files in [`brain/modules/`](../brain/README.md) hold each module's plan.

<br />

<h2 id="welcome">👋 Welcome</h2>

The toolkit is a monorepo of small typed packages. Each library under `packages/` gets its own manual in `project/<pkg>/`, written for a newcomer in plain words. The package READMEs have the install steps and the function lists, and [CONTRIBUTING.md](../../CONTRIBUTING.md) has the rules for contributors.

<br />

<h2 id="repository">🏗️ The repository</h2>

Read these first if you will change or release anything; they cover what no single package owns.

1. [The repository](./01-the-repository.md) — the layout, the runtimes and boundaries, the toolchain, hooks, the package generator and dependency updates.
2. [Checks and CI](./02-checks-and-ci.md) — the local checks, the CI jobs and which ones block a merge, and the security and protected-files workflows.
3. [Branches and releases](./03-branches-and-releases.md) — the branch model, versions, how a release publishes, and the GitHub settings the workflows rely on.

<br />

<h2 id="package-manuals">📦 Package manuals</h2>

- [`@sgx4u/array-toolkit`](./array/README.md) — Immutable array helpers for everyday data work.
- [`@sgx4u/boolean-toolkit`](./boolean/README.md) — Reads a boolean from text, writes one as a word, and answers questions about lists of booleans and predicates.
- [`@sgx4u/chunk-toolkit`](./chunk/README.md) — Splits text, Markdown, code, HTML and JSON into chunks that fit a token limit, and cuts a text or a Markdown document down to one.
- [`@sgx4u/contrast-toolkit`](./contrast/README.md) — Reads CSS colors, measures WCAG 2.2 contrast, checks contrast thresholds, simulates color blindness, and compares a palette.
- [`@sgx4u/data-format-toolkit`](./data-format/README.md) — Reads and writes CSV, .env and logfmt text.
- [`@sgx4u/date-time-toolkit`](./date-time/README.md) — Dates, durations, intervals, time zones, business time, holidays, cron, recurrence rules and English date phrases, built on Date and Intl.
- [`@sgx4u/diff-toolkit`](./diff/README.md) — Compares two texts by line, word or character, and writes, reads and applies unified diffs.
- [`@sgx4u/language-toolkit`](./language/README.md) — English word forms, numbers in words, syllables, readability and phonetic codes, plus stop words, keywords and language detection.
- [`@sgx4u/markdown-toolkit`](./markdown/README.md) — Reads headings, links, code blocks and front matter from Markdown, strips it to plain text, escapes text for it, and writes tables.
- [`@sgx4u/string-toolkit`](./string/README.md) — Grapheme-safe text helpers: case, slicing, search, comparison, escaping, encoding and emoji, built on Intl.
- [`@sgx4u/validate-toolkit`](./validate/README.md) — Format checks for text: email, URL, UUID, IP address, IBAN, card number, postal code and more, with Zod's rules where Zod has the format.

<br />

<h2 id="after-the-manual">🔭 After the manual</h2>

- The [glossary](../glossary.md) defines every word with a special meaning.
- The [brain](../brain/README.md#next-up) shows what is being built now and what comes next.
