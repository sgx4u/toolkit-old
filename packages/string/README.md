<div align="center">
<h1 align="center">⚙️ @sgx4u/string-toolkit ⚙️</h1>

<h3 align="center">Grapheme-safe text helpers: case, slicing, search, comparison, escaping, encoding, format checks and English word forms, built on Intl.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/string-toolkit` is 189 functions for grapheme-safe text: case, slicing, search, comparison, escaping, encoding, format checks and English word forms, built on `Intl`. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/string-toolkit       # pnpm
npm install @sgx4u/string-toolkit    # npm
yarn add @sgx4u/string-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import { capitalize, isEmail, slugify, truncate } from "@sgx4u/string-toolkit";

capitalize("hello");
// "Hello"

truncate({ text: "hello world", maximumLength: 8 });
// "hello w…"

slugify("Hello, World!");
// "hello-world"

isEmail("user@example.com");
// true
```

<br />

<h2 id="conventions">📏 Conventions</h2>

How it behaves:

- **Nothing throws.** A value that cannot be used gives `undefined`, `false` or `[]`, as the function's JSDoc says. A text function returns text.
- **The types are the contract.** A function does not check a typed argument's type at run time. The places a function looks at the kind of a value are the bare form of a call (the bare text, a bare list of texts, and the bare number of `getOrdinal`), a `pattern` that may be a string or a `RegExp`, and a runtime function such as `RegExp.escape`.
- **Graphemes by default.** A function that counts or cuts text counts what a reader sees as one character. Pass `unit: "codePoint"` or `unit: "codeUnit"` where the function offers `unit`. A search does not match part of a grapheme, except that `\r` or `\n` is found inside `\r\n`.
- **No locale means locale-independent rules.** Without `locale`, case mapping uses the locale-independent rules, so the same call gives the same result on every machine. A malformed locale such as `"en_US"` is ignored.
- **A count is clamped like `slice`.** `NaN` and a negative count are `0`, and a fraction is cut to a whole number.
- **Options on each call.** Every option is passed on each call. Nothing is stored between calls, and there are no factories.
- **Argument shape.** A function whose only required argument is the text takes the bare string or one flat object. With two or more required values it takes one flat object. A function with no option at all takes only the bare string.
- **Nothing is mutated.** No function changes its input, and every array result is a separate array.
- **Long calls are bounded.** The text a function creates from a count, which is the padding of `pad`, `padStart` and `padEnd` and the prefixes of `indent`, is at most 1,000,000 code units, and the text you pass is never cut. A comparison of two texts whose unit lengths multiply past 16,000,000 has no answer.

```ts
truncate({ text: "hello world", maximumLength: Number.NaN });
// ""

isEmail("");
// false

extractEmails("none");
// []

capitalize("hello");
// "Hello"
capitalize({ text: "hello" });
// "Hello"
```

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/FUNCTIONS.md) lists all 189 functions in one table; `pnpm functions` writes it and these lines.

<h3 id="case">Case</h3>

Change and check letter case.

