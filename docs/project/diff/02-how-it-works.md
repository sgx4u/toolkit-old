<div align="center">
<h1 align="center">⚙️ How @sgx4u/diff-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [The parts join back](#parts)
- [A patch that does not fit](#patches)
- [Rows for a diff view](#rows)
- [Long calls are bounded](#bounds)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="parts">🧩 The parts join back</h2>

`diffText` cuts nothing away. Join the equal and deleted parts and you have the first text; join the equal and inserted parts and you have the second. That makes it easy to draw both sides on a page. Words are the ones `Intl.Segmenter` finds, so `obj.name` and `3.14` change as a whole.

```ts
import { diffText } from "@sgx4u/diff-toolkit";

const parts = diffText({ first: "a b", second: "a c" });

parts
    .filter((part) => part.type !== "insert")
    .map((part) => part.text)
    .join("");
// "a b"
```

<br />

<h2 id="patches">🩹 A patch that does not fit</h2>

`applyUnifiedDiff` tries each hunk at its stated line, moved by as much as the hunk before it was, and then nearby. When the text has changed too much, it tells you which hunk failed and changes nothing. It does the same when a hunk cannot be read completely, so a patch is never applied in part. Text with no hunk to read, such as a context diff, fails too.

The counts in a hunk header say where the hunk ends, so a commit message that follows it in `git log -p` is not read as part of it. The hunk ends once both sides have at least their count, so while one side still needs a line, more lines of the other side are read into it. `+` or `-` lines right after a complete hunk mean the counts are wrong, and the patch fails. A hunk that is short by the same number of lines on both sides, at most 1,000, has most likely lost the empty lines at its end. They are added back when the hunk has an added or removed line, has no `\ No newline at end of file` marker, and only blank lines come before the next section or the end. The text must really hold them. A patch of hunks only, as GitHub's API returns it, is fine, and a CRLF text keeps its line ends. `revertUnifiedDiff` takes the same arguments and gives the text from before the patch.

```ts
import { applyUnifiedDiff } from "@sgx4u/diff-toolkit";

const patch = "--- first\n+++ second\n@@ -1,2 +1,2 @@\n one\n-two\n+2\n";

applyUnifiedDiff({ text: "other\n", patch });
// { applied: false, hunkIndex: 0 }
```

<br />

<h2 id="rows">🪟 Rows for a diff view</h2>

`getDiffRows` returns one row per line, so a page only has to draw them. A replaced line sits next to its replacement with the changed words marked. Pass `contextLines` to keep only the lines around changes. Line breaks are not compared.

```ts
import { getDiffRows } from "@sgx4u/diff-toolkit";

getDiffRows({ first: "a\nb\n", second: "a\nb\nc\n", contextLines: 0 });
// [{ type: "insert", second: { lineNumber: 3, parts: [{ type: "insert", text: "c" }] } }]
```

<br />

<h2 id="bounds">🛑 Long calls are bounded</h2>

Finding the shortest edit gets slow when two texts share little. Above 3,000 inserted and deleted tokens, `diffText` reports everything between the shared start and the shared end as one delete and one insert. The answer is still correct; it is only less detailed.

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/diff-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
