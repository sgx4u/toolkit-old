<div align="center">
<h1 align="center">⚙️ How @sgx4u/yaml-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Read right or refused](#contract)
- [Types](#types)
- [Merge keys](#merge-keys)
- [Writing](#writing)
- [What is refused](#refused)

<br />

<h2 id="contract">🧊 Read right or refused</h2>

A reader that guesses is worse than one that stops: the wrong value looks like a right one. So every part that could be read two ways, or is not supported, stops the whole text.

```ts
import { parseYaml } from "@sgx4u/yaml-toolkit";

parseYaml("image: !Ref AmiId");
// { success: false, reason: "the tag !Ref is not read", line: 1 }
```

The line is the line of what is wrong, such as a repeated key or a tag its value does not fit. A quote, `[` or `{` that is still open at the end of the text or at a document mark gives the line where it opens.

A forgotten closing mark is often met earlier, at a line that is not indented enough, such as the next key. Then `line` is that line, and the reason names the line the quote or bracket opened on. A missing `,`, `]` or `}` met on a later line does the same.

```ts
import { parseYaml } from "@sgx4u/yaml-toolkit";

parseYaml("a: [1, 2\nb: 3");
// { success: false, reason: "a line inside [] or {} is not indented enough, in the [] or {} opened on line 1", line: 2 }
```

Other text after a missing closing mark may stop the reading with its own reason and line.

One thing is read that YAML 1.2 asks to be written differently: a line inside `[]` or `{}` that starts with `]` or `}` may stand at the column of the key, or of the `- `, that holds them.

<br />

<h2 id="types">🔤 Types</h2>

The core schema of YAML 1.2 decides what plain text means.

```ts
import { parseYaml } from "@sgx4u/yaml-toolkit";

parseYaml("country: NO\ndate: 2024-01-01");
// { success: true, value: { country: "NO", date: "2024-01-01" } }
```

<br />

<h2 id="merge-keys">🔗 Merge keys</h2>

Docker Compose and GitLab files repeat a block with an anchor, an alias and `<<`. That merge comes from YAML 1.1 and is not part of YAML 1.2, so it is an option. A written key wins over a merged one, and an earlier map of a list wins over a later one.

```ts
import { parseYaml } from "@sgx4u/yaml-toolkit";

parseYaml({
    text: "base: &b { image: app }\nweb: { <<: *b, port: 80 }",
    hasMergeKeys: true,
});
// { success: true, value: { base: { image: "app" }, web: { image: "app", port: 80 } } }
```

GitLab's `!reference` tag is not read.

<br />

<h2 id="writing">✍️ Writing</h2>

`formatYaml` takes a value as `JSON.stringify` does and writes it in block style. Readers of YAML 1.1 are still common, so it quotes what either version could read as something else. Text with line breaks becomes a `|` block when the block holds it exactly.

```ts
import { formatYaml } from "@sgx4u/yaml-toolkit";

formatYaml({ run: "npm ci\nnpm test\n" });
// "run: |\n  npm ci\n  npm test\n"
```

<br />

<h2 id="refused">🚧 What is refused</h2>

The package README lists [every kind of text that is refused](../../../packages/yaml/README.md#refused).

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