- [`capitalize`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/capitalize/capitalize.ts) — Upper-cases the first grapheme of the text.
- [`uncapitalize`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/uncapitalize/uncapitalize.ts) — Lower-cases the first grapheme of the text and leaves the rest unchanged.
- [`swapCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/swap-case/swap-case.ts) — Swaps the case of every cased character in the text.
- [`toCamelCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/to-camel-case/to-camel-case.ts) — Converts the text to camel case (`fooBar`).
- [`toPascalCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/to-pascal-case/to-pascal-case.ts) — Converts the text to pascal case (`FooBar`).
- [`toSnakeCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/to-snake-case/to-snake-case.ts) — Converts the text to snake case (`foo_bar`).
- [`toKebabCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/to-kebab-case/to-kebab-case.ts) — Converts the text to kebab case (`foo-bar`).
- [`toConstantCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/to-constant-case/to-constant-case.ts) — Converts the text to constant case (`FOO_BAR`).
- [`toDotCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/to-dot-case/to-dot-case.ts) — Converts the text to dot case (`foo.bar`).
- [`toPathCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/to-path-case/to-path-case.ts) — Converts the text to path case (`foo/bar`).
- [`toTrainCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/to-train-case/to-train-case.ts) — Converts the text to train case (`Foo-Bar`), the HTTP header form.
- [`toPascalSnakeCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/to-pascal-snake-case/to-pascal-snake-case.ts) — Converts the text to pascal snake case (`Foo_Bar`).
- [`toTitleCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/to-title-case/to-title-case.ts) — Converts the text to title case.
- [`toSentenceCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/to-sentence-case/to-sentence-case.ts) — Converts the text to sentence case (`Foo bar`).
- [`toCapitalCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/to-capital-case/to-capital-case.ts) — Converts the text to capital case (`Foo Bar`).
- [`toNoCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/to-no-case/to-no-case.ts) — Converts the text to space-separated lower case (`foo bar`).
- [`convertCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/convert-case/convert-case.ts) — Converts the text to the named case.
- [`humanize`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/humanize/humanize.ts) — Turns a token into a short sentence-style phrase.
- [`isCamelCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-camel-case/is-camel-case.ts) — Reports whether the text is already camel case.
- [`isPascalCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-pascal-case/is-pascal-case.ts) — Reports whether the text is already pascal case.
- [`isSnakeCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-snake-case/is-snake-case.ts) — Reports whether the text is already snake case.
- [`isKebabCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-kebab-case/is-kebab-case.ts) — Reports whether the text is already kebab case.
- [`isConstantCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-constant-case/is-constant-case.ts) — Reports whether the text is already constant case.
- [`isTrainCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-train-case/is-train-case.ts) — Reports whether the text is already train case.
- [`isCapitalized`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-capitalized/is-capitalized.ts) — Reports whether the first grapheme of the text is an upper-case letter.
- [`isLowerCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-lower-case/is-lower-case.ts) — Reports whether the text is already in lower case and contains a cased letter.
- [`isUpperCase`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-upper-case/is-upper-case.ts) — Reports whether the text is already in upper case and contains a cased letter.

<h3 id="slicing-and-length">Slicing and length</h3>

Count, cut and rearrange text by grapheme, code point or code unit.

- [`getStringLength`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-string-length/get-string-length.ts) — Counts the units of `text`.
- [`splitGraphemes`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/split-graphemes/split-graphemes.ts) — Splits `text` into grapheme clusters.
- [`atString`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/at-string/at-string.ts) — Returns one unit of `text` at `index`.
- [`sliceString`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/slice-string/slice-string.ts) — Returns a slice of `text` in the chosen unit.
- [`take`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/take/take.ts) — Returns the first `count` units of `text`.
- [`takeLast`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/take-last/take-last.ts) — Returns the last `count` units of `text`.
- [`drop`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/drop/drop.ts) — Removes `count` units from the start of `text`.
- [`dropLast`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/drop-last/drop-last.ts) — Removes `count` units from the end of `text`.
- [`insertString`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/insert-string/insert-string.ts) — Inserts `insertion` at `index` in the chosen unit.
- [`replaceRange`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/replace-range/replace-range.ts) — Replaces the units from `start` to `end` with `replacement`.
- [`reverseString`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/reverse-string/reverse-string.ts) — Reverses `text` in the chosen unit.
- [`getNgrams`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-ngrams/get-ngrams.ts) — Returns overlapping groups of units from `text`.
- [`truncate`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/truncate/truncate.ts) — Shortens `text` to `maximumLength` units and adds an omission.
- [`truncateToBytes`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/truncate-to-bytes/truncate-to-bytes.ts) — Shortens `text` so its UTF-8 encoding is at most `maximumBytes`.
- [`truncateToDisplayWidth`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/truncate-to-display-width/truncate-to-display-width.ts) — Shortens `text` so its display width is at most `maximumWidth`.
- [`getExcerpt`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-excerpt/get-excerpt.ts) — Shortens `text` at the end and appends an omission.
- [`countBytes`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/count-bytes/count-bytes.ts) — Returns the UTF-8 byte length of `text`.

<h3 id="search-and-replace">Search and replace</h3>

Find, test and replace text without splitting a grapheme.

