<div align="center">
<h1 align="center">⚙️ @sgx4u/diff-toolkit ⚙️</h1>

<h3 align="center">Compares two texts by line, word or character, lists the rows of a diff view, and writes, reads, applies and reverts unified diffs.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/diff-toolkit/v1/packages/diff/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/diff-toolkit` is 6 functions for the difference between two texts: list the parts that changed or the rows of a diff view, write the change as the unified diff that `git diff` prints, read such a diff, and apply it to a text or take it back. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of its argument type in a `.type.ts` file; `revertUnifiedDiff` takes the arguments of `applyUnifiedDiff`.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/diff-toolkit       # pnpm
npm install @sgx4u/diff-toolkit    # npm
yarn add @sgx4u/diff-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    applyUnifiedDiff,
    diffText,
    formatUnifiedDiff,
} from "@sgx4u/diff-toolkit";

diffText({ first: "a b", second: "a c" });
// [
//     { type: "equal", text: "a " },
//     { type: "delete", text: "b" },
//     { type: "insert", text: "c" },
// ]

const patch = formatUnifiedDiff({
    first: "one\ntwo\n",
    second: "one\n2\n",
});
// "--- first\n+++ second\n@@ -1,2 +1,2 @@\n one\n-two\n+2\n"

applyUnifiedDiff({ text: "one\ntwo\n", patch });
// { applied: true, text: "one\n2\n" }
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list or object it returns is a separate one. A patch that does not fit, that cannot be read completely, or that has no hunk and states no file change gives `{ applied: false, hunkIndex }`.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.
- **Joining gives the texts back.** The equal and deleted parts of `diffText` join to the first text, and the equal and inserted parts join to the second.
- **Three units.** `diffText` compares words by default, as `Intl.Segmenter` splits them, so `obj.name` is one word. Pass `unit: "line"` or `unit: "grapheme"` for lines or for what a reader sees as one character.
- **Long edits are bounded.** The edit is the shortest one up to 3,000 inserted and deleted tokens. Above that, everything between the shared start and the shared end is one delete and one insert.
- **Unified diffs follow git.** A line ends at `\n` only, so a `\r` is part of its line, and a missing last line break is kept. A text whose line ends are all `\r\n` also takes a patch written without `\r`, when a context or removed line of the patch has a line break.
- **Hunk counts are read.** A hunk ends once both sides have at least the lines its header states, so while one side still needs a line, more lines of the other side are read into it. `+` or `-` lines right after it make the patch fail. A hunk short by the same number of lines on both sides, at most 1,000, is read as having lost empty context lines at its end when it has an added or removed line, has no `\ No newline at end of file` marker, and only blank lines come before the next section or the end. The text must then hold those lines.
- **Views ignore line breaks.** `getDiffRows` compares lines without their `\n` or `\r\n`.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/diff-toolkit/v1/packages/diff/FUNCTIONS.md) lists all 6 in one table; `pnpm functions` writes it and these lines.

<h3 id="compare">Compare</h3>

List what changed between two texts, as runs or as the rows of a view.

- [`diffText`](https://github.com/sgx4u/toolkit/blob/release/diff-toolkit/v1/packages/diff/src/diff-text/diff-text.ts) — Compares two texts and returns the parts in order.
- [`getDiffRows`](https://github.com/sgx4u/toolkit/blob/release/diff-toolkit/v1/packages/diff/src/get-diff-rows/get-diff-rows.ts) — Compares two texts by line and returns the rows of a side by side or inline diff view, with the changed words of each replaced line marked.

<h3 id="unified-diffs">Unified diffs</h3>

Write, read and apply the format of `git diff`.

- [`formatUnifiedDiff`](https://github.com/sgx4u/toolkit/blob/release/diff-toolkit/v1/packages/diff/src/format-unified-diff/format-unified-diff.ts) — Writes the unified diff of `first` and `second`, the format of `git diff` and `diff -u`.
- [`parseUnifiedDiff`](https://github.com/sgx4u/toolkit/blob/release/diff-toolkit/v1/packages/diff/src/parse-unified-diff/parse-unified-diff.ts) — Reads the files of a unified diff, including `git diff` output.
- [`applyUnifiedDiff`](https://github.com/sgx4u/toolkit/blob/release/diff-toolkit/v1/packages/diff/src/apply-unified-diff/apply-unified-diff.ts) — Applies the hunks of one file to `text`.
- [`revertUnifiedDiff`](https://github.com/sgx4u/toolkit/blob/release/diff-toolkit/v1/packages/diff/src/revert-unified-diff/revert-unified-diff.ts) — Takes the hunks of one file back out of `text`, which gives the text as it was before the patch.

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
