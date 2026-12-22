---
id: string
type: module
code: [packages/string/]
updated: 2026-12-22
---

<div align="center">
<h1 align="center">⚙️ String ⚙️</h1>

<h3 align="center">Grapheme-safe text helpers: case, slicing, search, comparison, escaping, encoding and emoji, built on Intl.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **166 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/string`](../../../project/string/README.md).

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

Callers count, cut, search, compare, reshape, escape and encode text, and get text, a number, `true` or `false`, a list, or `undefined` when there is no answer.

1. A function that counts or cuts characters counts [graphemes](../../../glossary.md#string-words) by default. When it takes `unit`, the caller may choose `"codePoint"` or `"codeUnit"` ([D-003](#d-003)). `countBytes` counts UTF-8 bytes, `getDisplayWidth` counts [display width](../../../glossary.md#string-words), and `countWords`, `countSentences` and `countLines` count those units.
2. Without a `locale`, case functions use locale-independent rules, so the same call gives the same result on every machine ([D-004](#d-004)). A valid `locale` uses that locale's case and `Intl` rules. A malformed `locale` falls back to the locale-independent rules ([D-005](#d-005)).
3. No function throws. A text function returns text. A count, length, index or width is clamped the way built-in `slice` does it: `NaN` and a negative count are `0`, and a fraction is cut to a whole number. A predicate (`is…`, `has…`, `includes…`, `starts…`, `ends…`) gives `false`. A list function gives `[]`. `undefined` is kept for a real "no answer", such as decoding text that is not Base64 ([D-005](#d-005)).
4. Nothing mutates its input, and every array result is a separate array.
5. The text a function creates from a count is at most 1,000,000 code units, and the given text is never cut. A two-text comparison whose unit lengths multiply past 16,000,000 cells has no answer: a distance, a shared text or a similarity score gives `undefined`, and `findClosestMatch` and `findClosestMatches` skip that candidate.
6. Format checks such as `isEmail`, `isUrl`, `isUuid` and `isIban` are not here: they are the [`validate`](../validate/README.md) package ([D-007](#d-007)). The predicates that stay describe text: its case, whether it is blank, and character width. HTML work here is escaping and unescaping ([D-002](#d-002)).
7. A function about emoji carries the data it needs, and only its own caller bundles it ([D-008](#d-008)). Markdown, text diffs, CSV, `.env` and logfmt, and the words of a language are the [`markdown`](../markdown/README.md), [`diff`](../diff/README.md), [`data-format`](../data-format/README.md) and [`language`](../language/README.md) packages ([D-009](#d-009)).
8. One entry point, `@sgx4u/string-toolkit`, with tree-shakeable named exports that take their options on each call, and no dependencies.

**Out of scope:** copies of a built-in, factories and a config object; format checks ([D-007](#d-007)); Markdown, diffs, data formats and language work ([D-009](#d-009)); HTML tokenizing, parsing and tag stripping ([D-002](#d-002)).
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/string/package.json      name @sgx4u/string-toolkit, one export ".", scripts
packages/string/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/string/src/              case, slicing and length, search and replace, comparison, escaping, encoding, padding wrapping and indent, slugs and filenames, masking and quoting, extracting, interpolating, emoji, globs, HTTP headers, conventional commits, locale numbers, smart quotes, text direction, shell arguments and Roman numerals
packages/string/src/utils/        helpers two or more functions share: arguments, counts, locale, units, segmenter, case, words, search, distance, similarity, encoding, HTML entities, padding, masking, slug, transliteration, display width, lines, ANSI, emoji, Roman numerals, globs and Accept-Language
packages/string/src/types/        shared types: string unit, locale, case name, title-case style, truncation location, HTML entity level, quote style, missing part, reading time, similarity
packages/string/src/constants/    maximumGeneratedLength (1000000) and maximumComparisonCells (16000000)
packages/string/src/data/         East Asian width, HTML named characters, title-case small words, transliteration, emoji shortcodes, emoji names, Unicode bidi strong ranges, plain punctuation, secret shape patterns
packages/string/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/string/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/string/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/string/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- No function throws. A text function returns text. A predicate (`is…`, `has…`, `includes…`, `starts…`, `ends…`) returns `false`. A list function returns `[]`. `undefined` is only for a real "no answer", such as `decodeBase64` of text that is not Base64, `atString` past either end, `findClosestMatch` with no candidates, or a comparison past the cell bound.
- Types are the contract: no run-time check of a typed argument. The places a function looks at the kind of a value are the bare form of a call (`readTextArguments` and `readTextsArguments` in `utils/arguments.util.ts`), a `pattern` that may be a string or a `RegExp`, and a runtime function read as `unknown` (`RegExp.escape`).
- The text argument is `text`. Two texts are `first` and `second`. A list of texts is `texts`. A function whose only required argument is the text takes it bare or as one flat object. A function with no option takes only the bare text. A function with two or more required values takes one flat object. A function whose only required argument is a list takes the bare list or one flat object.
- Counts and slice-style indexes go through `toCount` and `toIndex` in `utils/count.util.ts`: `NaN` and a negative count are `0`, a fraction is cut to a whole number, and a negative slice index counts from the end. `atString` reads a negative index from the end and gives `undefined` past either end.
- A `locale` is read by `readLocale` in `utils/locale.util.ts`. A tag `Intl` refuses, an empty list and an omitted locale all mean the locale-independent rules. Without a locale, case mapping uses `toLowerCase` and `toUpperCase`.
- Graphemes come from `splitIntoUnits` and `countUnits` in `utils/units.util.ts`, which use `getSegmenter` in `utils/segmenter.util.ts`. Text that is all ASCII and has no carriage return has one grapheme per code unit.
- A search skips a match that starts or ends inside a grapheme, except between `\r` and `\n` ([D-006](#d-006)). The functions that compare code-unit positions use `createBoundaryTest` in `utils/grapheme-match.util.ts`; `startsWith`, `endsWith`, `indexOfMatch` and `lastIndexOfMatch` use `splitSearchParts` in `utils/search.util.ts`, which gives a `\r\n` grapheme as its two characters and keeps positions and results in units.
- Text created from a count is limited by `maximumGeneratedLength` (1,000,000 code units) in `constants/limits.constant.ts`: the padding of `pad`, `padStart` and `padEnd`, and the prefixes `indent` adds to all lines together. The limit never cuts the given text, so a function that rewrites its text, such as `wrapText` or `maskString`, returns all of it. Two-text comparisons are limited by `maximumComparisonCells` (16,000,000): `getLevenshteinDistance`, `getDamerauLevenshteinDistance`, `getLongestCommonSubsequence`, `getLongestCommonSubstring` and `getSimilarity` give `undefined` past the bound; `findClosestMatch` and `findClosestMatches` skip a candidate past it.
- Each data set is one file in `src/data/`, imported only by the function that needs it or the helper such functions share. A set taken from elsewhere names its source and license at the top ([D-008](#d-008)).
- Every regular expression on caller text is linear. Prefer `indexOf`, `split`, `trim` and character loops.
- No function mutates its input, and every array result is a separate array.
- Every option is passed on each call; nothing is stored between calls and there are no factories.
- Every export has one ordinary argument in `src/input-sweep.test.ts`, which calls it with awkward values on frozen input and accepts only a return.
- A choice about one function is a `@decision` line in that function's JSDoc ([Function documentation](../../../../CONTRIBUTING.md#function-documentation)), not a Rule here. A Rule and a `@decision` line are decided: only the Owner changes one.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ string/D-001 · Format checks are part of the package</h3>

<img src="https://img.shields.io/badge/STATUS_-_SUPERSEDED-7c3aed?style=for-the-badge&labelColor=353535" alt="Status: superseded" /> decided 2026-12-20, accepted by the Owner: "Keep them" · superseded by [D-007](#d-007)

**Source.** The Owner chose "Keep them".

**Context.** Format checks such as `isEmail`, `isUrl`, `isUuid` and `isIban` could live in another package or be left to a dedicated validator.

**Decision.** Format checks are part of `@sgx4u/string-toolkit`.

**Options.**

- **Keep them** — chosen.
- **Move them out of the package** — rejected by the Owner.

**Consequences.**

- A caller imports a format check from the same entry point as the other text helpers.

<h3 id="d-002">⚖️ string/D-002 · HTML work here is escaping and unescaping</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-20, accepted by the Owner: "Only escape and unescape".

**Source.** The Owner chose "Only escape and unescape".

**Context.** HTML code can escape characters, unescape references, tokenize markup, parse a fragment or strip tags. Those jobs do not all belong in a text package.

**Decision.** Of the HTML code, only escaping and unescaping is here. Tokenizing, parsing and tag stripping belong to the sanitize package.

**Options.**

- **Only escape and unescape** — chosen.
- **Also tokenize, parse and strip tags** — rejected by the Owner.

**Consequences.**

- `escapeHtml`, `unescapeHtml`, `escapeHtmlEntities` and `unescapeHtmlEntities` are the HTML functions of this package.

<h3 id="d-003">⚖️ string/D-003 · Graphemes by default, with a unit option</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-20, accepted by the Owner: "Graphemes, with a unit option".

**Source.** The Owner chose "Graphemes, with a unit option".

**Context.** A reader sees a family emoji or a letter with a combining mark as one character. Built-in `length` counts UTF-16 code units, so a cut can split what the reader sees.

**Decision.** A function that counts or cuts text counts graphemes by default and takes a `unit` option for code points or code units.

**Options.**

- **Graphemes, with a unit option** — chosen.
- **Count code units, as `length` does** — rejected: a cut could split a grapheme.
- **Count graphemes only** — rejected: a caller who needs code points or code units would have no option.

**Consequences.**

- `StringUnitType` is `"grapheme" | "codePoint" | "codeUnit"`, and the default is `"grapheme"`.

<h3 id="d-004">⚖️ string/D-004 · Without a locale, case uses locale-independent rules</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-20, accepted by the Owner: "Locale-independent rules".

**Source.** The Owner chose "Locale-independent rules".

**Context.** `toLocaleLowerCase` without a locale uses the machine's locale, so the same call can give a different result on two machines. Turkish `i` is the usual example.

**Decision.** Without a `locale`, case functions use locale-independent rules, so the same call gives the same result on every machine.

**Options.**

- **Locale-independent rules** — chosen.
- **The machine's locale** — rejected: the same call would not be stable.

**Consequences.**

- Tests that depend on a locale pass that locale on the call.

<h3 id="d-005">⚖️ string/D-005 · Nothing throws, and a text function always returns text</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-20, accepted by the Owner: "Never throw, always return text".

**Source.** The Owner chose "Never throw, always return text".

**Context.** A bad count, a malformed locale or text that is not in a format can throw, return `undefined`, or return a clamped result. Callers of a text helper expect text back.

**Decision.** Nothing throws and a text function always returns text: a count is clamped the way built-in `slice` does it (negative or `NaN` is `0`, a fraction is cut to a whole number), a malformed locale falls back to the locale-independent rules, and `undefined` is kept for a real "no answer" such as decoding text that is not Base64.

**Options.**

- **Never throw, always return text** — chosen.
- **Throw on a bad count or a bad locale** — rejected: nothing throws.
- **Return `undefined` from a text function** — rejected: a text function always returns text.

**Consequences.**

- `take`, `truncate` and `toCamelCase` return `string`.
- `decodeBase64("@@@")` gives `undefined`.

<h3 id="d-006">⚖️ string/D-006 · A search finds `\r` or `\n` inside `\r\n`</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-20, accepted by the Owner: "Find it everywhere".

**Source.** The Owner chose "Find it everywhere".

**Context.** `\r\n` is one grapheme ([D-003](#d-003)), and a search skips a match that starts or ends inside a grapheme. Under that rule alone, a search for `\n` finds nothing in text with Windows line ends.

**Decision.** For every function that searches, replaces, splits on a separator or checks a prefix or suffix, the point between `\r` and `\n` is a boundary, so a search for `\r` or `\n` finds it inside `\r\n`. Counting and cutting by position still treat `\r\n` as one character.

**Options.**

- **Find it everywhere** — chosen: splitting Windows text on `\n` works, and the piece before keeps its `\r`, as with built-in `split`.
- **Never find it** — rejected: `includes({ text, search: "\n" })` would be `false` on a Windows file.

**Consequences.**

- `includes({ text: "a\r\nb", search: "\n" })` is `true`, and `getSubstringBefore({ text: "a\r\nb", separator: "\n" })` is `"a\r"`.
- `indexOfMatch({ text: "a\r\nb", search: "\n" })` is `1`, the index of the `\r\n` the match starts in.
- `getStringLength("a\r\nb")` is `3`.

<h3 id="d-007">⚖️ string/D-007 · Format checks live in the validate package</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-20, accepted by the Owner: "Move all these validation related functions to a different package called validate" · supersedes [D-001](#d-001) · [D-009](#d-009) replaces the part about `isPlural` and `isSingular`

**Source.** The Owner said: "Move all these validation related functions to a different package called validate."

**Context.** Checking that text is an email address, a URL or a UUID is validation, the work a schema library such as Zod does. A text package that also validates repeats that work and grows with every format.

**Decision.** `@sgx4u/string-toolkit` has no format checks. The 42 format and character-class checks and their two list functions are `@sgx4u/validate-toolkit`. The predicates that describe text stay here: the case checks, `isBlank`, `isPlural`, `isSingular`, `hasFullWidthCharacter` and `hasHalfWidthCharacter`.

**Options.**

- **Move them to a validate package** — chosen.
- **Drop them** — rejected: a caller would have no check for the formats a schema library does not cover, such as an IBAN or a postal code.
- **Keep them here** — rejected by the Owner.

**Consequences.**

- `extractEmails` and `extractUrls` keep their own rules for what they find, each in its own file. Those rules are not the ones `isEmail` and `isUrl` of the validate package use.
- `maskEmail`, `maskCreditCard`, `formatCreditCardNumber` and `formatIban` reshape text and do not check it.

<h3 id="d-008">⚖️ string/D-008 · Language work ships with the data it needs</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-21, accepted by the Owner: "Please update the functions as you listed." · [D-009](#d-009) replaces the part about language

**Source.** The Owner approved a list of additions that named `detectLanguage`, `countSyllables`, `getReadabilityScore`, `removeStopWords`, `extractKeywords`, `replaceEmojiShortcodes` and `getEmojiName`, after saying that "Even if we need a large data set that should not prevent us from adding an useful helper/utility function in the package."

**Context.** These functions are only as good as their data. A short table names the wrong language for close ones, and a spelling rule alone miscounts the syllables of one English word in thirteen.

**Decision.** The package carries the data. Each data set is one file in `src/data/`, imported only by the function that needs it or by the helper such functions share. A set taken from elsewhere names its source and its license at the top.

**Options.**

- **Full data in the package, one file per set** — chosen: a bundler keeps a set only for a caller that imports its function.
- **A small table made by hand** — rejected: the answers are too often wrong.
- **Another package as a dependency** — rejected: the package has no dependencies.

**Consequences.**

- `detectLanguage` uses the letter sequences of Nito-ELD (Apache-2.0), about 344 kB compressed. `countSyllables` uses the words of the CMU Pronouncing Dictionary that its spelling rule gets wrong, about 29 kB.
- A package installed with every function is larger by these files. A caller of `capitalize` or `slugify` bundles none of them.

<h3 id="d-009">⚖️ string/D-009 · A subject with its own rules is its own package</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-22, accepted by the Owner: "If a move is correct then create that package and move the function." · replaces the part of [D-007](#d-007) about `isPlural` and `isSingular`, and the part of [D-008](#d-008) about language

**Source.** The Owner asked to "evaluate if we should move some function to another package", such as "dedicated markdown package or others", and said: "If a move is correct then create that package and move the function."

**Context.** The package held work that is about a subject and not about text in general: Markdown, text diffs, CSV, `.env` and logfmt, and English and other languages. Each has its own rules, and language brings 1.3 MB of data that every install downloads. No other function of the package uses any of them. After the first release a move is a breaking change.

**Decision.** A group of functions is its own package when it is about one subject with its own rules, nothing else in this package uses it, and it has at least four functions. Four groups are: [`markdown`](../markdown/README.md) (7 functions), [`diff`](../diff/README.md) (4), [`data-format`](../data-format/README.md) (7) and [`language`](../language/README.md) (18). A new function about one of these subjects goes to that package.

**Options.**

- **Four packages** — chosen.
- **Keep everything here** — rejected: the name says nothing about a diff or a language, and every install carries the language data.
- **Also search, such as `rankTexts` and `findFuzzyMatches`** — rejected: it is built on this package's own matching, similarity and grapheme rules.
- **Also emoji** — rejected: an emoji is a character, and finding or removing one follows the grapheme rules here.
- **Also HTTP headers, globs, shell arguments and commit messages** — rejected: one to three functions each, too few for a package.

**Consequences.**

- `markdown` and `language` depend on this package for character references, display width, words and sentences. This package depends on none of them, so it still has no dependencies.
- This package is published before `markdown` and `language`.
- Masking and `redactSecrets`, and the Roman and locale number functions, stay here ([Q-014](#q-014)).

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — What is one character?** Raised 2026-12-20. Answered by [D-003](#d-003): a grapheme by default, with a `unit` option for code points or code units.
- ✅ **Q-002 — What happens with a bad count?** Raised 2026-12-20. Answered by [D-005](#d-005): a count is clamped the way built-in `slice` does it; negative or `NaN` is `0`, and a fraction is cut to a whole number.
- ✅ **Q-003 — What happens with a bad locale?** Raised 2026-12-20. Answered by [D-004](#d-004) and [D-005](#d-005): a malformed locale falls back to the locale-independent rules.
- ✅ **Q-004 — Why is there no factory or config object?** Raised 2026-12-20. Answered by the Rules: options are passed on each call.
- ✅ **Q-005 — Why are there no copies of built-ins?** Raised 2026-12-20. Answered by the Rules and the Goal: a function earns its place. `isString`, `repeatString`, `toLowerCase`, `normalize`, `formatList` and similar are the language's own.
- ✅ **Q-006 — Where does HTML parsing live?** Raised 2026-12-20. Answered by [D-002](#d-002): tokenizing, parsing and tag stripping belong to the sanitize package.
- ✅ **Q-007 — Why is there one entry point?** Raised 2026-12-20. Answered by the Rules: one entry point, `@sgx4u/string-toolkit`, with named exports and options on each call.
- ✅ **Q-008 — Does a search for `\n` find a Windows line end?** Raised 2026-12-20. Answered by [D-006](#d-006): yes, in every function that searches, replaces, splits or checks a prefix or suffix.
- ✅ **Q-009 — Are the two bounds right?** Raised 2026-12-20. Answered by the Owner on 2026-12-20, "The defaults are good": text created from a count is at most 1,000,000 code units and never cuts the given text, and a two-text comparison past 16,000,000 cells has no answer. Both are Rules.
- ✅ **Q-010 — Which functions take no `locale`?** Raised 2026-12-20. Answered by the Owner on 2026-12-20, "The defaults are good": the English word-form functions (`pluralize`, `singularize`, `isPlural`, `isSingular`, `getIndefiniteArticle`, `getOrdinal`), whose rules are English only, and `getStringLength` and `splitWords`.
- ✅ **Q-011 — May the `separator` of `truncate` be a pattern?** Raised 2026-12-20. Answered by the Owner on 2026-12-20, "The defaults are good": no, it is literal text.
- ✅ **Q-012 — Does `trim` with `characters: "\n"` trim a `\r\n` line end?** Raised 2026-12-20. Answered by the Owner on 2026-12-20, "The defaults are good": no, `characters` is matched one grapheme at a time, in `trim`, `trimStart` and `trimEnd`.
- ✅ **Q-013 — Where do format checks live?** Raised 2026-12-20. Answered by [D-007](#d-007): in `@sgx4u/validate-toolkit`.
- <a id="q-014"></a>❓ **Q-014 — Should masking and number reading leave the package too?** Raised 2026-12-22. `maskString`, `maskEmail`, `maskCreditCard`, `maskPhoneNumber` and `redactSecrets` would fit a redact package, and `toRomanNumeral`, `fromRomanNumeral`, `parseLocaleNumber` and `extractNumbers` a number package. Default: they stay here until such a package is planned. After the first release a move is a breaking change.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

No tasks yet.

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/string`](../../../project/string/README.md) that describe this module