- [`includes`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/includes/includes.ts) — Reports whether `text` contains `search`.
- [`includesAll`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/includes-all/includes-all.ts) — Reports whether `text` contains every string in `searches`.
- [`includesAny`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/includes-any/includes-any.ts) — Reports whether `text` contains any string in `searches`.
- [`startsWith`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/starts-with/starts-with.ts) — Reports whether `text` starts with `search` at `position`.
- [`endsWith`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/ends-with/ends-with.ts) — Reports whether `text` ends with `search` at `position`.
- [`indexOfMatch`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/index-of-match/index-of-match.ts) — Returns the unit index of the first `search`, or `-1` when it is missing.
- [`lastIndexOfMatch`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/last-index-of-match/last-index-of-match.ts) — Returns the last unit index of `search`, or `-1` when it is missing.
- [`countOccurrences`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/count-occurrences/count-occurrences.ts) — Counts how many times `search` occurs in `text`.
- [`replaceAllOccurrences`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/replace-all-occurrences/replace-all-occurrences.ts) — Replaces every match of `pattern` with `replacement`.
- [`highlightMatches`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/highlight-matches/highlight-matches.ts) — Wraps literal matches of `query` with `prefix` and `suffix`.
- [`getSubstringBefore`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-substring-before/get-substring-before.ts) — Returns the text before the first `separator`.
- [`getSubstringBeforeLast`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-substring-before-last/get-substring-before-last.ts) — Returns the text before the last `separator`.
- [`getSubstringAfter`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-substring-after/get-substring-after.ts) — Returns the text after the first `separator`.
- [`getSubstringAfterLast`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-substring-after-last/get-substring-after-last.ts) — Returns the text after the last `separator`.
- [`getSubstringBetween`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-substring-between/get-substring-between.ts) — Returns the text between the first `start` and the next `end`.
- [`splitOnce`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/split-once/split-once.ts) — Splits `text` on the first or last `separator`.
- [`ensurePrefix`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/ensure-prefix/ensure-prefix.ts) — Returns `text` with `prefix` applied once.
- [`ensureSuffix`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/ensure-suffix/ensure-suffix.ts) — Returns `text` with `suffix` applied once.
- [`removePrefix`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/remove-prefix/remove-prefix.ts) — Removes `prefix` from the start of `text` when it is present.
- [`removeSuffix`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/remove-suffix/remove-suffix.ts) — Removes `suffix` from the end of `text` when it is present.

<h3 id="comparison">Comparison</h3>

Measure how close two texts are.

- [`getLevenshteinDistance`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-levenshtein-distance/get-levenshtein-distance.ts) — Returns the Levenshtein distance between two texts.
- [`getDamerauLevenshteinDistance`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-damerau-levenshtein-distance/get-damerau-levenshtein-distance.ts) — Returns the Damerau-Levenshtein distance between two texts.
- [`getHammingDistance`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-hamming-distance/get-hamming-distance.ts) — Returns the Hamming distance between two texts of equal length.
- [`getSimilarity`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-similarity/get-similarity.ts) — Returns a similarity score from 0 to 1.
- [`findClosestMatch`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/find-closest-match/find-closest-match.ts) — Returns the candidate closest to `text`.
- [`findClosestMatches`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/find-closest-matches/find-closest-matches.ts) — Returns the closest candidates, best first.
- [`getLongestCommonPrefix`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-longest-common-prefix/get-longest-common-prefix.ts) — Returns the longest shared grapheme prefix of `texts`.
- [`getLongestCommonSuffix`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-longest-common-suffix/get-longest-common-suffix.ts) — Returns the longest shared grapheme suffix of `texts`.
- [`getLongestCommonSubstring`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-longest-common-substring/get-longest-common-substring.ts) — Returns the longest contiguous shared substring.
- [`getLongestCommonSubsequence`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-longest-common-subsequence/get-longest-common-subsequence.ts) — Returns the longest common subsequence of two texts.
- [`getSoundex`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-soundex/get-soundex.ts) — Returns the American Soundex code of an English name.
- [`getMetaphone`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-metaphone/get-metaphone.ts) — Returns the original Metaphone code of an English word.
- [`getDoubleMetaphone`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-double-metaphone/get-double-metaphone.ts) — Returns the two Double Metaphone codes of an English word or name.
- [`soundsAlike`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/sounds-alike/sounds-alike.ts) — Reports whether two words share a phonetic code.

<h3 id="whitespace-lines-and-wrapping">Whitespace, lines and wrapping</h3>

Trim, pad, wrap and split lines.

