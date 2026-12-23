---
id: language
type: module
code: [packages/language/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Language ⚙️</h1>

<h3 align="center">English word forms, numbers in words, syllables, readability and phonetic codes, plus stop words, keywords and language detection.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **22 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/language`](../../../project/language/README.md).

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Goal](#goal)
- [Code](#code)
- [Rules](#rules)
- [Decisions](#decisions)
- [Open questions](#open-questions)
- [Tasks](#tasks)
- [Zoom](#zoom)

<br />

<h2 id="goal">🎯 Goal</h2>

Callers write correct English around a word or a number, measure and compare words, and find out what a text is about and which language it is in.

1. `pluralize`, `singularize`, `isPlural`, `isSingular` and `getIndefiniteArticle` follow English spelling and its irregular words. In a phrase the last word is inflected, or the noun before `of`. `stemWord` is the Porter2 stemmer.
2. `formatCount`, `getOrdinal` and `spellNumber` write a number with its noun, as an ordinal and in words. `spellCurrency` writes an amount of money, with the ISO 4217 decimal places of each currency it names, and `parseNumberWords` reads number words back. Both directions know the international scales and lakh and crore.
3. `countSyllables` uses a spelling rule and the words that rule gets wrong. `getReadabilityScore` uses it for the Flesch scores.
4. `getSoundex`, `getMetaphone` and `getDoubleMetaphone` give a [phonetic code](../../../glossary.md#language-words), and `soundsAlike` compares two words by one of them.
5. `removeStopWords` and `extractKeywords` drop the [stop words](../../../glossary.md#language-words) of `locale`. A language without a list keeps every word. `extractKeyPhrases` ranks runs of words between stop words, punctuation and line breaks, as RAKE does.
6. `detectLanguage` returns a language and a confidence above 0, or `undefined` when the text is too short to tell or two languages tie.
7. `findProfanity` finds whole words of its English list, chosen to be offensive in nearly every use, and of the caller's own words.
8. Nothing throws and nothing mutates its input. A malformed `locale` is read as English.
9. One entry point, `@sgx4u/language-toolkit`, with tree-shakeable named exports that take their options on each call. Its one dependency is the [`string`](../string/README.md) package.

**Out of scope:** translation, and anything that needs a trained model; splitting text into words and sentences, letter case, transliteration and text direction, which are the [`string`](../string/README.md) package's; dates and durations in words, which are the [`date-time`](../date-time/README.md) package's.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/language/package.json      name @sgx4u/language-toolkit, one export ".", scripts
packages/language/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/language/src/data/         inflection, number words, offensive words, stop words, syllable exceptions and language letter sequences
packages/language/src/utils/        helpers two or more functions share: arguments, counts, locale, inflection, text folding, English counts, number words, phonetic letters and content words
packages/language/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/language/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/language/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/language/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and no function mutates its input.
- Each data set is one file in `src/data/`, imported only by the function that needs it or the helper such functions share. A set taken from elsewhere names its source and license at the top ([D-001](#d-001)).
- Words and sentences are counted with `countWords` and `countSentences` of `@sgx4u/string-toolkit`, and accents are removed with its `removeDiacritics`. Do not copy them here.
- Text is compared in the form `foldText` of `utils/folding.util.ts` gives: NFC, with a straight apostrophe. What the caller reads back is their own text.
- A `locale` is read by `readLocale` in `utils/locale.util.ts`. A tag `Intl` refuses, an empty list and an omitted locale all mean English.
- Text of a language is split into words with `Intl.Segmenter`, and never with a list of separators.
- Every regular expression on caller text is linear, and `src/hostile-input.test.ts` times every export on 100,000 characters.
- Every export has one ordinary argument in `src/input-sweep.test.ts`, which calls it with awkward values on frozen input and accepts only a return.
- A choice about one function is a `@decision` line in that function's JSDoc ([Function documentation](../../../../CONTRIBUTING.md#function-documentation)), not a Rule here. A Rule and a `@decision` line are decided: only the Owner changes one.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions). [D-003](../../product.md#d-003) says why this work is a package of its own.

<h3 id="d-001">⚖️ language/D-001 · Language work ships with the data it needs</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-22, accepted by the Owner: "If a move is correct then create that package and move the function."

**Source.** [string/D-008](../string/README.md#d-008) decided this for the string package, after the Owner said that "Even if we need a large data set that should not prevent us from adding an useful helper/utility function in the package." [D-003 of the toolkit](../../product.md#d-003) makes this package the place for that work.

**Context.** These functions are only as good as their data. A short table names the wrong language for close ones, and a spelling rule alone miscounts the syllables of one English word in thirteen.

**Decision.** The package carries the data. Each data set is one file in `src/data/`, imported only by the function that needs it or by the helper such functions share. A set taken from elsewhere names its source and its license at the top.

**Options.**

- **Full data in the package, one file per set** — chosen: a bundler keeps a set only for a caller that imports its function.
- **A small table made by hand** — rejected: the answers are too often wrong.

**Consequences.**

- `detectLanguage` uses the letter sequences of Nito-ELD (Apache-2.0), about 344 kB compressed. `countSyllables` uses the words of the CMU Pronouncing Dictionary that its spelling rule gets wrong, about 29 kB.
- A caller of `pluralize` or `getOrdinal` bundles neither.

<br />

<h2 id="open-questions">❓ Open questions</h2>

None.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

No tasks yet.

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/language`](../../../project/language/README.md) that describe this module
