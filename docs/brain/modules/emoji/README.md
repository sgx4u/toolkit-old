---
id: emoji
type: module
code: [packages/emoji/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Emoji ⚙️</h1>

<h3 align="center">Finds, names and searches emoji, sets their skin tone, and turns them into shortcodes such as :smile: and back.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **9 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/emoji`](../../../project/emoji/README.md).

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

1. `hasEmoji`, `extractEmojis` and `removeEmojis` share one rule for what an emoji is, by [grapheme](../../../glossary.md#string-words), so a flag or a skin tone is one emoji.
2. `getEmojiName` gives the English CLDR short name.
3. `replaceEmojiShortcodes` turns `:smile:` into the emoji and leaves as it is an unknown code, or one that touches a Latin letter or a digit; a skin-tone code directly after an emoji or its code is read whatever follows it. `replaceEmojisWithShortcodes` is its reverse.
4. `listEmojis` and `searchEmojis` give the emoji of a picker or an autocomplete, and `setEmojiSkinTone` sets or removes a skin tone.
5. Nothing throws and nothing mutates its input.
6. One entry point, `@sgx4u/emoji-toolkit`, with tree-shakeable named exports that take their options on each call, and one dependency, `@sgx4u/string-toolkit`, which splits the text into graphemes.

**Out of scope:** checking that a text is exactly one emoji, which is `isEmoji` of the [`validate`](../validate/README.md) package; emoji names in other languages; emoji pictures.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/emoji/package.json      name @sgx4u/emoji-toolkit, one export ".", scripts
packages/emoji/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/emoji/src/data/         names, shortcodes, keywords, order and skin tones, one module each
packages/emoji/src/constants/    the skin-tone modifiers and the order of Slack's tone codes
packages/emoji/src/utils/        the rule for what an emoji is, and the lookups that two or more functions share
packages/emoji/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/emoji/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/emoji/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/emoji/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and no function mutates its input.
- What an emoji is comes from one helper, so finding and removing never disagree.
- The data files carry their source and license at the top. A new Unicode version is a new data file.
- Every regular expression on caller text is linear, and `src/hostile-input.test.ts` times every export on 100,000 characters.
- Every export has one ordinary argument in `src/input-sweep.test.ts`, which calls it with awkward values on frozen input and accepts only a return.
- A choice about one function is a `@decision` line in that function's JSDoc ([Function documentation](../../../../CONTRIBUTING.md#function-documentation)), not a Rule here. A Rule and a `@decision` line are decided: only the Owner changes one.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions). [D-003](../../product.md#d-003) says why this work is a package of its own.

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
- Manual: the chapters of [`project/emoji`](../../../project/emoji/README.md) that describe this module