- [`trim`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/trim/trim.ts) — Trims graphemes from both ends of `text`.
- [`trimStart`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/trim-start/trim-start.ts) — Trims graphemes from the start of `text`.
- [`trimEnd`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/trim-end/trim-end.ts) — Trims graphemes from the end of `text`.
- [`collapseWhitespace`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/collapse-whitespace/collapse-whitespace.ts) — Collapses each whitespace run to one ASCII space and trims the ends.
- [`pad`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/pad/pad.ts) — Pads `text` out to `maximumLength` units.
- [`padStart`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/pad-start/pad-start.ts) — Pads `text` on the left until it reaches `maximumLength` units.
- [`padEnd`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/pad-end/pad-end.ts) — Pads `text` on the right until it reaches `maximumLength` units.
- [`indent`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/indent/indent.ts) — Prefixes every non-empty line with `character` repeated `count` times.
- [`dedent`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/dedent/dedent.ts) — Removes the common leading indent and one leading and trailing newline.
- [`stripIndent`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/strip-indent/strip-indent.ts) — Removes the common indent and keeps a first line that has no indent.
- [`wrapText`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/wrap-text/wrap-text.ts) — Wraps text onto lines of at most `maximumWidth` display columns.
- [`unwrapText`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/unwrap-text/unwrap-text.ts) — Joins wrapped lines back into paragraphs.
- [`splitLines`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/split-lines/split-lines.ts) — Splits text on `\n`, `\r\n` and `\r`.
- [`countLines`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/count-lines/count-lines.ts) — Counts lines with the same split as `splitLines`.
- [`splitWords`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/split-words/split-words.ts) — Splits the text into words for case conversion.
- [`countWords`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/count-words/count-words.ts) — Counts the words of prose with `Intl.Segmenter`.
- [`splitSentences`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/split-sentences/split-sentences.ts) — Splits text into sentences with `Intl.Segmenter` and trims each one.
- [`countSentences`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/count-sentences/count-sentences.ts) — Counts sentences with the same split as `splitSentences`.
- [`getReadingTime`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-reading-time/get-reading-time.ts) — Estimates how long text takes to read.
- [`getInitials`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-initials/get-initials.ts) — Returns the first grapheme of each word, sliced to `maximumLength`.
- [`stripBom`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/strip-bom/strip-bom.ts) — Removes one leading U+FEFF byte order mark.
- [`stripAnsi`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/strip-ansi/strip-ansi.ts) — Removes ANSI escape sequences from text.
- [`getDisplayWidth`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-display-width/get-display-width.ts) — Returns the monospaced columns `text` occupies.
- [`hasFullWidthCharacter`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/has-full-width-character/has-full-width-character.ts) — Reports whether `text` contains a wide or fullwidth character.
- [`hasHalfWidthCharacter`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/has-half-width-character/has-half-width-character.ts) — Reports whether `text` contains a halfwidth character.

<h3 id="escaping-and-encoding">Escaping and encoding</h3>

Escape markup and encode text.

- [`escapeHtml`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/escape-html/escape-html.ts) — Escapes the five ASCII characters that start HTML markup.
- [`unescapeHtml`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/unescape-html/unescape-html.ts) — Reverses {@link escapeHtml} and decodes numeric character references.
- [`escapeHtmlEntities`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/escape-html-entities/escape-html-entities.ts) — Escapes characters that HTML or XML would treat as markup.
- [`unescapeHtmlEntities`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/unescape-html-entities/unescape-html-entities.ts) — Decodes HTML character references in the text.
- [`escapeCsv`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/escape-csv/escape-csv.ts) — Quotes a CSV field when the field would otherwise split or break a line.
- [`escapeJavaScriptString`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/escape-javascript-string/escape-javascript-string.ts) — Escapes text so it can sit inside a JavaScript string literal.
- [`escapeMarkdown`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/escape-markdown/escape-markdown.ts) — Escapes ASCII punctuation so CommonMark renders the text literally.
- [`escapeRegExp`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/escape-reg-exp/escape-reg-exp.ts) — Escapes text so it can be pasted into a regular expression as a literal.
- [`quoteString`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/quote-string/quote-string.ts) — Wraps text in quotes and escapes that quote and backslashes inside it.
- [`unquoteString`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/unquote-string/unquote-string.ts) — Removes one matching surrounding quote pair and unescapes it.
- [`encodeBase64`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/encode-base64/encode-base64.ts) — Encodes text as standard Base64.
- [`decodeBase64`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/decode-base64/decode-base64.ts) — Decodes standard Base64 to text.
- [`encodeBase64Url`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/encode-base64-url/encode-base64-url.ts) — Encodes text as URL-safe Base64 without padding.
- [`decodeBase64Url`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/decode-base64-url/decode-base64-url.ts) — Decodes URL-safe Base64 to text.
- [`encodeHex`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/encode-hex/encode-hex.ts) — Encodes text as lowercase hexadecimal.
- [`decodeHex`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/decode-hex/decode-hex.ts) — Decodes hexadecimal text to text.
- [`toPunycode`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/to-punycode/to-punycode.ts) — Converts a domain or label to ASCII punycode.
- [`fromPunycode`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/from-punycode/from-punycode.ts) — Converts a punycode domain or label to Unicode.
- [`slugify`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/slugify/slugify.ts) — Builds a slug from letters and digits.
- [`slugifyTransliterated`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/slugify-transliterated/slugify-transliterated.ts) — Builds a slug from the transliteration of text.
- [`transliterate`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/transliterate/transliterate.ts) — Maps text to Latin letters.
- [`removeDiacritics`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/remove-diacritics/remove-diacritics.ts) — Removes the diacritics of Latin letters and maps a few of them to ASCII.
- [`toFilename`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/to-filename/to-filename.ts) — Turns text into one safe file name.

<h3 id="format-checks">Format checks</h3>

Ask whether text matches a practical format.

- [`isAscii`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-ascii/is-ascii.ts) — Reports whether every code unit of the text is in the range 0 through 127.
- [`isAlpha`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-alpha/is-alpha.ts) — Reports whether every grapheme in the text is a letter.
- [`isAlphanumeric`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-alphanumeric/is-alphanumeric.ts) — Reports whether every grapheme in the text is a letter or a decimal digit.
- [`isBlank`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-blank/is-blank.ts) — Reports whether text is empty or contains only Unicode whitespace.
- [`isNumericString`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-numeric-string/is-numeric-string.ts) — Reports whether the text is an ASCII number.
- [`isHexadecimal`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-hexadecimal/is-hexadecimal.ts) — Reports whether the text is hexadecimal digits with no `0x` prefix.
- [`isBase32`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-base32/is-base32.ts) — Reports whether the text is RFC 4648 Base32.
- [`isBase64`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-base64/is-base64.ts) — Reports whether the text is Base64.
- [`isEmail`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-email/is-email.ts) — Reports whether text is one practical email address.
- [`isUrl`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-url/is-url.ts) — Reports whether text is a complete URL, written as it should be.
- [`isMailtoUri`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-mailto-uri/is-mailto-uri.ts) — Reports whether text is a `mailto:` URL with an address-shaped path.
- [`isFqdn`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-fqdn/is-fqdn.ts) — Reports whether text is a hostname, not a full URL.
- [`isIp`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-ip/is-ip.ts) — Reports whether text is an IPv4 or IPv6 address.
- [`isIpRange`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-ip-range/is-ip-range.ts) — Reports whether text is CIDR notation.
- [`isPort`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-port/is-port.ts) — Reports whether the text is a TCP or UDP port as a digit string.
- [`isUuid`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-uuid/is-uuid.ts) — Reports whether the text is an RFC 9562 UUID.
- [`isUlid`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-ulid/is-ulid.ts) — Reports whether the text is a ULID.
- [`isCuid`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-cuid/is-cuid.ts) — Reports whether the text is a CUID.
- [`isCuid2`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-cuid2/is-cuid2.ts) — Reports whether the text is a CUID2.
- [`isNanoId`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-nano-id/is-nano-id.ts) — Reports whether the text is a NanoID.
- [`isMongoObjectId`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-mongo-object-id/is-mongo-object-id.ts) — Reports whether the text is a MongoDB ObjectId.
- [`isJwt`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-jwt/is-jwt.ts) — Reports whether the text has the three-part shape of a JSON Web Token.
- [`isHash`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-hash/is-hash.ts) — Reports whether the text is a hexadecimal digest of `algorithm`.
- [`isSlug`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-slug/is-slug.ts) — Reports whether the text is a slug.
- [`isSemVer`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-sem-ver/is-sem-ver.ts) — Reports whether the text is a Semantic Versioning 2.0.0 version.
- [`isHexColor`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-hex-color/is-hex-color.ts) — Reports whether the text is a hexadecimal color.
- [`isRgbColor`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-rgb-color/is-rgb-color.ts) — Reports whether the text is a CSS Color Level 4 `rgb()` or `rgba()` color.
- [`isHslColor`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-hsl-color/is-hsl-color.ts) — Reports whether the text is a CSS Color Level 4 `hsl()` or `hsla()` color.
- [`isCreditCard`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-credit-card/is-credit-card.ts) — Reports whether text is a payment-card number.
- [`isLuhn`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-luhn/is-luhn.ts) — Reports whether text passes the Luhn check.
- [`isIban`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-iban/is-iban.ts) — Reports whether text is an IBAN.
- [`isBic`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-bic/is-bic.ts) — Reports whether text is a BIC, also called a SWIFT code.
- [`isIsbn`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-isbn/is-isbn.ts) — Reports whether text is an ISBN-10 or ISBN-13.
- [`isIssn`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-issn/is-issn.ts) — Reports whether text is an ISSN.
- [`isEan`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-ean/is-ean.ts) — Reports whether text is an EAN-8 or EAN-13 code.
- [`isE164`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-e164/is-e164.ts) — Reports whether text has an E.164 telephone-number shape.
- [`isMacAddress`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-mac-address/is-mac-address.ts) — Reports whether the text is a 48-bit MAC address.
- [`isLatLong`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-lat-long/is-lat-long.ts) — Reports whether the text is a `latitude, longitude` pair.
- [`isMimeType`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-mime-type/is-mime-type.ts) — Reports whether the text is a media type of `type/subtype`.
- [`isDataUri`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-data-uri/is-data-uri.ts) — Reports whether the text is a `data:` URL.
- [`isPostalCode`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-postal-code/is-postal-code.ts) — Reports whether text matches the postal-code shape for `country`.
- [`isVat`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-vat/is-vat.ts) — Reports whether text is a VAT number for a known prefix.
- [`isStrongPassword`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-strong-password/is-strong-password.ts) — Reports whether the text meets a password policy.
- [`listPostalCodeCountries`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/list-postal-code-countries/list-postal-code-countries.ts) — Lists the countries `isPostalCode` knows.
- [`listVatCountries`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/list-vat-countries/list-vat-countries.ts) — Lists the VAT prefixes `isVat` knows.

<h3 id="english-word-forms">English word forms</h3>

Inflect English nouns and write counts.

- [`pluralize`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/pluralize/pluralize.ts) — Returns the English singular or plural of a noun.
- [`singularize`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/singularize/singularize.ts) — Returns the English singular of a noun.
- [`isPlural`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-plural/is-plural.ts) — Reports whether an English noun is plural.
- [`isSingular`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/is-singular/is-singular.ts) — Reports whether an English noun is singular.
- [`getIndefiniteArticle`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-indefinite-article/get-indefinite-article.ts) — Returns the English indefinite article for a word.
- [`formatCount`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/format-count/format-count.ts) — Formats a count and the matching English noun.
- [`getOrdinal`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/get-ordinal/get-ordinal.ts) — Writes an English ordinal such as `1st`, `2nd`, `3rd` or `11th`.

<h3 id="extraction-and-formatting">Extraction and formatting</h3>

Find addresses and URLs, and format identifiers.

- [`extractEmails`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/extract-emails/extract-emails.ts) — Finds email addresses in the text.
- [`extractUrls`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/extract-urls/extract-urls.ts) — Finds URLs in the text.
- [`extractHashtags`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/extract-hashtags/extract-hashtags.ts) — Finds hashtags in the text.
- [`extractMentions`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/extract-mentions/extract-mentions.ts) — Finds `@` mentions in the text.
- [`formatCreditCardNumber`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/format-credit-card-number/format-credit-card-number.ts) — Groups the digits in the text as the card prints them.
- [`formatIban`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/format-iban/format-iban.ts) — Groups the letters and digits in the text into fours.
- [`formatSprintf`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/format-sprintf/format-sprintf.ts) — Formats a template with a small `sprintf` subset.
- [`interpolate`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/interpolate/interpolate.ts) — Replaces `{name}` or `{{name}}` placeholders with string values.
- [`maskString`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/mask-string/mask-string.ts) — Replaces the middle of `text` with a mask character.
- [`maskEmail`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/mask-email/mask-email.ts) — Masks the local part of an email address.
- [`maskCreditCard`](https://github.com/sgx4u/toolkit/blob/release/string-toolkit/v1/packages/string/src/mask-credit-card/mask-credit-card.ts) — Masks the digits of a card number and keeps separators in place.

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
